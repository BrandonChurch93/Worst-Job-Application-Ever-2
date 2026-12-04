# the wreck helper: 10106 with the heat (g11) and without it (o2), one after the other
bash /tmp/wreck-xh.sh g11 10106; bash /tmp/wreck-xo.sh o2 10106
echo "ALL DONE $(TZ=America/Boise date +'%I:%M %p MT')"
