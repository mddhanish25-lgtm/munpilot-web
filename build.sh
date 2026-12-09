#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# part-00 contains an oversized first transfer; only its first 3,000
# base64 characters belong to the archive. Parts 01-14 are exact-sized.
{
  head -c 3000 munpilot-source.part-00
  for i in $(seq -w 1 14); do
    cat "munpilot-source.part-$i"
  done
} | tr -d '\r\n' > /tmp/munpilot-source.b64

actual_size="$(wc -c < /tmp/munpilot-source.b64 | tr -d ' ')"
test "$actual_size" = "44596"

base64 -d /tmp/munpilot-source.b64 > /tmp/munpilot-source.zip
unzip -tq /tmp/munpilot-source.zip
mkdir -p public
unzip -q -o /tmp/munpilot-source.zip index.html app.js -d public
test -s public/index.html
test -s public/app.js
node --check public/app.js
printf 'MUNPilot archive verified and static site built.\n'
