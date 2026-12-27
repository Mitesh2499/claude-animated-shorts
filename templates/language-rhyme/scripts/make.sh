# node studio/film.mjs run <film folder> scripts/make.sh [final]     pack -> voices -> song -> test frames (stop and look), then: final
set -e
F="node $STUDIO/film.mjs"
if [ "$1" != final ]; then
  $F run "$FILM" scripts/check_pack.py --online; $F run "$FILM" audio/voices.py; $F run "$FILM" audio/song.py; $F check "$FILM"
  $F stills "$FILM" 0,120,200,240,283,326,370,412,455,498,560,650,755,798,841,884,927,970,1013,1054,1100,1140,1225,1345,1445,1530,1600,1690 --scale .3
  $F run "$FILM" scripts/sheet.py out/test out/stills.png 10; echo "look at out/stills.png, then run make.sh final"
else $F video "$FILM" --to out/video.mp4; $F run "$FILM" scripts/finish.sh final; fi
