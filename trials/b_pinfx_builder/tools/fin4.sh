cd /home/user/workspace/clean
while kill -0 31773 2>/dev/null; do sleep 5; done
cp out/work/pinfx/finOn/6912.png ../fin/on_6912.png; cp out/work/pinfx/finOn/6912.json ../fin/on_6912.json; echo "on 6912 copied $(date -u +%H:%M:%SZ) $(grep PROBLEMS ../fin.log | cut -c1-200)"
bash ../tmp/fin2.sh off:6912
