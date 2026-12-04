import { BALL, TH, TIER_Y, PLUNGER, APRON_Y, LAST_Y, table } from '../../../table/layout'
import { localBalls, zoneOf } from '../../../table/real/zone'
import { spot } from '../../../table/real/hardware/kit'
import { PLUNGE } from '../../../table/real/hardware/apron'
import * as Z from '../../../table/real/zone'
console.log('BALL', BALL, 'TH', TH, 'PLUNGER', PLUNGER, 'APRON_Y', APRON_Y, 'LAST_Y', LAST_Y, 'TIER_Y2', TIER_Y[2])
console.log(Object.keys(Z))
console.log('PLUNGE in balls', Object.fromEntries(Object.entries(PLUNGE).map(([k, v]) => [k, +(v / BALL).toFixed(3)])))
