// Scratch probe (never wired): the ids of every light and effect shape on the whole picture's list on a frame after a name.
import { scene } from '../index'
import { at } from '../clock'
import { BALL } from '../../../table/layout'
const n = at(process.argv[2]!) + Number(process.argv[3])
for (const s of (scene.frameAt(n) as any).frame.list as any[]) if (/^(pinball-lights|pinball-fx|kitfx|pinfx|fx)\b/.test(s.id) || /^(pinball-lights|pinball-fx)/.test(s.part)) console.log(s.part, '|', s.id, '| mid', ((s.x + s.w / 2) / BALL).toFixed(2), ((s.y + s.h / 2) / BALL).toFixed(2), '| v', JSON.stringify((s.v ?? []).slice(0, 6).map((q: number) => Math.round(q * 100) / 100)))
