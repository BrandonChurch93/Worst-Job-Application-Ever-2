// The lava of the film's boss arena: its curves by film frame, read from the cue table, and that nothing of it exists outside a film frame.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { arrowAt } from '../src/boss/film/path'
import { DROP_GONE, DROP_NEAR, GEYSERS, JET_NEAR, LAVA, MARK, nearestSeam, seamPoint, blastBand, blastLine, blastSeams, wavesAt, flareAt, geyserUp, geysers, poolOf, headOf, jetInSight, jetIsClear, lensOfFrame, lavaAt, makeLava, slamBlow, slamReaches, spits } from '../src/arena/lava'
import { POWER_AURA, POWER_BURST, POWER_PULSES } from '../src/cursor/act/aura'
import { beamEnd, furrow, joined } from '../src/arena/wounds/furrow'
import { finishBeamAt } from '../src/boss/film/beam'
import { LAVA_BOUNCE, LAVA_BOUNCE_GLSL, LAVA_DAY, LAVA_NEAR_GLSL, LAVA_NEAR_WHOLE, LAVA_WALL, UNDER, bounced, fillNear, flareUniforms, lavaBounceK, lavaBounceLine, lavaCutAt, lavaCutK, lavaCutLine, lavaDay, lavaNear, lavaWall, underlit } from '../src/arena/lava/under'
import { ROOM_CLEARS, roomDay } from '../src/arena/roomlight'
import { KEEP, WORDS, floorKept, nearStand, offKept, offWords, wordsBox } from '../src/arena/clear'
import { SCORCH } from '../src/arena/scorch'
import { LAST } from '../src/boss/tune'
import { bossPlaceAt, shockAt } from '../src/boss/film/act'
import { filmLens, sceneShot } from '../src/boss/film/shots'
import { FIRE, arrowBox, clearOfArrow, greatClearOfArrow, lightClearOfArrow, type Pic } from '../src/arena/lava/fire'
import * as THREE from 'three'
import { BAR_CLEAR, BAR_KEEP, BAR_ROOM, BAR_SINK, BTN_KEEP, clearOfBar, keepButtonClear } from '../src/arena/lava/bar'
import { WISP_DAY, wispDay } from '../src/arena/finish'
import { BURST, burstClearOf, burstHeave, burstSpan, burstThrows, burstUp, throwAt } from '../src/arena/lava/burst'
import { GOUT, goutClearOf, goutLife, goutMaterial, goutSize, goutThrowAt, goutThrows, goutUp } from '../src/arena/lava/gout'
import { EYE } from '../src/arena/layout'
import { ARENA, SEAMS as ARENA_SEAMS } from '../src/arena/layout'

describe('the lava in the seams, by film frame', () => {
  it('is off before the slam cracks the slabs and after the scene, and rises cue by cue', () => {
    expect(lavaAt(SCENE.first).on).toBe(false)
    // Round one: the seams only glow, there is no lava before the slam has cracked the slabs.
    expect(lavaAt(CUE.FORMED).on).toBe(false)
    expect(lavaAt(CUE.SLAM).glow).toBe(1)
    expect(lavaAt(CUE.SLAM).lava).toBe(0)
    expect(lavaAt(CUE.SLAM).fill).toBe(0)
    expect(lavaAt(CUE.HIT2).fill).toBeCloseTo(0.2, 6)
    expect(lavaAt(CUE.ROUND2).fill).toBeCloseTo(0.5, 6)
    expect(lavaAt(CUE.STAGE2).fill).toBe(1)
    expect(lavaAt(CUE.STAGE2).spill).toBe(0)
    expect(lavaAt(CUE.VOLLEY).spill).toBeGreaterThan(0.6)
    expect(lavaAt(SCENE.last + 1).on).toBe(false)
  })
  it('never sinks and never draws back: the fill and the spill only grow to the end of the scene', () => {
    let fill = 0, spill = 0, cool = 0
    for (let f = SCENE.first; f <= SCENE.last; f++) {
      const s = lavaAt(f)
      if (!s.on) continue
      expect(s.fill).toBeGreaterThanOrEqual(fill)
      expect(s.spill).toBeGreaterThanOrEqual(spill - 1e-9)
      expect(s.cool).toBeGreaterThanOrEqual(cool)
      fill = s.fill; spill = s.spill; cool = s.cool
    }
    expect(fill).toBe(1)
    expect(spill).toBeCloseTo(1, 6)
    expect(cool).toBeCloseTo(LAVA.dies.to, 6)
  })
  it('stands at the brim and molten when the finishing beam fires; the blast puts the fires out: dull on the frame before the walk, wholly a second after the beam, and held', () => {
    expect(lavaAt(CUE.FIRE).fill).toBe(1)
    expect(lavaAt(CUE.FIRE).cool).toBe(0)
    expect(LAVA.dies.from).toBe('GONE')
    // It begins while the beam still burns, after the breaks, and not before.
    const begins = CUE.GONE - LAVA.dies.early * SCENE.fps
    expect(begins).toBeGreaterThan(CUE.BREAKS)
    expect(begins).toBeLessThan(CUE.GONE)
    expect(lavaAt(Math.floor(begins)).cool).toBe(0)
    // The frame the video stands on for the visitor is the one before the walk.
    expect(lavaAt(CUE.WALK - 1).cool).toBeGreaterThanOrEqual(0.9 * LAVA.dies.to)
    expect(lavaAt(CUE.GONE + SCENE.fps).cool).toBeCloseTo(LAVA.dies.to, 6)
    expect(lavaAt(CUE.PRESS).cool).toBeCloseTo(LAVA.dies.to, 6)
    // Dull, not out: it stays to the end of the scene.
    expect(LAVA.dull).toBeGreaterThan(0.8)
    expect(LAVA.dull).toBeLessThan(1)
    expect(lavaAt(SCENE.last).on).toBe(true)
    expect(lavaAt(CUE.PRESS).spill).toBeCloseTo(1, 6)
  })
  it('leaves a band beside the finishing cut when the beam is gone: no lava within about 220 px of the cut on each side, whole again by about 300 px, from behind the hands to the far end of the cut', () => {
    const band = blastBand()!, line = blastLine()!
    expect(band.inner).toBeGreaterThan(200)
    expect(band.inner).toBeLessThan(240)
    expect(band.outer).toBeGreaterThan(280)
    expect(band.outer).toBeLessThan(320)
    // It ends where the cut ends and begins behind the hands, on the cut's own line.
    expect(band.to).toEqual(line.to)
    const hands = finishBeamAt(CUE.FIRE + 12)!
    const ex = band.to.x - band.from.x, ey = band.to.y - band.from.y, long = Math.hypot(ex, ey)
    const along = ((hands.x - band.from.x) * ex + (hands.y - band.from.y) * ey) / long
    expect(along).toBeGreaterThan(LAVA.answer.blast.band.back - 30)
    expect(along).toBeLessThan(LAVA.answer.blast.band.back + 30)
    expect(Math.abs((hands.x - band.from.x) * ey - (hands.y - band.from.y) * ex) / long).toBeLessThan(40)
    // As the stuffs and the posed things read it: nothing left on the line, all of it left far from it, nothing taken while the band has not come.
    const w = (p: { x: number; y: number }): [number, number] => [p.x - 960, 540 - p.y]
    lavaCutLine.value.set(...w(band.from), ...w(band.to))
    lavaCutK.value.set(band.inner, band.outer, 1)
    const mid = { x: (band.from.x + band.to.x) / 2, y: (band.from.y + band.to.y) / 2 }
    expect(lavaCutAt(...w(mid))).toBe(0)
    expect(lavaCutAt(...w({ x: mid.x, y: mid.y - band.inner + 5 }))).toBeLessThan(0.02)
    expect(lavaCutAt(...w({ x: mid.x, y: mid.y - band.outer - 20 }))).toBe(1)
    lavaCutK.value.z = 0
    expect(lavaCutAt(...w(mid))).toBe(1)
  })
})

