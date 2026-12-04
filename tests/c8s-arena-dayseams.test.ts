// The seams by day after the finishing blast (Change Note 013 item 13: "after it ends the ground glows redder and hotter, scorched and smoking").
// The Builder, 10:33 AM MT Dec 2: "it reads as heat that fades through the walk (about half of 10106 on 10250, about a quarter on 10370), no box rises, no tube".
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CUE, setFilmFrame } from '../src/boss/film/cues'
import { makeLava } from '../src/arena/lava'
import { LAVA_DAY_HOT, lavaDayFade, lavaHotDay } from '../src/arena/lava/under'
import { ARENA, SEAMS } from '../src/arena/layout'

// Px of the walk's picture at 960 per page px beside the fork (MEASURED on the pictures of draft 14).
const AT960 = 0.74

const src = (name: string): string => readFileSync(new URL('../src/arena/' + name, import.meta.url), 'utf8')

describe('the day seams cool through the walk', () => {
  it('one curve: whole at the walk\'s first step, about half at six tenths of the way, about a quarter at the press, never rising and never out', () => {
    const F = LAVA_DAY_HOT.fade
    expect(lavaDayFade(0)).toBe(1)
    expect(lavaDayFade(F.from)).toBe(1)
    let was = 1
    for (let s = 0; s <= 1.0001; s += 0.01) { const k = lavaDayFade(s); expect(k, `share ${s.toFixed(2)}`).toBeLessThanOrEqual(was + 1e-12); was = k }
    expect(lavaDayFade(0.6)).toBeGreaterThan(0.4)
    expect(lavaDayFade(0.6)).toBeLessThan(0.6)
    expect(lavaDayFade(1)).toBeGreaterThan(0.2)
    expect(lavaDayFade(1)).toBeLessThan(0.3)
    // Past the press it stays where the press left it.
    expect(lavaDayFade(3)).toBe(lavaDayFade(1))
    expect(F.half).toBeGreaterThan(0)
    expect(F.lift).toBeGreaterThanOrEqual(1)
  })

  it('the film\'s frame sets it, by the cues\' names; outside a film frame it is nothing', () => {
    const lava = makeLava(7)
    try {
      setFilmFrame(null)
      lava.pose()
      expect(lavaHotDay.value.w).toBe(0)
      setFilmFrame(CUE.WALK)
      lava.pose()
      expect(lavaHotDay.value.w).toBe(1)
      setFilmFrame(CUE.PRESS)
      lava.pose()
      expect(lavaHotDay.value.w).toBeCloseTo(lavaDayFade(1), 9)
      const mid = Math.round((CUE.WALK + CUE.PRESS) / 2)
      setFilmFrame(mid)
      lava.pose()
      expect(lavaHotDay.value.w).toBeCloseTo(lavaDayFade((mid - CUE.WALK) / (CUE.PRESS - CUE.WALK)), 9)
    } finally {
      setFilmFrame(null)
      lava.pose()
      lava.dispose()
    }
    expect(lavaHotDay.value.w).toBe(0)
  })

  it('everything that glows in a seam by day follows that curve: the melt, the far seams\' ember line, the embers, the light under the lips', () => {
    const under = src('lava/under.ts'), index = src('lava/index.ts'), ground = src('ground.ts')
    // The melt's heat: the place's share times the curve, in one function; the place's share alone has no time in it.
    const place = under.slice(under.indexOf('float lavaPlaceDay'), under.indexOf('float lavaHotDay'))
    expect(place.length).toBeGreaterThan(50)
    expect(place.includes('uHotDay.w')).toBe(false)
    const hot = under.slice(under.indexOf('float lavaHotDay'), under.indexOf('float lavaNearDay'))
    expect(hot.includes('uHotDay.w * lavaPlaceDay( at )')).toBe(true)
    // The ember line of a far seam: drawn by the place, cooled by the curve; never by one minus the heat, which grows as the heat falls
    // (MEASURED on draft 13b: the top left box rose by 103 red px over the walk).
    const line = index.split('\n').find((l) => l.includes('float lineD ='))!
    expect(line.includes('1.0 - lavaPlaceDay( vAt )')).toBe(true)
    expect(line.includes('LAVA_DAY_HOT.lineCools')).toBe(true)
    expect(line.includes('1.0 - hotD')).toBe(false)
    expect(LAVA_DAY_HOT.lineCools).toBeGreaterThan(0)
    expect(LAVA_DAY_HOT.lineCools).toBeLessThan(0.5)
    // The embers.
    // (Draft 14: they are light thrown by the melt and go out faster than it, by the heat raised to `emberFalls`; never slower than the heat.)
    expect(index.includes('float emberCool = mix( ${LAVA_DAY_HOT.embers[0].toFixed(2)}, 1.0, pow( clamp( uHotDay.w, 0.0001, 1.0 ), ${LAVA_DAY_HOT.emberFalls.toFixed(2)} ) * step( 0.0001, uHotDay.w ) );')).toBe(true)
    expect(LAVA_DAY_HOT.emberFalls).toBeGreaterThanOrEqual(1)
    // The light under a channel's lip: between its cold colour and its lit one by the same value.
    expect(ground.includes('shader.uniforms.arenaHotDay = lavaHotDay')).toBe(true)
    expect(ground.includes('LAVA_DAY_HOT.wallCold')).toBe(true)
    // (Draft 14: by the heat raised to `wallFalls`, and nothing of it outside the film.)
    expect(ground.includes("pow( clamp( arenaHotDay.w, 0.0001, 1.0 ), ' + LAVA_DAY_HOT.wallFalls.toFixed(2) + ' ) * step( 0.0001, arenaHotDay.w )")).toBe(true)
    expect(LAVA_DAY_HOT.wallFalls).toBeGreaterThanOrEqual(1)
    // (Draft 15, the sheet critic 12:14 PM MT Dec 2: "the bed between its pools does not redden". The cold colour is stone, warm but not red: no brighter in
    // red than the lit one, far less red against its blue, and under the red measure of the sheets, R over 1.6 B, after the screen's curve. Draft 14 asked
    // every part of it under the lit colour's; a stone's blue is over an ember's, so that line asked a red-brown, which never left the count.)
    const cold = LAVA_DAY_HOT.wallCold, lit = LAVA_DAY_HOT.wall[1]!
    expect(cold[0]).toBeLessThan(lit[0]!); expect(cold[1]).toBeLessThan(lit[1]!)
    expect(cold[0]).toBeGreaterThan(cold[1]); expect(cold[1]).toBeGreaterThan(cold[2])
    const screen = (v: number): number => Math.pow(v, 1 / 2.2)
    expect(screen(cold[0]) / screen(cold[2])).toBeLessThan(1.6)
    expect(screen(lit[0]!) / screen(lit[2]!)).toBeGreaterThan(1.6)
    // The deep of a wall cools the same way, darker.
    const deep = LAVA_DAY_HOT.wallDeepCold
    expect(ground.includes('LAVA_DAY_HOT.wallDeepCold')).toBe(true)
    for (let i = 0; i < 3; i++) expect(deep[i]!).toBeLessThan(cold[i]!)
    expect(screen(deep[0]) / screen(deep[2])).toBeLessThan(1.6)
  })
})

