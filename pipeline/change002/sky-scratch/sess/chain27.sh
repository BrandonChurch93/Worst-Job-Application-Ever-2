cd /tmp/sess
PATCHES="it8.py byZ.py" TAG=sa WAYS="n=none,a=h:1.0.0,r=h:1.0.1,b=h:1.0.0.0,e=h:1.0.0.1,p=h:1.0.0.2,g=h:1.0.0.3" FORMAT=preview CUT=100 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py byZ.py" TAG=sb WAYS="n=none,a=h:1.0.0,r=h:1.0.1,b=h:1.0.0.0,e=h:1.0.0.1,p=h:1.0.0.2,g=h:1.0.0.3" FORMAT=preview CUT=100 FRAMES="7648 8400" bash jobU.sh
rm -f /tmp/sess/K/sb?-f7648.png
