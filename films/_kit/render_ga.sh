#!/bin/sh
# ga.sh wait <run> | get <run> <outdir>   (waits for a render run; downloads all its frame artifacts, read-only)
R=repos/dudutal-dev/behind-the-scenes
[ $1 = wait ] && while :; do s=$(gh api $R/actions/runs/$2 --jq '.status+" "+(.conclusion//"")'); case "$s" in completed*) echo "$s"; exit 0;; esac; sleep 15; done
[ $1 = get ] && { mkdir -p $3; T=$(mktemp -d); gh api "$R/actions/runs/$2/artifacts?per_page=100" --jq '.artifacts[]|"\(.id) \(.name)"' | while read id n; do gh api $R/actions/artifacts/$id/zip > $T/$n.zip 2>$T/err && unzip -o -q $T/$n.zip -d $3 || echo "FAILED $n $(grep -o "https://[^/]*" $T/err | head -1)"; done; rm -rf $T; ls $3 | grep -c '^f_'; }
