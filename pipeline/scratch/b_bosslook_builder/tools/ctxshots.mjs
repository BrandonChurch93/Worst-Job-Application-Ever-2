import path from 'node:path'
const root = process.cwd()
const { openSession, still } = await import(path.join(root, 'tools/lib/capture.mjs'))
const session = await openSession({ format: 'hd', assets: 'full' })
try {
  for (const a of process.argv.slice(2)) {
    const [beat, at, name] = a.split(':')
    const out = await still(session, { page: 'boss', beat, at: Number(at), tier: 'draft', out: name }, { force: true })
    console.log(a, out.file, (out.record.problems || []).length)
  }
} finally { await session.close() }
