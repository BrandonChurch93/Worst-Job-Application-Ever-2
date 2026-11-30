import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const source = fs.readFileSync(path.resolve(__dirname, '../src/core/accumulator.ts'), 'utf8')
const shader = (uniform: string): string => {
  const all = source.split('/* glsl */ `').slice(1).map((s) => s.slice(0, s.indexOf('`')))
  const found = all.filter((s) => s.includes(uniform))
  expect(found.length, uniform).toBe(1)
  return found[0]!
}
const mean = shader('uniform float weight;')
const tally = shader('uniform sampler2D tSample;\nuniform ivec2 block;')
const first = mean.slice(mean.indexOf('if ( weight >= 1.0 ) {'), mean.indexOf('} else {'))
const later = mean.slice(mean.indexOf('} else {'))

describe('the running mean of a picture', () => {
  it('knows a sample that holds no number or an endless one', () => {
    expect(mean).toMatch(/vec4 s = texture\( tSample, vUv \);\n\s+bool lost = any\( isnan\( s \) \) \|\| any\( isinf\( s \) \);/)
  })
  it('writes the first sample of a frame and reads nothing of the mean before it', () => {
    expect(first.length).toBeGreaterThan(0)
    expect(first).not.toMatch(/tMean|\bm\b|mix/)
    expect(first).toMatch(/outColor = lost \? vec4\( 0\.0, 0\.0, 0\.0, 1\.0 \) : s;/)
    expect(mean.slice(0, mean.indexOf('if ( weight >= 1.0 ) {'))).not.toMatch(/tMean, vUv/)
  })
  it('keeps what it had when a later sample is lost and folds a sound one in as before', () => {
    expect(later).toMatch(/vec4 m = texture\( tMean, vUv \);\n\s+outColor = lost \? m : mix\( m, s, weight \);/)
  })
  it('gives the first sample the weight one', () => {
    expect(source).toMatch(/weight!\.value = 1 \/ \(this\.count \+ 1\)/)
    expect(source).toMatch(/begin\(\): void \{\n\s+this\.count = 0\n\s+this\.fresh = true\n\s+\}/)
  })
})

describe('the count of bad pixels behind the guard', () => {
  it('counts the pixels of a sample by the same rule as the guard', () => {
    expect(tally).toMatch(/bad \+= any\( isnan\( c \) \) \|\| any\( isinf\( c \) \) \? 1\.0 : 0\.0;/)
    expect(tally).toMatch(/texelFetch\( tSample, base \+ ivec2\( x, y \), 0 \)/)
  })
  it('adds every sample of a frame to the count before the mean takes it', () => {
    expect(source).toMatch(/if \(this\.watched\) this\.left\(\)\n\s+this\.mean\.uniforms/)
    expect(source).toMatch(/this\.tally\.blending = this\.fresh \? THREE\.NoBlending : THREE\.CustomBlending/)
    expect(source).toMatch(/this\.tally\.blendSrc = THREE\.OneFactor\n\s+this\.tally\.blendDst = THREE\.OneFactor/)
  })
  it('reports the pixels the mean did not take with those the mean holds', () => {
    expect(source).toMatch(/const bad = this\.sum\(this\.stats\) \+ this\.sum\(this\.lost\)/)
    expect(source).toMatch(/if \(!this\.watched\) \{\n\s+this\.watched = true\n\s+this\.fresh = true\n\s+this\.left\(\)\n\s+\}/)
  })
  it('leaves the counts of the scene as they were', () => {
    expect(source).toMatch(/r\.info\.render\.calls = calls\n\s+r\.info\.render\.triangles = triangles/)
    expect(source).toMatch(/r\.autoClear = false\n\s+this\.quad\.draw\(r, this\.tally, this\.lost\)\n\s+r\.autoClear = auto/)
  })
})
