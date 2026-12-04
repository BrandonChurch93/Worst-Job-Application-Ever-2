import { draw } from './src/scenes/pinball/s02/effects'
import { frame } from './src/scenes/pinball/s02/table'
console.log('firstSmoke', frame('firstSmoke' as never))
for (const n of [300, 380, 420, 464.125]) { const out: any[] = []; draw({ n } as never, out); console.log(n, out.filter((s) => /fire|coal|smoke|comet|glow/.test(s.id)).map((s) => `${s.id} ${s.part} v=${(s.v ?? []).slice(0, 8).map((x: number) => +x.toFixed(2)).join(',')}`).join(' | ') || 'NONE', '| ids:', [...new Set(out.map((s) => s.id.split('.').slice(0, 2).join('.')))].join(' ')) }
