#!/bin/bash
# Launch the trusted site connector and, if necessary, a private Mac Sonabo worker.
set -euo pipefail
umask 077
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "$(dirname "$0")/.."
root="$PWD"
state="${SONABO_HOME:-$HOME/Library/Application Support/COGNITIO/Sonabo}"
site='https://cognitio.am'
if [[ "${1:-}" == '--vercel' ]]; then site='https://factum-amber.vercel.app'; fi
export SONABO_CMS_ORIGIN="$site"
echo "CMS՝ $site/admin"
if ! command -v node >/dev/null || ! node --input-type=module -e "import.meta.resolve('tsx');import.meta.resolve('ffmpeg-static')" 2>/dev/null; then
  echo 'Նախագծում անհրաժեշտ է Node.js 24 և npm ci։'
  exit 1
fi
if ! command -v ffmpeg >/dev/null; then
  export PATH="$(dirname "$(node -p 'require("ffmpeg-static")')"):$PATH"
fi
if ! command -v ffmpeg >/dev/null; then echo 'FFmpeg-ը չի գտնվել։'; exit 1; fi
worker_ready(){
  curl --silent --fail --max-time 3 --noproxy '*' http://127.0.0.1:8766/healthz |
    node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{try{const r=JSON.parse(s); process.exit(r.ok && r.model==="sonabo-v1" ? 0 : 1)}catch{process.exit(1)}})'
}
worker=''
stop_started_worker(){
  if [[ -n "$worker" ]]; then
    kill "$worker" 2>/dev/null || true
    wait "$worker" 2>/dev/null || true
  fi
}
trap stop_started_worker EXIT
trap 'exit 130' INT TERM
if ! worker_ready; then
  if [[ "$(uname -sm)" != "Darwin arm64" ]]; then echo 'Ավտոմատ գործարկումը նախատեսված է Apple Silicon Mac-ի համար։'; exit 1; fi
  mkdir -p "$state"
  if [[ ! -f "$state/ready-mlx-0.6.12" ]]; then
    echo 'Առաջին անգամ կներբեռնվեն Sonabo v1-ը, երկու սինթետիկ նմուշ և ձայնային գրադարանները։ Թող մի քանի ԳԲ ազատ տարածք։'
    python3 -m venv "$state/venv"
    "$state/venv/bin/python" -m pip install --disable-pip-version-check 'mlx-audio==0.6.12' 'fastapi>=0.115,<1' 'uvicorn>=0.34,<1' 'pydantic>=2' soundfile
    bash "$root/scripts/fetch-sonabo.sh" "$state"
    touch "$state/ready-mlx-0.6.12"
  fi
  export SONABO_DEVICE=mlx
  export SONABO_MODEL_DIR="${SONABO_MODEL_DIR:-$state/model}"
  export SONABO_FEMALE_WAV="${SONABO_FEMALE_WAV:-$state/voices/af_heart_0.wav}"
  export SONABO_MALE_WAV="${SONABO_MALE_WAV:-$state/voices/am_michael.wav}"
  export PYTHONPATH="$SONABO_MODEL_DIR:$root/scripts"
  export HF_HUB_OFFLINE=1
  echo 'Sonabo-ն բեռնվում է…'
  "$state/venv/bin/python" -m uvicorn sonabo_server:app --host 127.0.0.1 --port 8766 --no-access-log &
  worker=$!
  for ((n=0;n<90;n++)); do
    kill -0 "$worker" 2>/dev/null || { echo 'Sonabo-ն չգործարկվեց։ Ստուգիր նախորդ հաղորդագրությունը։'; exit 1; }
    if worker_ready; then break; fi
    sleep 2
  done
  if ! worker_ready; then echo 'Մոդելը չի հասցրել բեռնվել։'; exit 1; fi
fi
echo 'Sonabo-ն պատրաստ է։ Կոդը տեղադրիր միայն վերևում նշված CMS-ում։'
node --import tsx scripts/connect-sonabo-cms.ts
