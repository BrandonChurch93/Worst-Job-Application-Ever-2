set -e
cd /home/user/workspace/repo
node -e "
const fs=require('fs');const cur=JSON.parse(fs.readFileSync('src/film-order.json','utf8'));const th=JSON.parse(fs.readFileSync('tools/scenes/thursday.json','utf8'));
const o={...th}; if(cur.scenes!==undefined) o.scenes=cur.scenes; fs.writeFileSync('src/film-order.json',JSON.stringify(o,null,2)+'\n')"
rm -rf /tmp/proof; node scratch-frames.mjs --frames 4746 --out /tmp/proof --format preview --tier draft >/tmp/proof.log 2>&1 || echo DRAWFAIL
git checkout -- src/film-order.json
sha256sum /tmp/proof/*.png /tmp/first/f004746.png
git status --short
