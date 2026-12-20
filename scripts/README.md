# Armenian audio

Published biographies and books with audio use recordings attached in the CMS.
Visitors can play the published MP3s without requesting text-to-speech or
microphone access. The globe and periodic table quizzes use text mode.

## Optional AVoice server

Run the [AVoice inference server](https://github.com/Hakob-Harutyunyan/AVoice)
with the [Armenian model](https://huggingface.co/Hak5/AVoice-TTS). For local CPU
inference with the runtime installed, start it in a separate terminal:

```sh
OMP_NUM_THREADS=4 omnivoice-api --model Hak5/AVoice-TTS --device cpu --host 127.0.0.1 --port 8765 --preload-model
```

Set the server-only base URL in `.env` and restart Nuxt:

```env
NUXT_AVOICE_URL=http://127.0.0.1:8765
```

For a hosted AVoice instance, use its HTTPS base URL and set `NUXT_AVOICE_TOKEN`
when the server's reverse proxy requires a bearer token. When the URL is
unset, AVoice synthesis is unavailable. Published recordings still play.

## Sonabo

For progressive book playback on Apple Silicon, install `mlx-audio`, `fastapi`
and `uvicorn` in a Python environment and make `ffmpeg` available on `PATH`.
Download [Sonabo-v1](https://huggingface.co/davitlive5/sonabo-v1) locally and use
two 24 kHz WAV voice references you have permission to use. Start the worker
from the repository root:

```sh
SONABO_MODEL_DIR=/path/to/sonabo \
SONABO_MALE_WAV=/path/to/male.wav \
SONABO_FEMALE_WAV=/path/to/female.wav \
PYTHONPATH=/path/to/sonabo:scripts \
  uvicorn sonabo_server:app --host 127.0.0.1 --port 8766
```

Set `NUXT_SONABO_URL=http://127.0.0.1:8766` in `.env` and restart Nuxt.
For a remote worker, use an HTTPS base URL and matching `SONABO_TOKEN` and
`NUXT_SONABO_TOKEN` values. The worker streams MP3 frames from
`POST /v1/audio/speech`, and the library sends only published book text.
`SONABO_FEMALE_PITCH` optionally adjusts the pitch of the female stream while
preserving narration speed. The default multiplier is `1`.
The local female voice uses hexgrad's synthetic Kokoro `af_heart` reference
[`af_heart_0.wav`](https://huggingface.co/hexgrad/Kokoro-82M/blob/62bf881/samples/af_heart_0.wav)
from the Apache-2.0 Kokoro repository, with the default pitch multiplier.

### Run Sonabo on a separate Linux machine

Download [Sonabo-v1](https://huggingface.co/davitlive5/sonabo-v1) to `/srv/sonabo/model`,
including `hy_norm.py` and `speech_tokenizer/`, and put the two approved WAV
references at `/srv/sonabo/voices/male.wav` and `/srv/sonabo/voices/female.wav`.
The read-only directories and files must be accessible to UID 65532 inside the
container. Set a random bearer token as `SONABO_TOKEN` in a private file at
`/srv/sonabo/worker.env`.

```sh
docker build -f scripts/sonabo.Dockerfile -t factum-sonabo:cpu scripts
docker run -d --name factum-sonabo --restart unless-stopped \
  --env-file /srv/sonabo/worker.env \
  -p 127.0.0.1:8766:8766 \
  -v /srv/sonabo/model:/model:ro -v /srv/sonabo/voices:/voices:ro \
  factum-sonabo:cpu
```

For an NVIDIA Linux host with CUDA 12.8 support, build with
`--build-arg TORCH_INDEX=https://download.pytorch.org/whl/cu128` and a separate
tag, then add `--gpus all -e SONABO_DEVICE=cuda` to `docker run`. Linux synthesis
emits audio sentence by sentence. CPU is suitable for testing and offline work.
Check a typical long Armenian passage against the CMS request time limit before
using CPU for interactive exports.

Publish the loopback port through an HTTPS reverse proxy that supports streaming.
Check `GET /healthz` after startup. Then test an authenticated
`POST /v1/audio/speech` with `{"input":"Բարի լույս։","voice":"female"}` and verify
that it returns playable `audio/mpeg`. On HayHost, keep the HTTPS base URL in
`SONABO_URL` and its matching random bearer token in `SONABO_TOKEN` in the private
`cognitio-runtime.json` file. Use a 32-byte random value encoded in hex.
Keep the file readable only by its owner. Restart the Node application in cPanel.
The same pattern applies to an authenticated AVoice service. Leave both fields
absent for any unconfigured provider. Never put a token in public Nuxt settings.

`prepare-biography-audio.mjs` and `npm run voice:prepare` are the earlier offline
experiment. The current player does not use their generated MP3.

Run `npm run test:speech` to verify provider requests, question coverage, playback
cancellation, voice changes and Armenian-only game reading without external calls.

## Export MP3 from the CMS

In the material editor, open **Պատրաստել ձայնային ընթերցում (MP3)**. An editor or
administrator can use the current draft text or paste a selection, choose a voice
and provider, then preview and download one MP3. Leave the editor open during the
export. A stopped or failed export can resume from the last completed segment in
that editor session.

The editor defaults to Sonabo for books and biographies, and AVoice for
other materials. AVoice uses its server URL and optional token as described
above. Sonabo uses the local connector or a hosted service configured with
`NUXT_SONABO_URL` and the optional `NUXT_SONABO_TOKEN`. The bundled
FFmpeg encodes compatible MP3 segments, and the editor's browser assembles the
download.

On an Apple Silicon Mac with Python 3.11 or newer, Node.js 24 and the project
dependencies installed, open `scripts/Sonabo.command`. It uses the running
Sonabo worker if one is available. On first use without a running worker, it
sets up MLX Audio, the pinned model and two synthetic Kokoro references in
`~/Library/Application Support/COGNITIO/Sonabo`. This requires several GB of disk
space. The [female sample](https://huggingface.co/hexgrad/Kokoro-82M/tree/62bf881/samples)
and [male sample](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)
are examples from the Apache-2.0 Kokoro project. Set `SONABO_FEMALE_WAV` or
`SONABO_MALE_WAV` for other 24 kHz references you have permission to use.

In Chrome, go to `https://cognitio.am/admin`. Choose **Sonabo՝ այս MacBook-ում**,
paste the pairing code and click **Ստուգել կապը**. Grant the local network
request only for the intended site. Leave the terminal open until the export
finishes. The connector accepts only that origin and its one-time session code.
To work with the previous site during migration, launch
`bash scripts/Sonabo.command --vercel` instead. Use one site at a time.

To publish a prepared recording, open the same book in the production CMS. In
**Կցել պատրաստի MP3**, attach the full-book MP3 to its corresponding voice, preview
it if needed, and publish the book. On cognitio.am the recordings are saved to
the private HayHost media directory. Each file may be up to 400 MiB and should be cleared for
public use. The reader downloads the selected recording when playback starts.
Books with recordings offer the attached voices and play straight from the store.
