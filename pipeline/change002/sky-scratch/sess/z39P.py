import sys
p=sys.argv[1]+'/src/arena/beyond.ts'; s=open(p).read()
a="export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false, figure: readonly Seen[] = []): { turn: number; high: number } | null {"; assert s.count(a)==1
s=s.replace(a,"export function framed(lens: Lens, at: { x: number; y: number; z: number }, view: BossView, body: boolean, n: number, near = false, figure: readonly Seen[] = [], lean = 0): { turn: number; high: number } | null {")
a="  const path = channelOf(n, fx, fy, at.z, turn, lo)\n  for (const line of [path.main, ...path.forks]) for (let i = 0; i < line.length - 1; i++) for (let j = 0; j <= s.fine; j++) {"; assert s.count(a)==1
s=s.replace(a,"  const path = channelOf(n, fx, fy, at.z, turn + lean, lo)\n  for (const line of [path.main, ...path.forks]) for (let i = 0; i < line.length - 1; i++) for (let j = 0; j <= s.fine; j++) {")
a="      const run = framed(lens, at, view, body, n, false, lived)\n"; assert s.count(a)==1
s=s.replace(a,"      const run = framed(lens, at, view, body, n, false, lived, lone ? lone.lean : 0)\n")
open(p,'w').write(s)
