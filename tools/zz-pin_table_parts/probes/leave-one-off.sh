#!/bin/sh
# Scratch probe (never wired, run only in a throwaway test tree): writes a copy of a table-parts kit file whose table draw call also drops
# from the picture's list every shape whose id matches a pattern, so that one light or mark can be left off one drawn picture and its part
# in the picture measured against the picture as laid. The copy is for a test tree only and is never committed.
#   sh leave-one-off.sh KIT_FILE 'PATTERN' OUT_FILE
sed "s#for (const shape of tableShapes({ ...partsAt(n), ...over }, light)) out.push(shape)#const keepPush = out.push.bind(out); (out as any).push = (...s: any[]) => keepPush(...s.filter((q) => !/$2/.test(q.id))); for (const shape of tableShapes({ ...partsAt(n), ...over }, light)) out.push(shape)#" "$1" > "$3"
