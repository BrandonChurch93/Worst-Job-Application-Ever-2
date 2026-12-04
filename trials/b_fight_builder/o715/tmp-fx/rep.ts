const root = process.cwd() + '/'
const { FIGHT, fightContacts, fightPoseAt, fightPlaceAt, BLASTS } = await import(root + 'src/boss/fight/choreo.ts')
const { CUES, SCORE } = await import(root + 'src/boss/fight/score.ts')
const cs = fightContacts()
const near = (f: number, kinds: string[]) => { let best: any = null; for (const c of cs) if (kinds.includes(c.kind) && (!best || Math.abs(c.frame - f) < Math.abs(best.frame - f))) best = c; return best }
for (const c of CUES) {
  const f = SCORE.base + c.d
  if (c.blow) { const n = near(f, ['punch', 'kick', 'blast', 'parry']); console.log('BLOW', c.at, f, c.blow, c.answer, c.hit ? 'hit' : '-', n ? `${n.kind} ${n.frame - f}` : 'none') }
  if (c.strike) { const n = near(f, ['parry']); console.log('  STRIKE', c.at, f, c.strike, c.taken, c.hit ? 'hit' : '-', n ? `parry ${n.frame - f}` : 'none') }
}
const hand = cs.filter((c: any) => c.kind === 'punch' || c.kind === 'kick')
const sig = (f: number) => { const p = fightPoseAt(f)!; return [...p.hands.flat(), ...p.feet.flat(), ...p.hip, p.lean * 40, (p.turn ?? 0) * 10] as number[] }
console.log(Object.keys(fightPoseAt(hand[0].frame)!).join(','))
let min = 1e9, pair = ''
const ds: string[] = []
for (let i = 0; i < hand.length; i++) for (let j = i + 1; j < hand.length; j++) {
  const a = sig(hand[i].frame), b = sig(hand[j].frame); const d = Math.hypot(...a.map((v, k) => v - b[k]!))
  if (d < 40) ds.push(`${hand[i].frame}-${hand[j].frame}:${d.toFixed(0)}`)
  if (d < min) { min = d; pair = `${hand[i].frame} ${hand[j].frame}` }
}
console.log('hand', hand.length, 'min', min.toFixed(1), pair, ds.join(' '))
console.log('contacts', cs.length, cs.filter((c: any) => c.kind === 'parry').length, 'parry', BLASTS.length, 'blasts')
