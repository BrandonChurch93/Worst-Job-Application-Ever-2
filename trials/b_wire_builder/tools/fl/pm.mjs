import { config, fightMap } from '/tmp/fltree/tools/lib/paths.mjs'
const c = config(), m = fightMap()
console.log(m ? `extra ${m.extra} fight(9330) ${m.fight(9330)} file(12296) ${m.file(12296)}` : 'off')
console.log(c.film.units.map((u) => `${u.id} ${u.seconds}`).join(', '))
console.log(c.film.beats.filter((b) => b.unit === 'boss').map((b) => `${b.id} ${b.from} ${b.to}`).join('; '))
