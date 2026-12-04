# round 6, sixth try: "the side he came from" is where he was a set length of his way ago (not a set time ago), so it does not swing as the film slows. Applies to the p_sp25 state.
import sys
T=sys.argv[1]
L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
old="          along(path, j / TRACK.hz + 2 / TRACK.hz + (RIDE.slowBack - 2 / TRACK.hz) * sj, B)\n"
new='''          // Where he was RIDE.slowBody.back balls of his way before that (two film frames before it at least): a length, not a time, so the side he came from does not swing round as the film slows.
          let i = j + 2
          while (i < TRACK.points - 2 && far[i]! - far[j]! < RIDE.slowBody.back * BALL) i++
          const step = far[i]! - far[i - 1]!
          const fi = i > j + 2 && step > 0 ? i - Math.min(1, Math.max(0, (far[i]! - far[j]! - RIDE.slowBody.back * BALL) / step)) : i
          along(path, fi / TRACK.hz, B)
'''
assert s.count(old)==1
s=s.replace(old,new)
open(L,'w').write(s)
P=T+'/src/table/pinfx.ts'; c=open(P).read()
a="past: 10, mean: 6,"
assert c.count(a)==1
open(P,'w').write(c.replace(a,"past: 10, mean: 3, back: 2.5,"))
print('p_sp26 applied to',T)
