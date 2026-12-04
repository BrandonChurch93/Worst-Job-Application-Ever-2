// Scratch probe (never wired): what the firehouse's sign reads by the page's own copy, sign for sign, and how the type breaks it into lines.
import { table } from '../../../table/layout'
import { words } from '../../../shell/words'
const m = table.models.find((x) => x.id === 'street.firehouse')!
const w = words(m.sign!, '')
console.log(JSON.stringify(w), 'signs:', [...w].length)
console.log([...w].map((c, i) => `${i + 1}: ${JSON.stringify(c)} U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`).join('  '))
