#!/bin/sh
cd /tmp/c8s-hb && git apply "/tmp/patches/arena-seen-pools-port-on-11ed25c9+cb.diff" && echo "c8s-hb: port IN" && git status --short | grep -v "^M  \|^A  \|^D  \|^R  "
