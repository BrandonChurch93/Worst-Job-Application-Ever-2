// SCRATCH: his place on Thursday's frames, back from the old film's own state (lens, ballX, ballY, ballScreenPx), in balls of the take's count.
const rows = `720 -657.9240597974946,-5072.891751121096,1025.638330857792,-657.9240597974946,-4611.360152125634,8.577752321493975 271.460290438795 934.3358607981535 630.4628216187413
721 -657.7684569895099,-5099.825999554505,997.1659840135785,-657.7684569895099,-4639.211515204087,8.693766736495132 276.7361210482883 933.3885270415263 614.413667288336
722 -657.620783832966,-5126.0653128593,970.4628620973882,-657.620783832966,-4666.577661096838,8.802597218747751 281.8043436516063 932.4676681675256 599.2940488045821
723 -657.4812000702713,-5151.658941502407,945.5124615811332,-657.4812000702713,-4693.463339936236,8.904314096822919 286.64010248321637 931.578439714847 585.1802393825662
724 -657.3498672781245,-5176.653955802838,922.2982483319106,-657.3498672781245,-4719.873119437472,8.998984998495839 291.2190263043036 930.7260181773763 572.1420171620941
725 -657.226950477431,-5201.094997706311,900.8043269255918,-657.226950477431,-4745.811224795125,9.08667248031763 295.5173542050592 929.9155652351604 560.2422208049572`.split('\n')
const F = 540 / Math.tan((10 * Math.PI) / 180)
let prev = null
for (const r of rows) {
  const [n, cam, w, bx, by] = r.split(' ')
  const c = cam.split(',').map(Number)
  const e = c.slice(0, 3), t = c.slice(3)
  const v = [t[0] - e[0], t[1] - e[1], t[2] - e[2]]
  const L = Math.hypot(...v), f = v.map((q) => q / L)
  const up = [0, -f[2], f[1]].map((q) => q / Math.hypot(f[1], f[2]))   // in the plane of the look and the height, square to the look, pointing up
  const d = (F * 96) / Number(w)
  const sx = ((Number(bx) - 960) / F) * d, sy = ((Number(by) - 540) / F) * d
  const p = [e[0] + d * f[0] + sx, e[1] + d * f[1] - sy * up[1], e[2] + d * f[2] - sy * up[2]]
  const balls = [p[0] / 96 + 10, -p[1] / 96 + 5.729, p[2] / 96]
  // check of the count: pin_pose_1's STATED eye in balls
  const eyeB = [e[0] / 96 + 10, -e[1] / 96 + 5.729, e[2] / 96]
  console.log(n, 'eye', eyeB.map((q) => q.toFixed(3)).join(' '), '| his middle', balls.map((q) => q.toFixed(4)).join(' '), '| pic', (Number(bx) / 2).toFixed(1), (Number(by) / 2).toFixed(1), 'wide', (Number(w) / 2).toFixed(1), prev ? '| down the page a frame ' + (balls[1] - prev[1]).toFixed(4) + ' up ' + (balls[2] - prev[2]).toFixed(4) : '')
  prev = balls
}
