cd /tmp/sess
PATCHES="it8.py kcP.py" TAG=ka WAYS="n=none,l=live,d=day" FORMAT=preview CUT=400 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py kcP.py" TAG=kb WAYS="n=none,l=live,d=day" FORMAT=preview CUT=400 FRAMES="7648 8400" bash jobU.sh
rm -f /tmp/sess/K/kb?-f7648.png
