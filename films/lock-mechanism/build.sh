#!/bin/sh
# בונה את הסרטון מאפס: כתוביות → אירועים → תמונה → פסקול → מאסטר → פוסטר.
# הקריינות כבר שמורה ב-voice/. להקלטה מחדש: python3 tools/tts.py lines.json voice && python3 tools/stt_check.py lines.json voice
# (דורש גישה ל-api.elevenlabs.io; המפתח מוזרק מהסביבה או נקרא מ-XI_API_KEY). דורש ffmpeg 7 ומעלה.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
python3 "$HERE/tools/cues.py" > /dev/null
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/lock-mechanism.mp4" 24 0
node core/render/still.mjs "$HERE" 27 --size 1080x1920 --out "$HERE/out"
cp "$HERE/out/t_27.jpg" "$HERE/poster.jpg"
