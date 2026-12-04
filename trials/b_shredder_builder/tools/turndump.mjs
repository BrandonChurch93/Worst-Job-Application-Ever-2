// usage: node turndump.mjs <tree>   the seconds of the way to Continue as the script of that tree has them
const [tree] = process.argv.slice(2)
const { logic } = await import(tree + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const s = await load('/src/pages/step1/resume/script.ts')
const c = await load('/src/config.ts')
const u = c.config.film.units.find((x) => x.id === 'step1')
console.log('unit seconds', u.seconds, 'TURN', u.seconds - 0.5, 'HOLD', s.HOLD, 'AFTER', JSON.stringify(s.AFTER), 'CINE', s.CINE?.on, 'DRAG_LONG', JSON.stringify(s.DRAG_LONG), 'keys', Object.keys(s).join(' '))
await close()
