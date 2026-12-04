cd /home/user/workspace/wjae
for t in 0 0.1 0.2 0.3 0.4 0.5 0.6 0.7 0.8 0.9 1 1.1 1.2 1.3 1.4 1.5; do
  sed -i "s/turn: [0-9.]*/turn: $t/" src/pages/step3/storm.ts
  node pipeline/change002/pinball-events.mjs > /dev/null 2>&1
  python3 /tmp/seed.py $t
done
echo "exit 0"
