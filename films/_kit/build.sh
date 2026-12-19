#!/bin/sh
# בונה סרט של הסדרה מאפס: סדר זמנים → אירועים → תמונה → פסקול → מאסטר → פוסטר.
# usage: sh films/_kit/build.sh films/<name> [poster second]
# הקולות שמורים ב-<name>/voice. הקלטה מחדש: python films/_kit/tts.py films/<name> && python films/_kit/stt_check.py films/<name>
# דורש את ספריית Lemo-Opuscar (LIB) ו-ffmpeg 7 ומעלה.
set -e
KIT=$(cd "$(dirname "$0")" && pwd)
HERE=$(cd "$1" && pwd); NAME=$(basename "$HERE"); PT=${2:-1.5}
LIB=${LIB:-/root/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
"$PY" "$KIT/timeline.py" "$HERE" > /dev/null
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
"$PY" "$KIT/mix.py" "$HERE"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$NAME.mp4" 24 0
node core/render/still.mjs "$HERE" "$PT" --size 1080x1920 --out "$HERE/out"
cp "$HERE/out/t_$PT.jpg" "$HERE/poster.jpg"
