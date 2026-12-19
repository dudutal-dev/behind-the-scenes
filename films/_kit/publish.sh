#!/bin/sh
# מעתיק סרט גמור לאפליקציה: videos/<vid>.mp4 (דחוס ל-crf 26, faststart) ו-videos/<vid>.jpg מהפוסטר.
# usage: sh films/_kit/publish.sh films/<name> <vid>     (למשל fridge-sketch)
set -e
D=$(cd "$1" && pwd); N=$(basename "$D"); ROOT=$(cd "$(dirname "$0")/../.." && pwd)
ffmpeg -v error -y -i "$D/$N.mp4" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k "$ROOT/videos/$2.mp4"
ffmpeg -v error -y -i "$D/poster.jpg" -q:v 4 "$ROOT/videos/$2.jpg"
ls -la "$ROOT/videos/$2.mp4" "$ROOT/videos/$2.jpg"
