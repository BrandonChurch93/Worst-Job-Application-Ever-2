import { test } from 'vitest'
import { createHash } from 'node:crypto'
test('cues', async () => {
  const { scene } = await import('../src/scenes/pinball/index')
  const { cues } = await import('../src/scenes/pinball/s01/cues')
  const all = JSON.stringify(scene.cues()), mine = JSON.stringify(cues)
  console.log('CUES scene', scene.cues().length, createHash('md5').update(all).digest('hex'), '| s01', cues.length, createHash('md5').update(mine).digest('hex'))
})
