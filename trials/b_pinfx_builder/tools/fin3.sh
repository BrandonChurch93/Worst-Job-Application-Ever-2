cd /home/user/workspace/clean
while kill -0 27658 2>/dev/null; do sleep 5; done
cp out/work/pinfx/finOn/6914.png ../fin/on_6914.png; cp out/work/pinfx/finOn/6914.json ../fin/on_6914.json; echo "on 6914 copied $(date -u +%H:%M:%SZ) $(grep PROBLEMS ../fin.log | cut -c1-200)"
bash ../tmp/fin2.sh off:6914
