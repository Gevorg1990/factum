"""Serve Sonabo audio as a progressive MP3 stream."""

import asyncio
import os
import re
import secrets
import shutil
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field


class SpeechRequest(BaseModel):
    input: str = Field(min_length=1, max_length=1200)
    voice: Literal['male', 'female']
    stream: Literal[True] = True
    response_format: Literal['mp3'] = 'mp3'


def load_synthesis(device, model_dir, voices):
    if device in ('cpu', 'cuda'):
        from sonabo_qwen import load_qwen_synthesis

        return load_qwen_synthesis(device, model_dir, voices)
    if device != 'mlx':
        raise ValueError('SONABO_DEVICE must be mlx, cpu or cuda')

    import mlx.core as mx
    from mlx_audio.tts.utils import load_model
    from mlx_audio.utils import load_audio

    model = load_model(model_dir)
    references = {voice: load_audio(path, sample_rate=model.sample_rate) for voice, path in voices.items()}
    extract_speaker = model.extract_speaker_embedding
    embeddings = {id(audio): extract_speaker(audio) for audio in references.values()}

    def extract_cached_speaker(audio, sr=24000):
        # MLX Audio passes the reference array through unchanged when generating.
        embedding = embeddings.get(id(audio)) if sr == 24000 else None
        return embedding if embedding is not None else extract_speaker(audio, sr)

    model.extract_speaker_embedding = extract_cached_speaker

    def synthesize(text, voice):
        temperature = 0.6 if voice == 'male' else 0.9
        for result in model.generate(
            text=text, ref_audio=references[voice], lang_code='auto',
            temperature=temperature, max_tokens=max(160, len(text) * 2 + 60),
            stream=True, streaming_interval=0.4,
        ):
            pcm = (mx.clip(result.audio, -1, 1) * 32767).astype(mx.int16)
            yield memoryview(pcm).tobytes()

    return synthesize


@asynccontextmanager
async def lifespan(app):
    token = os.environ.get('SONABO_TOKEN', '')
    if os.environ.get('SONABO_HOSTED') == '1' and not token:
        raise ValueError('SONABO_TOKEN is required for the hosted service')
    if not shutil.which('ffmpeg'):
        raise ValueError('ffmpeg must be available on PATH')
    voices = {voice: os.environ[f'SONABO_{voice.upper()}_WAV'] for voice in ('male', 'female')}
    if any(not Path(path).is_file() for path in voices.values()):
        raise ValueError('Both Sonabo voice reference files must exist')
    pitch = float(os.environ.get('SONABO_FEMALE_PITCH', '1'))
    if not 0.75 <= pitch <= 1.6:
        raise ValueError('SONABO_FEMALE_PITCH must be between 0.75 and 1.6')

    from hy_norm import normalize

    device = os.environ.get('SONABO_DEVICE', 'mlx')
    model_dir = Path(os.environ['SONABO_MODEL_DIR'])
    loop = asyncio.get_running_loop()
    with ThreadPoolExecutor(max_workers=1) as worker:
        app.state.synthesize = await loop.run_in_executor(worker, load_synthesis, device, model_dir, voices)
        app.state.normalize = normalize
        app.state.worker = worker
        app.state.token = token
        app.state.female_pitch = pitch
        app.state.gate = asyncio.Lock()
        app.state.queued = 0
        yield


app = FastAPI(lifespan=lifespan)


def speech_chunks(text, voice):
    sentences = re.split(r'(?<=[։.!?…])\s+', text)
    for sentence in sentences:
        cleaned = app.state.normalize(sentence).strip()
        if cleaned:
            yield from app.state.synthesize(cleaned, voice)


async def encode_speech(request):
    try:
        async with app.state.gate:
            loop = asyncio.get_running_loop()
            chunks = speech_chunks(request.input, request.voice)
            pitch = app.state.female_pitch if request.voice == 'female' else 1
            voice_filter = ['-af', f'asetrate={round(24000 * pitch)},aresample=24000,atempo={1 / pitch}'] if pitch != 1 else []
            process = await asyncio.create_subprocess_exec(
                'ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', '24000',
                '-ac', '1', '-probesize', '32', '-analyzeduration', '0', '-i', 'pipe:0',
                *voice_filter, '-c:a', 'libmp3lame', '-b:a', '80k', '-write_xing', '0',
                '-flush_packets', '1', '-f', 'mp3', 'pipe:1',
                stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
            )

            async def feed():
                try:
                    while (chunk := await loop.run_in_executor(app.state.worker, next, chunks, None)) is not None:
                        process.stdin.write(chunk)
                        await process.stdin.drain()
                finally:
                    process.stdin.close()
                    # Schedule close on the same thread after any pending generation.
                    app.state.worker.submit(chunks.close)

            producer = asyncio.create_task(feed())
            try:
                while chunk := await process.stdout.read(4096):
                    yield chunk
                await producer
                if await process.wait():
                    raise RuntimeError('MP3 encoding failed')
            finally:
                if not producer.done():
                    producer.cancel()
                await asyncio.gather(producer, return_exceptions=True)
                if process.returncode is None:
                    try:
                        process.kill()
                    except ProcessLookupError:
                        pass
                    await process.wait()
    finally:
        app.state.queued -= 1


@app.get('/healthz')
async def health():
    return {'ok': True, 'model': 'sonabo-v1'}


@app.post('/v1/audio/speech')
async def speech(request: SpeechRequest, authorization: str = Header(default='')):
    token = app.state.token
    if token and not secrets.compare_digest(authorization.encode(), f'Bearer {token}'.encode()):
        raise HTTPException(401, 'Invalid speech token')
    if not request.input.strip():
        raise HTTPException(400, 'Text is required')
    if app.state.queued >= 2:
        raise HTTPException(429, 'Speech service is busy')
    app.state.queued += 1
    return StreamingResponse(encode_speech(request), media_type='audio/mpeg')
