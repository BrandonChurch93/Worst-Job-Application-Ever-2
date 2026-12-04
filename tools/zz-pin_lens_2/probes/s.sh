#!/bin/sh
# usage: s.sh 'JSON' [grep pattern]
KSET="$1" node /home/user/workspace/probe/click.mjs new -q | rg "${2:-least height|barred|sign whole.*(16|20|24) pix|best|struck|plate|flipper in|off the line|out of}" | cut -c1-200
