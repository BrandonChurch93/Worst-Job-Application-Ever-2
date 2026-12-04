// SCRATCH: runs the trial test of span 5 against the trial generator, the trial plan with its switches on, and a scratch take.
import { mergeConfig } from 'vitest/config'
import base from '/home/user/workspace/film/vite.config.ts'
const dir = process.env.TAKE8
const mine = { name: 't8-take', enforce: 'pre' as const, resolveId(id: string, from?: string) { if (dir && id.endsWith('take.json') && from && from.endsWith('kit/path.ts')) return dir + '/take.json' } }
const b = typeof base === 'function' ? await (base as any)({ command: 'serve', mode: 'test' }) : base
const merged = mergeConfig(b as any, { plugins: [mine] })
merged.test = { ...(merged.test ?? {}), include: ['out/t8/test/*.test.ts'] }
export default merged
