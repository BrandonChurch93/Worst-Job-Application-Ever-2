// cmp-code.mjs FILE... : compiles each file with the scene tool's own compiler, drops the comment lines and prints the md5 of what is left: equal sums, equal code.
import { transformWithOxc } from '/home/user/workspace/wjae/node_modules/vite/dist/node/index.js'
import fs from 'fs'; import c from 'crypto'
for (const f of process.argv.slice(2)) {
  const r = await transformWithOxc(fs.readFileSync(f, 'utf8'), 'table-lights.ts', { sourcemap: false })
  const code = r.code.split('\n').filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join('\n')
  console.log(f, r.code.length, c.createHash('md5').update(r.code).digest('hex'), 'no comment lines:', code.length, c.createHash('md5').update(code).digest('hex'))
}
