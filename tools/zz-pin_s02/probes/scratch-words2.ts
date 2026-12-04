import * as tb from './src/scenes/pinball/s02/table'
const out: any[] = []; (tb as any).draw({ n: tb.frame('land') + 100 }, out)
const kinds: Record<string, number> = {}, keys = new Set<string>()
for (const s of out) { kinds[s.kind] = (kinds[s.kind] ?? 0) + 1; Object.keys(s).forEach((k) => keys.add(k)) }
console.log(out.length, JSON.stringify(kinds), [...keys].join(','))
console.log(out.filter((s) => s.words || s.text || s.label || s.icon || s.glyph).slice(0, 30).map((s) => `${s.id} ${s.kind} ${s.words ?? s.text ?? s.label ?? s.icon ?? s.glyph}`).join('\n'))
console.log(out.filter((s) => /insert|plate|mode|sign|label|score|title|card/.test(s.id)).slice(0, 40).map((s) => `${s.id} ${s.kind} ${s.part}`).join('\n'))
