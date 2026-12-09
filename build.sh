#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
cat munpilot-source.part-* | tr -d '\n' | base64 -d > /tmp/munpilot-source.zip
mkdir -p public
unzip -q -o /tmp/munpilot-source.zip index.html app.js -d public
node --check public/app.js
test -s public/index.html
printf 'MUNPilot built successfully.\n'
