# spiral round 4, second part: on the slow run the smoke of the wire is short wisps and no line (pinball helper's streak on trial 6636, measured: the ball's wire smoke), and the fire's light lies on the glass on the fire's side (Builder 12:52Z). usage: p_sp16.py TREE (files at p_sp15)
import sys
T=sys.argv[1]; L=T+'/src/table/real/lights/pinfx.ts'; C=T+'/src/table/pinfx.ts'
s=open(L).read(); c=open(C).read()
def rep(txt,old,new,n=1):
    assert txt.count(old)==n,(txt.count(old),old[:90]); return txt.replace(old,new)
s=rep(s,"        const sx = (B[0] - P[0]) / sl\n        const sy = (B[1] - P[1]) / sl\n        put(4, P[0] - sy * side, P[1] + sx * side, P[2] + (RIDE.smokeLift[0] + RIDE.smokeLift[1] * a01) * BALL, sx * RIDE.smokeLong * BALL - sy * side * 0.4, sy * RIDE.smokeLong * BALL + sx * side * 0.4,",
"""        const sx = (B[0] - P[0]) / sl
        const sy = (B[1] - P[1]) / sl
        // On the slow run a thread 3 balls long is a line across the picture: there the smoke is short thin wisps.
        const wispK = Math.min(1, Math.max(0, (Math.min(1, 2 * (1 - rate)) - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))
        const smokeLong = RIDE.smokeLong * (1 - (1 - RIDE.slowBody.smoke[0]!) * wispK)
        put(4, P[0] - sy * side, P[1] + sx * side, P[2] + (RIDE.smokeLift[0] + RIDE.smokeLift[1] * a01) * BALL, sx * smokeLong * BALL - sy * side * 0.4, sy * smokeLong * BALL + sx * side * 0.4,""")
s=rep(s,"chance(key, 236), 0, 1, 0, RIDE.smokeDark * level * ride, -1)","chance(key, 236), 0, 1, 0, RIDE.smokeDark * (1 - (1 - RIDE.slowBody.smoke[1]!) * wispK) * level * ride, -1)")
old="      if (ride > 0 && (RIDE.wash > 0 || RIDE.rim > 0)) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0, gl > 0.01 ? gy / gl : 0, gl > 0.01 ? gz / gl : 0, 0.58 * BALL, RIDE.wash, 0.47,"
s=rep(s,old,"""      // On the slow run the fire's light lies on the glass on the fire's side: a warm light that falls off across the ball, no shape.
      const washOn = RIDE.wash + RIDE.slowBody.wash * Math.min(1, Math.max(0, (Math.min(1, 2 * (1 - rate)) - RIDE.slowBody.from[0]!) / (RIDE.slowBody.from[1]! - RIDE.slowBody.from[0]!)))
      if (ride > 0 && (washOn > 0 || RIDE.rim > 0)) put(3, path[0]!, path[1]!, path[2]!, gl > 0.01 ? gx / gl : 0, gl > 0.01 ? gy / gl : 0, gl > 0.01 ? gz / gl : 0, 0.58 * BALL, washOn, 0.47,""")
c=rep(c,"slowBody: { from: [0.15, 0.5],","slowBody: { smoke: [0.3, 0.45], wash: 0.22, from: [0.15, 0.5],")
open(L,'w').write(s); open(C,'w').write(c); print('patched',T)
