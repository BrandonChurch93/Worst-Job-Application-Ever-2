// SCRATCH: the pipe's last bend through Thursday's own lens of 5334 (as in out/t6/proj2.mjs), 960 by 540.
const F = 270 / Math.tan((10 * Math.PI) / 180)
const eye = [-657.9240597974946, -5072.891751121096, 1025.638330857792], tgt = [-657.9240597974946, -4611.360152125634, 8.577752321493975]
const v = tgt.map((q, i) => q - eye[i]), L = Math.hypot(...v), f = v.map((q) => q / L)
const up = [0, -f[2], f[1]].map((q) => q / Math.hypot(f[1], f[2]))
const proj = (b) => { const p = [(b[0] - 10) * 96, -(b[1] - 5.625) * 96, b[2] * 96].map((q, i) => q - eye[i]); const d = p[0] * f[0] + p[1] * f[1] + p[2] * f[2]; return [480 + (p[0] / d) * F, 270 - ((p[1] * up[1] + p[2] * up[2]) / d) * F, (96 / d) * F] }
const line = [[4.147,52.49,0],[3.89,52.533,-0.002],[3.668,52.606,-0.01],[3.48,52.71,-0.022],[3.326,52.845,-0.039],[3.206,53.01,-0.061],[3.12,53.206,-0.088],[3.069,53.432,-0.12],[3.052,53.689,-0.157]]
line.forEach((p, i) => { const q = proj([p[0], p[1], p[2] + 0.5]); console.log('bend point', i, p.join(','), '-> across', q[0].toFixed(1), 'down', q[1].toFixed(1), 'a ball wide there', q[2].toFixed(1), q[0] >= 0 && q[0] <= 960 && q[1] >= 0 && q[1] <= 540 ? 'IN the picture' : 'out') })
const me = proj([293 / 96, 5194.481471493955 / 96, (-21.81510700213167 + 49) / 96]); console.log('he on 5334: across', me[0].toFixed(1), 'down', me[1].toFixed(1), 'wide', me[2].toFixed(1))