describe('the geysers', () => {
  const list = geysers()
  it('answer events: each bursts within 6 film frames after a break of the list (the slam, a rocket strike, a beam, a strike of the volley, the fall), on the page', () => {
    expect(list.length).toBeGreaterThanOrEqual(12)
    for (const why of ['slam', 'rocket', 'beam', 'volley', 'fall']) expect(list.some((g) => g.why === why), why).toBe(true)
    // The fall's jets answer the strike of the body where the list names it (a crater at DOWN), else the slab's breaking; the split shot's jet is there once the list has its trench.
    const cueOf: Record<string, string> = { slam: 'SLAM', split: FILM_BREAKS.find((b) => b.arena.startsWith('split.'))?.cue ?? 'ROUND2', rocket: 'ROCKETS', beam: 'BEAMS3', volley: 'VOLLEY', fall: FILM_BREAKS.some((b) => b.thing === 'crater' && b.cue === 'DOWN') ? 'DOWN' : 'FALL' }
    for (const g of list) {
      // The finishing blast is a cue, not a break of the list: its jets burst as the beam's head passes a seam (the wreck helper's furrow says when) and are down before the beam is.
      if (g.why === 'blast') {
        expect(blastSeams().some((c) => c.rut.born === g.event)).toBe(true)
        expect(g.event).toBeGreaterThanOrEqual(CUE.FIRE)
        expect(g.frame + g.jet * SCENE.fps).toBeLessThan(beamEnd())
      } else {
        expect(FILM_BREAKS.some((b) => b.frame === g.event && b.cue === cueOf[g.why]), `${g.why} at ${g.event}`).toBe(true)
        expect(g.frame).toBeLessThan(CUE.FIRE)
      }
      expect(g.frame - g.event).toBeGreaterThan(0)
      expect(g.frame - g.event).toBeLessThanOrEqual(GEYSERS.within)
      expect(g.x).toBeGreaterThan(0)
      expect(g.x).toBeLessThan(1920)
      expect(g.y).toBeGreaterThan(0)
      expect(g.y).toBeLessThan(1080)
      // No jet before there is lava: the first follow the crack of the slam.
      expect(lavaAt(g.frame).lava).toBeGreaterThan(0)
    }
  })
  it('stand at nothing before their frame, at full height while they jet, and fall back into their pools: a burst, not a fountain that stands to the end', () => {
    // However a move of a cue deals a jet's unevenness, it lasts long enough to stand at its full height before it falls.
    expect(LAVA.geyser.full).toBeGreaterThanOrEqual(1.49)
    for (const g of list) {
      // (By its own rise where it has one: the slam's are thrown up by the blow, faster than a seam that boils over.)
      expect(g.jet).toBeGreaterThanOrEqual((g.rise ?? LAVA.geyser.rise) * LAVA.geyser.full)
      expect(geyserUp(g, g.frame - 1)).toBe(0)
      expect(geyserUp(g, g.frame + 0.6 * g.jet * SCENE.fps)).toBeGreaterThan(0.9)
      // Down within its jet, its fall and what it takes to die; nothing of the column is left at the end. Its pool stays.
      expect(geyserUp(g, g.frame + (g.jet + LAVA.geyser.fall + GEYSERS.dies) * SCENE.fps + 1)).toBe(0)
      expect(geyserUp(g, SCENE.last)).toBe(0)
    }
  })

  it('never has more than a few standing tall at one frame', () => {
    for (let frame = SCENE.first; frame <= SCENE.last; frame++) {
      expect(list.filter((g) => geyserUp(g, frame) > 0.5).length, `frame ${frame}`).toBeLessThanOrEqual(GEYSERS.most)
    }
  })

  // Restated Dec 2 on the Builder's ruling of 2:13 AM MT ("your slabs and jets answer the blow: they start at the contact and travel
  // outward, later with distance; none rises between the lens and him and none veils him"; the lens "faces the boss, low, with the arrow
  // in the near ground"). Before it three jets stood by written frames at places chosen for the old low lens (the sheet critic,
  // 07:19Z Dec 2: "at three unlike places 150 px or more apart at 960, of unlike heights. Three at one place read as one."): the
  // places are still unlike and far apart and the heights unlike; the frames are now the shock's.
  it('at the slam the jets answer the blow: each on its named seam point breaks out as the boss\'s shock ring reaches it, later with distance, the nearest the tallest; all on the blow\'s side of the arrow and far from him; none is held', () => {
    const slam = list.filter((g) => g.why === 'slam')
    expect(slam.length).toBe(GEYSERS.slam.count)
    expect(GEYSERS.slam.places.length).toBeGreaterThanOrEqual(GEYSERS.slam.count)
    const craters = FILM_BREAKS.filter((b) => b.thing === 'crater' && b.cue === 'SLAM')
    const blow = slamBlow()!
    expect(craters.some((b) => b.x === blow.x && b.y === blow.y && b.frame === blow.frame)).toBe(true)
    const far = (p: { x: number; y: number }): number => Math.hypot(p.x - blow.x, p.y - blow.y)
    slam.forEach((g, n) => {
      // The point is on the seam named, at the share named: the one place to move it.
      const [id, share] = GEYSERS.slam.places[n]!
      const seam = ARENA_SEAMS.findIndex((q) => q.id === id)
      const want = seamPoint(seam, share * ARENA_SEAMS[seam]!.length)
      expect(Math.hypot(want.x - g.x, want.y - g.y), `jet ${n}`).toBeLessThan(GEYSERS.slide)
      // It answers the blow: on the frame the shock ring reaches its place, which is the ring's own radius (no frame of mine), after the
      // blow and within the frames an answer has.
      expect(g.frame, `jet ${n}`).toBe(slamReaches(want))
      const ring = shockAt(g.frame, 'slam')
      expect(ring, `jet ${n}`).not.toBeNull()
      expect(ring!.r, `jet ${n}`).toBeGreaterThanOrEqual(far(want))
      expect(shockAt(g.frame - 0.25, 'slam')?.r ?? 0, `jet ${n}`).toBeLessThan(far(want))
      expect(g.frame - blow.frame, `jet ${n}`).toBeGreaterThan(0)
      expect(g.frame - blow.frame, `jet ${n}`).toBeLessThanOrEqual(GEYSERS.within)
      expect(far(g), `jet ${n}`).toBeLessThanOrEqual(GEYSERS.slam.reach)
      // Never on the arrow, never across the Submit button: from its foot to its head, as the picture from above shows it.
      expect(jetIsClear(g), `jet ${n}`).toBe(true)
      const head = headOf(g)
      for (let k = 0; k <= 20; k++) {
        const x = g.x + ((head.x - g.x) * k) / 20, y = g.y + ((head.y - g.y) * k) / 20
        expect(Math.hypot(x - ARENA.slot.x, y - ARENA.slot.y), `jet ${n}`).toBeGreaterThanOrEqual(GEYSERS.clear.slot)
      }
      // Far from him, as the track has him at every frame it stands and its clots fly and as the picture draws him; and on the blow's
      // side of him: the lens of the slam looks from behind him toward the boss, so what stands there stands beyond him, never
      // between the lens and him.
      for (const him of goutClearOf(g)) {
        expect(Math.hypot(g.x - him.x, g.y - him.y), `jet ${n}`).toBeGreaterThanOrEqual(GOUT.clear.stand)
        const line = Math.hypot(blow.x - him.x, blow.y - him.y)
        expect(((g.x - him.x) * (blow.x - him.x) + (g.y - him.y) * (blow.y - him.y)) / line, `jet ${n}`).toBeGreaterThan(0)
      }
      expect(g.held ?? false, `jet ${n}`).toBe(false)
      expect(g.rise).toBe(GEYSERS.slam.rise)
      slam.forEach((q, m) => {
        if (m <= n) return
        // Unlike places: far apart on the page. Unlike heights: each a fifth or more off the other.
        expect(Math.hypot(q.x - g.x, q.y - g.y), `jets ${n} and ${m}`).toBeGreaterThanOrEqual(GEYSERS.clear.apart)
        expect(Math.abs(q.height - g.height) / Math.max(q.height, g.height), `jets ${n} and ${m}`).toBeGreaterThanOrEqual(0.2)
        // Later with distance, and lower.
        expect(Math.sign(q.frame - g.frame), `jets ${n} and ${m}`).toBe(Math.sign(far(q) - far(g)))
        expect(Math.sign(q.height - g.height), `jets ${n} and ${m}`).toBe(-Math.sign(far(q) - far(g)))
      })
    })
    // Every one of them is up before the shock has reached him.
    const him = arrowAt(blow.frame)!
    for (const g of slam) expect(g.frame).toBeLessThan(slamReaches(him))
  })

  // The sheet critic, 08:56Z Dec 2: "A jet is heavy: a thick column that rises, slows, breaks at its top into 3 to 6 clots and falls back
  // in an arc inside 12 to 16 frames; crust flecks on its skin; a splash ring at its foot and warm light on the floor for one and a half
  // jet widths. No curled tip, no smooth taper."; "Drops as lava: round clots ... stretched no more than 2 to 1, opaque."
  it('each of them is drawn as a gout: thick, up and down again inside 12 to 16 frames, its head broken into 3 to 6 clots at its top, a ring of small clots from its foot, every clot down clear of the arrow', () => {
    const slam = list.filter((g) => g.why === 'slam')
    const blow = slamBlow()!
    slam.forEach((g, n) => {
      const frames = goutLife(g) * SCENE.fps
      expect(frames, `gout ${n}`).toBeGreaterThanOrEqual(12)
      expect(frames, `gout ${n}`).toBeLessThanOrEqual(16.01)
      // Nothing before it, nothing once it is down; it slows to its top and falls back faster.
      expect(goutUp(g, g.frame)).toBe(0)
      expect(goutUp(g, g.frame + frames + 0.001)).toBe(0)
      const top = g.frame + frames * GOUT.apex
      expect(goutUp(g, top)).toBeCloseTo(1, 5)
      expect(goutUp(g, g.frame + 1) - goutUp(g, g.frame)).toBeGreaterThan(goutUp(g, top) - goutUp(g, top - 1))
      for (let f = g.frame + 0.5; f < top; f += 0.5) expect(goutUp(g, f)).toBeGreaterThan(goutUp(g, f - 0.5))
      for (let f = top + 0.5; f < g.frame + frames; f += 0.5) expect(goutUp(g, f)).toBeLessThan(goutUp(g, f - 0.5))
      // Thick: no taller than nine of its own widths, and its head wider than the column under it.
      const { high, half } = goutSize(g)
      expect(high / (2 * half), `gout ${n}`).toBeLessThanOrEqual(9)
      expect(high / (2 * half), `gout ${n}`).toBeGreaterThanOrEqual(3)
      expect(GOUT.head).toBeGreaterThan(1)
      const throws = goutThrows(7, n, g, blow)
      const tops = throws.filter((t) => t.top), ring = throws.filter((t) => !t.top)
      expect(tops.length, `gout ${n}`).toBeGreaterThanOrEqual(3)
      expect(tops.length, `gout ${n}`).toBeLessThanOrEqual(6)
      expect(ring.length, `gout ${n}`).toBeGreaterThanOrEqual(6)
      for (const t of tops) {
        // Off its head as it tops, and the way the blow drives it.
        expect(Math.abs(t.born - goutLife(g) * GOUT.apex)).toBeLessThanOrEqual(goutLife(g) * 0.15)
        expect(t.z0).toBeGreaterThanOrEqual(high * 0.8)
        const away = Math.atan2(g.y - blow.y, g.x - blow.x)
        expect(Math.abs(Math.atan2(Math.sin(t.a - away), Math.cos(t.a - away)))).toBeLessThanOrEqual(GOUT.top.fan / 2 + 1e-9)
      }
      // The ring: low, as it breaks out, round its foot and within the reach of its light.
      for (const t of ring) {
        expect(t.born).toBeLessThanOrEqual(GOUT.ring.within)
        expect(t.reach).toBeLessThanOrEqual(half + 2 * half * GOUT.ring.reach[1] + 1e-9)
        expect(t.high).toBeLessThanOrEqual(GOUT.ring.high[1])
      }
      for (const t of throws) {
        // What goes up comes down: on the floor at the end of its flight, and never higher than it left by more than its own throw.
        expect(goutThrowAt(g, t, 1).z).toBeCloseTo(0, 6)
        const land = goutThrowAt(g, t, 1)
        for (const him of goutClearOf(g)) {
          expect(Math.hypot(land.x - him.x, land.y - him.y), `gout ${n}`).toBeGreaterThanOrEqual(GOUT.clear.land - 0.01)
          for (let k = 0; k <= 1; k += 0.05) { const p = goutThrowAt(g, t, k); expect(Math.hypot(p.x - him.x, p.y - him.y), `gout ${n}`).toBeGreaterThanOrEqual(GOUT.clear.pass) }
        }
      }
    })
    expect(GOUT.stretch).toBeLessThanOrEqual(2)
    expect(GOUT.clear.stand).toBeGreaterThanOrEqual(150)
    expect(GOUT.clear.land).toBeGreaterThanOrEqual(100)
    // Its light on the floor: one and a half of its widths past its side.
    expect(GOUT.light.floor[0]).toBe(1.5)
    // Its body is opaque and takes no part of the picture's own tone: a body of melt, with crust on it, closed by a round head.
    const stuff = goutMaterial()
    expect(stuff.transparent).toBe(false)
    expect(stuff.fragmentShader).toContain('gl_FragColor = vec4( c * uHeat, 1.0 );')
    expect(stuff.fragmentShader).toContain('fleck')
    expect(stuff.vertexShader).toContain('sqrt( max( 0.0, 1.0 - k * k * k ) )')
    // No white in it: white is the hero's beam and the boss's core.
    // (Every colour written in it: every vec3 of three written decimals under 3. The others are the noise's own steps.)
    const colours = [...stuff.fragmentShader.matchAll(/vec3\( ([\d.]+), ([\d.]+), ([\d.]+) \)/g)].filter((m) => Number(m[1]) < 3 && m[0].includes('.'))
    expect(colours.length).toBeGreaterThanOrEqual(5)
    for (const m of colours) expect(Number(m[3]) / Math.max(Number(m[1]), 1e-6)).toBeLessThan(0.5)
    stuff.dispose()
  })

  it('the lens from above has the burst: a round on its named seam point, whole when that lens comes on, gone within the half second after, its spray all round and of unlike lengths, none down by the arrow', () => {
    const blow = FILM_BREAKS.find((b) => b.thing === 'crater' && b.cue === 'SLAM')!.frame
    const span = burstSpan(blow)
    const seam = ARENA_SEAMS.findIndex((q) => q.id === BURST.seam)
    const at = seamPoint(seam, BURST.share * ARENA_SEAMS[seam]!.length)
    // It answers the blow, it is whole from before the second hit to a tenth of a second after it, and then it sinks.
    expect(span.begin - blow).toBeGreaterThan(0)
    expect(span.begin - blow).toBeLessThanOrEqual(GEYSERS.within)
    expect(burstUp(blow, span.begin)).toBe(0)
    expect(span.begin + BURST.rise * SCENE.fps).toBeLessThanOrEqual(CUE.HIT2)
    expect(span.end).toBeGreaterThanOrEqual(CUE.HIT2 + 0.1 * SCENE.fps)
    for (let f = Math.ceil(span.begin + BURST.rise * SCENE.fps); f <= span.end; f++) expect(burstUp(blow, f), `frame ${f}`).toBeGreaterThan(0.99)
    expect(burstUp(blow, span.gone)).toBe(0)
    expect(span.gone - span.end).toBeLessThanOrEqual(0.5 * SCENE.fps)
    for (let f = span.end; f < span.gone; f++) expect(burstUp(blow, f + 1)).toBeLessThanOrEqual(burstUp(blow, f))
    // Far from him on the page, and nothing of it comes down by him or passes over him: where the film's own track has him, and
    // where the picture from above draws him (the Builder, 1:21 AM MT Dec 2: "Keep the burst clear of the drawn place by your grid").
    const him = arrowAt(Math.round(span.end))!
    const clearOf = burstClearOf(blow)
    expect(clearOf.length).toBe(2)
    expect(clearOf[0]).toEqual({ x: him.x, y: him.y })
    expect(clearOf[1]).toEqual({ x: BURST.clear.drawn[0], y: BURST.clear.drawn[1] })
    for (const h of clearOf) expect(Math.hypot(at.x - h.x, at.y - h.y)).toBeGreaterThanOrEqual(BURST.clear.land + BURST.round)
    // The sheet critic, 08:56Z Dec 2: "two or three frames of a pale heart that swells, then a ring of clots on arcs".
    // The heart begins to swell after the cue of the second hit, is at its top two to three frames on, and is down again while the round still stands.
    const S = BURST.spray
    expect(span.heave).toBeGreaterThan(CUE.HIT2)
    expect(span.heave - CUE.HIT2).toBeLessThanOrEqual(3)
    expect(BURST.swells * SCENE.fps).toBeGreaterThanOrEqual(2)
    expect(BURST.swells * SCENE.fps).toBeLessThanOrEqual(3)
    expect(burstHeave(blow, span.heave)).toBe(0)
    expect(burstHeave(blow, span.heave + BURST.swells * SCENE.fps)).toBeCloseTo(1, 6)
    for (let f = Math.ceil(span.heave); f < span.heave + BURST.swells * SCENE.fps; f++) expect(burstHeave(blow, f + 1)).toBeGreaterThan(burstHeave(blow, f))
    expect(burstHeave(blow, span.end)).toBe(0)
    const throws = burstThrows(7, at, blow)
    // Each of its clots is thrown once, but for those that would come down by him.
    expect(throws.length).toBeGreaterThanOrEqual((S.ring + S.early) * 0.8)
    expect(throws.length).toBeLessThanOrEqual(S.ring + S.early)
    // The ring leaves at the heave's top, all of it within three frames; what is thrown before the heave is fewer and has landed nearer.
    const top = (span.heave - span.begin) / SCENE.fps + BURST.swells
    const ring = throws.filter((th) => th.born >= top)
    expect(ring.length).toBeGreaterThanOrEqual(S.ring * 0.8)
    for (const th of ring) expect(th.born - top).toBeLessThanOrEqual(3 / SCENE.fps)
    expect(throws.length - ring.length).toBeLessThan(ring.length / 2)
    for (const th of throws) {
      // "round clots of 6 to 30 px at 1920": under the lens from above, about 2.9 px to the page px, its width is twice its radius.
      expect(th.clot * 2 * 2.9).toBeGreaterThanOrEqual(4)
      expect(th.clot * 2 * 2.9).toBeLessThanOrEqual(30)
    }
    expect(Math.max(...ring.map((th) => th.clot)) * 2 * 2.9).toBeGreaterThanOrEqual(18)
    // "stretched no more than 2 to 1"; "threads of 6 px or less".
    expect(S.stretch).toBeLessThanOrEqual(2)
    expect(S.thread[1] * 2 * 2.9).toBeLessThanOrEqual(6)
    for (const th of throws) {
      // None is thrown once it sinks.
      expect(span.begin + th.born * SCENE.fps).toBeLessThanOrEqual(span.end)
      for (let k = 0; k <= 10; k++) {
        const p = throwAt(at, th, k / 10)
        for (const h of clearOf) expect(Math.hypot(p.x - h.x, p.y - h.y)).toBeGreaterThanOrEqual(k === 10 ? BURST.clear.land - 1e-6 : BURST.clear.pass)
        expect(p.z).toBeGreaterThanOrEqual(0)
      }
      expect(throwAt(at, th, 1).z).toBe(0)
    }
    // All round: no sixth of the round away from him is without spray. Unlike lengths: the shortest under 0.6 of the longest.
    const away = Math.atan2(at.y - him.y, at.x - him.x)
    for (let k = -2; k <= 2; k++) {
      const mid = away + (k * Math.PI) / 3
      expect(throws.some((th) => Math.abs(Math.atan2(Math.sin(th.a - mid), Math.cos(th.a - mid))) < Math.PI / 6), `sixth ${k}`).toBe(true)
    }
    const reach = throws.map((th) => th.reach)
    expect(Math.min(...reach) / Math.max(...reach)).toBeLessThan(0.6)
    expect(Math.max(...reach)).toBeLessThanOrEqual(BURST.spray.reach[1])
    // The sheet critic, 08:56Z Dec 2: "each splash cools from a yellow middle to red to dark cracked crust over 20 to 40 frames". An ember stays in its cracks.
    expect(BURST.splash.dims[0] * SCENE.fps).toBeGreaterThanOrEqual(20)
    expect(BURST.splash.dims[1] * SCENE.fps).toBeLessThanOrEqual(40)
    expect(BURST.splash.dims[1]).toBeGreaterThan(BURST.splash.dims[0])
    expect(BURST.splash.kept).toBeGreaterThan(0)
  })
})

