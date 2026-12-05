// The frames the cut of 53 bars carries over from the 55-bar cut (ROOM_CARRIED in src/scenes/fight/kit/room.ts): on each of them the room is the
// 55-bar cut's room of the frame carried. The room file is loaded twice here, once for each cut, and the two are laid side by side.
import { beforeAll, describe, expect, it, vi } from 'vitest'

type RoomFile = typeof import('../src/scenes/fight/kit/room')
type ContractFile = typeof import('../src/scenes/fight/contract')
type ClockFile = typeof import('../src/scenes/fight/clock/plan53')
type At = Parameters<RoomFile['roomShapes']>[0]
let old: RoomFile, oldContract: ContractFile, now: RoomFile, clock: ClockFile

const load = async (plan: string): Promise<[RoomFile, ContractFile]> => {
  vi.resetModules()
  vi.doMock('../src/scenes/fight/clock/plan.json', () => ({ default: { plan } }))
  return [await import('../src/scenes/fight/kit/room'), await import('../src/scenes/fight/contract')]
}
beforeAll(async () => {
  clock = await import('../src/scenes/fight/clock/plan53')
  ;[old, oldContract] = await load('cut55')
  ;[now] = await load('plan53')
})

// Every carried frame of the cut of 53 bars, on the whole frame and on a moment inside it, with the 55-bar cut's frame it carries.
const carried = (): { n: number; o: number; seq: string }[] => {
  const out: { n: number; o: number; seq: string }[] = []
  for (const s of clock.SEQUENCES) {
    if (!now.ROOM_CARRIED.in.includes(s.id)) continue
    for (let i = 0; i < (s.id === 'n3' ? 2736 - s.frame : s.frames); i++) for (const part of [0, 0.375]) out.push({ n: s.frame + i + part, o: clock.today(s.frame + i + part)!.frame, seq: s.id })
  }
  return out
}
const aside = (ids: readonly string[] | undefined): string[] => [...(ids ?? [])].filter((id) => !now.ROOM_CARRIED.keeps.includes(id)).sort()

