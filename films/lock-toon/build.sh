#!/bin/sh
# בונה את הדוגמית מאפס: אירועים → תמונה → פסקול → מאסטר → פוסטר.
# הקולות כבר שמורים ב-voice/. להקלטה מחדש: python tools/tts.py && python tools/stt_check.py lines.json voice
# (דורש גישה ל-api.elevenlabs.io). דורש ffmpeg 7 ומעלה.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/lock-toon.mp4" 24 0
node core/render/still.mjs "$HERE" 1.2 --size 1080x1920 --out "$HERE/out"
cp "$HERE/out/t_1.2.jpg" "$HERE/poster.jpg"
