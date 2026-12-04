# pr.sh TREE : the ball's place on the picture over the street shot
timeout 300 node /tmp/proj.mjs $1 6586 6666 2>&1 | grep -E "^6[56][0-9][0-9]" | awk 'NR<=6 || NR%3==0' | cut -c1-52
