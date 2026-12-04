cd /tmp/sess
PATCHES="" TAG=h WAYS="b=old" FORMAT=hd CUT=160 FRAMES="7500 7646 7656 7680 7700" bash jobU.sh
PATCHES="it8.py" TAG=h WAYS="d=old" FORMAT=hd CUT=160 FRAMES="7646 7656" bash jobU.sh
PATCHES="it8.py capV.py" TAG=h WAYS="v=old" FORMAT=hd CUT=160 FRAMES="7646 7656 7665 7680 7700 10300" bash jobU.sh
PATCHES="it8.py" TAG=h WAYS="d=old" FORMAT=hd CUT=160 FRAMES="10300" bash jobU.sh
