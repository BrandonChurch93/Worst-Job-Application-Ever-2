const P = await import(process.cwd() + '/src/arena/wounds/plan.ts')
const A = await import(process.cwd() + '/src/arena/wounds/arrow.ts')
const W = A.WORDS
console.log('WORDS', JSON.stringify(W), 'pit', JSON.stringify(P.WOUND.pit))
for (const o of P.HOLES) {
  const px = o.x + 960, py = 540 - o.y
  const d = A.offWords ? A.offWords(px, py) : -1
  console.log(o.id, o.kind, o.born, Math.round(px), Math.round(py), 'r', o.r.toFixed(1), 'long', o.long.toFixed(2), o.close ? 'close' : '', 'offWords', Math.round(d))
}
