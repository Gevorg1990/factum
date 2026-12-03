"""Run the Sonabo Qwen3-TTS checkpoint with PyTorch on Linux."""


def load_qwen_synthesis(device, model_dir, voices):
    import numpy as np
    import torch
    from qwen_tts import Qwen3TTSModel

    if device == 'cuda' and not torch.cuda.is_available():
        raise ValueError('SONABO_DEVICE=cuda requires a CUDA GPU and a CUDA PyTorch build')
    dtype = torch.float32
    if device == 'cuda':
        dtype = torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16

    model = Qwen3TTSModel.from_pretrained(str(model_dir), device_map=device, dtype=dtype)
    with torch.inference_mode():
        prompts = {
            voice: model.create_voice_clone_prompt(ref_audio=path, x_vector_only_mode=True)
            for voice, path in voices.items()
        }

    def synthesize(text, voice):
        with torch.inference_mode():
            waves, sample_rate = model.generate_voice_clone(
                text=[text], language=['Auto'], voice_clone_prompt=prompts[voice],
                non_streaming_mode=True, temperature=0.9,
                max_new_tokens=max(160, len(text) * 2 + 60),
            )
        if sample_rate != 24000 or len(waves) != 1 or not waves[0].size:
            raise RuntimeError('Unexpected Sonabo audio format')
        pcm = (np.clip(waves[0], -1, 1) * 32767).astype('<i2')
        yield pcm.tobytes()

    return synthesize
