import { ballAt, frame, listOf } from './src/scenes/pinball/s02/table'
const show = (name: string, m: number) => { const r: string[] = []; for (let n = m - 1; n <= m + 1.5; n += 0.25) { const b = ballAt(n); r.push(`${n.toFixed(2)}:${b.vx.toFixed(1)},${b.vy.toFixed(1)}`) } console.log(name, m, r.join(' ')) }
show('crack', frame('crack')); show('knock', frame('knock')); show('streetLand', frame('streetLand')); show('tripleKick', frame('tripleKick'))
const o = listOf('slingOffice'); console.log('office', o.map((e) => e.n).join(' ')); if (o[0]) show('office0', o[0].n)
{ const m = frame('streetLand'); const r: string[] = []; for (let n = m - 2; n <= m + 2; n += 0.5) r.push(`${n}:${ballAt(n).z.toFixed(2)}`); console.log('z', r.join(' ')) }
