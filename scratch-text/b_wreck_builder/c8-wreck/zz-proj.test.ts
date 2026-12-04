import { it } from 'vitest'
import { writeFileSync } from 'node:fs'
import { finishShot, marksOf } from '../src/boss/finish/camera'
import { projectPage } from '../src/stage/camera'
import { CUE, SCENE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { furrow, furrowPlates } from '../src/arena/wounds/furrow'
it('proj', () => {
  const marks = marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / SCENE.fps), out: string[] = []
  const P: [string, number, number, number][] = [['hands', 666, 713, 31], ['feet', 567, 742, 0], ['button mid', 959, 646, 0], ['button W end', 871, 650, 0], ['button E end', 1048, 650, 0], ['kneel', 816, 650, 0], ['walk start', 510, 742, 0], ['far start', 1105, 616, 0], ['far 1400', 1400, 548, 0], ['edge', 1900, 433, 0], ['fall crater', 829, 544, 0]]
  furrow().forEach((s, i) => { if (i < 10) P.push([`step ${i} half ${s.half.toFixed(0)} open ${s.open.toFixed(2)}`, s.x + PAGE.w / 2, PAGE.h / 2 - s.y, 0]) })
  for (const f of (process.env.FR ?? '10106,10250').split(',').map(Number)) {
    const shot = finishShot((f - CUE.ARMS) / SCENE.fps, marks)
    if (!shot) { out.push(`${f}: no finish shot`); continue }
    const e = shot.pose.eye
    out.push(`${f}: eye page (${(e[0] + 960).toFixed(0)}, ${(540 - e[1]).toFixed(0)}, ${e[2].toFixed(0)}) view ${shot.view} low ${shot.low.toFixed(2)} fov ${shot.pose.fov.toFixed(0)}`)
    for (const [n, x, y, z] of P) { const q = projectPage(shot.pose, x, y, z, 960, 540); out.push(`  ${n}: (${q.x.toFixed(0)}, ${q.y.toFixed(0)}) ${q.pxPerUnit.toFixed(2)} px per px`) }
  }
  writeFileSync('/tmp/zz.txt', out.join('\n'))
})
