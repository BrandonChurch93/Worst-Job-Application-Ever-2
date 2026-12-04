cd /tmp/sess
PATCHES="it8.py byZ.py" TAG=ua WAYS="t=ls:+0.0+1+1.0+1.1+1.2+1.3+1.4+1.5" FORMAT=preview CUT=6000 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py byZ.py" TAG=ub WAYS="t=ls:+0.0+1+1.0+1.1+1.2+1.3+1.4+1.5" FORMAT=preview CUT=6000 FRAMES="7648 8400" bash jobU.sh
