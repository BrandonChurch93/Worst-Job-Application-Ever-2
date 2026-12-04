cd /tmp/sess
PATCHES="it8.py" TAG=r1 FORMAT=preview CUT=100 FRAMES="8400 7648 8400" bash jobU.sh
echo ======
PATCHES="it8.py" TAG=r2 FORMAT=preview CUT=100 FRAMES="8700 8400" bash jobU.sh
echo ======
PATCHES="it8.py" TAG=r3 FORMAT=preview CUT=100 FRAMES="7279 8400" bash jobU.sh
echo ======
PATCHES="it8.py" TAG=r4 FORMAT=preview CUT=100 FRAMES="8399 8400" bash jobU.sh
rm -f /tmp/sess/K/r?A-f7648.png /tmp/sess/K/r?A-f8700.png /tmp/sess/K/r?A-f7279.png /tmp/sess/K/r?A-f8399.png
