#!/bin/bash
# draft of the stand in clean with the consts as they are; usage: d177.sh NAME
cd /home/user/workspace/clean
node pipeline/change002/pinfx-dbg.mjs --event drain --frames 6914 --format hd --columns 1 --keep --name $1 >../d177.log 2>&1
cp out/work/pinfx/$1/6914.png ../fin/on_6914$1.png; ln -sf off_6914.png ../fin/off_6914$1.png
cd ..; grep -a "PROBLEMS" d177.log | cut -c1-60
python3 tmp/ymeas.py fin/on_6914$1.png fin/off_6914.png
python3 tmp/hmeas.py 6914$1 958 547 222 | sed -n 2,5p
