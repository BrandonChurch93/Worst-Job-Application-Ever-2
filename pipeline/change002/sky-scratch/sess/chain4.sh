W="g4=G:1.2:0.15:170,g5=G:2:0.15:170,g6=G:1.2:0.15:260"
PATCHES="conG.py" TAG=c WAYS="$W" CUT=160 FRAMES="10340" bash /tmp/sess/jobU.sh
PATCHES="nearlens.py conG.py" TAG=n WAYS="$W" CUT=160 FRAMES="10340" bash /tmp/sess/jobU.sh