describe('the frames carried over from the 55-bar cut', () => {
  it('the carried sequences are bars 5 to 8, 21 to 28 and 42 to 53: 2736 frames, each with a frame of the 55-bar cut', () => {
    const all = carried()
    expect(all.length).toBe(2 * 2736)
    expect(now.ROOM_CARRIED.in).toEqual(['n1', 'n3', 'n5', 'n6'])
    expect(all.every((f) => now.roomCarried(f.n) === f.o)).toBe(true)
    expect([now.roomCarried(0), now.roomCarried(456), now.roomCarried(1829), now.roomCarried(2735), now.roomCarried(4229), now.roomCarried(5142), now.roomCarried(5143), now.roomCarried(5600)]).toEqual([0, 456, 1372, 2278, 4229, 5142, 5372, 5829])
    // The bars only the cut of 53 has, and the bars it acts anew, carry nothing.
    expect([457, 1000, 1828, 2736, 2742, 2743, 3029, 4228].map((n) => now.roomCarried(n))).toEqual([null, null, null, null, null, null, null, null])
  })

  it('on every carried frame the room is posed in the state of the 55-bar cut on the frame carried, the kept things aside', () => {
    const wrong: string[] = []
    for (const f of carried()) {
      const a = old.roomStateAt(f.o) as unknown as Record<string, unknown>, b = now.roomPosedAt(f.o, f.n) as unknown as Record<string, unknown>
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const same = k === 'down' ? JSON.stringify(aside(a[k] as string[])) === JSON.stringify(aside(b[k] as string[])) : JSON.stringify(a[k]) === JSON.stringify(b[k])
        if (!same && wrong.length < 12) wrong.push(`${k} on ${f.n}`)
      }
    }
    expect(wrong).toEqual([])
  })

  it('on every carried frame the room hands over the list of the 55-bar cut for the frame carried, figure for figure', () => {
    const wrong: number[] = []
    for (const f of carried()) {
      const a: unknown[] = [], b: unknown[] = []
      old.roomShapes(oldContract.atOf(f.o), a as never)
      now.roomShapes({ n: f.n, scene: f.n, seq: f.seq } as unknown as At, b as never)
      if (JSON.stringify(a) !== JSON.stringify(b) && wrong.length < 12) wrong.push(f.n)
    }
    expect(wrong).toEqual([])
  })

  it('the stage hands its time in seconds: a frame made from that time is still told as carried, on the borders too', () => {
    const fps = clock.GRID.fps
    for (const n of [0, 114, 456, 1829, 2000.125, 2735.375, 4229, 4686, 5143, 5600.375]) {
      const played = Math.round((n / fps) * fps * 1e6) / 1e6, o = clock.today(n)!.frame
      expect(JSON.stringify(now.roomPosedAt(o, played).slabs)).toBe(JSON.stringify(old.roomStateAt(o).slabs))
      expect(now.roomPosedAt(o, played).time).toBe(old.roomStateAt(o).time)
    }
  })

  it('the one kept thing stands as the cut of 53 bars has it: the right glass, whole through bars 21 to 28', () => {
    expect(now.ROOM_CARRIED.keeps).toEqual(['pane.1'])
    const down = (n: number): readonly string[] => now.roomPosedAt(clock.today(n)!.frame, n).down ?? []
    // The 55-bar cut has the right glass down on all of the frames bars 21 to 28 carry; the room of the cut of 53 bars keeps it whole there.
    for (const n of [1829, 2000, 2400, 2735]) {
      expect(old.roomStateAt(clock.today(n)!.frame).down).toContain('pane.1')
      expect(down(n)).not.toContain('pane.1')
    }
    // From bar 42 on it is down in both cuts.
    expect([down(4229).includes('pane.1'), down(5600).includes('pane.1')]).toEqual([true, true])
    // Pillar 4 goes with the 55-bar cut: whole on the last frame before 46.1 lands, down from the next, in the posed room and in the table of the cut of 53 bars.
    expect([down(4686).includes('pillar.4'), down(4687).includes('pillar.4'), down(5086).includes('pillar.4'), down(5600).includes('pillar.4')]).toEqual([false, true, true, true])
    expect([now.roomStateAt(4686).down!.includes('pillar.4'), now.roomStateAt(4687).down!.includes('pillar.4')]).toEqual([false, true])
    // Nothing else differs in what stands: on every carried frame the same things are down in both cuts, the glass aside.
    for (const n of [0, 300, 1829, 2735, 4229, 4687, 5229, 5372, 5600]) expect(aside(down(n))).toEqual(aside(old.roomStateAt(clock.today(n)!.frame).down))
  })

  it('the near-left corner gun stands dead on the carried frames after 31.3, as in the 55-bar cut, and no gun differs on any carried frame', () => {
    const wrong: number[] = []
    for (const f of carried()) if (JSON.stringify(now.roomPosedAt(f.o, f.n).guns) !== JSON.stringify(old.roomStateAt(f.o).guns)) wrong.push(f.n)
    expect(wrong).toEqual([])
    const g = now.roomPosedAt(4229, 4229).guns![2]
    expect([g.dead, g.gone]).toEqual([true, false])
  })

  it('off the carried frames the room is posed by the cut that plays, and with the switch off every frame is', () => {
    for (const n of [457, 1200, 1828, 2743, 3029, 3400, 4228]) expect(JSON.stringify(now.roomPosedAt(n, n))).toBe(JSON.stringify(now.roomStateAt(n)))
    // The seven frames from the lens's cut in bar 28 to the bar line are not carried: the room there is the cut of 53 bars' own, the right glass whole.
    for (const n of [2736, 2737, 2738, 2739, 2740, 2741, 2742]) expect([now.roomCarried(n), JSON.stringify(now.roomPosedAt(n, n)), now.roomStateAt(n).down!.includes('pane.1')]).toEqual([null, JSON.stringify(now.roomStateAt(n)), false])
    for (const n of [2736.375, 2737.375, 2738.375, 2739.375, 2740.375, 2741.375, 2742.375]) expect([now.roomCarried(n), JSON.stringify(now.roomPosedAt(n, n)), now.roomStateAt(n).down!.includes('pane.1')]).toEqual([null, JSON.stringify(now.roomStateAt(n)), false])
    // An anchor whose frame is not the one the played frame carries is not a carried anchor.
    expect(JSON.stringify(now.roomPosedAt(2000, 0))).toBe(JSON.stringify(now.roomStateAt(2000)))
    const C = now.ROOM_CARRIED as { on: boolean }
    C.on = false
    try {
      expect([0, 2000, 4229, 5600].map((n) => now.roomCarried(n))).toEqual([null, null, null, null])
      for (const n of [300, 2000, 4500, 5600]) expect(JSON.stringify(now.roomPosedAt(n, n))).toBe(JSON.stringify(now.roomStateAt(n)))
      const a: unknown[] = []
      now.roomShapes({ n: 2000, scene: 2000, seq: 's3' } as unknown as At, a as never)
      expect((a[a.length - 1] as { v: number[] }).v[0]).toBe(2000)
    } finally {
      C.on = true
    }
  })

  it('while the 55-bar cut plays nothing is carried: every frame is posed in its own state', () => {
    expect([0, 300, 1829, 2742, 4229, 5600, 5828].map((n) => old.roomCarried(n))).toEqual([null, null, null, null, null, null, null])
    for (const n of [0, 300, 1372, 2285, 2686, 4229, 4687, 5372, 5828]) {
      expect(JSON.stringify(old.roomPosedAt(n, n))).toBe(JSON.stringify(old.roomStateAt(n)))
      expect(JSON.stringify(old.roomPosedAt(n, 0))).toBe(JSON.stringify(old.roomStateAt(n)))
    }
  })

  it('the pose itself: handed the list of a carried frame and the stage time of the frame that plays, it poses the 55-bar cut state', () => {
    const posedBy = (file: RoomFile, list: unknown[], seconds: number): string => {
      let got: unknown = null
      const body = { userData: { room: { pose: (state: unknown) => { got = state } } } }
      const anchor = list[list.length - 1]
      ;(file.parts[file.ROOM_PART]!.pose as unknown as (o: unknown, s: unknown, ctx: unknown) => void)(body, anchor, { time: seconds, light: () => undefined })
      return JSON.stringify({ ...(got as Record<string, unknown>), down: aside((got as { down?: string[] }).down) })
    }
    const fps = clock.GRID.fps
    for (const n of [200, 1829, 2000.125, 2600.375, 2735, 4229, 4700, 5143, 5400.375, 5600]) {
      const o = clock.today(n)!.frame, a: unknown[] = [], b: unknown[] = []
      old.roomShapes(oldContract.atOf(o), a as never)
      now.roomShapes({ n, scene: n, seq: 'n3' } as unknown as At, b as never)
      expect(posedBy(now, b, n / fps)).toBe(posedBy(old, a, o / fps))
      // The posed room's own clock is the 55-bar cut's on that frame.
      expect((JSON.parse(posedBy(now, b, n / fps)) as { time: number }).time).toBeCloseTo(old.roomStateAt(o).time!, 9)
    }
    // A frame the cut of 53 bars acts itself is posed by its own tables: the anchor carries the frame that plays. Where a lens cell and his cell lie, a
    // rock that would hang on the line from the lens to him is handed on smaller, and not at all within 50 pixels of that line (whole from 130 on); his
    // shadow's four figures, where the anchor holds them, are handed on too.
    const c: unknown[] = []
    now.roomShapes({ n: 3029, scene: 3029, seq: 'n4' } as unknown as At, c as never)
    expect((c[c.length - 1] as { v: number[] }).v[0]).toBe(3029)
    const v = (c[c.length - 1] as { v: number[] }).v, own = now.roomStateAt(3029, v[1], v.slice(10, 10 + now.ROOM_IDS.length))
    const eye = v.slice(6, 9), he = [v[2]! - 960, 540 - v[3]!, v[4]!], line = he.map((x, i) => x - eye[i]!), long = line.reduce((sum, x) => sum + x * x, 0)
    const seen = (r: { x: number; y: number; z: number; size: readonly number[] }) => {
      const p = [r.x - 960 - eye[0]!, 540 - r.y - eye[1]!, r.z - eye[2]!]
      const t = Math.min(1.05, Math.max(0, (p[0]! * line[0]! + p[1]! * line[1]! + p[2]! * line[2]!) / Math.max(1e-6, long)))
      const u = Math.min(1, Math.max(0, (Math.hypot(p[0]! - line[0]! * t, p[1]! - line[1]! * t, p[2]! - line[2]! * t) - r.size[0]! - 50) / 80)), k = u * u * (3 - 2 * u)
      return k >= 1 ? r : { ...r, size: r.size.map((x) => x * k) }
    }
    const rocks = own.rocks && v[5]! > 0 && v[9]! > 0 ? own.rocks.map(seen) : own.rocks, sh = v.slice(10 + now.ROOM_IDS.length)
    expect(posedBy(now, c, 3029 / fps)).toBe(JSON.stringify({ ...own, rocks, down: aside(now.roomStateAt(3029).down), ...(sh.length >= 4 ? { shadow: { x: sh[0], y: sh[1], r: sh[2], dark: sh[3] } } : {}) }))
  })
})
