// scratch, unread (order 715), imported by nothing: would replace tests/zz-w.test.ts (no such file at 7c484154); from t1/tests/zz-w.test.ts on the effects helper's machine; md5 of this file without this line fb782e641fbab0d20abb000a982c109c.
import { test } from 'vitest'
import { ballAt, frameOf, steelAt } from '../src/scenes/pinball/kit/standin-s04-take'
import { N } from '../src/scenes/pinball/s04/table'
test('w', () => { const f = frameOf(N.stop); console.log(N.stop, f); for (const d of [-2,-1,0,1,2,4,6,10]) console.log(d, JSON.stringify(ballAt(f+d)), JSON.stringify(steelAt(1, f+d))) })
