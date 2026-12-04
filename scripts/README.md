# Live Armenian speech

All published Armenian profiles read their own current biographies on demand through
Azure Speech. Visitors choose Anahit (female) or Hayk (male). No generated MP3
is needed. Audio is requested in short parts as WAV and held only in memory.
The first part is a short sentence to reduce startup delay; subsequent parts
load in advance during playback. The server temporarily caches identical parts
to avoid repeated synthesis.
Switching voices or leaving the page stops playback and cancels pending requests.

The same server-side speech provider also reads questions in both voice games:
country/capital questions on `/globe` and symbol-to-Armenian-name chemical
element questions on `/periodic-table`. Geography retains all three directions;
the periodic-table game offers only symbol → name. Both default to Hayk and offer Anahit,
and stop playback when the microphone starts, a new question begins or the game exits.
Opening the map/table, checking an answer and changing the selected voice leave
the current reading uninterrupted. The selected voice applies on the next read.
Game reading uses a fixed speed; the biography retains its speed selector.
Known speech aliases are displayed in Armenian in Armenian mode (for example,
Erevan and Yerevan become Երևան), while unknown transcripts stay editable.
Both games use Armenian only. After a question finishes reading, its microphone
starts automatically when supported and permitted by the browser. Visitors can
turn this off with the automatic microphone checkbox. A final spoken answer is
checked automatically; correct answers advance after 2.5 seconds, while wrong
answers stay visible until the visitor continues. Microphone recognition
is handled by the browser. The game endpoint resolves questions from stored
country/element IDs rather than accepting arbitrary text.
Checking an answer plays a distinct correct/wrong feedback cue locally; skipping
does not. Feedback stops when moving on, starting the microphone or leaving.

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
when the server's reverse proxy requires a bearer token. If the AVoice URL is
unset, existing deployments can continue to use their Azure settings.
Requests accept published books and Armenian biographies, valid game questions,
and two voice options.
The biography metadata and audio requests both identify the selected person.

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
that it returns playable `audio/mpeg`. Set `NUXT_SONABO_URL` to the proxy's HTTPS
base URL and `NUXT_SONABO_TOKEN` to the same token in Vercel Production before
building a new deployment.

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

The editor defaults to Sonabo for books and AVoice for other materials. AVoice
uses `NUXT_AVOICE_URL` and the optional `NUXT_AVOICE_TOKEN`. Sonabo uses
`NUXT_SONABO_URL` and the optional `NUXT_SONABO_TOKEN`. The optional Azure Speech
choice uses `NUXT_AZURE_SPEECH_REGION` and `NUXT_AZURE_SPEECH_KEY`. For generation
off the development computer, configure a hosted endpoint or use Azure. The bundled
FFmpeg encodes compatible MP3 segments, and the editor's browser assembles the
download.

To generate using your Mac from the hosted CMS, first start the local Sonabo
worker on `127.0.0.1:8766`, then run `npm run sonabo:connect` from the project
directory. In Chrome at `https://factum-amber.vercel.app/admin`, choose
**Sonabo՝ այս MacBook-ում**, enter the code shown in the terminal, and start
the export. When Chrome requests local-network permission, allow it for this
site if you want it to connect to the running service on your Mac. The one-time
session code is sent only to the connector on `127.0.0.1:8767` and changes on
every restart. Stop the connector and the local worker with Ctrl+C when done.

To publish a prepared recording, open the same book in the production CMS. In
**Կցել պատրաստի MP3**, attach the full-book MP3 to its corresponding voice, preview
it if needed, and publish the book. The files are uploaded directly to the linked
public Vercel Blob store. Each file may be up to 400 MiB and should be cleared for
public use. The reader downloads the selected recording when playback starts.
Books with recordings offer the attached voices and play straight from the store.
