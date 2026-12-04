#!/bin/bash
cd /home/user/workspace/wjae
F=pipeline/change002/pinball-frames.mjs
date -u
node $F --at 21.6167,21.6333,21.65 --name shock --format hd --tiles /tmp/hd-shock7; echo "shock hd done $?"
node $F --at 21.60,21.6167,21.6333,21.65,21.6667,21.6833,21.70,21.7167 --name shock --format preview --tier review --tiles /tmp/pv-shock2; echo "shock pv done $?"
node $F --at 0,0.2,0.4,0.6,0.8,0.9833,41,41.2,41.4,41.6,41.8,41.9833 --name px --format preview --tiles /tmp/px-f; echo "px done $?"
date -u
