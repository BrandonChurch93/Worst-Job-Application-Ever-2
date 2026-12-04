cd /home/user/workspace/wjae
rm -rf /tmp/s7a /tmp/s7b
node pipeline/change002/pinball-frames.mjs --at 23.5835,23.6335,23.6835 --format hd --tier review --name g --tiles /tmp/s7a | tail -1; echo "A render exit ${PIPESTATUS[0]}"
cp src/table/spark.ts /tmp/spark.ts.A
sed -i 's|chip: 3 / 1080|chip: 99 / 1080|' src/table/spark.ts; grep -c "chip: 99 / 1080" src/table/spark.ts
node pipeline/change002/pinball-frames.mjs --at 23.5835,23.6335,23.6835 --format hd --tier review --name g --tiles /tmp/s7b | tail -1; echo "B render exit ${PIPESTATUS[0]}"
cp /tmp/spark.ts.A src/table/spark.ts
