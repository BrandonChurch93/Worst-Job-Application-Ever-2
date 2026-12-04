// SCRATCH, UNREAD (order 715): a probe, replaces no file. Imported by nothing. md5 before this line: 61470661cb5f18d78a4b5ea424b04117.
import { table, TIER_Y, APRON_Y, BALL, floorZ, TH, MID } from '../home/user/workspace/wjae/src/table/layout'
console.log({TIER_Y, APRON_Y, BALL, TH, MID, f:[0,1,2].map(floorZ)})
for (const m of table.models) if (/hq|firehouse|revolv/.test(m.id)) console.log(JSON.stringify(m))
console.log(table.lamps.filter(l=>/lane/.test(l.id)&&l.tier===2).map(l=>l.id+' '+l.c))
console.log(table.lamps.length, table.inserts.length, table.holds.filter(h=>/revolv|firehouse/.test(h.id)).map(h=>JSON.stringify(h)))
