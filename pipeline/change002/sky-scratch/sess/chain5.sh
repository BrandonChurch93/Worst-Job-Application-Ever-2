W="g7=G:1.2:0.15:170:45.72,g8=G:2:0.15:170:45.72,g9=G:2:0.1:260:45.72"
PATCHES="conG.py" TAG=c WAYS="$W" CUT=160 FRAMES="10340" bash /tmp/sess/jobU.sh
PATCHES="nearlens.py conG.py" TAG=n WAYS="$W" CUT=160 FRAMES="10340" bash /tmp/sess/jobU.sh
