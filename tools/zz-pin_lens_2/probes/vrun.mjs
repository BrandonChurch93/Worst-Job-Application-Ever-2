import { createServer } from 'vite'
const [file, arg] = process.argv.slice(2)
const s = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null, fs: { strict: false } }, optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' })
try { process.argv[2] = arg ?? '{}'; await s.ssrLoadModule('/@fs' + file) } catch (e) { console.error(String(e?.stack ?? e).slice(0, 1500)) } finally { await s.close() }
