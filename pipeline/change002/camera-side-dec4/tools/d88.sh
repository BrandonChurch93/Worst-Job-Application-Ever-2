cd /tmp/k1/join5
node tools/scene-frames.mjs --scene fight --film-frames 12562,12600 --out /tmp/k1/st88a || exit 2
cd /tmp/k1 && python3 tk1.py 1770 490 -152 26 150 400 6 > /tmp/k1/tk88b.txt 2>&1 || exit 3
cd /tmp/k1/join5
node tools/scene-frames.mjs --scene fight --film-frames 12562,12600 --out /tmp/k1/st88b || exit 4
