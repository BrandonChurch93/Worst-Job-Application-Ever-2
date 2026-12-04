cd /tmp/sess
PATCHES="glP.py" TAG=gl FORMAT=preview CUT=120 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="glP.py" TAG=gm FORMAT=preview CUT=120 FRAMES="7279" bash jobU.sh
rm -f /tmp/sess/K/glA-f*.png /tmp/sess/K/gmA-f*.png
