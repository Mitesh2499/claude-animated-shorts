# bash scripts/make.sh [stills|final]     pack -> voices -> song -> 24 test frames (stop and look), then: final
set -e
if [ "$1" != final ]; then
  py -3.10 scripts/check_pack.py --online; py -3.10 audio/voices.py; py -3.10 audio/song.py; node node_modules/typescript/bin/tsc -p .
  rm -rf out/stills; node scripts/stills.mjs out/stills 0,120,200,240,283,326,370,412,455,498,560,650,755,798,841,884,927,970,1013,1054,1100,1140,1225,1345,1445,1530,1600,1690 .3
  py -3.10 scripts/sheet.py out/stills out/stills.png 10; echo "look at out/stills.png, then: bash scripts/make.sh final"
else node scripts/render.mjs out/video.mp4; bash scripts/finish.sh final; fi
