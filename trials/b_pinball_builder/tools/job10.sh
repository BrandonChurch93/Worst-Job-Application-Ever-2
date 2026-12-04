cd /home/user/workspace/wjae
rm -rf /tmp/l10a /tmp/l10b
cp src/pages/step3/finale.ts /tmp/finale.ts.A
sed -i 's|dim: 8, lamp: 0.4 }|dim: 8, lamp: 0.55 }|' src/pages/step3/finale.ts; grep -c "lamp: 0.55 }" src/pages/step3/finale.ts
node pipeline/change002/pinball-frames.mjs --at 35.8501 --format hd --tier review --name g --tiles /tmp/l10a | tail -1; echo "A render exit ${PIPESTATUS[0]}"
sed -i 's|dim: 8, lamp: 0.55 }|dim: 8, lamp: 0.35 }|' src/pages/step3/finale.ts; grep -c "lamp: 0.35 }" src/pages/step3/finale.ts
node pipeline/change002/pinball-frames.mjs --at 35.8501 --format hd --tier review --name g --tiles /tmp/l10b | tail -1; echo "B render exit ${PIPESTATUS[0]}"
cp /tmp/finale.ts.A src/pages/step3/finale.ts
grep -o "lamp: [0-9.]* }" src/pages/step3/finale.ts
