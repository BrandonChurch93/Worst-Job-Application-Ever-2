import { at, has } from '../clock'
import { take } from '../kit/path'
import * as P from '../kit/table-parts'
const names = ['plungerBlow', 'doorStrike', 'doorTurn2', 'doorThrow', 'houseSlam', 'houseLeaf', 'houseKick', 'signHit', 'houseDoors', 'steelOut', 'steelHit', 'lampsOut', 'steelHome', 'hqStrike', 'doorTorn', 'hqDoorsIn', 'window.1', 'window.4', 'window.6', 'windowsRoof', 'winLand', 'drainIn', 'pipeTurn1', 'pipeTurn2', 'out']
console.log('length', (take as { length?: number }).length, names.map((k) => `${k} ${has(k) ? at(k) : 'NONE'}`).join(', '))
const n0 = at('doorStrike')
console.log('door turns a second at doorStrike, doorTurn2, doorThrow:', [n0, at('doorTurn2'), at('doorThrow')].map((n) => (P.doorRate(n) / (2 * Math.PI)).toFixed(2)).join(' '), '| sweep share:', [n0 + 3, at('doorTurn2')].map((n) => (P.doorSmear(n) / P.WHIRL.full).toFixed(2)).join(' '))
console.log('firehouse leaf raise, signHit-1, signHit, +1, houseDoors, +1:', [at('signHit') - 1, at('signHit'), at('signHit') + 1, at('houseDoors'), at('houseDoors') + 1].map((n) => P.houseDoor(n).raise.toFixed(2)).join(' '))
console.log('column floors out on window.1..4 and windowsRoof:', ['window.1', 'window.2', 'window.3', 'window.4', 'windowsRoof'].map((k) => (P.hqColumnOut(at(k)) ?? []).filter((v) => v >= 0).length).join(' '))
console.log('door torn seconds at doorTorn+2:', P.doorTorn(at('doorTorn') + 2).toFixed(3), '| hq leaves at hqDoorsIn+3:', P.hqLeaves(at('hqDoorsIn') + 3).toFixed(2), '| wings torn at hqStrike+2:', P.wingsTorn(at('hqStrike') + 2).slice(0, 4).map((v) => (v >= 0 ? 1 : 0)).join(''))
let bad = 0
for (let n = 0; n <= at('out'); n++) { try { const t = P.tableState ? 0 : 0; void t; P.houseDoor(n); P.doorTurn(n); P.doorSmear(n); P.hqColumnOut(n); P.wingsTorn(n); P.leafOnHim(n); P.flipperDeg(0, n) } catch (e) { bad++; if (bad < 3) console.log('THROWS on', n, String(e).slice(0, 120)) } }
console.log('frames 0 to out on which a reader of mine throws:', bad)
