import { at, has } from '../clock'
import { holdOf } from '../../../table/layout'
import { ballAt } from '../kit/path'
console.log(['houseKick','click1','bank.1','signHit','houseDoors','steelOut','steelOut.1','steelHit','steelHit.1','kickBack','lampsOut','steelHome','click2','doorLit'].map((x) => `${x} ${has(x) ? at(x) : 'NO'}`).join(' | '))
console.log(JSON.stringify(holdOf('street.firehouse')), JSON.stringify(ballAt(at('houseDoors'))), JSON.stringify(ballAt(at('houseDoors') + 12)))
