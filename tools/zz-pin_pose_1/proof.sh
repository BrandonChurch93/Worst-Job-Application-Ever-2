cd /home/user/workspace/wjae
git stash push -q src/pages/step3/index.ts
cp /tmp/film-order.thursday.json src/film-order.json
npx vite build >/tmp/proof-build.log 2>&1
rm -rf /tmp/proof; node scratch-frames.mjs --frames 3600 --out /tmp/proof --format preview --tier draft >/tmp/proof-draw.log 2>&1
sha256sum /tmp/proof/f003600.png > /tmp/proof.sha
git checkout -q src/film-order.json
git stash pop -q
echo done >> /tmp/proof.sha
