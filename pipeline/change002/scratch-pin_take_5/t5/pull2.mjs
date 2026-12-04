const g = 8, ang = Math.atan2(0.4, 0.5), yStrike = 21.909, f = (v) => Math.round(v * 100) / 100
const run = (yc, G, airSlope, rampCost = true) => {
  const vFoot = Math.sqrt(36 * 36 - 2 * g * (yc - 38.65))
  const vTop = Math.sqrt(vFoot * vFoot - (rampCost ? 2 * G : 0))
  const vh = vTop * Math.cos(ang), vz = vTop * Math.sin(ang), a = airSlope ? g : 0
  const T = (vz + Math.sqrt(vz * vz - 2 * G)) / G
  const y = 37.55 - vh * T + 0.5 * a * T * T
  const vhL = vh - a * T
  const tEdge = (() => { let lo = 0, hi = T; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (37.55 - vh * m + 0.5 * a * m * m > 26.5) lo = m; else hi = m } return lo })()
  const vS2 = vhL * vhL - 2 * g * (y - yStrike)
  const vS = vS2 > 0 ? Math.sqrt(vS2) : NaN
  const tRoll = (vhL - vS) / g
  return { vFoot: f(vFoot), vTop: f(vTop), flightFrames: f(T * 60), landsY: f(y), apex: f(vz * vz / 2 / G), apexSpeedOf10: f((vh - a * vz / G) / 3.6), wholeAtLanding: f(Math.hypot(vhL, vz - G * T) / 3.6), groundOf10: f(vhL / 3.6), rollBalls: f(y - yStrike), rollFrames: f(tRoll * 60), strikeOf10: f(vS / 3.6), edgeToStrikeFrames: f((T - tEdge + tRoll) * 60) }
}
const find = (yc, airSlope, yL) => { let lo = 30, hi = 120; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (run(yc, m, airSlope).landsY < yL) lo = m; else hi = m } return f(lo) }
for (const yc of [45.2, 45.7, 46.2]) {
  console.log('=== click3 at y', yc)
  console.log('73.5, slope in the air', JSON.stringify(run(yc, 73.5, true)))
  console.log('73.5, no slope in the air', JSON.stringify(run(yc, 73.5, false)))
  for (const s of [true, false]) { const G = find(yc, s, 22.55); console.log('pull for the carpet foot, slope in air', s, G, JSON.stringify(run(yc, G, s))) }
}
