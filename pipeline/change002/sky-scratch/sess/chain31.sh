cd /tmp/sess
PATCHES="it8.py dbP.py" TAG=ga WAYS="n=none,a=dbg1,b=dbg2,c=dbg3,d=dbg4" FORMAT=preview CUT=100 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py dbP.py" TAG=gb WAYS="n=none,a=dbg1,b=dbg2,c=dbg3,d=dbg4" FORMAT=preview CUT=100 FRAMES="7648 8400" bash jobU.sh
rm -f /tmp/sess/K/gb?-f7648.png
