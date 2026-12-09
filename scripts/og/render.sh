#!/bin/sh
# Renders the share thumbnails docs/img/og-zh.png and docs/img/og-en.png (1200x630) with headless Chrome.
set -e
cd "$(dirname "$0")/../.."
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
for lang in zh en; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=1200,630 --virtual-time-budget=5000 --allow-file-access-from-files \
    --screenshot="$PWD/docs/img/og-$lang.png" "file://$PWD/scripts/og/og.html?lang=$lang" 2>/dev/null
done
ls -l docs/img/og-*.png
