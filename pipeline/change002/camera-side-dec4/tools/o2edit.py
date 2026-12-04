p = '/home/user/workspace/wja/src/boss/film/screen.ts'
s = open(p).read()
a = "  const key = `${run}:${step}`\n"
assert s.count(a) == 1
s = s.replace(a, a + "  ;(globalThis as unknown as { __rows?: unknown[] | null }).__rows?.push([filmFrameNow(), run, step, pose ? [...pose.eye, ...pose.target, pose.fov] : null])\n")
open(p, 'w').write(s)
