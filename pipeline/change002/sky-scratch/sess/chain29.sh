cd /tmp/sess
PATCHES="it8.py sqP.py" TAG=sa FORMAT=preview CUT=4000 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py sqP.py" TAG=sb FORMAT=preview CUT=4000 FRAMES="7648 8400" bash jobU.sh