describe('the melt of a day seam is broken, never a tube (the sheet critic, 10:20 AM MT Dec 2)', () => {
  it('its width changes by a third along it, islands of crust lie in it, its heat changes in stretches and is most beside the scorch', () => {
    const B = LAVA_DAY_HOT.broken
    expect(B.wide).toBeGreaterThanOrEqual(0.33)
    expect(B.wide).toBeLessThan(1)
    expect(B.isles[0]).toBeLessThan(B.isles[1])
    expect(B.along).toBeGreaterThanOrEqual(0.4)
    expect(B.far).toBeLessThan(1)
    expect(B.torn).toBeGreaterThan(0.5)
  })
  it('opens widest and longest near the scorch, and far seams stay lean', () => {
    const N = LAVA_DAY_HOT.near
    expect(N.reach).toBeGreaterThan(0)
    expect(N.reach).toBeLessThan(LAVA_DAY_HOT.reach)
    expect(N.open).toBeGreaterThan(LAVA_DAY_HOT.open[1])
    // Not so wide that the seam is one orange band (SEEN on draft 11a at 0.5).
    expect(LAVA_DAY_HOT.open[1] + N.open).toBeLessThan(0.7)
    expect(N.breaks).toBeLessThan(LAVA_DAY_HOT.breaks)
  })
  it('beside a slab that has sunk or been lifted the seam is a cleft narrower than the channel, 8 to 10 px wide in the walk\'s picture at 960, and the melt dimmer', () => {
    const B = LAVA_DAY_HOT.broken
    expect(B.poolAt[0]).toBeLessThan(B.poolAt[1])
    expect(B.pool).toBeLessThan(1)
    // (The sheet critic, 11:07 AM MT Dec 2, asked the cleft "8 to 10 px wide at 960": this line asked before that it be narrower than a channel's cleft, which was his
    // earlier ask and is replaced by this one. AT960: px of the walk's picture at 960 per page px beside the fork, MEASURED 0.74.)
    expect(B.poolCleft).toBeLessThan(1)
    expect(2 * ARENA.seamHalf * B.poolCleft * AT960).toBeGreaterThanOrEqual(8)
    expect(2 * ARENA.seamHalf * B.poolCleft * AT960).toBeLessThanOrEqual(10)
    expect(src('lava/index.ts').includes('varying float vPoolD;')).toBe(true)
  })
})

