# node studio/film.mjs run <film folder> scripts/finish.sh <name>    video + mix -> out/<name>.mp4, then QA
FF=$STUDIO/../node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe
$FF -v error -y -i out/video.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart out/$1.mp4 && py -3.10 -I "$STUDIO/../templates/_shared/reel_qa.py" out/$1.mp4 --expect 57.33 --every 3