describe('where the jets lean as the picture from above shows them', () => {
  it('puts no pool of a geyser on the kept floor under the Submit button and its words: every hole keeps 140 px off both boxes and every stain stays off them, whatever the path of the arrow slides the jets to', () => {
    expect(geysers().length).toBeGreaterThan(10)
    for (const g of geysers()) {
      const pool = poolOf(g)
      expect(floorKept(g.x, g.y, pool.r, pool.reach), `${g.why} ${g.event} (${Math.round(g.x)}, ${Math.round(g.y)})`).toBe(false)
      expect(offKept(g.x, g.y) - pool.r, `${g.why} ${g.event}`).toBeGreaterThanOrEqual(KEEP.clear)
      expect(offKept(g.x, g.y) - pool.r - pool.reach, `${g.why} ${g.event} stain`).toBeGreaterThanOrEqual(0)
    }
  })

  it('never across the health bar', () => {
    const b = LAVA.bar
    for (const g of geysers()) {
      const h = headOf(g)
      for (let k = 0; k <= 20; k++) {
        const x = g.x + (h.x - g.x) * (k / 20), y = g.y + (h.y - g.y) * (k / 20)
        expect(x > b.x0 - g.width * 2 && x < b.x1 + g.width * 2 && y > b.y0 && y < b.y1, `the jet at (${Math.round(g.x)}, ${Math.round(g.y)})`).toBe(false)
      }
    }
  })
})

const nearest = (g: { x: number; y: number }, h: { x: number; y: number }, x: number, y: number): number => {
  let d = Infinity
  for (let k = 0; k <= 40; k++) d = Math.min(d, Math.hypot(g.x + (h.x - g.x) * (k / 40) - x, g.y + (h.y - g.y) * (k / 40) - y))
  return d
}

// The arrow's place is the camera helper's arrowAt(frame), the film's own script.
describe('where the jets burst', () => {
  it('never on the arrow at any frame while they stand, never across the middle of the floor where the boss and the word Submit are, never on the slot', () => {
    for (const g of geysers()) {
      const h = headOf(g), name = `the jet at (${Math.round(g.x)}, ${Math.round(g.y)}) of frame ${g.frame}`
      for (let f = g.frame; f <= SCENE.last; f++) {
        const a = arrowAt(f), up = geyserUp(g, f)
        if (!a || up <= 0) continue
        const top = { x: g.x + (h.x - g.x) * up, y: g.y + (h.y - g.y) * up }
        expect(nearest(g, top, a.x, a.y), `${name} and the arrow at ${f}`).toBeGreaterThan(up > 0.5 ? 109 : 59)
      }
      expect(nearest(g, h, 960, 540), `${name} and the middle`).toBeGreaterThan(240)
      expect(nearest(g, h, 960, 960), `${name} and the slot`).toBeGreaterThan(200)
      expect(jetIsClear(g)).toBe(true)
    }
  })
  // The Builder, Dec 1, film frame 9560: a jet of the last volley stood 111 px behind him on the floor and, under the low lens of
  // the fall, between his legs in the picture ("reads as a banana joined to his leg"). The jets of the kinds named keep clear of
  // him in the film's own picture for as long as they stand tall, whatever lens is on; the volley still has its jets.
  it('the last volley\'s jets stand clear of the arrow in the film\'s own picture, under whatever lens is on', () => {
    const [clear, tall] = GEYSERS.clear.sight
    expect(clear).toBeGreaterThanOrEqual(50)
    expect(tall).toBeLessThanOrEqual(0.3)
    expect(GEYSERS.sighted).toContain('volley')
    const jets = geysers().filter((g) => GEYSERS.sighted.includes(g.why))
    expect(jets.length).toBeGreaterThanOrEqual(2)
    for (const g of jets) {
      let least = Infinity
      for (let f = Math.floor(g.frame); f <= g.frame + (g.jet + LAVA.geyser.fall) * SCENE.fps; f++) least = Math.min(least, jetInSight(g, f))
      expect(least, `the jet at (${Math.round(g.x)}, ${Math.round(g.y)}) of frame ${g.frame}`).toBeGreaterThanOrEqual(clear)
    }
    // A jet that is down is in nobody's way.
    expect(jetInSight(jets[0]!, jets[0]!.frame - 30)).toBe(Infinity)
  })
  // The Builder, Dec 1: the lens that measure reads is the film's true one, aimed by the arrow and by the boss where he stands at
  // that frame (bossPlaceAt), as the film's own page aims it; with the boss taken at his home the picture is another one.
  it('reads the film\'s true lens: the boss at his place of that frame, not at his home', () => {
    let apart = 0
    for (let f = CUE.FALL - 2; f <= CUE.FALL + 8; f += 2) {
      const b = bossPlaceAt(f), a = arrowAt(f)!
      const real = sceneShot(f, f, [a.x - 960, 540 - a.y, 0], [b.x - 960, 540 - b.y, 0])!
      const l = lensOfFrame(f)!
      for (let k = 0; k < 3; k++) {
        expect(l.eye[k]).toBeCloseTo(real.pose.eye[k]!, 6)
        expect(l.target[k]).toBeCloseTo(real.pose.target[k]!, 6)
        expect(l.up[k]).toBeCloseTo((real.pose.up ?? [0, 0, 1])[k]!, 6)
      }
      expect(l.fov).toBeCloseTo(real.pose.fov, 6)
      const home = filmLens(f)!
      apart = Math.max(apart, Math.hypot(l.target[0] - home.target[0], l.target[1] - home.target[1], l.target[2] - home.target[2]))
    }
    // He is not at home while he falls: the lens with him at home aims somewhere else by many px.
    expect(apart).toBeGreaterThan(40)
  })
  it('some burst where the arrow was within the three seconds before: the fight is dangerous', () => {
    const close = geysers().filter((g) => {
      for (let f = g.frame - 180; f < g.frame - 6; f++) {
        const a = arrowAt(f)
        if (a && Math.hypot(g.x - a.x, g.y - a.y) < 90) return true
      }
      return false
    })
    console.log(geysers().map((g) => `${g.why} ${g.event} ${g.frame} (${Math.round(g.x)}, ${Math.round(g.y)}) h ${Math.round(g.height)} ${g.stays ? 'stays' : 'dies'}`).join('\n'), '\nCLOSE', close.map((g) => g.frame).join(' '))
    expect(close.length).toBeGreaterThanOrEqual(1)
  })
})

describe('outside a frame of the real film', () => {
  it('shows nothing: posed with no film frame the lava stays out of the picture', () => {
    const lava = makeLava(7)
    expect(lava.object.visible).toBe(false)
    const lit: unknown[] = []
    lava.pose((e) => lit.push(e))
    expect(lava.object.visible).toBe(false)
    expect(lit.length).toBe(0)
    lava.dispose()
  })
})

describe('the smoke and the jets keep the picture clear', () => {
  it('a few columns of smoke, each on the page and away from the middle where the boss stands, all leaning one way and taller than they are wide', () => {
    const c = FIRE.columns
    expect(c.at.length).toBeGreaterThanOrEqual(3)
    // Smoke, not lit cloth: only the first fifth of a column is lit orange by the lava at its foot, its edge is lighter than its core,
    // and in the dark room it keeps most of its grey so that it stands against the sky.
    expect(c.lit).toBeLessThanOrEqual(0.2)
    expect(c.body[1]).toBeGreaterThan(c.body[0] * 3)
    expect(c.night).toBeGreaterThanOrEqual(0.5)
    expect(c.at.length).toBeLessThanOrEqual(8)
    for (const p of c.at) {
      expect(p.x).toBeGreaterThan(0)
      expect(p.x).toBeLessThan(1920)
      expect(p.y).toBeGreaterThan(0)
      expect(p.y).toBeLessThan(1080)
      expect(Math.hypot(p.x - 960, p.y - 548)).toBeGreaterThan(c.boss)
    }
    expect(c.tall).toBeGreaterThan(5 * c.wide[1])
    expect(c.wide[0]).toBeLessThan(c.wide[1])
    expect(Math.hypot(c.wind[0], c.wind[1])).toBeGreaterThan(0)
  })
  it('a column near the lens stays a body and is held to a width in the picture: even at the full height of the picture under a tenth of it', () => {
    const c = FIRE.columns
    // `fit` is half the width of the strip it is drawn on as a share of half the picture's height. Its outline fills `outline[0]` of
    // the strip plus `outline[1]` where a lobe swells (a lobe is the noise folded at its middle: a half on average at the most, and the
    // finer lobes add under 0.1). That width times the full height of the picture, as a share of the frame.
    const fills = c.outline[0] + c.outline[1] * 0.5 + 0.1
    expect(fills).toBeLessThan(1)
    expect((c.fit * fills * 1080 * 1080) / (1920 * 1080)).toBeLessThanOrEqual(0.1)
    // It is thinned away only when it would stand far wider than that, the lens all but inside it.
    expect(c.near[0]).toBeGreaterThanOrEqual(2 * c.fit)
    expect(c.near[1]).toBeGreaterThan(c.near[0])
    let cols: THREE.Mesh | undefined
    makeLava(7).object.traverse((o) => { if (o.name === 'arena-fire-smoke-columns') cols = o as THREE.Mesh })
    expect(cols).toBeDefined()
    const stuff = cols!.material as THREE.ShaderMaterial
    expect(stuff.vertexShader).toContain('reachOut *= min( 1.0, ' + c.fit.toFixed(3) + ' / max( share, 1e-4 ) )')
    // Billows: round lobes with shaded creases, measured as the picture shows them; the roll is added after that measure, so a
    // measure that changes up the column cannot crowd them into flat plates.
    expect(stuff.fragmentShader).toContain('float colLobes( vec2 p )')
    expect(stuff.fragmentShader).toContain('float Y = up * uLook.x * vSquash - uTime * uLook.y;')
    expect(stuff.fragmentShader).toContain('float crease =')
    // Smoke, gone with the day.
    expect(stuff.fragmentShader).toContain('a *= 1.0 - uDay;')
  })
  it('no jet stands wider in the picture than a tenth of it: it is down by then', () => {
    expect(JET_NEAR.gone).toBeLessThanOrEqual(0.1)
    expect(JET_NEAR.from).toBeLessThan(JET_NEAR.gone)
    expect(JET_NEAR.wide).toBeGreaterThanOrEqual(1)
  })
  it('no thrown drop stands larger in the picture than a twentieth of half its height: it is gone by then', () => {
    expect(DROP_NEAR[1]).toBeLessThanOrEqual(0.05)
    expect(DROP_NEAR[0]).toBeLessThan(DROP_NEAR[1])
    expect(DROP_NEAR[0]).toBeGreaterThan(0)
    // It is held to the first of these in the picture (a drop, not a pale ghost) and goes only when the lens is all but in its way.
    expect(DROP_GONE[0]).toBeGreaterThan(DROP_NEAR[1])
    expect(DROP_GONE[1]).toBeGreaterThan(DROP_GONE[0])
    // Round: its head is never drawn out longer than one and a half radii, at rest about as long as it is wide.
    expect(LAVA.answer.tail).toBeLessThanOrEqual(1.5)
    expect(LAVA.geyser.strand[1]! / LAVA.geyser.strand[0]!).toBeLessThan(1.2)
  })

  it('keeps 40 px of the picture clear round the frame of the health bar, and a jet sinks before it gets there', () => {
    expect(BAR_ROOM).toBeGreaterThanOrEqual(40)
    expect(ARENA.bar.x0 - BAR_CLEAR.x0).toBeGreaterThanOrEqual(40)
    expect(BAR_CLEAR.x1 - ARENA.bar.x1).toBeGreaterThanOrEqual(40)
    expect(BAR_CLEAR.y1 - ARENA.bar.y1).toBeGreaterThanOrEqual(40)
    // The word stands over the bar: clear up to the top of the picture.
    expect(BAR_CLEAR.y0).toBe(0)
    expect(BAR_SINK).toBeGreaterThan(BAR_CLEAR.soft)
    // A column of smoke keeps the same room, and its room round the arrow.
    expect(FIRE.columns.bar[0]).toBeGreaterThanOrEqual(40)
    expect(FIRE.columns.arrow).toBeGreaterThan(0)
    // Only smoke before the arrow gives way to it; billows are drawn round however the column leans to the lens.
    expect(FIRE.columns.arrowBehind).toBeGreaterThan(0)
    expect(FIRE.columns.squash[0]).toBeLessThan(1)
    expect(FIRE.columns.squash[1]).toBeGreaterThan(1)
  })

  it('flares at the roar: with the ring the boss throws, never before it, and dies down after it', () => {
    let first = -1, last = -1
    for (let f = CUE.STAGE2; f < CUE.GALLOP; f++) if (shockAt(f, 'stage2')) { if (first < 0) first = f; last = f }
    expect(first).toBeGreaterThanOrEqual(CUE.STAGE2)
    expect(flareAt(first - 1)).toBeNull()
    expect(flareAt(CUE.STAGE2 - 1)).toBeNull()
    // While the ring runs, the flare's front is the ring's own.
    for (let f = first; f <= last; f++) expect(flareAt(f)!.r).toBe(shockAt(f, 'stage2')!.r)
    // After it the front runs on and the whole floor's lift dies down, to nothing by its last frame.
    const after = flareAt(last + 1)!
    expect(after.r).toBeGreaterThan(flareAt(last)!.r)
    let lift = 2
    for (let f = last; f <= last + LAVA.flare.life * SCENE.fps; f++) { const l = flareAt(f)!.lift; expect(l).toBeLessThanOrEqual(lift); lift = l }
    expect(lift).toBeLessThan(0.02)
    expect(flareAt(last + LAVA.flare.life * SCENE.fps + 1)).toBeNull()
    // It is over before the gallop.
    expect(last + LAVA.flare.life * SCENE.fps).toBeLessThan(CUE.GALLOP)
  })
})

