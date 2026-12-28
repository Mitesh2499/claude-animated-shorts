# Picture of a page without opening a window:  OUT=<folder> P=index.html W=1240 H=1540 bash shot.sh <name> "state=flute&t=3&shot=1"
: ${OUT:?set OUT to a folder}; HERE=$(cd "$(dirname "$0")" && pwd -W)
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --hide-scrollbars --user-data-dir="$OUT/prof_$1" --window-size=${W:-1240},${H:-1540} --virtual-time-budget=${T:-4000} --screenshot="$OUT/$1.png" "file:///$HERE/${P:-index.html}#$2" 2>/dev/null
