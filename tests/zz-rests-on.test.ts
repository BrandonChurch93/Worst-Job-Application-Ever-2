import { it } from 'vitest'
import { filmLengthsOn } from './lib/film-lengths'
it('prints', async () => {
  await filmLengthsOn()
  const { arrowHalts } = await import('../src/arena/wounds/arrow')
  const { FIGHT_ON } = await import('../src/film-clock')
  const { SCENE, CUE } = await import('../src/boss/film/cues')
  const l = arrowHalts()
  console.log(`RESTS lengths ${FIGHT_ON ? 'on' : 'off'}: ${l.length}  (SCENE.last ${SCENE.last}, CUE.ARMS ${CUE.ARMS}, CUE.PRESS ${CUE.PRESS}, CUE.GONE ${CUE.GONE})`)
  l.forEach((a, i) => console.log(`REST ${i + 1}: (${a.x.toFixed(1)},${a.y.toFixed(1)}) from ${a.from} to ${a.to} gap ${a.gap}`))
})
