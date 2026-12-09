#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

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

# Restore the known-good Gemini REST request patch, then apply quota-aware routing.
base64 -d patch-gemini.cjs.gz.b64 > /tmp/patch-gemini.cjs.gz
gzip -dc /tmp/patch-gemini.cjs.gz > patch-gemini.cjs
node --check patch-gemini.cjs
node patch-gemini.cjs
node --check patch-quota.cjs
node patch-quota.cjs
node patch-two-stage.cjs

test -s public/index.html
test -s public/app.js
node --check public/app.js
printf 'MUNPilot archive verified; Gemini API and quota patches applied.\n'
