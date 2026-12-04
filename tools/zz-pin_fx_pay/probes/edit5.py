p='src/scenes/pinball/kit/fx-pay.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, (s.count(a), a[:80])
    s=s.replace(a,b)
i=s.index("// ---------------------------------------------------------------------------------------------------------------------------------------------------\n// GOLD LIGHT")
s=s[:i]+'''// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE PIPE'S COINS (shot 5.6). THIS PART CAME IN ONE COMMIT OF ITS OWN AND CAN BE TAKEN BACK ALONE: with that commit taken back nothing else changes.

// The coins behind him in the pipe: a small flock that keeps inside the pipe; `clean`: the frames before `out` in which there is none (he is clean
// at the cut); `thin`: the frames over which they thin out before that.
const PIPE = { count: 16, lag: [0.75, 3.4], round: 24, wide: 0.26, under: 0, clean: 6, thin: 8, ramp: 3 }
/** THE PIPE'S COINS (shot 5.6): from `shot5.6` coins fall BEHIND him in the pipe, never before him and never over him, and there is none in the last
 *  6 frames before `out`. Call it on every frame; outside those frames it draws nothing. `n`: the scene's frame; `ball`: his place on it (his foot,
 *  as the take gives it); `was`: his place on the frame before. */
export function pipeCoins(out: DrawList, a: { n: number; ball: Place; was: Place }): void {
  if (!has('shot5.6') || !has('out')) return
  const from = frameOf('shot5.6')
  const last = frameOf('out') - PIPE.clean
  if (a.n < from || a.n >= last) return
  flock(out, 'pipe', a.n, a.ball, a.was, Math.min((a.n - from + 1) / PIPE.ramp, (last - a.n) / PIPE.thin), PIPE)
}

'''+s[i:]
open(p,'w').write(s)
