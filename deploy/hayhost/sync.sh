#!/bin/bash
set -euo pipefail
umask 077
export PATH=/opt/alt/alt-nodejs24/root/usr/bin:/usr/local/cpanel/3rdparty/lib/path-bin:/usr/local/bin:/bin:/usr/bin
root="$HOME/cognitio-private"
repo='https://github.com/Gevorg1990/factum'
cd "$root"
exec 9>"$root/deploy.lock"
flock -n 9 || exit 0
[[ ! -e "$root/paused" ]] || exit 0

branch_tip() {
  git ls-remote --exit-code "$repo.git" refs/heads/hayhost | awk '{print $1}'
}
sha=$(branch_tip)
[[ $sha =~ ^[0-9a-f]{40}$ ]] || exit 1
target="$root/releases/$sha"
previous=$(readlink "$root/current" || true)
if [[ "$previous" == "$target" && -s "$target/revision" ]]; then exit 0; fi

mkdir -p "$root/releases" "$root/app/tmp"
stage=$(mktemp -d "$root/releases/.install.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
if [[ ! -d "$target" ]]; then
  url="$repo/releases/download/hayhost-$sha"
  curl_opts=(--silent --show-error --location --proto '=https' --proto-redir '=https' --connect-timeout 15 --retry 2)
  status=$(curl "${curl_opts[@]}" --max-time 45 --output "$stage/site.sha256" --write-out '%{http_code}' "$url/site.sha256")
  # Actions publishes each immutable revision only after the release checks pass.
  [[ "$status" != 404 ]] || exit 0
  [[ "$status" == 200 ]] && grep -Eq '^[a-f0-9]{64}  site\.cms$' "$stage/site.sha256" || exit 1
  [[ $(wc -l < "$stage/site.sha256") == 1 ]] || exit 1
  echo "$(date -u +%FT%TZ) Fetching $sha"
  curl "${curl_opts[@]}" --fail --max-time 600 --output "$stage/site.cms" "$url/site.cms"
  (cd "$stage" && sha256sum -c site.sha256)
  openssl cms -decrypt -binary -inform DER -in "$stage/site.cms" -recip "$root/bundle-cert.pem" -inkey "$root/bundle-key.pem" |
    tar -xzf - --no-same-owner -C "$stage"
  [[ $(cat "$stage/revision") == "$sha" ]]
  rm -f -- "$stage/site.cms" "$stage/site.sha256"
  node "$stage/test.cjs"
  node "$stage/check.cjs" --live
  touch "$stage/.cognitio-verified"
  mv -T "$stage" "$target"
  stage=$(mktemp -d "$root/releases/.install.XXXXXXXX")
else
  [[ -f "$target/.cognitio-verified" && $(cat "$target/revision") == "$sha" ]]
  node "$target/check.cjs" --live
fi

[[ $(branch_tip) == "$sha" && ! -e "$root/paused" ]] || exit 0
if [[ -n "$previous" ]]; then
  ln -s "$previous" "$stage/previous"
  mv -Tf "$stage/previous" "$root/previous"
fi
ln -s "$target" "$stage/current"
mv -Tf "$stage/current" "$root/current"
touch "$root/app/tmp/restart.txt"
echo "$(date -u +%FT%TZ) Active $sha"

# Discard only verified old CI output. Keep current and rollback releases.
for dir in "$root"/releases/*; do
  [[ -d "$dir" && ! -L "$dir" && -f "$dir/.cognitio-verified" && -f "$dir/revision" ]] || continue
  [[ "$dir" != "$target" && "$dir" != "$previous" ]] || continue
  key=$(basename "$dir")
  [[ $key =~ ^[0-9a-f]{40}$ && "$key" == "$(cat "$dir/revision")" ]] || continue
  if [[ -n $(find "$dir" -maxdepth 0 -mtime +1 -print) ]]; then rm -rf -- "$dir"; fi
done
