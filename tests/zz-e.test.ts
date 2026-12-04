await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { expect, it, vi } from 'vitest'
const sig = async (firsts: number[], last: number): Promise<string> => {
  vi.resetModules()
  const cfg = await import('../src/config')
  await import('../src/film/fight')
  const clock = await import('../src/film-clock')
  const cues = await import('../src/boss/film/cues')
  const act = await import('../src/boss/film/act')
  const ans = await import('../src/boss/film/answers')
  const top = await import('../src/boss/film/top')
  const barrel = await import('../src/boss/film/barrel')
  let out = ''
  for (const p of [...firsts, last]) {
    const file = cfg.sourceFrame(p, true)
    cues.setFilmFrame(file)
    clock.setPlayedFrame(p, cfg.ownFrame(p))
    const at = act.bossPlaceAt(file), an = ans.answeredAt(file)
    const t: any = {}
    for (const [k, f] of Object.entries(top)) if (typeof f === 'function' && f.length === 1 && /At$/.test(k)) { try { t[k] = (f as any)(file) } catch { t[k] = 'x' } }
    out = JSON.stringify({ file, at, an, t, b: barrel.barrelFrom(), sp: ans.answerSparks(file).length })
    cues.setFilmFrame(null)
    clock.setPlayedFrame(null)
  }
  return out
}
it('one frame alone and after others', async () => {
  const rows: string[] = []
  for (const last of [9560, 9500, 9450, 9600]) {
    const alone = await sig([], last)
    for (const firsts of [[last - 4, last - 3, last - 2, last - 1], [9434], [9480], [8000], [last + 300]]) {
      const run = await sig(firsts, last)
      rows.push(`${last} after ${firsts.join(',')}: ${run === alone ? 'same' : 'DIFFERS'}${run === alone ? '' : '\n   A ' + alone.slice([...alone].findIndex((c, i) => c !== run[i]) - 90, [...alone].findIndex((c, i) => c !== run[i]) + 120) + '\n   R ' + run.slice([...alone].findIndex((c, i) => c !== run[i]) - 90, [...alone].findIndex((c, i) => c !== run[i]) + 120)}`)
    }
    rows.push(`${last}: ${alone.slice(0, 90)}`)
  }
  console.log(rows.join('\n'))
  expect(rows.length).toBeGreaterThan(0)
})
