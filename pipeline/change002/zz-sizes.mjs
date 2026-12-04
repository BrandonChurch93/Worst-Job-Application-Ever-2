import fs from 'node:fs'
import path from 'node:path'
import { args } from '../../tools/lib/paths.mjs'
import { openSession } from '../../tools/lib/capture.mjs'
const a = args()
const out = String(a.out)
fs.mkdirSync(out, { recursive: true })
const rows = {}
for (const step of [1, 2]) {
  const session = await openSession({ format: 'hd', assets: 'web', mode: 'live', query: `&step=${step}` })
  try {
    for (const [w, h, mx, my] of [[1920, 1080, 1500, 620], [1280, 720, 1000, 420], [390, 844, 300, 470]]) {
      await session.page.setViewportSize({ width: w, height: h })
      await session.page.mouse.move(mx, my)
      await session.page.waitForTimeout(2500)
      const got = await session.page.evaluate(() => {
        const r = (e) => { const b = e.getBoundingClientRect(); return [Math.round(b.left * 10) / 10, Math.round(b.top * 10) / 10, Math.round(b.right * 10) / 10, Math.round(b.bottom * 10) / 10] }
        const host = document.getElementById('controls')
        const els = []
        for (const e of host.querySelectorAll('*')) {
          const cs = getComputedStyle(e)
          const b = e.getBoundingClientRect()
          if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0 || b.width === 0 || b.height === 0) continue
          if (e.closest('svg') && e.tagName !== 'svg') continue
          let depth = 0
          for (let p = e; p !== host; p = p.parentElement) depth += 1
          els.push({ depth, tag: e.tagName.toLowerCase(), cls: String(e.className?.baseVal ?? e.className).slice(0, 60), label: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 40), box: r(e), bg: cs.backgroundColor })
        }
        return { canvas: r(document.getElementById('stage')), host: r(host), data: { ...host.dataset, ...(host.firstElementChild?.dataset ?? {}) }, els, told: window.liveRun ? { page: window.liveRun.told().page, scroll: window.liveRun.told().scroll } : null }
      })
      rows[`step${step}-${w}`] = got
      fs.writeFileSync(path.join(out, `size${step}-${w}.png`), await session.page.screenshot())
      console.log(`step ${step} at ${w}`)
    }
  } finally {
    await session.close()
  }
}
fs.writeFileSync(path.join(out, 'sizes.json'), JSON.stringify(rows, null, 1) + '\n')
