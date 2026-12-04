import { hullTopAt, hullPointAt, BODY } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
const f = 9183
console.log('helm', JSON.stringify(BODY.helm), 'crown', JSON.stringify(BODY.crown))
for (const y of [544, 560, 574, 590, 600]) console.log(y, [990, 980, 975, 970, 965, 960, 950, 930].map((x) => `${x}:${hullTopAt(f, x, y)?.toFixed(0)}`).join(' '))
for (const up of [205, 215, 225, 235, 245]) console.log('up', up, hullPointAt(f, 154, -30, up).map((v) => v.toFixed(0)).join(','))
