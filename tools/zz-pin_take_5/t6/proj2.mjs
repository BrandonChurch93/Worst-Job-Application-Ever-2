// SCRATCH: a place in balls (his middle) through Thursday's own lens of 5334 (MEASURED from the old film's state), 960 by 540.
const F = 270 / Math.tan((10 * Math.PI) / 180)
const eye = [-657.9240597974946, -5072.891751121096, 1025.638330857792], tgt = [-657.9240597974946, -4611.360152125634, 8.577752321493975]
const v = tgt.map((q, i) => q - eye[i]), L = Math.hypot(...v), f = v.map((q) => q / L)
const up = [0, -f[2], f[1]].map((q) => q / Math.hypot(f[1], f[2]))
const proj = (b, shift = [0, 0, 0]) => { const p = [(b[0] - 10) * 96, -(b[1] - 5.625) * 96, b[2] * 96].map((q, i) => q - eye[i] - shift[i]); const d = p[0] * f[0] + p[1] * f[1] + p[2] * f[2]; return { x: 480 + (p[0] / d) * F, y: 270 - ((p[1] * up[1] + p[2] * up[2]) / d) * F, wide: (96 / d) * F } }
const show = (name, b, shift) => { const q = proj(b, shift); console.log(name, b.map((x) => x.toFixed(4)).join(' '), '-> across', q.x.toFixed(1), 'down', q.y.toFixed(1), 'wide', q.wide.toFixed(1)) }
show('Thursday 5334, his own place (check: 467.2 315.2 135.7)', [3.0521, 54.2132, 0.2728])
show('the take\'s end (frame after its last), middle', [3.0520833, 54.075, -0.4937 + 0.5])
show('the take\'s 719, through Thursday\'s lens standing still', [3.0520833, 53.618, -0.527 + 0.5])
show('the take\'s 718, through Thursday\'s lens standing still', [3.0520833, 53.151, -0.560 + 0.5])
show('one frame of Thursday\'s own travel before 5334', [3.0521, 54.2132 - 0.2085, 0.2728 + 0.0301])
show('one frame of the take\'s travel (0.4673) before Thursday\'s place, on the tube\'s line', [3.0521, 54.2132 - 0.4673, 0.2728 + 0.4673 * 0.1443])
console.log('--- the pipe of T106, scratch')
show('L end (frame after its last)', [3.0520833, 54.2132, -0.2325 + 0.5])
show('L 693', [3.0520833, 54.010, -0.203 + 0.5])
show('L 692', [3.0520833, 53.810, -0.174 + 0.5])
show('K 677', [3.0520833, 53.818, -0.175 + 0.5])
console.log('--- CORRECTED COUNT (balls = page pixels / 96; world y = 540 - page y)')
show('Thursday 5334 by the state (z + 48)', [293 / 96, 5194.481471493955 / 96, (-21.81510700213167 + 48) / 96])
show('Thursday 5334 as the view draws him (z + 49)', [293 / 96, 5194.481471493955 / 96, (-21.81510700213167 + 49) / 96])
show('the end I reported for L (54.2132)', [3.0520833, 54.2132, -0.2325 + 0.5])
show('the pushed take end (54.075, bare rail)', [3.0520833, 54.075, -0.4937 + 0.5])
