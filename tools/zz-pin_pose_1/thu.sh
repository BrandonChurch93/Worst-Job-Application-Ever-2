cd /home/user/workspace/wjae
git stash push -q src/pages/step3/index.ts
cp /tmp/film-order.thursday.json src/film-order.json
npx vite build >/tmp/thu-build.log 2>&1
rm -rf /tmp/thu; node scratch-frames.mjs --frames 5334 --out /tmp/thu --format preview --tier draft >/tmp/thu-draw.log 2>&1
sha256sum /tmp/thu/f005334.png > /tmp/thu.sha
git checkout -q src/film-order.json
git stash pop -q
echo done >> /tmp/thu.sha
