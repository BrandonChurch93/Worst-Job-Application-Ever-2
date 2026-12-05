import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import sums from './takes/sums.json'

const dir = path.join(process.cwd(), 'tests', 'takes')
const scene = path.join(process.cwd(), 'src', 'scenes', 'pinball')
const list = 'sums.json'
const kept: Record<string, { md5: string; length: number; scene?: string }> = sums.takes.v
const md5 = (file: string) => createHash('md5').update(readFileSync(file)).digest('hex')

describe('the takes kept beside the tests', () => {
  it('holds the files its list names and no other', () => {
    expect(readdirSync(dir).filter((f) => f !== list).sort()).toEqual(Object.keys(kept).sort())
  })
  it('each kept take is the file its sum names, of the length the list says', () => {
    for (const [name, row] of Object.entries(kept)) {
      expect(md5(path.join(dir, name))).toBe(row.md5)
      expect(JSON.parse(readFileSync(path.join(dir, name), 'utf8')).length).toBe(row.length)
    }
  })
  it('a kept take that names a file of the scene is that file byte for byte', () => {
    for (const [name, row] of Object.entries(kept)) if (row.scene) expect(readFileSync(path.join(dir, name)).equals(readFileSync(path.join(scene, row.scene)))).toBe(true)
  })
  it('each kept file carries the first eight signs of its sum in its name', () => {
    for (const [name, row] of Object.entries(kept)) expect(name.split('.').at(-2)).toBe(row.md5.slice(0, 8))
  })
})
