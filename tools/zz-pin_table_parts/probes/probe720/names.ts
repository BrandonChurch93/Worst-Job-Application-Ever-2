import { at, has } from '../clock'
import * as P from '../kit/table-parts'
const names = ['launch','click1','click2','click3','doorStrike','doorThrow','doorLit','doorTorn','houseMouth','houseSlam','houseLeaf','leafLand','houseThump.1','houseThump.2','houseOut','houseKick','houseDoors','signHit','bank.1','bank.2','tripleKick','loansBlow','coilSmash','hqStrike','hqDoorsIn','panesOut','windowsRoof','rampOn','rampThrow','windUp','shot5.4','flipperOn','lampsOut','steelOut','steelHit','steelHome','kickBack']
console.log(names.map((x) => `${x} ${has(x) ? at(x) : 'NO'}`).join(' | '))
const probe = (label: string, n: number) => {
  try { const p = (P as any).partsAt(n); console.log(label, n, JSON.stringify({ door: +p.door.toFixed(2), smear: +p.smear.toFixed(2), house: p.house, torn: p.torn, glass: p.glass, ramp: p.ramp, front: p.front })) } catch (e) { console.log(label, n, 'THROWS', String(e)) }
}
for (const [l, x, d] of [['doorStrike','doorStrike',6],['doorThrow','doorThrow',-2],['houseSlam','houseSlam',0],['houseLeaf','houseLeaf',2],['houseKick','houseKick',0],['rampThrow','rampThrow',1],['hqStrike','hqStrike',2],['doorTorn','doorTorn',3],['windowsRoof','windowsRoof',0],['windowsRoof+6','windowsRoof',6]] as [string,string,number][]) if (has(x)) probe(l, at(x) + d)
