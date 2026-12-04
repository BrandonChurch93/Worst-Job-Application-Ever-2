#!/bin/sh
cd /tmp/fgt && git apply -R /tmp/patches/arena-seen-pools-on-7b4c3150.patch && git apply /tmp/patches/fgt-all-on-7b4c3150.diff && echo "fgt: both patches IN" && git status --short
