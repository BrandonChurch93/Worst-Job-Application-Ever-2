cd /tmp/cc_w7
python3 - <<'P'
p='/tmp/cc_w7/src/film-order.json'; s=open(p).read()
a='"decisionWait": {\n    "on": false'; assert s.count(a)==1
open(p,'w').write(s.replace(a,'"decisionWait": {\n    "on": true'))
P
node tools/cut.mjs > /tmp/sess/ton-cutwrite.log 2>&1; echo "CUT WRITE turn on EXIT $?"; tail -2 /tmp/sess/ton-cutwrite.log | cut -c1-200
node tools/cut.mjs --check > /tmp/sess/ton-cut.log 2>&1; echo "CUT CHECK turn on EXIT $?"; tail -4 /tmp/sess/ton-cut.log | cut -c1-200
cp cut/CUTLIST.json /tmp/sess/cut-on-CUTLIST.json; rg "decision" cut/CUES.md | head -4
node pipeline/change002/shell-film-captions.mjs --no-holes --name on68 > /tmp/sess/ton-cap.log 2>&1; echo "CAPTIONS no-holes on EXIT $?"; tail -2 /tmp/sess/ton-cap.log | cut -c1-200
ls out/work/captions-on68/*.json
