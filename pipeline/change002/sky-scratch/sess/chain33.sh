cd /tmp/sess
PATCHES="it8.py kcP.py" TAG=ma WAYS="d=day" FORMAT=preview CUT=60 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py kcP.py" TAG=mb WAYS="d=day" FORMAT=preview CUT=60 FRAMES="8700 8400" bash jobU.sh
echo ======
PATCHES="it8.py kcP.py" TAG=mc WAYS="d=day" FORMAT=preview CUT=60 FRAMES="7279 8400" bash jobU.sh
rm -f /tmp/sess/K/m?d-f8700.png /tmp/sess/K/m?d-f7279.png
