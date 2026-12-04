cd /tmp/sess
PATCHES="gaP.py" TAG=px FORMAT=preview CUT=60 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="gaP.py" TAG=py FORMAT=preview CUT=60 FRAMES="7648 8400" bash jobU.sh
echo ======
PATCHES="" TAG=pz FORMAT=preview CUT=60 FRAMES="7279 8400" bash jobU.sh
echo ======
PATCHES="" TAG=pw FORMAT=preview CUT=60 FRAMES="8400" bash jobU.sh
rm -f /tmp/sess/K/p?A-f7648.png /tmp/sess/K/p?A-f7279.png
