import { it } from 'vitest'
import { CUE, setFilmFrame } from '../src/boss/film/cues'
import * as P from '../src/boss/look1/pose'
import * as V from '../src/boss/viewof'
it('z', () => { console.log(Object.keys(P).join(','), '|', Object.keys(V).join(',')) })
