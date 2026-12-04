import { it } from 'vitest'
import { at, exact } from '../src/scenes/fight/clock'
it('at', () => { for (const b of ['52.1','52.4','53.1','53.2','53.3','54.1']) console.log('AT', b, (exact as (s: string) => number)(b).toFixed(2), at(b), at(b) + 7004) })
