for f in /tmp/s197-*-D7.png; do [ -f "$f" ] && mv $f ${f%-D7.png}-On.png; done
echo "$(date -u +%H:%M:%SZ) D7 renamed to On: $(ls /tmp/s197-*-On.png | wc -l)" >> /tmp/smk.state
