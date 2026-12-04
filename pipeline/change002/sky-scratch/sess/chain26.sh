cd /tmp/sess
PATCHES="it8.py trP.py" TAG=sa WAYS="n=none,t=notrail,g=nogold,u=trailtop,b=trailbot" FORMAT=preview CUT=600 FRAMES="8400" bash jobU.sh
echo ======
PATCHES="it8.py trP.py" TAG=sb WAYS="n=none,t=notrail,g=nogold,u=trailtop,b=trailbot" FORMAT=preview CUT=600 FRAMES="7648 8400" bash jobU.sh
