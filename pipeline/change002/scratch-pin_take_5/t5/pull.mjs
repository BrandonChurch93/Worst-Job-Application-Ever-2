// RECKON: the pull that lands him at a given y on Corporate, from the ramp's top, for several speeds at the ramp's foot.
const g = 8
const ramp = [[38.65, -3], [38.05, -2.4], [37.55, -2]]
const ang = Math.atan2(0.4, 0.5)
const land = (vFoot, G, lossOnRamp) => {
  const vTop = Math.sqrt(vFoot * vFoot - (lossOnRamp ? 2 * G * 1 : 0))
  const vh = vTop * Math.cos(ang), vz = vTop * Math.sin(ang)
  const T = (vz + Math.sqrt(vz * vz - 2 * G * 1)) / G
  const y = 37.55 - vh * T + 0.5 * g * T * T
  const vhL = vh - g * T
  const vzL = vz - G * T
  return { vTop, T, y, vhL, vzL, sp: Math.hypot(vhL, vzL), top: vz * vz / (2 * G), vApex: vh - g * vz / G }
}
const f = (v) => Math.round(v * 100) / 100
for (const loss of [true, false]) for (const vFoot of [34, 36]) {
  console.log('--- loss on ramp', loss, 'speed at the ramp foot', vFoot)
  for (const G of [50, 55, 60, 65, 67, 70, 73.5, 80, 90, 99]) { const r = land(vFoot, G, loss); console.log('pull', G, 'top speed', f(r.vTop), 'frames', f(r.T * 60), 'lands y', f(r.y), 'ground speed at landing', f(r.vhL), 'whole speed', f(r.sp), 'of 10:', f(r.sp / 3.6), 'ground/10', f(r.vhL / 3.6), 'apex balls', f(r.top), 'speed at apex of 10', f(r.vApex / 3.6)) }
}
