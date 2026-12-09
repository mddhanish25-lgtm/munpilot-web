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

# Apply the checked-in Gemini patcher so model and request fixes are versioned.
node --check patch-gemini.cjs
node patch-gemini.cjs

test -s public/index.html
test -s public/app.js
node --check public/app.js
printf 'MUNPilot archive verified; Gemini generateContent patch applied.\n'
