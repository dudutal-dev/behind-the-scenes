#!/bin/sh
# assemble.sh <film dir> <out.mp4> [fps]   picture (overlay page over the frames) + out/mix.wav → film. Stops on any failure; never reuses an old picture.
set -e
F=$(cd "$1" && pwd); LIB=${LIB:-$HOME/lemo-opuscar}; FPS=${3:-24}; rm -f "$F/out/video.mp4" "$F/out/$2"
cd "$LIB"; node core/render/video.mjs "$F" --fps "$FPS" --size 1080x1920 --workers 4
[ -s "$F/out/video.mp4" ] || { echo "no picture was made"; exit 1; }
sh "$(ls mux.sh core/render/mux.sh core/*/mux.sh 2>/dev/null | head -1)" "$F/out/video.mp4" "$F/out/mix.wav" "$F/out/$2" "$FPS" 0
