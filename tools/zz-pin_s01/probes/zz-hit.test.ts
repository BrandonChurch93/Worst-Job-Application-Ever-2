import { test } from 'vitest'
import { f, gone, launchStruck, LATER } from '../src/scenes/pinball/s01/table'
import { has, at } from '../src/scenes/pinball/clock'
import { cues } from '../src/scenes/pinball/s01/cues'
test('hit', () => { console.log('HIT launch', f('launch'), 'struck', launchStruck(), 'has', has(LATER.plungerBlow), 'gone', gone().length, 's02', f('until'), 'out', has('out') ? at('out') : '-', 'bang', cues.find((c) => c.name === 'spring-bang')?.at) })
