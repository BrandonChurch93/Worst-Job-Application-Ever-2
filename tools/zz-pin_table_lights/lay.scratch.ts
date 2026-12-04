// SCRATCH, UNREAD (order 715): a probe, replaces no file. Imported by nothing. md5 before this line: 6681700130fc26914abfb7866fad10d6.
import { table, TIER_Y, APRON_Y, W, TH, BALL } from '/home/user/workspace/wjae/src/table/layout'
console.log(Object.keys(table), { TIER_Y, APRON_Y, W, TH, BALL })
const t: any = table
for (const k of Object.keys(t)) { const v = t[k]; if (Array.isArray(v)) console.log(k, v.length, JSON.stringify(v.filter((x: any) => String(x.id ?? '').startsWith('corporate')).slice(0, 40))) }
