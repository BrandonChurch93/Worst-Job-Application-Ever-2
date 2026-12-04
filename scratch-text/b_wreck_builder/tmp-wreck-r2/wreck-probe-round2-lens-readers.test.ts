// SCRATCH PROBE of the wreck helper (never committed): what of the wounds reads the film's lens at or after CUE.ROUND2, and whether the one reading AT CUE.ROUND2 moves any piece.
// ZR2=le: the files as they are (f <= CUE.ROUND2). ZR2=lt: the two loops get no lens AT CUE.ROUND2, which is what f < CUE.ROUND2 does.
import { it, vi } from 'vitest'
import { writeFileSync } from 'node:fs'
// ZLEN=1: the film's lengths on, by the wiring helper's own switch for tests (tests/lib/film-lengths.ts), and the film's real clock given to the fight (src/film/fight.ts).
await vi.hoisted(async () => { if (process.env.ZLEN) await (await import('./lib/film-lengths')).filmLengthsOn() })
const MODE = process.env.ZR2 ?? 'le'
const SHOTS = process.env.ZSHOTS ?? ''
const asked: Record<string, number[]> = {}
vi.mock('../src/boss/film/shots', async (orig) => {
  const m: Record<string, any> = SHOTS === 'cam' ? await import('../src/boss/film/zz-shots-cam') : SHOTS === 'base' ? await import('../src/boss/film/zz-shots-base') : await orig<Record<string, any>>()
  const { CUE } = await import('../src/boss/film/cues')
  const who = (): string => {
    const lines = (new Error().stack ?? '').split('\n').slice(3, 9).map((l) => l.trim().replace(/^at /, '').replace(/\(?[^() ]*\/(src|tests)\//, '$1/').replace(/\)$/, ''))
    return lines.slice(0, 2).join(' < ')
  }
  const wrap = (name: string) => (f: number, ...rest: unknown[]) => {
    const w = who()
    if (f >= CUE.ROUND2 && f < CUE.ARMS) (asked[`${name} by ${w}`] ??= []).push(f)
    if (MODE === 'lt' && f === CUE.ROUND2 && (/heaveSights/.test(w) || /sightLines/.test(w))) return null
    return m[name](f, ...rest)
  }
  return { ...m, filmLens: wrap('filmLens'), sceneShot: wrap('sceneShot') }
})
const hash = (s: string): string => { let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = (Math.imul(b, 33) ^ s.charCodeAt(i)) | 0 } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0') }
const flat = (v: unknown): string => JSON.stringify(v, (_k, x) => (typeof x === 'number' && !Number.isFinite(x) ? String(x) : typeof x === 'function' ? 'fn' : x instanceof Map ? [...x] : x instanceof Set ? [...x] : x))
it('prints', async () => {
  const { CUE } = await import('../src/boss/film/cues')
  // (the fight's own clock, as the wiring's switch sets it: here a stand-in that keeps 8868 at 8868 and runs longer after it, so that the camera's rows of round two stand)
  if (process.env.ZLEN) { const ff = await import('../src/film/fight') as Record<string, any>; const pr = await import('../src/arena/wounds/pairs') as Record<string, any>; const pl = pr.played?.(); console.log('LENGTHS ON', 'FIGHT_ON', ff.FIGHT_ON, 'FIGHT_BREATH', ff.FIGHT_BREATH, 'played pairs', pl?.pairs.length, 'first', pl?.pairs[0], 'last', pl?.pairs[pl.pairs.length - 1]) }
  else if (process.env.ZCLOCK) { const sc = await import('../src/boss/fight/score'); sc.setFightClock((file: number) => (file <= CUE.ROUND2 ? file : CUE.ROUND2 + (file - CUE.ROUND2) * 1.5)) }
  const shots = await import('../src/boss/film/shots') as Record<string, any>
  const l0 = shots.filmLens(CUE.ROUND2), l1 = shots.filmLens(CUE.ROUND2 - 3)
  console.log('SHOTS', SHOTS || 'tree', 'clock', process.env.ZLEN ? 'the film (lengths on)' : process.env.ZCLOCK ? 'stand-in' : 'off', 'fightLong', (() => { try { return shots.fightLong() } catch { return 'no such export' } })(), 'row at ROUND2', shots.sceneRow?.(CUE.ROUND2)?.name, 'eye at ROUND2', l0?.eye.map((v: number) => Math.round(v * 10) / 10).join(','), 'row at ROUND2-3', shots.sceneRow?.(CUE.ROUND2 - 3)?.name, 'eye', l1?.eye.map((v: number) => Math.round(v * 10) / 10).join(','))
  const mods: Record<string, Record<string, any>> = {}
  for (const n of ['plan', 'heave', 'cuts', 'furrow', 'arrow', 'feet', 'carry', 'walk', 'pairs']) { try { mods[n] = await import(`../src/arena/wounds/${n}.ts`) } catch (e) { console.log('NO MODULE', n, String(e).slice(0, 120)) } }
  const out: Record<string, string> = {}, full: Record<string, string> = {}
  const put = (name: string, make: () => unknown) => { try { const s = flat(make()) ?? 'undefined'; out[name] = `${s.length} ${hash(s)}`; full[name] = s } catch (e) { out[name] = 'THREW ' + String(e).slice(0, 80) } }
  const plan = mods.plan!, HOLES = plan.HOLES as { kind: string }[], foot = HOLES.findIndex((o) => o.kind === 'slam')
  for (const [mn, m] of Object.entries(mods)) for (const [fn, f] of Object.entries(m)) {
    if (typeof f !== 'function') continue
    if (f.length === 0) put(`${mn}.${fn}()`, () => f())
    else if (f.length === 1 && /^(slam|heave)/.test(fn)) put(`${mn}.${fn}(foot)`, () => f(foot))
  }
  HOLES.forEach((o, n) => { for (const fn of ['wedgesOf', 'rubbleOf', 'cracksOf']) if (plan[fn]) put(`plan.${fn}(hole ${n})`, () => plan[fn](o, n)) })
  if (mods.cuts?.pillarCuts && mods.cuts?.stumpRubble) (mods.cuts.pillarCuts() as unknown[]).forEach((c, i) => put(`cuts.stumpRubble(${i})`, () => mods.cuts!.stumpRubble(c)))
  if (mods.plan?.trench && mods.plan?.trenchRubble) put('plan.trenchRubble(trench)', () => mods.plan!.trenchRubble(mods.plan!.trench()))
  if (mods.arrow?.inSight) put('arrow.inSight grid', () => { const g: number[] = []; for (let x = 0; x <= 1920; x += 16) for (let y = 0; y <= 1300; y += 16) if (mods.arrow!.inSight(x, y, 0)) g.push(x * 2000 + y); return g })
  if (mods.heave?.inHeaveSight) put('heave.inHeaveSight grid', () => { const g: number[] = []; for (let x = -960; x <= 960; x += 16) for (let y = -660; y <= 660; y += 16) if (mods.heave!.inHeaveSight(x, y, 0)) g.push(x * 2000 + y); return g })
  const sights = mods.heave?.heaveSights?.() as { f: number }[] | undefined
  console.log('MODE', MODE, 'ROUND2', CUE.ROUND2, 'ARMS', CUE.ARMS, 'TURN', CUE.TURN, 'SLAM_AT', plan.SLAM_AT?.frame, 'heaveSights', sights?.length, 'last f', sights?.[sights.length - 1]?.f)
  for (const [k, v] of Object.entries(asked)) console.log('ASKED', k, 'n', v.length, 'from', Math.min(...v), 'to', Math.max(...v))
  writeFileSync(`/tmp/wreck-r2/out-${process.env.ZTREE ?? 't'}-${SHOTS || 'tree'}-${MODE}.json`, JSON.stringify(out, null, 1))
  writeFileSync(`/tmp/wreck-r2/full-${process.env.ZTREE ?? 't'}-${SHOTS || 'tree'}-${MODE}.json`, JSON.stringify(full))
  console.log('NAMES', Object.keys(out).length, 'THREW', Object.values(out).filter((v) => v.startsWith('THREW')).length)
})
