p='src/boss/film/shots.ts'; s=open(p).read()
a="roll?: number; at?: readonly [number, number]; out?: readonly string[] }"
assert s.count(a)==1; s=s.replace(a,"roll?: number; at?: readonly [number, number]; out?: readonly string[]; ease?: readonly [number, number] }")
a="so that 0 is behind the subject and 180 is before it."
assert s.count(a)==1; s=s.replace(a,a+" `ease`: the row moves as the given stretch of one smooth move that starts and ends at rest, 0 its start and 1 its end, so that two rows in a line make one move.")
a="  const k = Math.min(1, Math.max(0, (at - r.from) / (r.until - r.from)))\n"
assert s.count(a)==1; s=s.replace(a,"  const k = eased(r.a.ease, Math.min(1, Math.max(0, (at - r.from) / (r.until - r.from))))\n")
a="export const sceneRow ="
assert s.count(a)==1; s=s.replace(a,"const smooth = (x: number): number => x * x * (3 - 2 * x)\nconst eased = (e: readonly [number, number] | undefined, t: number): number => (e ? (smooth(e[0] + (e[1] - e[0]) * t) - smooth(e[0])) / (smooth(e[1]) - smooth(e[0])) : t)\n\n"+a)
open(p,'w').write(s)
