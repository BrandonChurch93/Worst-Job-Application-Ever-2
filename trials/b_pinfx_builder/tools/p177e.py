L='clean/src/table/real/lights/pinfx.ts'; C='clean/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(src,old,new,cnt=1):
    assert src.count(old)==cnt,(src.count(old),old[:80])
    return src.replace(old,new)
c=rep(c,"[-0.02, 0.1, 0.57, 0.28, -0.2, 0, 0.93]","[-0.02, 0.1, 0.66, 0.29, -0.2, 0, 0.93]")
c=rep(c,"crownFine: [26, 1.7, 0.53, 0.61, 0.8, 3, 0.4]","crownFine: [19, 1.5, 0.56, 0.64, 0.6, 3, 0.4]")
c=rep(c,"crownStream: [10, 1, 0.4, 0.9, 0.48, 0.62, 0.48, 0.35, 0.8]","crownStream: [10, 1, 0.4, 0.9, 0.48, 0.62, 0.48, 0.25, 0.68]")
c=rep(c,"crownOff: [[-0.38, 1.1, 0.24], [0.58, 0.72, 0.2], [-0.02, 0.5, 0.17], [-0.95, 0.6, 0.15]]","crownOff: [[-0.38, 1.1, 0.26], [0.58, 0.72, 0.22], [-0.02, 0.5, 0.2], [-0.95, 0.6, 0.17]], crownOffGo: [0.15, 0.55, 0.3, 0.3, 0.55]")
open(C,'w').write(c)
# vertex: the crown is a round piece whatever its axis; its axis is the way the ball came (seen in the picture as vGo); not pulled toward the lens
s=rep(s,"  float round = max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5));","  float round = max(max(max(step(dot(aAxis, aAxis), 0.000001), step(10.5, aP.w) * step(aP.w, 12.5)), step(14.5, aP.w) * step(aP.w, 15.5)), step(16.5, aP.w));")
s=rep(s,"  float wireFire = max(step(15.5, aP.w), step(0.5, aP.w) * step(aP.w, 1.5) * step(aQ.w, -0.5));","  float wireFire = max(step(15.5, aP.w) * step(aP.w, 16.5), step(0.5, aP.w) * step(aP.w, 1.5) * step(aQ.w, -0.5));")
s=rep(s,"    vec2 back = vec2(sin(lean * ${CALM.crownSweep[1]!.toFixed(2)}), cos(lean * ${CALM.crownSweep[1]!.toFixed(2)}));","    // The way the ball came, as the picture shows it (the piece's axis); a fire rises too, so what it leaves behind lies a little above that line.\n    vec2 back = length(vGo) > 0.01 ? normalize(normalize(vGo) + vec2(0.0, ${CALM.crownOffGo[2]!.toFixed(2)})) : vec2(sin(lean * ${CALM.crownSweep[1]!.toFixed(2)}), cos(lean * ${CALM.crownSweep[1]!.toFixed(2)}));")
s=rep(s,"      vec2 gj = p - from - back * (0.2 + (0.7 + 0.6 * hj) * uj) * swift;","      vec2 gj = p - from - back * (${CALM.crownOffGo[0]!.toFixed(2)} + ${CALM.crownOffGo[1]!.toFixed(2)} * (0.7 + 0.6 * hj) * uj) * swift;")
s=rep(s,"      float tsd = big - length(vec2(dot(gj, back) * 0.4, cj));","      cj += (fb1(vec2(dot(gj, back) * 4.0 + floor(tu) * 3.0, seed * 7.0)) - 0.5) * ${CALM.crownOffGo[3]!.toFixed(2)} * big;\n      float tsd = big - length(vec2(dot(gj, back) * ${CALM.crownOffGo[4]!.toFixed(2)}, cj));")
old="""        put(1, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, swift)
        put(7, path[0]!, path[1]!, path[2]!, 0, 0, 0, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, swift)
"""
new="""        put(1, path[0]!, path[1]!, path[2]!, (B[0] - P[0]) / bl * swift, (B[1] - P[1]) / bl * swift, (B[2] - P[2]) / bl * swift, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 0, lean, swift)
        put(7, path[0]!, path[1]!, path[2]!, (B[0] - P[0]) / bl * swift, (B[1] - P[1]) / bl * swift, (B[2] - P[2]) / bl * swift, 2.5 * BALL, Math.min(1, went / CALM.rimSpeed), 0.31, 17, level * held, 1, lean, swift)
"""
s=rep(s,old,new)
open(L,'w').write(s); print('ok')
