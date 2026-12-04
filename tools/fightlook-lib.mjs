import path from 'node:path'
import fs from 'node:fs'
import { createServer } from 'vite'
import { at } from './lib/paths.mjs'
import { launch } from './lib/browser.mjs'
import { buildInfoPlugin } from './lib/hashes.mjs'
import { readCanvas } from './lib/capture.mjs'

export async function openLook() {
  const root = at()
  const full = {
    name: 'fightlook-assets-full',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0])
        const i = url.indexOf('/assets-full/')
        if (i < 0) return next()
        const file = path.join(root, 'assets-full', url.slice(i + '/assets-full/'.length))
        if (!file.startsWith(path.join(root, 'assets-full')) || !fs.existsSync(file)) { res.statusCode = 404; return res.end('not found') }
        fs.createReadStream(file).pipe(res)
      })
    }
  }
  const server = await createServer({ configFile: false, root: path.join(root, 'tools', 'fightlook'), base: './', publicDir: path.join(root, 'public'), plugins: [buildInfoPlugin(root), full], css: { modules: { localsConvention: 'camelCaseOnly' } }, server: { port: 0, host: '127.0.0.1', fs: { allow: [root] }, hmr: false }, logLevel: 'warn', appType: 'mpa' })
  await server.listen()
  const port = server.httpServer.address().port
  const { browser } = await launch()
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const page = await context.newPage()
  const problems = []
  page.on('pageerror', (e) => problems.push(String(e && e.message ? e.message : e)))
  page.on('console', (m) => { if (m.type() === 'error' && !/status of 404/.test(m.text())) problems.push(m.text()) })
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) problems.push(`${r.status()} ${r.url()}`) })
  await page.goto(`http://127.0.0.1:${port}/index.html`)
  try {
    await page.waitForFunction(() => window.fightlook !== undefined, null, { timeout: 120000 })
    await page.evaluate(() => window.fightlook.ready)
  } catch (e) {
    await browser.close()
    await server.close()
    throw new Error(`The harness did not start: ${e.message}\n${problems.join('\n')}`)
  }
  return {
    problems,
    async render(spec) {
      const stats = await page.evaluate((s) => window.fightlook.render(s), spec)
      return { png: await readCanvas(page), stats }
    },
    where: (names) => page.evaluate((n) => window.fightlook.where(n), names),
    async close() { await browser.close(); await server.close() }
  }
}
