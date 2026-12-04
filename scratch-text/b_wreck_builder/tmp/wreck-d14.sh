# d14: a chunk of the strip of every tenth frame, heat ON (heat-s): args: out-folder frames
bash /tmp/wreck-xh.sh $1 $2
TZ=America/Boise date +"ended %I:%M %p MT"
echo "D14 DONE"
