[ $(df -BM --output=avail /home/user/workspace | tail -1 | tr -dc 0-9) -ge 850 ] || exit 75
cp /tmp/fo-join-tempo.json /tmp/s-slow/src/film-order.json
cd /tmp/s-slow && node pipeline/change002/pinball-played.mjs --at 5340,5345,5348,5349,5350,5351,5352,5353,5354,5355,5356,5357,5358,5359,5360,5361,5362,5363,5364,5365,5366,5367,5368,5369,5370,5371,5372,5373,5374,5400,5422,5430,5450,5500,5600,5700,5780,5845,5880,5896,6000,6150,6261,6262,3300,4300,4778 --tier draft --tiles /tmp/slow/on > /tmp/slow-on.log 2>&1
rm -rf /tmp/s-slow/dist; cp /tmp/fo-join.json /tmp/s-slow/src/film-order.json
node pipeline/change002/pinball-played.mjs --at 3300,3800,4300,4779,4800,4900,5100,5154,5300,5600,5880,6261 --tier draft --tiles /tmp/slow/off > /tmp/slow-off.log 2>&1
rm -rf /tmp/s-slow/dist; cp /tmp/fo-committed.json /tmp/s-slow/src/film-order.json
cp /tmp/fo-join.json /tmp/s-both/src/film-order.json
cd /tmp/s-both && node pipeline/change002/pinball-played.mjs --at 3300,3800,4300,4779,4800,4900,5100,5154,5300,5600,5880,6261,4778,5422,5430,5450,5500,5700,5780,5845,5896,6000,6150,6262 --tier draft --tiles /tmp/slow/base > /tmp/slow-base.log 2>&1
rm -rf /tmp/s-both/dist; cp /tmp/fo-committed.json /tmp/s-both/src/film-order.json
cd /tmp/s-t6l && node pipeline/change002/pinball-played.mjs --at 5700,5780,5845,5880,5896,6000,6150,6261 --tier draft --tiles /tmp/slow/tip > /tmp/slow-tip.log 2>&1
rm -rf /tmp/s-t6l/dist
