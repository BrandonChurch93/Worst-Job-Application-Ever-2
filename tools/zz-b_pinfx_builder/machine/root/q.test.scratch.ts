// scratch, unread (order 715), imported by nothing: would replace: UNKNOWN (an older trial form, not sorted); from q.test.ts on the effects helper's machine; md5 of this file without this line 9954208e0cc565c5b3444e6400ceff91.
import { test } from 'vitest'
import { BURNS, WORKED } from '../src/pages/step3/pinfx'
test('q', () => { console.log(JSON.stringify(BURNS.map((b) => b.map((v) => Math.round(v * 60 + 4758)))), JSON.stringify(WORKED.map((w) => [Math.round(w[0]! * 60 + 4758), w[1], w[2], w[6]]))) })