describe('the room answers the arrow', () => {
  const thrown = spits(1)
  it('the power-up: at each pulse the seams round him spit away from him, and the burst throws a ring outward along the floor', () => {
    const P = LAVA.answer.power
    const a0 = arrowAt(POWER_BURST)!
    expect(a0).toBeTruthy()
    for (const pulse of POWER_PULSES) {
      const a = arrowAt(pulse)!
      const mine = thrown.filter((d) => d.born >= pulse && d.born < pulse + 6 && d.born < CUE.ROUND2)
      expect(mine.length, `pulse ${pulse}`).toBeGreaterThanOrEqual(P.spits)
      for (const d of mine) {
        expect(Math.hypot(d.x - a.x, d.y - a.y)).toBeLessThanOrEqual(P.reach)
        // Away from him: never thrown back over the arrow.
        expect(d.vx * (d.x - a.x) + d.vy * (d.y - a.y)).toBeGreaterThan(0)
      }
    }
    const ring = thrown.filter((d) => d.born >= POWER_BURST && d.born < POWER_BURST + 3 && Math.abs(Math.hypot(d.x - a0.x, d.y - a0.y) - P.ringFrom) < 1e-6)
    expect(ring.length).toBe(P.ring)
    for (const d of ring) {
      expect(d.vx * (d.x - a0.x) + d.vy * (d.y - a0.y)).toBeGreaterThan(0)
      // Low along the floor: faster outward than upward.
      expect(Math.hypot(d.vx, d.vy)).toBeGreaterThan(d.vz)
    }
    // Nothing is thrown before the burst.
    expect(thrown.every((d) => d.born >= POWER_BURST)).toBe(true)
  })
  it('a ring of dust and sparks runs out from his feet on the burst and on each pulse: outward only, at the speed of the acting ring, gone before the next round', () => {
    const W = LAVA.answer.wave
    expect(wavesAt(POWER_BURST - 1)).toEqual([])
    // One ring at a time: the last is gone before the next leaves. Thick at its front: more of its dust stands in the crest than trails it.
    for (let f = POWER_BURST; f <= CUE.ROUND2 + 60; f++) expect(wavesAt(f).length, `rings at ${f}`).toBeLessThanOrEqual(1)
    expect(W.crest).toBeGreaterThan(W.trail)
    expect(W.back).toBeLessThan(0.5)
    for (const [n, p] of [POWER_BURST, ...POWER_PULSES].entries()) {
      const a = arrowAt(p)!
      let last = -1
      // It is gone by the frame the next one leaves.
      const marks = [POWER_BURST, ...POWER_PULSES]
      const whole = Math.min(W.out * POWER_AURA.ring, (marks[n + 1] ?? Infinity) - p), lasts = Math.ceil(whole) - 1
      for (let f = p; f <= p + lasts; f++) {
        const w = wavesAt(f).find((q) => q.n === n)!
        expect(w, `ring ${n} at ${f}`).toBeTruthy()
        // From where he stood on its frame, and only ever further out.
        expect(w.x).toBe(a.x)
        expect(w.y).toBe(a.y)
        expect(w.r).toBeGreaterThan(last)
        last = w.r
        expect(w.k).toBeGreaterThanOrEqual(0)
        expect(w.k).toBeLessThanOrEqual(1)
      }
      // As far as the acting ring in the acting ring's frames, then on.
      expect(wavesAt(p + POWER_AURA.ring).find((q) => q.n === n)!.r).toBeCloseTo(POWER_AURA.reach, 6)
      expect(last).toBeGreaterThan(1.5 * POWER_AURA.reach)
      // It runs out over about half a second.
      expect(whole / SCENE.fps).toBeGreaterThan(0.4)
      expect(whole / SCENE.fps).toBeLessThan(0.6)
      expect(wavesAt(p + lasts).find((q) => q.n === n)!.k).toBeLessThan(0.05)
      expect(wavesAt(p + lasts + 1).some((q) => q.n === n)).toBe(false)
    }
    // It is not drawn over him: nothing of it within the first px of his feet.
    expect(W.clear[0]).toBeGreaterThanOrEqual(60)
  })
  it('the ring has a front and rides the broken floor: a low lip of fire on its leading line, drawn after its dust, and every point of it carried by the slab under it', () => {
    const W = LAVA.answer.wave
    // The lip is low (well under the wall of dust behind it) and grows as it runs; its dust trails only a short way behind the front.
    expect(W.lip[0]).toBeGreaterThan(8)
    expect(W.lip[1]).toBeGreaterThan(W.lip[0])
    expect(W.lip[1]).toBeLessThan(W.wall[0])
    expect(W.back).toBeLessThanOrEqual(0.3)
    expect(W.tear).toBeGreaterThan(0)
    const lava = makeLava(7)
    const rings = [POWER_BURST, ...POWER_PULSES].length
    const named = (start: string): THREE.Mesh[] => { const out: THREE.Mesh[] = []; lava.object.traverse((o) => { if (o.name.startsWith(start)) out.push(o as THREE.Mesh) }); return out }
    const fronts = named('arena-lava-wave-front-'), walls = named('arena-lava-wave-wall-'), dust = named('arena-lava-wave-dust')
    expect(fronts.length).toBe(rings)
    expect(walls.length).toBe(rings)
    for (const m of fronts) {
      const stuff = m.material as THREE.ShaderMaterial
      // Added to the picture after the dust, so it shows through its own dust; never white (its blue stays low); never across him.
      expect(stuff.blending).toBe(THREE.AdditiveBlending)
      expect(m.renderOrder).toBeGreaterThan(walls[0]!.renderOrder)
      expect(m.renderOrder).toBeGreaterThan(dust[0]!.renderOrder)
      expect(stuff.fragmentShader).toContain('vec3( 1.7, 1.05, 0.2 )')
      expect(stuff.vertexShader).toContain('vKeep = ( 1.0 - between )')
      expect(stuff.vertexShader).toContain('+ aCarry.xyz')
      // Outside the film it is not drawn.
      expect(m.visible).toBe(false)
    }
    // The band on the floor and the wall of dust ride the slabs too, and are torn where the slabs have come apart.
    for (const m of [...walls, ...named('arena-lava-wave-').filter((q) => /wave-\d+$/.test(q.name))]) {
      const stuff = m.material as THREE.ShaderMaterial
      expect(stuff.vertexShader).toContain('+ aCarry.xyz')
      expect(stuff.vertexShader).toContain('aCarry.w')
      expect((m.geometry.getAttribute('aCarry') as THREE.BufferAttribute).itemSize).toBe(4)
    }
    lava.dispose()
  })
  it('nothing of the lava is left on the ground the arena keeps clear: the button, its word, the last stand of the arrow and the line between', () => {
    // A drop that comes down there is marked: its blot cools and is gone. A spark leaves none anywhere.
    const G = LAVA.geyser.gravity
    let marked = 0
    for (const d of thrown) {
      const air = (2 * d.vz) / G
      const on = nearStand(d.x + d.vx * air, d.y + d.vy * air) < KEEP.clear
      if (d.spark) expect(d.kept).toBeFalsy()
      else expect(!!d.kept, `drop born ${d.born}`).toBe(on)
      if (d.kept) marked++
    }
    expect(marked).toBeLessThan(thrown.length / 4)
    // No jet and no pool of the blast inside the kept round of the button, and no crossing found across the gap the furrow leaves there.
    const ruts = furrow()
    for (const c of blastSeams()) {
      expect(Math.hypot(c.at.x - KEEP.button.x, c.at.y - KEEP.button.y)).toBeGreaterThan(KEEP.clear)
      expect(joined(ruts[c.step]!, ruts[c.step + 1]!)).toBe(true)
    }
    expect(FIRE.ring.keepOff).toBeGreaterThan(0)
  })
  it('the finishing blast: its line is the furrow the wreck helper cuts, and the lava is thrown out to both sides of it from its lips once the beam has passed', () => {
    const line = blastLine()!
    const ruts = furrow()
    expect(line).toBeTruthy()
    expect(line.from.x).toBeCloseTo(ruts[0]!.x + 960, 6)
    expect(line.to.y).toBeCloseTo(540 - ruts[ruts.length - 1]!.y, 6)
    // How far a place of the page lies off the middle of the nearest step, and that step.
    const off = (x: number, y: number): { step: (typeof ruts)[number]; across: number } => {
      let best = ruts[0]!, least = Infinity
      for (const r of ruts) { const d = Math.hypot(x - 960 - r.x, 540 - y - r.y); if (d < least) { least = d; best = r } }
      return { step: best, across: (x - 960 - best.x) * best.nx + (540 - y - best.y) * best.ny }
    }
    const mine = thrown.filter((d) => d.born > CUE.FIRE)
    expect(mine.length).toBeGreaterThan(LAVA.answer.blast.line)
    let left = 0, right = 0
    for (const d of mine) {
      const o = off(d.x, d.y)
      // Never before the beam's head has come by, never after the beam is gone.
      expect(d.born).toBeGreaterThanOrEqual(o.step.born)
      expect(d.born).toBeLessThan(beamEnd())
      // It leaves the floor at a lip of the furrow, where the furrow is cut to its depth, and flies off to its own side.
      expect(o.step.k).toBe(1)
      expect(Math.abs(o.across)).toBeLessThan(o.step.half)
      expect(Math.abs(o.across)).toBeGreaterThan(0.3 * o.step.half)
      // Page px run down the page, the furrow's units are the arena's.
      const flies = d.vx * o.step.nx - d.vy * o.step.ny
      expect(flies * o.across).toBeGreaterThan(0)
      if (o.across < 0) left++; else right++
    }
    expect(left).toBeGreaterThan(mine.length / 4)
    expect(right).toBeGreaterThan(mine.length / 4)
    // Jets stand where the furrow crosses a seam, in its bed, and only there.
    const jets = geysers().filter((g) => g.why === 'blast')
    expect(jets.length).toBe(blastSeams().length)
    expect(jets.length).toBeGreaterThan(0)
    for (const g of jets) {
      const o = off(g.x, g.y)
      expect(Math.abs(o.across)).toBeLessThanOrEqual(0.7 * o.step.half)
      expect(o.step.k).toBe(1)
    }
  })
  it('the button and its word: while the arena keeps them, what flies and stands is cut away over them in the picture, with room round them, and not otherwise', () => {
    const stuff = clearOfBar(new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4( 0.0 ); }', fragmentShader: 'void main() { gl_FragColor = vec4( 1.0 ); }' }))
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: stuff.vertexShader, fragmentShader: stuff.fragmentShader }
    stuff.onBeforeCompile(shader as never, null as never)
    expect(shader.fragmentShader).toContain('uKeepAt.z > 0.5')
    const at = shader.uniforms.uKeepAt!.value as THREE.Vector3, axes = shader.uniforms.uKeepAxes!.value as THREE.Vector4
    // A lens straight over the page, the whole page in the picture.
    const lens = new THREE.OrthographicCamera(-960, 960, 540, -540, 1, 4000)
    lens.position.set(0, 0, 2000)
    lens.updateMatrixWorld(true)
    const floor = new THREE.Object3D()
    floor.updateMatrixWorld(true)
    const draw = (): void => stuff.onBeforeRender(null as never, null as never, lens, null as never, null as never, null as never)
    keepButtonClear(floor, null)
    draw()
    expect(at.z).toBe(0)
    keepButtonClear(floor, { x: 960 + 480, y: 540 - 270, w: 288, h: 96, rot: 0, top: 10 })
    draw()
    expect(at.z).toBe(1)
    expect(at.x).toBeCloseTo(0.5, 6)
    expect(at.y).toBeCloseTo(0.5, 6)
    // Its half axes in the picture: half its size and the room, along and across.
    expect(axes.x * 960).toBeCloseTo(144 + BTN_KEEP.room, 4)
    expect(axes.y).toBeCloseTo(0, 6)
    expect(axes.z).toBeCloseTo(0, 6)
    expect(Math.abs(axes.w) * 540).toBeCloseTo(48 + BTN_KEEP.room, 4)
    expect(BTN_KEEP.room).toBeGreaterThanOrEqual(20)
    // Turned a quarter, the long axis runs down the page.
    keepButtonClear(floor, { x: 960, y: 540, w: 288, h: 96, rot: Math.PI / 2, top: 0 })
    draw()
    expect(axes.x).toBeCloseTo(0, 6)
    expect(axes.y * 540).toBeCloseTo(-(144 + BTN_KEEP.room), 4)
    keepButtonClear(floor, null)
    expect(at.z).toBe(0)
  })
})

