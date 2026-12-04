import fs from 'node:fs'
import crypto from 'node:crypto'
import path from 'node:path'
import { comparePack, linesOverFullScale, ROW_SECONDS_SLACK } from '/home/user/workspace/wjae-ov/tools/lib/sound-packcheck.mjs'
const index = JSON.parse(fs.readFileSync('/tmp/idx-main.json', 'utf8'))
const dir = '/home/user/workspace/wjae-ov/public/audio'
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex')
let same = 0
for (const l of index.lines) { const f = path.join(dir, l.file); if (fs.existsSync(f) && sha(fs.readFileSync(f)) === l.sha256) same++; else console.log('not the file of main:', l.file) }
console.log(`main ${process.argv[2]}: ${index.lines.length} line rows, ${same} of them with the file here equal by sha256`)
const c = comparePack(dir, index)
console.log('comparePack problems:', JSON.stringify(c.problems))
const r = linesOverFullScale(dir, index)
console.log('lines', r.lines, 'peak problems', JSON.stringify(r.problems), 'length problems', JSON.stringify(r.lengths), 'slack', ROW_SECONDS_SLACK)
