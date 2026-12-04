cd /home/user/workspace/wjae
cp /tmp/fx.soft.ts src/table/real/lights/fx.ts
node pipeline/change002/pinball-frames.mjs --at 20.80,20.8167,20.8333,20.85,20.8667,20.8833,20.90,20.9167,20.9333,20.95,20.9667,20.9833,21.6167,21.65 --format hd --name soft --tiles /tmp/hd6
echo "soft done $?"
cp /tmp/fx.variant.ts src/table/real/lights/fx.ts
node pipeline/change002/pinball-frames.mjs --at 20.90,21.6167,21.65 --format hd --name thin --tiles /tmp/hd7
echo "thin done $?"
cp /tmp/fx.soft.ts src/table/real/lights/fx.ts
