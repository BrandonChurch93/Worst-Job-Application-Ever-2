#!/bin/sh
cd /tmp/fgt && git apply -R /tmp/patches/fgt-all-on-7b4c3150.diff && echo "fgt: both patches OUT" && git status --short
