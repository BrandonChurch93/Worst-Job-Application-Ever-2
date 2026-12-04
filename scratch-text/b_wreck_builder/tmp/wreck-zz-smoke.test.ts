import { it } from 'vitest'
import { SMOKE, smokeClear, smokeAt, smokeRisen } from '../src/arena/wounds/smoke'
it('p', () => { console.log(JSON.stringify(smokeClear()), smokeAt(0), smokeAt(1), smokeRisen(120)) })
