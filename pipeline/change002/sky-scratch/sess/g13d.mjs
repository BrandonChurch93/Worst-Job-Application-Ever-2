const R = '/tmp/g11wt/'
const { openSession, still } = await import(R + 'tools/lib/capture.mjs')
const frames = process.argv[2].split(',').map(Number)
const session = await openSession({ format: 'hd', assets: 'web', target: null })
try {
  for (const F of frames) {
    const share = ((F - 10437) / 60 - 11.7) / 3.2
    const out = await still(session, { page: 'decision', beat: 'decision.reset', at: Number(share.toFixed(6)), camera: 'film', format: 'hd', assets: 'web', out: `g13d-f${F}` }, { force: true })
    console.log(F, share.toFixed(6), out.file, out.record.seconds)
  }
} finally { await session.close() }
