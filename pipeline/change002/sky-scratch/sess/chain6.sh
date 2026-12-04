W="g10=G:3:0.08:220:45.72,g11=G:4:0.06:220:45.72"
PATCHES="conG.py" TAG=c WAYS="$W" CUT=160 FRAMES="10340" bash /tmp/sess/jobU.sh
PATCHES="nearlens.py conG.py" TAG=n WAYS="$W" CUT=160 FRAMES="10340" bash /tmp/sess/jobU.sh
PATCHES="nearlens.py conG.py" TAG=n WAYS="old,off,g10=G:3:0.08:220:45.72" CUT=160 FRAMES="10390" bash /tmp/sess/jobU.sh
PATCHES="nearlens.py paint.py" TAG=n WAYS=m CUT=160 FRAMES="10390" bash /tmp/sess/jobT.sh
