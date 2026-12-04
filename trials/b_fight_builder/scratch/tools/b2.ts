import { fightSpanIn } from '../../fight-wt/src/boss/fight/choreo'
const r = (a: number, b: number, k: 'low' | 'high') => { const o = []; for (let f = a; f <= b; f++) o.push(`${f}:${Math.round(fightSpanIn(f)![k])}`); return o.join(' ') }
console.log('b1 low', r(11236, 11244, 'low')); console.log('b2 high', r(11264, 11278, 'high')); console.log('b3 low', r(11305, 11319, 'low'))