describe('the health bar\'s room', () => {
  it('is cut out of what flies and stands unless it says that no bar is drawn where it is; the button is kept clear either way', () => {
    const cut = (bar?: boolean): string => {
      const stuff = clearOfBar(new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = vec4( 0.0 ); }', fragmentShader: 'void main() { gl_FragColor = vec4( 1.0 ); }' }), bar)
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: stuff.vertexShader, fragmentShader: stuff.fragmentShader }
      stuff.onBeforeCompile(shader as never, null as never)
      expect(shader.fragmentShader).toContain('uKeepAt.z > 0.5')
      return shader.fragmentShader + stuff.customProgramCacheKey()
    }
    // As it was for every caller that says nothing (the sky helper's motes, the boss helper's things, all of the lava that flies).
    expect(cut()).toContain('if ( true && barFar')
    expect(cut(true)).toBe(cut())
    expect(cut(false)).toContain('if ( false && barFar')
    expect(cut(false)).toContain('-no-bar')
    expect(cut()).not.toContain('-no-bar')
  })
})

describe('what glows or smokes goes out toward its own outline', () => {
  it('the glow round a jet, the jet and a puff of smoke are faced along the lens\'s own line of sight to them, so that none stands as a block off to one side of a wide lens', () => {
    const lava = makeLava(7)
    const texts: string[] = []
    lava.object.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m && typeof m.vertexShader === 'string' && m.vertexShader.includes('vFace = ') && m.vertexShader.includes('normalMatrix')) texts.push(m.vertexShader) })
    // The jets with their glows, and the smoke.
    expect(texts.length).toBeGreaterThanOrEqual(3)
    for (const t of texts) {
      expect(t).toContain('abs( dot( n, normalize( mv.xyz ) ) )')
      expect(t).not.toMatch(/vFace = abs\( n\.z \);/)
    }
    // The glow goes out toward its top by a rule with its edges in order (a reversed smoothstep is not defined).
    const glows: string[] = []
    lava.object.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m && typeof m.fragmentShader === 'string' && m.fragmentShader.includes('uniform float uGlow;') && m.fragmentShader.includes('vHigh')) glows.push(m.fragmentShader) })
    expect(glows.length).toBeGreaterThan(0)
    for (const t of glows) {
      expect(t).toContain('( 1.0 - smoothstep( 0.6, 1.0, vHigh ) )')
      expect(t).not.toContain('smoothstep( 1.0, 0.8, vHigh )')
    }
    lava.dispose()
  })
})

describe('the walls of a channel take the light of the lava in it', () => {
  it('outside the film nothing is added to a wall, and the light stays near the lava', () => {
    // The walls' stuff is the live site's too: its added light is gated by this one number, 0 outside a film frame.
    const lava = makeLava(7)
    lavaWall.value.set(-3, 1)
    lava.pose()
    expect(lavaWall.value.x).toBe(0)
    expect(lavaWall.value.y).toBe(0)
    lavaWall.value.set(-3, 1)
    lava.dispose()
    expect(lavaWall.value.y).toBe(0)
    // The light falls off within the wall's own height, so the lip of the floor is not washed orange by it.
    expect(LAVA_WALL.reach).toBeGreaterThan(2)
    expect(LAVA_WALL.reach).toBeLessThan(ARENA.seamDepth / 2)
    expect(LAVA_WALL.lit).toBeGreaterThan(0)
    expect(LAVA_WALL.lit).toBeLessThanOrEqual(1.2)
    // The cracks in the clay glow, and no brighter than the lava's own light on the wall.
    expect(LAVA_WALL.vein).toBeGreaterThan(0)
    expect(LAVA_WALL.vein).toBeLessThanOrEqual(LAVA_WALL.lit)
    // The pieces of clay between the cracks are pieces, not a grain: several px each, and several of them down the wall.
    expect(LAVA_WALL.plate[0]).toBeGreaterThanOrEqual(4)
    expect(LAVA_WALL.plate[1]).toBeLessThanOrEqual(ARENA.seamDepth / 2)
    // Of two sizes, so that the wall does not read as a honeycomb.
    expect(LAVA_WALL.plate[1]).toBeGreaterThanOrEqual(1.6 * LAVA_WALL.plate[0])
    // A crack is a dark line in the clay; it glows only low down, near the lava, so that the wall is not a bright net of lines.
    expect(LAVA_WALL.crack).toBeGreaterThanOrEqual(0.4)
    expect(LAVA_WALL.crack).toBeLessThan(1)
    expect(LAVA_WALL.veinUp).toBeLessThanOrEqual(1.5)
    expect(LAVA_WALL.veinUp).toBeGreaterThan(0.5)
    // The wall is burnt dark under its top edge, within its own height, and the clay's relief breaks the light on it.
    expect(LAVA_WALL.lip).toBeGreaterThanOrEqual(3)
    expect(LAVA_WALL.lip).toBeLessThanOrEqual(ARENA.seamDepth / 2)
    expect(LAVA_WALL.soot).toBeGreaterThanOrEqual(0.5)
    expect(LAVA_WALL.soot).toBeLessThanOrEqual(1)
    expect(LAVA_WALL.rough).toBeGreaterThanOrEqual(0.4)
    expect(LAVA_WALL.rough).toBeLessThanOrEqual(1.2)
  })
})

describe('the day comes back after the blast', () => {
  it('all of the lava reads one day value, the sky helper\'s by its name: 0 up to GONE and outside the film, 1 once the room has cleared, and held to the press', () => {
    // One number in one place, shared by every stuff that flares: the lying lava, the lake, the scorch, the columns.
    expect(flareUniforms().uDay).toBe(lavaDay)
    expect(flareUniforms().uDay).toBe(flareUniforms().uDay)
    // Outside a film frame there is no day to come back: nothing of this may touch the live site.
    const lava = makeLava(7)
    lava.pose()
    expect(lavaDay.value).toBe(0)
    lava.dispose()
    // The sky helper's curve, by the cue's name: night until the boss is gone, full day once the room has cleared.
    expect(roomDay(CUE.FIRE)).toBe(0)
    expect(roomDay(CUE.GONE)).toBe(0)
    expect(roomDay(CUE.WALK + 36)).toBeGreaterThan(0.5)
    expect(roomDay(CUE.GONE + ROOM_CLEARS)).toBe(1)
    expect(roomDay(CUE.PRESS)).toBe(1)
    expect(roomDay(SCENE.last)).toBe(1)
  })

  it('by full day the floor outside the cut is pale: the blots and the soot give way to it, the lake is gone before it, one thin bright seam is left in each channel, and a pool stays as rough grey crust with a broken edge and a thin rim of embers', () => {
    // The Builder, 5:41 PM MT: the breaks stay to the end and only the glow cools. A pool by day is no flat black disc and does not fade
    // away: its crust goes most of the way to a daylight grey that is neither black nor as pale as the floor.
    expect(LAVA_DAY.pool).toBeGreaterThanOrEqual(0.8)
    expect(LAVA_DAY.pool).toBeLessThanOrEqual(1)
    for (const v of LAVA_DAY.grey) { expect(v).toBeGreaterThan(0.1); expect(v).toBeLessThan(0.45) }
    // Its edge is broken off in pieces of a few tens of px, and the rim of embers is bright.
    expect(LAVA_DAY.piece).toBeGreaterThan(12)
    expect(LAVA_DAY.piece).toBeLessThan(60)
    expect(LAVA_DAY.broken).toBeGreaterThan(0.15)
    expect(LAVA_DAY.broken).toBeLessThan(0.5)
    expect(LAVA_DAY.ember).toBeGreaterThan(0.5)
    // How much of a drop's blot and of the soot the full day takes away.
    expect(LAVA_DAY.marks).toBeGreaterThanOrEqual(0.8)
    expect(LAVA_DAY.marks).toBeLessThan(1)
    expect(LAVA_DAY.soot).toBeLessThanOrEqual(0.2)
    // The lake under the floor has sunk away before the day is whole.
    expect(LAVA_DAY.lake).toBeGreaterThan(0)
    expect(LAVA_DAY.lake).toBeLessThan(1)
    // The seam the day leaves is thinner than its channel and bright.
    expect(LAVA_DAY.seam).toBeLessThan(0.5)
    expect(LAVA_DAY.bright).toBeGreaterThan(0.8)
    // In its channel the cold lava takes most of the floor's seam orange back: a seam by day is orange, not a black band. As on the
    // approved picture it is a channel and not a painted stripe: a deep orange-brown bed (red well over green, never black) and a thin
    // bright line along its lip, which begins past the middle of the channel's half width.
    expect(LAVA_DAY.band).toBeGreaterThanOrEqual(0.6)
    expect(LAVA_DAY.band).toBeLessThan(1)
    expect(LAVA_DAY.bed[0]!).toBeGreaterThan(2.5 * LAVA_DAY.bed[1]!)
    expect(LAVA_DAY.bed[0]!).toBeGreaterThanOrEqual(0.15)
    expect(LAVA_DAY.bed[0]!).toBeLessThan(0.5)
    expect(LAVA_DAY.lip[0]).toBeGreaterThanOrEqual(0.5)
    expect(LAVA_DAY.lip[1]).toBeGreaterThan(LAVA_DAY.lip[0])
    expect(LAVA_DAY.lip[1]).toBeLessThan(1)
    // The bed has depth: it falls into shade toward the lip between it and the lens. And the rim of embers under a pool's lip glows in
    // stretches only (less than half of it), so it reads as embers and not as a drawn outline.
    expect(LAVA_DAY.deep).toBeGreaterThanOrEqual(0.3)
    expect(LAVA_DAY.deep).toBeLessThan(0.8)
    expect(LAVA_DAY.rim[0]).toBeGreaterThanOrEqual(0.45)
    expect(LAVA_DAY.rim[1]).toBeGreaterThan(LAVA_DAY.rim[0])
    // By day no soot line lies outside a channel's lip (a dark margin there reads as the outline of a pipe), and the lit lip throws a
    // faint glow on the slab's edge beside it, a few px and no more. The lip that glows is the far one: its wall faces the lens.
    expect(LAVA_DAY.lipSoot).toBeGreaterThanOrEqual(0.5)
    expect(LAVA_DAY.edgeGlow).toBeGreaterThan(0)
    expect(LAVA_DAY.edgeGlow).toBeLessThanOrEqual(0.5)
    expect(LAVA_DAY.edgeReach).toBeLessThanOrEqual(8)
    expect(LAVA_DAY.lit[1]).toBeGreaterThan(0.8)
    // A joint by day is hardly wider than the channels that meet in it (by night it is 12 px wider than half a seam): no coin on the seams.
    expect(LAVA_DAY.joint).toBeLessThan(12)
    // The hollows in a pool's crust are soft: dark blots read as a pattern at 1 to 1, not as pits.
    expect(LAVA_DAY.pits).toBeLessThanOrEqual(0.4)
    // What drawn-back lava leaves where it lay is a faint stain, not a dark field.
    expect(LAVA_DAY.stain).toBeLessThanOrEqual(0.15)
    // And it is a rim beside the channel or the pool that fades out over the floor, not a grey over the whole slab the flood stood on.
    expect(LAVA_DAY.stainReach).toBeLessThanOrEqual(60)
    // Nothing of it lies across the words over the button (the Builder, 5:41 PM MT): my box of the words holds the box the fight keeps
    // clear for them, it sits where the page sets the words, and the stain is off for 20 px or more round it.
    const wb = wordsBox()
    expect((wb.x0 + wb.x1) / 2).toBe(KEEP.button.x)
    expect((wb.y0 + wb.y1) / 2).toBe(KEEP.button.y + LAST.words)
    expect(wb.x0).toBeLessThanOrEqual(KEEP.button.x + SCORCH.words.x0)
    expect(wb.x1).toBeGreaterThanOrEqual(KEEP.button.x + SCORCH.words.x1)
    expect(wb.y0).toBeLessThanOrEqual(KEEP.button.y + SCORCH.words.y0)
    expect(wb.y1).toBeGreaterThanOrEqual(KEEP.button.y + SCORCH.words.y1)
    expect(offWords(KEEP.button.x, KEEP.button.y + LAST.words)).toBe(0)
    expect(offWords(wb.x1 + 30, wb.y0)).toBeCloseTo(30, 6)
    expect(WORDS.off).toBeGreaterThanOrEqual(20)
    // The lying lava's own stuff takes the day: its light on the floor dies with it and its spill draws back to its channel.
    const lava = makeLava(7)
    const texts: string[] = []
    lava.object.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m && typeof m.fragmentShader === 'string') texts.push(m.fragmentShader) })
    const lying = texts.filter((t) => t.includes('float poolDay'))
    expect(lying.length).toBeGreaterThan(0)
    for (const t of lying) {
      expect(t).toContain('glow *= ( 1.0 - vRaised ) * keep * ( 1.0 - uDay )')
      expect(t).toContain('uDay * ( 1.0 - step( 0.5, uSunk ) )')
      expect(t).toContain(`${LAVA_DAY.band.toFixed(2)} * bandDay`)
      expect(t).toContain('mix( bedDay, lipCol, lipDay )')
      expect(t).toContain('lipDay *= 0.35 + 0.65 * lowDay')
      expect(t).toContain(`bedDay *= 1.0 + ( lowDay * 2.0 - 1.0 ) * ${LAVA_DAY.deep.toFixed(2)}`)
      expect(t).toContain('rimDay * exp(')
      expect(t).toContain(`charred *= 1.0 - ${LAVA_DAY.lipSoot.toFixed(2)} * uDay * open_`)
      expect(t).toContain('* glowDay, charred )')
      expect(t).toContain(`float clearW = smoothstep( ${WORDS.off.toFixed(1)}, ${(WORDS.off + WORDS.soft).toFixed(1)}, length( max( offW, 0.0 ) ) )`)
      expect(t).toContain(`* keep * clearW * exp( - max( away, 0.0 ) / ${LAVA_DAY.stainReach.toFixed(1)} ) )`)
      expect(t).toContain(`vec2( ${(wb.x0 - 960).toFixed(1)}, ${(540 - wb.y1).toFixed(1)} ) - vAt, vAt - vec2( ${(wb.x1 - 960).toFixed(1)}, ${(540 - wb.y0).toFixed(1)} )`)
      expect(t).toContain(`float lowDay = dot( vOut.xy, vec2( ${LAVA_DAY.lit[0].toFixed(3)}, ${LAVA_DAY.lit[1].toFixed(3)} ) )`)
      // Through a pool the channel is whole from lip to lip by day, not a see-through ribbon over the crust; and the joint's edge is soft.
      expect(t).toContain('smoothstep( mix( 2.0, 0.0, uDay ), mix( 8.0, 1.5, uDay ), inside )')
      expect(t).toContain('cover *= 1.0 - uDay * uRound * ( 1.0 - step( 0.5, uSunk ) )')
      // The day's band reaches the channel's own edge, so that no dark margin is left outside the bright lip (which read as a pipe).
      expect(t).toContain('float bandDay = ( 1.0 - smoothstep( half_ + 2.5, half_ + 4.0, d ) )')
      expect(t).toContain(`float poolDay = ${LAVA_DAY.pool.toFixed(2)} * uDay * step( 0.5, uSunk )`)
      expect(t).toContain('c = mix( c, grey, poolDay )')
      expect(t).toContain('* ember * poolDay')
      // Nothing of a pool is faded out of the picture any more: no output is scaled down by the day.
      expect(t).not.toContain('heals')
    }
    lava.dispose()
  })
})

