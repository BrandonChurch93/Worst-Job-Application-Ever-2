import { it } from 'vitest'
import { roomLight, roomShaft } from '../../tmp/p18/src/arena/roomlight'
it('x', () => { for (const f of [7400,7506,7600,7819,8000,8628,8868,9108,9189,9480,9800,9880,10044,10300,10436]) console.log(f, roomLight(f).toFixed(3), roomShaft(f).toFixed(3)) })
