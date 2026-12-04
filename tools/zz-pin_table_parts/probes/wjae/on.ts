// Scratch (never wired): runs a probe with the switch leafKeepsFace on. Use: vite-node on.ts <probe> <from> <to>
import { KIT_SWITCH } from '../kit/table-parts'
;(KIT_SWITCH as { leafKeepsFace: boolean }).leafKeepsFace = true
const probe = process.argv[2]!
process.argv.splice(2, 1)
if (probe === 'true') await import('./true')
else if (probe === 'gap') await import('./gap')
else if (probe === 'fall') await import('./fall')
else await import('./jolt')