describe('the seam through a pool\'s crust and the south reach (the sheet critic, 11:07 AM MT Dec 2; draft 14, kept in draft 15)', () => {
  const U = LAVA_DAY_HOT.upright, I = LAVA_DAY_HOT.broken.isle
  const index = src('lava/index.ts')
  // What the walk has left of the heat on film frame 10250 and at the press, by the cues' names.
  const at = (frame: number): number => lavaDayFade((frame - CUE.WALK) / (CUE.PRESS - CUE.WALK))
  const mid = at(CUE.WALK + Math.round(0.6 * (CUE.PRESS - CUE.WALK))), press = at(CUE.PRESS)

  // (Draft 15, the sheet critic 12:14 PM MT Dec 2: "the pools torn: ragged, unlike in size". His 11:07 AM numbers, every pool 15 to 30 px and 20 to 40 px of
  // crust between, are replaced by this ask: the longest is over twice the shortest, so the two ends of the range lie outside 15 to 30. Before its ends are torn.)
  it('the melt is seen only in pools, unlike in size: the longest over twice the shortest, 10 to 35 px long at six tenths of the walk, 20 px or more of dark crust between, two or three to a seam beside the middle slab', () => {
    const size = Math.pow(mid, U.shrinks)
    expect(U.long[1] / U.long[0]).toBeGreaterThanOrEqual(2)
    for (const long of U.long) {
      const px = 2 * long * U.every * size * AT960
      expect(px, `a pool of ${long}`).toBeGreaterThanOrEqual(10)
      expect(px, `a pool of ${long}`).toBeLessThanOrEqual(35)
      const gap = U.every * AT960 - px
      expect(gap, `the crust beside a pool of ${long}`).toBeGreaterThanOrEqual(20)
      expect(gap, `the crust beside a pool of ${long}`).toBeLessThanOrEqual(50)
    }
    // Strayed as far as it may, a pool never meets its neighbour.
    expect(U.strays + 2 * U.long[1]).toBeLessThan(1)
    for (const id of ['l', 'tl', 'bl']) {
      const n = SEAMS.find((s) => s.id === id)!.length / U.every
      expect(n, id).toBeGreaterThanOrEqual(2)
      expect(n, id).toBeLessThanOrEqual(3.5)
    }
    expect(index.includes('float lensD = sqrt( max( 0.0, 1.0 - fromD * fromD ) )')).toBe(true)
    // (Draft 15: by `kindD`, which is the cleft's own share or LAVA_DAY_HOT.oneKind, whichever is more.)
    expect(index.includes('crustD = mix( crustD, 1.0 - poolIn, kindD );')).toBe(true)
  })

  it('a pool closes as it cools: at the press about half the face it had at six tenths of the walk, and none of it outside the film', () => {
    const share = Math.pow(press / mid, 2 * U.shrinks)
    expect(share).toBeGreaterThan(0.4)
    expect(share).toBeLessThan(0.6)
    expect(U.dims).toBeLessThanOrEqual(1)
    const lens = index.split('\n').find((l) => l.includes('float lensD ='))!
    expect(lens.includes('step( 0.0001, uHotDay.w )')).toBe(true)
  })

  it('no red where there is no pool: the ember line is off on such a seam, its walls are dark, and its lit lip is the west one', () => {
    const line = index.split('\n').find((l) => l.includes('float lineD ='))!
    expect(line.includes('( 1.0 - vPoolD )')).toBe(true)
    for (let i = 0; i < 3; i++) { expect(U.wall[i]!).toBeLessThan(0.1); expect(U.lip[i]!).toBeGreaterThan(4 * U.wall[i]!) }
    // The arena's frame: x to the east. The seam west of the middle slab runs up the page, so its west lip is the one toward -x.
    expect(U.toLit[0]).toBeLessThan(0)
    expect(U.toLit[1]).toBe(0)
    // None toward a seam's two ends: the Y at its top stays dark.
    expect(U.ends[0]).toBeGreaterThan(0)
    expect(U.ends[0]).toBeLessThan(U.ends[1])
    // The melt of a pool is orange, never white or yellow, and no brighter than a channel's.
    expect(U.glow[0]).toBeLessThan(1); expect(U.glow[1]).toBeLessThan(0.4 * U.glow[0]); expect(U.glow[2]).toBeLessThan(0.1)
    for (let i = 0; i < 3; i++) expect(U.rim[i]!).toBeLessThan(U.glow[i]!)
  })

  it('islands of cold crust lie all along a channel: three to five on the south east seam, each 10 to 25 px long at 960, and the bed\'s width changes by a third', () => {
    const n = SEAMS.find((s) => s.id === 'bl')!.length / I.every
    expect(n).toBeGreaterThanOrEqual(3)
    expect(n).toBeLessThanOrEqual(5)
    for (const long of I.long) { expect(2 * long * AT960).toBeGreaterThanOrEqual(10); expect(2 * long * AT960).toBeLessThanOrEqual(25) }
    // An island stays an island: shorter than its stretch by a wide margin, narrower than the bed.
    expect(2 * I.long[1] + I.strays * I.every).toBeLessThan(I.every)
    expect(I.wide[1]).toBeLessThan(1)
    expect(LAVA_DAY_HOT.broken.shelf).toBeLessThanOrEqual(0.67)
    expect(index.includes('float coldD = max( isleFarD, shelfD ) * ( 1.0 - vPoolD );')).toBe(true)
    // By stretches, not by a pattern's level (which stood high over 100 px on end along this seam, MEASURED on draft 14c).
    const isle = index.split('\n').find((l) => l.includes('float isleFarD ='))!
    expect(isle.includes('lavaNoise')).toBe(false)
  })
})

