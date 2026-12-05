import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { switchWords } from '../tools/lib/switch-words.mjs'

// The reader of a scene's switch words (tools/lib/switch-words.mjs), on made-up scene folders: a word that is read where the switch file does not
// hold it must be named, however the read is written; a word that is held, or that stands only in a comment, must not be.
const made: string[] = []
const tree = (files: Record<string, string>): string => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'switch-words-'))
  made.push(root)
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(root, 'src', 'scenes', 'made', name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text)
  }
  return root
}
afterAll(() => { for (const root of made) fs.rmSync(root, { recursive: true, force: true }) })

const HOME = 'export const heldOne = true\nexport const heldTwo = false\nexport let heldThree = 1\n'
// One file a way of writing a read. Each reads a word the switch file holds and a word it lacks.
const WAYS: Record<string, { file: string; text: string; lacking: string; line: number }> = {
  'a word taken by name': { file: 'named.ts', text: "import { heldOne, lackNamed } from './switches'\nexport const a = [heldOne, lackNamed]\n", lacking: 'lackNamed', line: 1 },
  'a word after the whole file\'s name and a dot': { file: 'kit/dot.ts', text: "import * as S from '../switches'\nexport const a = S.heldOne\nexport const b = S.lackDot\n", lacking: 'lackDot', line: 3 },
  'a word after the whole file read as a plain record, and a dot': { file: 'kit/cast.ts', text: "import * as S from '../switches'\nexport const a = (S as unknown as Record<string, unknown>).heldTwo === true\nexport const b = (S as unknown as Record<string, unknown>).lackCast === true\n", lacking: 'lackCast', line: 3 },
  'a word written out between square brackets': { file: 'kit/deep/key.ts', text: "import * as S from '../../switches'\nconst all = S as Record<string, unknown>\nexport const a = (S as Record<string, unknown>)['heldThree']\nexport const b = (S as Record<string, unknown>)['lackKey'] === true\nexport const c = all\n", lacking: 'lackKey', line: 4 },
  'a word read through a second name for the whole file': { file: 'second.ts', text: "import * as S from './switches'\nconst scene = S as unknown as Record<string, unknown>\nexport const a = scene['heldOne'] === true\nexport const b = scene['lackSecond'] === true\n", lacking: 'lackSecond', line: 4 }
}
const TABLE = { file: 'table.ts', text: "import * as S from './switches'\nconst RIM = { word: 'lackTable', share: 1 }\nconst KEPT = { word: 'heldTwo' }\nexport const a = (S as Record<string, unknown>)[RIM.word] === true\nexport const b = (S as Record<string, unknown>)[KEPT.word] === true\n" }
const HIDDEN = { file: 'hidden.ts', text: "import * as S from './switches'\nexport const on = (name: string): boolean => (S as unknown as Record<string, unknown>)[name] === true\n" }

describe('the reader of a scene\'s switch words', () => {
  for (const [way, w] of Object.entries(WAYS)) {
    it(`names a word that is read and lacking: ${way}`, () => {
      const r = switchWords(tree({ 'switches.ts': HOME, [w.file]: w.text }), 'made')
      expect(r.home).toBe(path.join('src', 'scenes', 'made', 'switches.ts'))
      expect([...r.held].sort()).toEqual(['heldOne', 'heldThree', 'heldTwo'])
      expect(r.lacking).toEqual([{ word: w.lacking, at: [`${path.join('src', 'scenes', 'made', w.file)}:${w.line}`] }])
      expect(r.unread).toEqual([])
    })
  }

  it('names a word that is read through a field of a table in the same file, and not the held word read the same way', () => {
    const r = switchWords(tree({ 'switches.ts': HOME, [TABLE.file]: TABLE.text }), 'made')
    expect(r.lacking).toEqual([{ word: 'lackTable', at: [`${path.join('src', 'scenes', 'made', TABLE.file)}:4`] }])
    expect(r.unread).toEqual([])
  })

  it('says where a read is whose word the text does not show, and counts it neither as held nor as lacking', () => {
    const r = switchWords(tree({ 'switches.ts': HOME, [HIDDEN.file]: HIDDEN.text }), 'made')
    expect(r.lacking).toEqual([])
    expect(r.unread).toEqual([`${path.join('src', 'scenes', 'made', HIDDEN.file)}:2 [name]`])
  })

  it('names every lacking word of a folder once, in order, with each place it is read', () => {
    const files: Record<string, string> = { 'switches.ts': HOME, [TABLE.file]: TABLE.text, [HIDDEN.file]: HIDDEN.text, 'again.ts': "import { lackNamed } from './switches'\nexport const again = lackNamed\n" }
    for (const w of Object.values(WAYS)) files[w.file] = w.text
    const r = switchWords(tree(files), 'made')
    expect(r.lacking.map((l: { word: string }) => l.word)).toEqual(['lackCast', 'lackDot', 'lackKey', 'lackNamed', 'lackSecond', 'lackTable'])
    expect(r.lacking.find((l: { word: string }) => l.word === 'lackNamed')!.at.sort()).toEqual([`${path.join('src', 'scenes', 'made', 'again.ts')}:1`, `${path.join('src', 'scenes', 'made', 'named.ts')}:1`])
    expect(r.unread).toHaveLength(1)
  })

  it('finds nothing lacking where every word read is held, and does not read a word that stands only in a comment', () => {
    const text = "import * as S from './switches'\nimport { heldTwo } from './switches'\n// S.lackInALine and (S as Record<string, unknown>)['lackInALineToo'] are not read\n/* nor is S.lackInABlock\n   or S['lackInABlockToo'] */\nexport const a = [S.heldOne, heldTwo, (S as Record<string, unknown>)['heldThree']]\n"
    const r = switchWords(tree({ 'switches.ts': HOME, 'kept.ts': text }), 'made')
    expect(r.lacking).toEqual([])
    expect(r.unread).toEqual([])
  })

  it('reads the switch file itself for nothing but the words it holds, and answers with no switch file where a scene has none', () => {
    const r = switchWords(tree({ 'switches.ts': `${HOME}// export const notHeld = true\nconst inner = 1\nexport const heldFour = inner\n`, 'named.ts': WAYS['a word taken by name']!.text }), 'made')
    expect([...r.held].sort()).toEqual(['heldFour', 'heldOne', 'heldThree', 'heldTwo'])
    expect(switchWords(tree({ 'other.ts': 'export const a = 1\n' }), 'made')).toEqual({ home: null, held: [], lacking: [], unread: [] })
  })
})
