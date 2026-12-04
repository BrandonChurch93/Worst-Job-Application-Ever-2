cd /tmp/sess
PATCHES="it8.py byX.py" TAG=t WAYS="k0=p:^0,k1=p:^1,k2=p:^2,k3=p:^3,k4=p:^4,k5=p:^5,k6=p:^6,k7=p:^7,k8=p:^8,k9=p:^9,k10=p:^10,k11=p:^11,k12=p:^12,k13=p:^13,k14=p:^14,k15=p:^15,k16=p:^16,k17=p:^17,k18=p:^18,k19=p:^19,k20=p:^20,k21=p:^21,k22=p:^22,k23=p:^23,k24=p:^24,k25=p:^25,k26=p:^26,k27=p:^27,k29=p:^29,k30=p:^30" FORMAT=preview CUT=200 FRAMES="7648" bash jobU.sh
python3 /tmp/sess/it8.py /tmp/p18 && WAYS="r=old" TIER=review FORMAT=hd R=/tmp/p18/ node kf6.mjs h 7650 > /tmp/sess/jobR.log 2>&1; rg "^FRAME" /tmp/sess/jobR.log
cd /tmp/p18 && git checkout -- src && git status --short | wc -l