describe('what has fallen or drifts is not a flat chip', () => {
  type Made = THREE.Material & { onBeforeCompile: (shader: { vertexShader: string; fragmentShader: string; uniforms: Record<string, unknown> }, renderer: never) => void }
  const compiled = (m: THREE.Material): { vertexShader: string; fragmentShader: string } => {
    const shader = { vertexShader: THREE.ShaderLib.basic.vertexShader, fragmentShader: THREE.ShaderLib.basic.fragmentShader, uniforms: {} as Record<string, unknown> }
    ;(m as Made).onBeforeCompile(shader, undefined as never)
    return shader
  }

  it('a mark where a drop fell is a splash: a lobed outline that goes out softly, a crust darker than its heat, and it goes with the day', () => {
    expect(MARK.rim[0]).toBeGreaterThan(0.3)
    expect(MARK.rim[1]).toBeLessThanOrEqual(1)
    expect(MARK.rim[1] - MARK.rim[0]).toBeGreaterThanOrEqual(0.3)
    expect(MARK.soft).toBeGreaterThanOrEqual(0.15)
    expect(MARK.core).toBeGreaterThan(0.3)
    expect(MARK.core).toBeLessThan(0.8)
    const lava = makeLava(7)
    const marks: THREE.ShaderMaterial[] = []
    lava.object.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m && m.uniforms && m.uniforms.uShown) marks.push(m) })
    // Two splashes and no third: the mark of a jet's drop, and the splash of a clot of the burst, which has its own look since the
    // sheet critic's word of 08:56Z Dec 2 ("each splash cools from a yellow middle to red to dark cracked crust ..., uneven outline,
    // a burnt rim"). Both go with the day by the same number.
    expect(new Set(marks.map((m) => m.fragmentShader)).size).toBe(2)
    const own = marks.find((m) => m.uniforms.uEmber)!.fragmentShader
    expect(own).toContain('if ( r > rim ) discard;')
    expect(own).toMatch(/float rim = 0\.8 \+ 0\.09 \* sin\( a \* 3\.0 \+ s \)/)
    expect(own).toContain('vec3 yellow = vec3( 2.2, 1.45, 0.4 )')
    expect(own).toContain('crust = vec3( 0.05, 0.04, 0.036 )')
    expect(own).toContain('// A burnt rim.')
    expect(own).toContain('uShown * (')
    // Never white: white is the hero's beam and the boss's core.
    expect(own).not.toMatch(/vec3\( [2-9]\.[0-9]+, [2-9]\.[0-9]+, [1-9]/)
    const t = marks.find((m) => !m.uniforms.uEmber)!.fragmentShader
    expect(t).toContain(`float a = 1.0 - smoothstep( rim - ${MARK.soft.toFixed(2)}, rim, r )`)
    expect(t).toContain(`float rim = ${MARK.rim[0].toFixed(2)} + ${(MARK.rim[1] - MARK.rim[0]).toFixed(2)} * lavaNoise( dir * 1.7 + vSeed )`)
    expect(t).toContain('mix( crust, vOwn, core * (')
    expect(t).toContain('gl_FragColor = vec4( c, a * uShown )')
    expect(marks[0]!.transparent).toBe(true)
    lava.dispose()
  })

  it('a drop and an ember are faced along the lens\'s own line of sight, and an ember is never a large chip near the lens', () => {
    expect(FIRE.embers.near).toBeGreaterThan(0.004)
    expect(FIRE.embers.near).toBeLessThanOrEqual(0.02)
    const lava = makeLava(7)
    const drops: string[] = [], embers: string[] = []
    lava.object.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined
      if (!m || Array.isArray(m) || !(m as THREE.MeshBasicMaterial).isMeshBasicMaterial) return
      const key = m.customProgramCacheKey()
      if (key.startsWith('lava-drop-')) drops.push(compiled(m).vertexShader)
      if (key.startsWith('lava-ember-')) {
        const c = compiled(m)
        embers.push(c.vertexShader)
        expect(c.fragmentShader).toContain('diffuseColor.a *= smoothstep( 0.0, 0.7, vEmberFace )')
        // Rounder than a chip of eight faces.
        expect(((o as THREE.Mesh).geometry.getAttribute('position') as THREE.BufferAttribute).count).toBeGreaterThan(60)
      }
    })
    expect(drops.length).toBeGreaterThan(0)
    expect(embers.length).toBe(1)
    for (const t of drops) {
      expect(t).toContain('projectionMatrix[ 3 ][ 3 ] == 0.0')
      expect(t).not.toMatch(/vDropFace = abs\( dropN\.z \);/)
    }
    for (const t of embers) {
      expect(t).toContain('vEmberFace = projectionMatrix[ 3 ][ 3 ] == 0.0 ? abs( dot( emberN, normalize(')
      expect(t).toContain(`transformed *= min( 1.0, ${FIRE.embers.near.toFixed(4)} / max( emberShare, 1e-5 ) )`)
    }
    lava.dispose()
  })
})