describe('draft 15: one kind of seam, torn pools, no reddening (the sheet critic, 12:14 PM MT Dec 2)', () => {
  const index = src('lava/index.ts'), T = LAVA_DAY_HOT.torn, B = LAVA_DAY_HOT.bridge, U = LAVA_DAY_HOT.upright
  const line = (has: string): string => { const l = index.split('\n').find((x) => x.includes(has)); expect(l, has).toBeDefined(); return l! }

  it('every channel by day is the cleft\'s kind: a crusted bed with the melt only in pools', () => {
    expect(LAVA_DAY_HOT.oneKind).toBe(1)
    expect(line('float kindD =').includes('max( vPoolD, ${LAVA_DAY_HOT.oneKind.toFixed(2)} )')).toBe(true)
    // The pool's colour and its halo go on by the kind, not by the cleft alone.
    expect(index.includes('meltC = mix( meltC, poolC, poolIn * kindD );')).toBe(true)
  })

  it('THE CAUSE of the reddening over the words is out: the bed between the pools is a dark stone that has no time in it, and where a pool is not the crust is whole', () => {
    // MEASURED on draft 14: the seam over the words kept 71 in 100 of its red from 10250 to the press while the others kept 45 to 52: the open bed of a
    // channel stayed a saturated red at low heat and its crust thinned as the heat fell. The crust of a channel is now 1 - poolIn whatever the heat.
    const bed = line('LAVA_DAY_HOT.torn.bed.map((v) => v.toFixed(3)).join')
    expect(bed.includes('uHotDay')).toBe(false)
    const screen = (v: number): number => Math.pow(v, 1 / 2.2)
    expect(screen(T.bed[0]) / screen(T.bed[2])).toBeLessThan(1.6)
    expect(screen(T.bed[0]) * 255).toBeLessThan(140)
    // A pool only closes as the heat falls (sizeD under one, a power of the curve), and its flecks of crust only grow.
    expect(U.shrinks).toBeGreaterThan(0)
    expect(T.fleckCold).toBeLessThanOrEqual(T.fleck[0])
    expect(line('float fleckAt =').includes('mix( ${LAVA_DAY_HOT.torn.fleckCold.toFixed(2)}, ${LAVA_DAY_HOT.torn.fleck[0].toFixed(2)}, clamp( uHotDay.w, 0.0, 1.0 ) )')).toBe(true)
    // The warm light on the lips falls no slower than the root of the heat and is nothing outside the film's day.
    expect(LAVA_DAY_HOT.bloomFalls).toBeGreaterThan(0)
    expect(index.includes('pow( lavaHotDay( at ), ${LAVA_DAY_HOT.bloomFalls.toFixed(2)} )')).toBe(true)
  })

  it('a pool is torn: its ends and sides ragged, each its own width, the widest over twice the narrowest, lying off the middle, its bright core off centre, flecks of crust in it', () => {
    expect(T.ends).toBeGreaterThan(0.5)
    expect(T.edge).toBeGreaterThan(0.5)
    expect(T.fine).toBeGreaterThan(0.2)
    expect(T.wide[1] / T.wide[0]).toBeGreaterThanOrEqual(2)
    expect(T.aside).toBeGreaterThan(0.2)
    expect(T.core[0]).toBeGreaterThan(0.25)
    expect(T.fleck[0]).toBeLessThan(T.fleck[1])
    expect(line('float fromD =').includes('* ragD')).toBe(true)
    expect(line('float sharePD =').includes('* ragD')).toBe(true)
    expect(line('float sharePD =').includes('wideOwnD')).toBe(true)
    expect(line('float sideS =').includes('LAVA_DAY_HOT.torn.aside')).toBe(true)
    expect(line('float fleckD =').includes('( 1.0 - coreD )')).toBe(true)
  })

  it('an ordinary channel lies in lengths: broken grey stone across it from wall to wall, in pieces, two or three lengths on the south reach, and no pool under a bridge', () => {
    const n = SEAMS.find((s) => s.id === 'bl')!.length / B.every
    expect(n).toBeGreaterThanOrEqual(1.5)
    expect(n).toBeLessThanOrEqual(3.5)
    expect(2 * B.long[1] + B.strays * B.every).toBeLessThan(B.every)
    expect(B.pieces[0]).toBeLessThan(B.pieces[1])
    // Grey: no part of it over another by a fifth, and darker than a slab's top.
    for (const c of [B.lit, B.dark]) { expect(Math.max(...c) / Math.min(...c)).toBeLessThan(1.2); expect(Math.max(...c)).toBeLessThan(0.3) }
    expect(line('float poolIn =').includes('( 1.0 - bridgeAll )')).toBe(true)
    // Not on the cleft through a pool's crust (the critic took that seam at draft 14 as it was).
    expect(line('float bridgeD =').includes('( 1.0 - vPoolD )')).toBe(true)
  })
})
