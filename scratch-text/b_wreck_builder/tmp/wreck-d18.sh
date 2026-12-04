# d18: waits for d17, then the last chunk of the strip (heat ON)
until grep -q "D17 DONE" /tmp/wreck-d17.log; do sleep 5; done
bash /tmp/wreck-xh.sh g20 10320,10330,10340,10350,10360,10370,10380
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D18 DONE"
