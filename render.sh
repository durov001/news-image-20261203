#!/bin/sh
# Render repo/poster.html to repo/entry.png (1024x1024) with headless Chromium.
# No network; local file only.
set -e
cd "$(dirname "$0")"
CHROME="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
if [ ! -x "$CHROME" ]; then
  CHROME="$HOME/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell"
fi
"$CHROME" --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
  --force-device-scale-factor=1 \
  --screenshot="$PWD/entry.png" --window-size=1024,1024 \
  "file://$PWD/poster.html"
python3 - "$PWD/entry.png" <<'EOF'
import sys, struct
p = sys.argv[1]
with open(p, 'rb') as f:
    head = f.read(33)
assert head[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG'
w, h = struct.unpack('>II', head[16:24])
import os
print(f'entry.png: {os.path.getsize(p)} bytes, {w}x{h}')
assert w == 1024 and h == 1024, f'expected 1024x1024, got {w}x{h}'
assert os.path.getsize(p) <= 1048576, 'over 1 MiB'
print('OK: 1024x1024, under 1 MiB')
EOF