describe('the lava beside the arrow (the Builder, 12:19 AM MT Dec 1)', () => {
  // A frame between the slam and the power-up at which a channel lies close beside the arrow.
  const besideAt = (): number => {
    for (let f = CUE.HIT2 + 90; f < CUE.POWERUP; f += 10) {
      const a = arrowAt(f)
      if (a && nearestSeam(a.x, a.y).d < LAVA.bounce.within * 0.5) return f
    }
    return -1
  }
  it('stands higher than the cue table gives, near him only and under the brim; the table and every cue stay as they are; nothing of it outside the film', () => {
    // Under the level at which the lava begins to run over its lips (0.82 in the lying stuff), so the spill waits for the table's own brim.
    expect(LAVA.near.fill).toBeLessThan(0.82)
    expect(LAVA.near.fill).toBeGreaterThanOrEqual(0.7)
    // (The Builder, 1:02 AM MT Dec 1: it eases over at least two slab lengths; a slab is about 640 px long.)
    expect(LAVA.near.reach * (1 - LAVA_NEAR_WHOLE)).toBeGreaterThanOrEqual(1280)
    expect(LAVA.near.reach * LAVA_NEAR_WHOLE).toBeGreaterThanOrEqual(120)
    // The table itself is untouched: the level at its cues.
    expect(lavaAt(CUE.HIT2).fill).toBeCloseTo(0.2, 6)
    expect(lavaAt(CUE.POWERUP).fill).toBeCloseTo(0.34, 6)
    expect(lavaAt(CUE.STAGE2).fill).toBe(1)
    // The rule for a place: the higher level at him, the table's level away from him, and the table's wherever that is the higher.
    lavaNear.value.set(100, -50, 400, 0.8)
    expect(fillNear(100, -50, 0.2)).toBeCloseTo(0.8, 6)
    expect(fillNear(100 + (LAVA_NEAR_WHOLE - 0.01) * 400, -50, 0.2)).toBeCloseTo(0.8, 6)
    expect(fillNear(100 + 400, -50, 0.2)).toBeCloseTo(0.2, 6)
    expect(fillNear(100, -50 - 900, 0.2)).toBeCloseTo(0.2, 6)
    expect(fillNear(100, -50, 0.9)).toBe(0.9)
    let last = 1
    for (let d = 0; d <= 500; d += 20) { const v = fillNear(100 + d, -50, 0.2); expect(v).toBeLessThanOrEqual(last + 1e-9); last = v }
    expect(LAVA_NEAR_GLSL).toContain('if ( nearBy.w <= fill ) return fill;')
    expect(flareUniforms().uNear).toBe(lavaNear)
    // By film frame: nothing outside the film, nothing before the slabs crack, the whole of it well before the power-up.
    const lava = makeLava(7)
    try {
      setFilmFrame(null)
      lava.pose()
      expect(lavaNear.value.w).toBe(0)
      expect(lavaBounceK.value.x).toBe(0)
      const f = besideAt()
      expect(f).toBeGreaterThan(0)
      setFilmFrame(f)
      lava.pose()
      const a = arrowAt(f)!
      expect(lavaNear.value.w).toBeCloseTo(LAVA.near.fill, 6)
      expect(lavaNear.value.x).toBeCloseTo(a.x - 960, 6)
      expect(lavaNear.value.y).toBeCloseTo(540 - a.y, 6)
      expect(lavaNear.value.w).toBeGreaterThan(lavaAt(f).fill)
      // From STAGE2 the table is at the brim and the rule changes nothing anywhere.
      expect(fillNear(lavaNear.value.x, lavaNear.value.y, lavaAt(CUE.STAGE2).fill)).toBe(1)
      setFilmFrame(null)
      lava.pose()
      expect(lavaNear.value.w).toBe(0)
    } finally {
      setFilmFrame(null)
      lava.dispose()
    }
  })

  it('the channel lights what stands beside it: a weak lamp on his side of the channel, and a line of light along the channel for what is underlit and for the arrow, falling off quickly', () => {
    const B = LAVA.bounce
    // The lamp is weak (a strong one turned the far lip into a flat yellow band) and stands on the arrow's side, close by the lip:
    // farther out it lay on the floor as one soft round patch (the Builder, 1:27 AM MT Dec 1).
    expect(B.power).toBeLessThanOrEqual(0.4)
    expect(B.power).toBeGreaterThan(0)
    // It was 9 px over the floor until the Builder's word of Dec 1, 10:04 PM MT: through the eased lens of 8317 to 8515 it read as "a
    // lamp set down on the floor", a bright round pool with a hot core. Now it is sunk in the channel, under the floor's top and over
    // the channel's bed: no place on the floor's top faces it, so it leaves no pool there, and what stands beside the channel it
    // lights from low down as before.
    expect(B.z).toBeLessThan(0)
    expect(B.z).toBeGreaterThan(-ARENA.seamDepth)
    // Deep, in the channel's lower half: just under the lip it lit the side of the pillar's foot plate wider than before the mend
    // (the critic, Dec 1 10:39 PM MT: "the foot plate's lit bar no brighter than before the mend").
    expect(B.z).toBeLessThanOrEqual(-ARENA.seamDepth / 2)
    // What the old place did to the floor right under it against a thing 100 px away (the falloff is 1 over the distance squared plus
    // the lamp's body squared, 20 px): over twenty times as much.
    expect((100 * 100 + 400) / (9 * 9 + 400)).toBeGreaterThan(20)
    expect(B.toward).toBeLessThanOrEqual(ARENA.seamHalf + 2 * LAVA.river.band.lip[1])
    expect(B.toward).toBeGreaterThan(ARENA.seamHalf)
    // Falling off quickly: to a third within a hundred px.
    expect(LAVA_BOUNCE.reach).toBeLessThanOrEqual(100)
    expect(LAVA_BOUNCE.reach).toBeGreaterThanOrEqual(30)
    // No white: the light is orange, and what it leaves of a white body is warm.
    expect(LAVA_BOUNCE.colour[0]).toBeGreaterThan(2 * LAVA_BOUNCE.colour[1]!)
    expect(LAVA_BOUNCE.tint[0]).toBeGreaterThan(LAVA_BOUNCE.tint[1]!)
    expect(LAVA_BOUNCE.tint[1]).toBeGreaterThan(LAVA_BOUNCE.tint[2]!)
    expect(LAVA_BOUNCE_GLSL).toContain('if ( lavaBounceK.x <= 0.0 ) return 0.0;')
    // A point of a seam by its length: its two ends are held.
    const far = seamPoint(0, 1e9), start = seamPoint(0, -5)
    expect(nearestSeam(far.x, far.y).d).toBeLessThan(1e-6)
    expect(nearestSeam(start.x, start.y).d).toBeLessThan(1e-6)
    // A body that asks for it: guarded by the strength, which is 0 outside the film, so that it is drawn as it was.
    type Shader = { vertexShader: string; fragmentShader: string; uniforms: Record<string, unknown> }
    const made = (m: THREE.Material): Shader => {
      const shader: Shader = { vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader, uniforms: {} }
      ;(m as unknown as { onBeforeCompile: (s: Shader, r: never) => void }).onBeforeCompile(shader, undefined as never)
      return shader
    }
    const plain = new THREE.MeshStandardMaterial()
    const keyBefore = plain.customProgramCacheKey()
    const warm = made(bounced(plain))
    expect(warm.uniforms.lavaBounceK).toBe(lavaBounceK)
    expect(warm.uniforms.lavaBounceLine).toBe(lavaBounceLine)
    expect(warm.fragmentShader).toMatch(/if \( lavaBounceK\.x > 0\.0 \) \{[^}]*outgoingLight = outgoingLight \* mix\( vec3\( 1\.0 \)/)
    expect(plain.customProgramCacheKey()).not.toBe(keyBefore)
    const under = made(underlit(new THREE.MeshStandardMaterial()))
    expect(under.uniforms.lavaBounceK).toBe(lavaBounceK)
    expect(under.fragmentShader).toContain('if ( lavaBounceK.x > 0.0 ) {')
    // By film frame: one more lamp than the joints give while a channel lies beside him, and the line of light along that channel.
    const lava = makeLava(7)
    try {
      const f = besideAt()
      expect(f).toBeGreaterThan(0)
      setFilmFrame(f)
      const lit: { x: number; y: number; z: number; power: number }[] = []
      lava.pose((e) => lit.push(e))
      const a = arrowAt(f)!
      const near = nearestSeam(a.x, a.y)
      const lamp = lit.filter((e) => e.z === B.z)
      expect(lamp.length).toBe(1)
      expect(lamp[0]!.power).toBeLessThanOrEqual(B.power * 1.1)
      // On his side of the channel: nearer to him than the channel's middle line is.
      expect(Math.hypot(lamp[0]!.x - a.x, lamp[0]!.y - a.y)).toBeLessThan(near.d + B.drift)
      expect(lavaBounceK.value.x).toBeGreaterThan(0)
      // The light comes from the lava's own level there, under the floor's face.
      expect(lavaBounceK.value.y).toBeLessThan(0)
      expect(lavaBounceK.value.y).toBeGreaterThan(-ARENA.seamDepth)
      const l = lavaBounceLine.value
      expect(Math.hypot(l.z - l.x, l.w - l.y)).toBeGreaterThan(LAVA_BOUNCE.stretch * 0.4)
      expect(Math.hypot(l.z - l.x, l.w - l.y)).toBeLessThanOrEqual(LAVA_BOUNCE.stretch + 1)
      setFilmFrame(null)
      lava.pose()
      expect(lavaBounceK.value.x).toBe(0)
    } finally {
      setFilmFrame(null)
      lava.dispose()
    }
  })
})

describe('what a jet throws, under a low lens', () => {
  it('is tested against the health bar on the line its jet is drawn on: the foot\'s line with the picture\'s lean, which the arena stands upright', () => {
    // A drop is placed in the leaned room of what stands; the arena stands that room upright for a low lens (x and y less the lean times the height, over 1 less the height over EYE).
    // The line the rule tests is the foot's line with that lean, so it comes out over the foot at every height; without the lean it fell over, into the bar's room, and took the crown with it.
    expect(BAR_KEEP).toContain('footAt + leans * up')
    const g = geysers().find((j) => j.why === 'slam')!
    const x = g.x - 960, y = 540 - g.y
    for (let i = 0; i <= 8; i++) {
      const z = (g.height * i) / 8
      const px = x + (ARENA.leanX - x / EYE) * z, py = y + (ARENA.lean - y / EYE) * z
      const w = 1 - z / EYE
      expect((px - ARENA.leanX * z) / w).toBeCloseTo(x, 6)
      expect((py - ARENA.lean * z) / w).toBeCloseTo(y, 6)
    }
  })
})

describe('the wisps over the last burn, in the film', () => {
  it('are whole at dusk and thin out with the return of the day, well before the day is whole', () => {
    expect(wispDay(1)).toBe(1)
    expect(wispDay(0)).toBe(WISP_DAY.day)
    expect(WISP_DAY.day).toBeLessThanOrEqual(0.15)
    expect(wispDay(0.5)).toBeLessThan(0.4)
    for (let l = 0; l < 1; l += 0.05) expect(wispDay(l + 0.05)).toBeGreaterThan(wispDay(l))
  })
})

describe('the banks of the river', () => {
  it('are broken in a few places, not all along, and never deeper than the lip is wide', () => {
    // The Builder, 1:27 AM MT Dec 1: "A few bites out of the lip, crust that hangs over it in places and a width that changes a little".
    const b = LAVA.banks
    // A few: well under half of the lip's chunks are out.
    expect(b.share * b.stretch).toBeGreaterThan(0.1)
    expect(b.share * b.stretch).toBeLessThan(0.45)
    // A bite stays on the lip: no deeper than the chamfer and half a seam, and longer than it is deep.
    expect(b.chunk[0]).toBeLessThanOrEqual(ARENA.chamfer + ARENA.seamHalf / 2)
    expect(b.chunk[1]).toBeGreaterThan(b.chunk[0])
    // The width changes a little: less than a third of the channel's half width.
    expect(b.wide).toBeGreaterThan(0)
    expect(b.wide).toBeLessThan(ARENA.seamHalf / 3 + 0.01)
    // The crust lies out over the lip by less than the lip's own chamfer.
    expect(b.hang.reach).toBeLessThanOrEqual(ARENA.chamfer)
    expect(b.hang.at[1]).toBeGreaterThan(b.hang.at[0])
  })
})

describe('the lava\'s light on a faceted stone', () => {
  it('falls off up each face and leaves grey at the top, and only on a body with one normal to a face', () => {
    // The Builder, 1:27 AM MT Dec 1: "Let the warmth fall off across each face and leave grey in it."
    type Shader = { vertexShader: string; fragmentShader: string; uniforms: Record<string, unknown> }
    const stone = underlit(new THREE.MeshStandardMaterial({ flatShading: true }))
    const shader: Shader = { vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader, uniforms: {} }
    ;(stone as unknown as { onBeforeCompile: (s: Shader, r: never) => void }).onBeforeCompile(shader, undefined as never)
    // One rule for all the warm light on a face, behind the renderer's own switch for a faceted body and behind the lava's own strengths, which
    // are 0 outside the film: a smooth body, and any body while no lava lights it, is drawn as it was.
    expect(shader.fragmentShader).toMatch(/#ifdef FLAT_SHADED\n\tif \( lavaUnder > 0\.0 \|\| lavaBounceK\.x > 0\.0 \) \{[^}]*facetKeep[^}]*\}\n#endif\n#include <opaque_fragment>/)
    expect(shader.fragmentShader.split('#ifdef FLAT_SHADED')).toHaveLength(2)
    expect(shader.fragmentShader.split('#include <opaque_fragment>')).toHaveLength(2)
    // The grey that is left is dimmer than the warmth it stands for.
    expect(UNDER.facet.grey).toBeGreaterThan(0.3)
    expect(UNDER.facet.grey).toBeLessThan(1)
    // How high on the stone: measured on the stone itself, so that a small one has the same fall as a large one; the fall lies within the stone.
    expect(shader.vertexShader).toContain('vFacetUp = ( ( facetM * vec4( transformed, 1.0 ) ).z - facetM[ 3 ].z ) / max( length( facetM[ 0 ].xyz ), 1e-3 );')
    // (a stone's corners stand up to 0.5 * 1.28 of its size over and under its middle: lumpGeometry in src/arena/wreck.ts)
    expect(UNDER.facet.span[0]).toBeGreaterThanOrEqual(-0.64)
    expect(UNDER.facet.span[1]).toBeLessThanOrEqual(0.64)
    expect(UNDER.facet.span[1] - UNDER.facet.span[0]).toBeGreaterThan(0.5)
    expect(UNDER.facet.top).toBeGreaterThan(0.05)
    expect(UNDER.facet.top).toBeLessThan(0.3)
  })
})

describe('open melt and the roar\'s flare, seen near', () => {
  it('carry rafts of crust with tears between them, not one plate of one colour', () => {
    // The Builder: the flat faces beside the heaved slab at 9135. A crust plate is LAVA.plates[0] wide; a raft is far smaller.
    const m = LAVA.melt
    expect(m.raft).toBeGreaterThan(8)
    expect(m.raft).toBeLessThan(LAVA.plates[0] / 3)
    // A tear is thin beside its raft and wider at a vent.
    expect(m.tear[0]).toBeGreaterThan(0)
    expect(m.tear[0] + m.tear[1]).toBeLessThan(m.raft / 4)
    // Some rafts have gone under, most have not.
    expect(m.bare).toBeGreaterThan(0.5)
    expect(m.bare).toBeLessThan(0.95)
    // Too far from the lens to be told apart they are left out: the scales are in order.
    expect(m.from[1]).toBeGreaterThan(m.from[0])
    // Under the flare a raft stays darker than the melt beside it.
    expect(m.blown).toBeLessThan(0.3)
    expect(m.dim).toBeLessThan(0.5)
  })
  it('a tongue of the ring is one card where the lens looks down on it', () => {
    // Two crossed cards seen from steeply above stand as a four-point star.
    const s = FIRE.ring.steep
    expect(s[0]).toBeGreaterThan(0.3)
    expect(s[1]).toBeGreaterThan(s[0])
    expect(s[1]).toBeLessThan(1)
  })
  it('a raft is near black with a thin hot edge, and the tears burn red to orange, not yellow', () => {
    // The sheet critic, sheet 60: rafts near black-brown with a thin hot edge. The Builder: red seams, the button the brightest orange.
    const m = LAVA.melt
    expect(m.dark[0] + m.dark[1]).toBeLessThan(0.1)
    expect(m.black).toBeGreaterThan(0)
    expect(m.black).toBeLessThan(0.4)
    expect(m.edge).toBeLessThan(m.raft / 10)
    // Under 0.76 the lava's ramp is orange; over it, yellow.
    expect(m.hot[0] + m.hot[1] + 0.1).toBeLessThan(0.76)
    expect(m.glare).toBeLessThan(0.6)
    // The hot line (the sheet critic, sheets 64 and 65; the Builder on 65): only the heart of a tear, and only under the roar's
    // flare, is hotter than orange: a thin thread, the tear's sides stay red to orange.
    expect(m.thread[1]).toBeGreaterThan(m.thread[0])
    expect(m.thread[0]).toBeGreaterThanOrEqual(0.2)
    expect(m.thread[1]).toBeLessThanOrEqual(0.6)
  })
  it('the hot line down a channel is no ruled line', () => {
    const l = LAVA.line
    expect(l.wide[1]).toBeGreaterThan(l.wide[0] * 4)
    expect(l.least).toBeLessThan(0.5)
    expect(l.least).toBeGreaterThan(0)
  })
  it('a tongue of the ring has a body: fewer and larger, a firm edge, a pale root that is no white, licks that come away', () => {
    const r = FIRE.ring
    expect(r.few.share).toBeLessThan(0.6)
    expect(r.few.share).toBeGreaterThan(0.15)
    expect(r.few.larger).toBeGreaterThan(1.2)
    expect(r.body).toBeGreaterThan(0.6)
    expect(r.body).toBeLessThanOrEqual(1)
    expect(r.firm).toBeGreaterThan(0.05)
    expect(r.firm).toBeLessThanOrEqual(0.6)
    expect(r.root).toBeLessThan(0.35)
    expect(r.licks).toBeGreaterThan(0)
    // Three licks share a root and stand apart above it, with dark between two of them: their middles lie farther apart than one is wide at its belly.
    expect(r.lick.apart).toBeGreaterThan(r.lick.wide * 1.2)
    expect(r.lick.apart + r.lick.wide).toBeLessThan(0.5)
    expect(r.lick.high[1]).toBeGreaterThan(r.lick.high[0])
    // A piece that has come away is out before the card's own top: no cut edge.
    expect(r.lick.high[1] * (1 + r.licks + r.lick.climb) + 2.4 * r.lick.piece * 1.3).toBeLessThanOrEqual(0.97)
    expect(r.soot).toBeLessThanOrEqual(1)
  })
  it('a flame of the ring is a thick form of puffs: few, large, pale only at its root, dark red and then smoke at its top', () => {
    // The sheet critic, sheet 61: "several crossing sheets or a thick form, not one card"; "about eight flames at most".
    const p = FIRE.ring.puffs
    expect(['puffs', 'cards', 'drop']).toContain(p.build)
    expect(p.count).toBeGreaterThanOrEqual(8)
    // Fewer than the cards, and larger.
    expect(p.share).toBeLessThan(FIRE.ring.few.share / 2)
    expect(p.larger).toBeGreaterThan(1.2)
    // "Near white-yellow only in the lowest sixth."
    expect(p.root).toBeLessThanOrEqual(1 / 6)
    expect(p.smoke).toBeGreaterThan(0.5)
    expect(p.smoke).toBeLessThan(0.9)
    // A body hides what stands behind it; its smoke is thin.
    expect(p.cover[0]).toBeGreaterThan(0.85)
    expect(p.cover[1]).toBeLessThan(0.6)
    // Torn more toward its top, and never out to the square it is drawn on (the sheet critic, sheet 63: the rectangles): the shape's
    // own reach (0.74 of the square's half) and the most the noise pushes it stay inside the circle that ends it.
    expect(p.torn[1]).toBeGreaterThan(p.torn[0])
    expect(0.74 + 0.25 * p.torn[1]).toBeLessThan(0.98)
    // Under a low lens a flame whose root stands nearer the lens than the ring's middle is not drawn (sheets 63 and 64: "No flame
    // or puff nearer the lens than about the boss's front leg"); from above all stand.
    expect(p.near[1]).toBeGreaterThan(p.near[0])
    expect(p.near[0]).toBeGreaterThanOrEqual(0.95)
    expect(p.low[1]).toBeGreaterThan(p.low[0])
    expect(p.low[0]).toBeGreaterThan(0)
  })
  it('the build that is drawn is the drop: tongues from one root that grow in, licks that tear off, thin smoke above', () => {
    // The Builder on sheet 64: "the third try goes to the drop build"; "No rule that hides the near flame."
    const d = FIRE.ring.drop
    expect(FIRE.ring.puffs.build).toBe('drop')
    expect(d.tongues).toBeGreaterThanOrEqual(4)
    // "Near white-yellow only in the lowest sixth."
    expect(d.root).toBeLessThanOrEqual(1 / 6)
    // The sheet critic, sheet 65: "No body appears or goes in fewer than six frames."
    expect(d.grows).toBeGreaterThanOrEqual(6)
    // The sheet critic, sheet 67: "Free licks: at most three at a time, each born from a tip that tears off, rising 15 to 30 film
    // px a frame, shrinking, gone in 3 to 4 frames." A lick is the tip of one of the first tongues: it lives from where that
    // tongue begins to end (`tears`) to the end of the tongue's life, and such a tongue lives the longest life.
    expect(d.licks.count).toBeGreaterThanOrEqual(2)
    expect(d.licks.count).toBeLessThanOrEqual(3)
    expect(d.licks.count).toBeLessThan(d.tongues - 1)
    expect((1 - d.tears) * d.life[1]).toBeGreaterThanOrEqual(3)
    expect((1 - d.tears) * d.life[1]).toBeLessThanOrEqual(4)
    expect(d.licks.long[1]).toBeLessThan(d.high[0])
    // "The foot of the flame one bright body, the tongues parting only above the lower third": below `part[0]` of the flame's
    // height every tongue stands in the core, which is wider there than a tongue.
    expect(d.part[0]).toBeGreaterThan(0)
    expect(d.part[1]).toBeGreaterThanOrEqual(1 / 3)
    expect(d.core[1]).toBeGreaterThan(d.thick[1])
    // The core is a tongue among tongues (as a thick drop it was a bell, a bottle, a mound), and the feet keep a part of their spread.
    expect(d.core[1]).toBeLessThan(1.5 * d.thick[1])
    expect(d.bed).toBeGreaterThan(0.3)
    expect(d.bed).toBeLessThan(0.8)
    // "The edge ends by fading ..., tips more than sides."
    expect(d.fade[1]).toBeGreaterThan(d.fade[0])
    // "Light from each far flame on the slabs within two flame widths."
    expect(d.halo[0]).toBeGreaterThanOrEqual(1.2)
    expect(d.halo[1]).toBeGreaterThan(0.5)
    // Sheet 66: "A tongue lives 5 to 8 frames"; "many thin tongues with gaps, not three lobes".
    expect(d.life[0]).toBeGreaterThanOrEqual(5)
    expect(d.life[1]).toBeLessThanOrEqual(8)
    expect(d.tongues).toBeGreaterThanOrEqual(10)
    expect(d.thick[1]).toBeLessThan(d.apart / 2)
    // It begins to end in the second half of its life: it thins to nothing where it stands (no part of it fades or climbs away).
    expect(d.tears).toBeGreaterThanOrEqual(0.4)
    expect(d.tears).toBeLessThan(0.8)
    // A flame whose foot stands below the picture is not drawn (the plank of sheets 65 and 66), and one the lens looks down on
    // stands shorter, never to nothing.
    expect(d.foot[0]).toBeLessThan(d.foot[1])
    expect(d.foot[1]).toBeLessThanOrEqual(-1)
    expect(d.down[2]).toBeLessThan(0.6)
    // "The floor within one flame width of the foot warmer and brighter than the floor beyond."
    expect(d.floor[0]).toBeGreaterThanOrEqual(1.5)
    expect(d.floor[1]).toBeGreaterThan(0.3)
    // Smoke: a soft dark column that widens, thin, begun inside the tips; none where it would lie over the picture as a sheet and
    // none over a flame the lens looks down on (a smear on the floor).
    expect(d.plume.from).toBeLessThan(1)
    expect(d.plume.to).toBeGreaterThan(1.5)
    expect(d.plume.cover).toBeLessThan(0.7)
    expect(d.plume.sheet[1]).toBeGreaterThan(d.plume.sheet[0])
    expect(d.plume.down[1]).toBeGreaterThan(d.plume.down[0])
    expect(d.plume.down[1]).toBeLessThanOrEqual(0.8)
  })
})

describe('no flame between the lens and the arrow (the Builder, Dec 1: "nothing over the arrow")', () => {
  const hero = { x: 0, y: 0, per: 2 }
  const flame = (x: number, per = 2.4, high = 200): [{ x: number; y: number; per: number }, { x: number; y: number; per: number }] => [{ x, y: -high / 2, per }, { x, y: high / 2, per }]
  it('a flame nearer the lens that stands over him is gone, one far to the side is whole', () => {
    expect(clearOfArrow(hero, ...flame(0), 80)).toBe(0)
    expect(clearOfArrow(hero, ...flame(40), 80)).toBe(0)
    expect(clearOfArrow(hero, ...flame(600), 80)).toBe(1)
  })
  it('sinks by degrees as he comes near, never between two frames', () => {
    let last = 0
    for (let x = 0; x <= 600; x += 4) {
      const k = clearOfArrow(hero, ...flame(x), 80)
      expect(k).toBeGreaterThanOrEqual(last)
      expect(k - last).toBeLessThan(0.2)
      last = k
    }
    expect(last).toBe(1)
  })
  it('leaves a flame behind him as it is, and one where the film has no lens', () => {
    expect(clearOfArrow(hero, ...flame(0, 1.6), 80)).toBe(1)
    expect(clearOfArrow(null, ...flame(0), 80)).toBe(1)
    expect(clearOfArrow(hero, null, null, 80)).toBe(1)
  })
  // MEASURED on the fifteenth join at film frame 9599, his white body at (1000, 560): 254, 248, 239 with the flame layers off,
  // 255, 156, 141 with them on, and 254, 248, 239 with only the halo not drawn. The round of light of a fire is a part of the fire.
  // The Builder, Dec 1: "no flame and no flame light on the arrow in any frame".
  it('the light of a flame goes out as its round comes over his whole figure, by degrees, however far behind him the flame stands', () => {
    const A = FIRE.ring.arrow
    const box = arrowBox(hero)
    const mid = (box[1] + box[3]) / 2
    for (const per of [0.6, 1.2, 1.9, 2.4, 4]) {
      const at = (x: number) => ({ x, y: mid, per })
      const round = 100 * per
      // On him, and with its rim on his edge: out.
      expect(lightClearOfArrow(hero, at(hero.x), 100)).toBe(0)
      expect(lightClearOfArrow(hero, at(box[2] + round), 100)).toBe(0)
      expect(lightClearOfArrow(hero, at(box[2] + round + A.lightOut - 0.5), 100)).toBe(0)
      // Whole from `room` px off his figure.
      expect(lightClearOfArrow(hero, at(box[2] + round + A.room), 100)).toBe(1)
      expect(lightClearOfArrow(hero, at(box[0] - round - A.room), 100)).toBe(1)
      let last = 0
      for (let x = box[2] + round; x <= box[2] + round + A.room + 8; x += 2) {
        const k = lightClearOfArrow(hero, at(x), 100)
        expect(k).toBeGreaterThanOrEqual(last)
        expect(k - last).toBeLessThan(0.2)
        last = k
      }
      expect(last).toBe(1)
    }
    expect(lightClearOfArrow(null, { x: 0, y: 0, per: 2 }, 100)).toBe(1)
    expect(lightClearOfArrow(hero, null, 100)).toBe(1)
    expect(A.lightOut).toBeGreaterThanOrEqual(10)
    expect(A.room).toBeGreaterThanOrEqual(50)
  })
  it('a great fire sinks as it comes near his whole figure, before him or behind him, and is gone before it touches him', () => {
    const A = FIRE.ring.arrow
    const box = arrowBox(hero)
    for (const per of [0.8, 1.4, 2.4, 4]) {
      const fire = (x: number): [Pic, Pic] => [{ x, y: box[3], per }, { x, y: box[3] - 300 * per, per }]
      const half = 55 * per
      expect(greatClearOfArrow(hero, ...fire(hero.x), 110)).toBe(0)
      expect(greatClearOfArrow(hero, ...fire(box[2] + half + A.greatOut - 0.5), 110)).toBe(0)
      expect(greatClearOfArrow(hero, ...fire(box[2] + half + A.room), 110)).toBe(1)
      expect(greatClearOfArrow(hero, ...fire(box[0] - half - A.room), 110)).toBe(1)
      const part = greatClearOfArrow(hero, ...fire(box[2] + half + (A.greatOut + A.room) / 2), 110)
      expect(part).toBeGreaterThan(0)
      expect(part).toBeLessThan(1)
    }
    expect(greatClearOfArrow(null, { x: 0, y: 0, per: 2 }, { x: 0, y: -100, per: 2 }, 110)).toBe(1)
    expect(A.greatOut).toBeGreaterThanOrEqual(20)
    expect(A.room).toBeGreaterThanOrEqual(A.greatOut + 20)
  })
  it('only a channel has banks: a pool in its hole takes no bite and no shelf of crust', () => {
    // Seen on film frames 10176 and 10248: by day every geyser's pool wore a flat orange-brown round with a hard rim out to its half
    // width, because the bite of a bank was reckoned where the pool's broken lip lies inside that width. Both are guarded now.
    const src = readFileSync(new URL('../src/arena/lava/index.ts', import.meta.url), 'utf8')
    expect(src).toContain('float biteB = banksB > 0.0 ? max( chunkB, smoothstep( 0.0, 0.9, wideB - pastB ) ) : 0.0;')
    expect(src).toContain('if ( banksB > 0.0 && pastB < hangB ) {')
    expect(src).not.toContain('float biteB = max( chunkB')
    expect(src).toMatch(/float banksB = uLava \* \( 1\.0 - uRound \) \* \( 1\.0 - step\( 0\.5, uSunk \) \)/)
  })
  it('keeps his whole figure clear, not his middle only', () => {
    // MEASURED on the fifteenth join at film frame 9599: his white body is 274 by 159 px of the picture.
    expect(FIRE.ring.arrow.clear[0]).toBeGreaterThanOrEqual(70)
    expect(FIRE.ring.arrow.clear[1]).toBeGreaterThan(FIRE.ring.arrow.clear[0] + 30)
    expect(FIRE.ring.arrow.half).toBeGreaterThanOrEqual(0.5)
  })
})
