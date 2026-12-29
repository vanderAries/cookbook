#!/usr/bin/env bash
# Full-page screenshot of a built page in headless Chrome.
# Usage: tools/shot.sh <page> <name> [width,height]
#   e.g. tools/shot.sh dist-demo/index.html home 1440,2200
# Output: tools/out/<name>.png
# Headless Chrome cannot go below ~500 px wide, so narrower pages are rendered in an iframe.
set -euo pipefail
cd "$(dirname "$0")/.."
page=${1:?usage: tools/shot.sh <page> <name> [width,height]}
name=${2:?usage: tools/shot.sh <page> <name> [width,height]}
size=${3:-1440,2200}
CHROME=${CHROME:-"/c/Program Files/Google/Chrome/Application/chrome.exe"}
root=$(pwd -W 2>/dev/null || pwd)
mkdir -p tools/out

url="file:///$root/$page"
if [ "${size%,*}" -lt 500 ]; then
  printf '<body style="margin:0"><iframe src="%s" style="border:0;width:%spx;height:%spx"></iframe>' \
    "$url" "${size%,*}" "${size#*,}" > tools/out/frame.html
  url="file:///$root/tools/out/frame.html"
fi

"$CHROME" --headless=new --hide-scrollbars --window-size="$size" --virtual-time-budget=3000 \
  --screenshot="$root/tools/out/$name.png" "$url" >/dev/null 2>&1
echo "$root/tools/out/$name.png"
