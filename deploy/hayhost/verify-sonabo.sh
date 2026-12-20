#!/usr/bin/env bash
# Opt-in integration check using a fixed text in a disposable CI environment.
set -euo pipefail
export OMP_NUM_THREADS=3 MKL_NUM_THREADS=3 NUMBA_NUM_THREADS=2 TOKENIZERS_PARALLELISM=false
export HF_HUB_OFFLINE=1
bash scripts/fetch-sonabo.sh "$RUNNER_TEMP/sonabo" &
model=$!
python3 -m venv "$RUNNER_TEMP/sonabo-test"
source "$RUNNER_TEMP/sonabo-test/bin/activate"
ln -s "$PWD/node_modules/ffmpeg-static/ffmpeg" "$VIRTUAL_ENV/bin/ffmpeg"
if ! command -v sox >/dev/null; then
  sudo apt-get -qq update
  sudo apt-get -qq install -y sox libsndfile1
fi
python -m pip install --quiet --upgrade pip
python -m pip install --quiet --index-url https://download.pytorch.org/whl/cpu torch==2.8.0 torchaudio==2.8.0
python -m pip install --quiet qwen-tts==0.1.1 'fastapi>=0.115,<1' 'uvicorn>=0.34,<1' 'numpy<2.3' 'pydantic>=2' httpx
wait "$model"
export SONABO_MODEL_DIR="$RUNNER_TEMP/sonabo/model"
export PYTHONPATH="$SONABO_MODEL_DIR:$PWD/scripts"
export SONABO_DEVICE=cpu
export SONABO_FEMALE_WAV="$RUNNER_TEMP/sonabo/voices/af_heart_0.wav"
# This integration test exercises one synthetic speaker. No user reference is read.
export SONABO_MALE_WAV="$SONABO_FEMALE_WAV"
python tests/sonabo-worker.test.py
python -m uvicorn sonabo_server:app --host 127.0.0.1 --port 8766 --no-access-log &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for i in $(seq 1 120); do
  if curl -fs http://127.0.0.1:8766/healthz; then break; fi
  kill -0 "$pid" || exit 1
  sleep 2
done
curl -fsS http://127.0.0.1:8766/healthz
node --import tsx tests/sonabo-real.ts
grep VmHWM /proc/"$pid"/status
sha256sum sonabo-check.mp3

install -m 600 sonabo-check.mp3 .output/sonabo-check.mp3
