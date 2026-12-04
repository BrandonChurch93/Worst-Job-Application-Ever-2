#!/bin/bash
cd /home/user/workspace/wjae
F=pipeline/change002/pinball-frames.mjs
date -u
node $F --at 21.6167,21.6333,21.65 --name shock --format hd --tiles /tmp/hd-shock5; echo "shock hd done $?"
node $F --at 20.25,20.6333,20.85 --name heat --format hd --tiles /tmp/hd-heat2; echo "heat done $?"
node $F --at 20.90 --name band --format hd --tier review --tiles /tmp/hd-band2; echo "band done $?"
node $F --at 21.60,21.6167,21.6333,21.65,21.6667,21.6833,21.70,21.7167 --name shock --format preview --tier review --tiles /tmp/pv-shock; echo "shock pv done $?"
date -u
