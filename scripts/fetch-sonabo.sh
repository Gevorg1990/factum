#!/usr/bin/env bash
# Only public, version-pinned files are used. No site credentials or CMS drafts.
set -euo pipefail
root="$1"
mkdir -p "$root/model/speech_tokenizer" "$root/voices"
download() {
  local url="$1" file="$2" digest="$3"
  if [[ ! -s "$file" ]]; then
    curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' --max-time 480 --retry 3 -o "$file.partial" "$url"
    test -s "$file.partial"
  fi
  local check="$file"
  if [[ -s "$file.partial" ]]; then check="$file.partial"; fi
  if [ "$(printf %s "$digest" | wc -c)" -eq 64 ]; then
    printf '%s  %s\n' "$digest" "$check" | shasum -a 256 -c -
  else
    test "$(git hash-object -- "$check")" = "$digest"
  fi
  if [ "$check" != "$file" ]; then mv -f "$check" "$file"; fi
}
while read -r digest path; do
  download "https://huggingface.co/davitlive5/sonabo-v1/resolve/67e25372ab178d533b096745c4a747a4a8f81b3e/$path" "$root/model/$path" "$digest"
done <<'FILES'
4e923f500f5c3eeb78d44072e7049b28817c2e04  config.json
1872b16d4535564abf2db5d6debe6cddd82b7f2e  generation_config.json
4e360a9ea9822855148a679f46eaa434492a640a  hy_norm.py
20024bfe7c83998e9aeaf98a0cd6a2ce6306c2f0  merges.txt
c63b534e7f93ec8ebdc91a101296207a5427ea22a5941ce92588423d3bbae88a  model.safetensors
0525dd953bb9241912f7147666f0d535165d5d4f  preprocessor_config.json
06cc8dc4c5ec8a1929086b71b98c313020d9268b  speech_tokenizer/config.json
ab58e2eaf53cd14a1a2a7527d9261ceea93a24cd  speech_tokenizer/configuration.json
836b7b357f5ea43e889936a3709af68dfe3751881acefe4ecf0dbd30ba571258  speech_tokenizer/model.safetensors
ba40914f4f49ab98a8ca545d4892ef7291a39592  speech_tokenizer/preprocessor_config.json
6ff9fd60cc623bb54bbd603cbd418c97a11528d7  tokenizer_config.json
4783fe10ac3adce15ac8f358ef5462739852c569  vocab.json
FILES
# Synthetic test voice from hexgrad/Kokoro-82M, released under Apache-2.0.
download https://huggingface.co/hexgrad/Kokoro-82M/resolve/62bf881986e350d3e91023f216d64c8164b7368e/samples/af_heart_0.wav "$root/voices/af_heart_0.wav" d74d88d983a628cb6848433dab8797b184e712d6
# Synthetic am_michael sample from onnx-community/Kokoro-82M-v1.0-ONNX.
download https://cdn-uploads.huggingface.co/production/uploads/61b253b7ac5ecaae3d1efe0c/IPKhsnjq1tPh3JmHH8nEg.wav "$root/voices/am_michael.wav" c197affdf6075bdc500db6a57c9dd36198b8064f03d4b64ce683035e6a6bdae1
