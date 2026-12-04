import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// THE LEGS RULE IN THE FIGHT SCENE (a new test, by the lead's ruling B of 2:26 AM MT, December 4, and the fight director's order of 2:26).
// It stands beside the old test of tests/b-finish.test.ts, which is not changed:
//   describe 'the legs rule: the arrow has legs in the power-up and in the finish only'
//   it 'is reached from nowhere but the finish: no other file of the site takes the standing figure in'
// The old test watches the old site. This one watches the same thing in the new scene (src/scenes/fight), where he is the plain arrow through round
// one and gets his arms and legs in the waking (bars 22 and 23): no cell before the power-up takes the standing figure (src/cursor/stand) in, neither
// itself nor through any file it takes in. A cell is a file in a sequence folder; the cells before the power-up are those of the folders whose bars
// end before bar 17 (the omen, the entrance, round one).
// WHAT IS NOT COUNTED: a way that runs through the two places the old test itself lets the figure live in, the finish (src/boss/finish) and the sky's
// lightning guard (src/arena/beyond.ts). The old site's rooms, lenses and bodies lean on those for numbers and types, and nearly every cell of the
// scene reaches them (MEASURED on a join of December 4: the room, the lens, the sky, the machine, the words). Such a way is the old site's own wiring
// and draws no arms and no legs in round one; a way that reaches the figure WITHOUT passing through them is a cell taking the figure in.
const src = path.resolve(__dirname, '..', 'src')
const scene = path.join(src, 'scenes', 'fight')
const stand = path.join(src, 'cursor', 'stand')
// The first bar of the sequence in which he wakes (the walk up and the waking, bars 17 to 24).
const WAKING_FROM_BAR = 17

const inStand = (file: string): boolean => file === stand || file.startsWith(stand + path.sep)
// The two homes the old test gives the figure outside its own folder.
const finish = path.join(src, 'boss', 'finish')
const guard = path.join(src, 'arena', 'beyond.ts')
const oldHome = (file: string): boolean => file === guard || file.startsWith(finish + path.sep)
// The file a relative import names, or null where it names none of the site's source.
function fileOf(from: string, spec: string): string | null {
  const to = path.resolve(path.dirname(from), spec)
  if (inStand(to)) return to
  for (const tail of ['', '.ts', '.tsx', '.js', '.mjs', path.sep + 'index.ts']) {
    const file = to + tail
    if (fs.existsSync(file) && fs.statSync(file).isFile()) return file
  }
  return null
}
// The files a file takes in, by the old test's own measure: every relative `from` and `import(...)`, a type's as well as a value's.
function takenIn(file: string): string[] {
  const text = fs.readFileSync(file, 'utf8')
  const list: string[] = []
  for (const m of text.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
    if (!m[1]!.startsWith('.')) continue
    const to = fileOf(file, m[1]!)
    if (to !== null) list.push(to)
  }
  return list
}
// The way from a file to the standing figure: the files in order, the last of them in src/cursor/stand; null where there is no way. No way is
// followed INTO one of the figure's old homes; a way that starts in one is followed.
function wayToStand(start: string): string[] | null {
  const came = new Map<string, string | null>([[start, null]])
  const queue = [start]
  while (queue.length) {
    const file = queue.shift()!
    for (const to of takenIn(file)) {
      if (came.has(to) || (oldHome(to) && !inStand(to))) continue
      came.set(to, file)
      if (inStand(to)) {
        const way: string[] = []
        for (let f: string | null = to; f !== null; f = came.get(f) ?? null) way.unshift(path.relative(src, f))
        return way
      }
      queue.push(to)
    }
  }
  return null
}

const folders = fs.existsSync(scene) ? fs.readdirSync(scene, { withFileTypes: true }).filter((e) => e.isDirectory() && /^s\d+-bars-\d+-\d+$/.test(e.name)).map((e) => e.name).sort() : []
const before = folders.filter((name) => Number(/^s\d+-bars-\d+-(\d+)$/.exec(name)![1]) < WAKING_FROM_BAR)
const cells = before.flatMap((name) => fs.readdirSync(path.join(scene, name)).filter((f) => /\.(ts|tsx)$/.test(f)).map((f) => path.join(scene, name, f)))

describe('the legs rule in the fight scene: he is the plain arrow until the power-up', () => {
  it('knows the cells before the power-up: the entrance and round one are among them', () => {
    expect(before).toContain('s1-bars-005-008')
    expect(before).toContain('s2-bars-009-016')
    expect(before.some((name) => /^s[3-8]-/.test(name))).toBe(false)
    expect(cells.length).toBeGreaterThan(0)
  })

  it('finds the standing figure where it is taken in: the finish reaches it', () => {
    const way = wayToStand(path.join(src, 'boss', 'finish', 'index.ts'))
    expect(way).not.toBeNull()
    expect(way![way!.length - 1]!.startsWith(path.join('cursor', 'stand'))).toBe(true)
  })

  it('does not count a way through the finish: the old room leans on the finish and is no taker', () => {
    // src/arena/clear.ts takes the finish's acting in for its numbers, and the finish takes the figure in (the join of December 4).
    const room = path.join(src, 'arena', 'clear.ts')
    if (fs.existsSync(room) && takenIn(room).some(oldHome)) expect(wayToStand(room)).toBeNull()
  })

  it('no cell before the power-up takes the standing figure in, neither itself nor through any file it takes in', () => {
    const takers = cells.map((cell) => wayToStand(cell)).filter((way): way is string[] => way !== null).map((way) => way.join(' > '))
    expect(takers).toEqual([])
  })
})
