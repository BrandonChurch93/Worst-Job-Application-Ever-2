// Scratch probe (never wired): the revolving door's sizes in balls and where its wings stand at rest.
import { BALL, TIER_Y, table } from '../../../table/layout'
import { DOOR } from '../../../table/real/models/corporate/revolving'
const h = (table as any).holds.find((x: any) => x.id === 'corporate.revolving')
console.log('ball', BALL, 'reach', DOOR.reach / BALL, 'post', DOOR.post / BALL, 'disc', DOOR.disc / BALL, 'tall', DOOR.tall / BALL, 'foot', DOOR.foot / BALL, 'thick', DOOR.thick / BALL, 'rest deg', (DOOR.rest * 180) / Math.PI)
console.log(JSON.stringify(h), TIER_Y)
