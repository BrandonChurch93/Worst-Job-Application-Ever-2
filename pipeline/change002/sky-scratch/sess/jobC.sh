cd /tmp/sess && R=/tmp/cc_d624aa47/ node ord8.mjs zc 9562 9563 9564; echo "CLEAN COPY DRAW EXIT $?"
rm -rf /tmp/cc_d624aa47
cd /tmp/sess && R=/tmp/p18/ node ord8.mjs zb 9562 7600; echo "NO MEND DRAW EXIT $?"
cd /tmp/p18 && python3 /tmp/sess/z38P.py /tmp/p18 && cd /tmp/sess && R=/tmp/p18/ node ord8.mjs zq 7600 9900 7600 9562 7600; echo "MEND DRAW EXIT $?"
cd /tmp/p18 && git checkout -- src && git status --short | wc -l
