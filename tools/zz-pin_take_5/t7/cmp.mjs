import { readFileSync } from 'node:fs'
const A = JSON.parse(readFileSync('out/t6/v8/take.json', 'utf8'))
for (const s of ['35.02', '36']) {
  const B = JSON.parse(readFileSync(`out/t7/h${s}/take.json`, 'utf8'))
  const diff = []
  const walk = (a, b, p) => { if (typeof a !== typeof b || (a === null) !== (b === null)) { diff.push(p); return } if (a && typeof a === 'object') { const ks = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of ks) { if (!(k in a) || !(k in b)) diff.push(p + '.' + k + ' (only in one)'); else walk(a[k], b[k], p + '.' + k) } } else if (a !== b) diff.push(p + ': ' + JSON.stringify(a) + ' -> ' + JSON.stringify(b)) }
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const before = diff.length; walk(A[k], B[k], k); const d = diff.length - before; if (d) console.log(s, 'key', k, 'differs in', d, 'places') }
  console.log(s, 'frames that differ:', Object.keys(A.frames).filter((k) => A.frames[k] !== B.frames[k]).map((k) => k + ' ' + A.frames[k] + ' -> ' + B.frames[k]).join(', ') || 'none')
  console.log(diff.filter((d) => !d.startsWith('notes')).slice(0, 14).map((d) => '   ' + d.slice(0, 200)).join('\n'))
  const pa = JSON.stringify(A.path ?? A.legs ?? null), pb = JSON.stringify(B.path ?? B.legs ?? null)
  console.log(s, 'keys of the take:', Object.keys(A).join(','), '| his path the same:', pa === pb)
}
