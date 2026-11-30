import { writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { sealedFit } from '../src/cursor/fit'
import { pages } from '../src/pages'
import { CLOCK } from '../src/pages/step3/clock'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { DrawList } from '../src/stage/types'

const BALL = config.table.ballPx
// The view 6.65 s into the scene. It was 2011.0711 until the long fight: the scene now goes on one step (1/240 s) after the film's second 6.9, and the view is that step behind.
const WAS_SCROLL = 2007.6052
const EACH = stepHz / 60
// The film's second of the seal, and the seconds the long fight puts between the scene's clock and the film's from the seal to the plunger (src/pages/step3/clock.ts).
const SEAL = CLOCK.gone
const LATE = CLOCK.gone - CLOCK.stop

interface Row { time: number; x: number; y: number; z: number; squash: number; turn: number; inBall: boolean; taken: boolean; hold: number; ball: number[] | null; shell: number[] | null; scroll: number; card: number | null; cap: number | null; ring: number }

const take = (() => {
  const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const rows: Row[] = []
  const plates: number[] = []
  let n = 0
  while (!s.finished && s.time < 43) {
    s.advance(1)
    n++
    if (s.time > 39.4 && s.time < 42.2) {
      const now: DrawList = []
      s.page.draw(now)
      for (const id of ['result', 'go-cap']) {
        const plate = now.find((x) => x.id === id)
        if (plate) plates.push(plate.z1 - plate.z0)
      }
    }
    if (n % EACH !== 0) continue
    const c = s.cursor.pose()
    const list: DrawList = []
    s.page.draw(list)
    const b = list.find((x) => x.id === 'ball.clear')
    const card = list.find((x) => x.id === 'result')
    const cap = list.find((x) => x.id === 'go-cap')
    const ring = list.find((x) => x.id === 'loader.ring')
    rows.push({ time: s.time, x: c.x, y: c.y, z: c.z, squash: c.squash, turn: c.lean + c.spin, inBall: c.inBall, taken: c.taken, hold: c.inBall ? sealedFit(c, s.time).hold : 1, ball: b ? [b.x + b.w / 2, b.y + b.h / 2, b.z0] : null, shell: b?.v ? [...b.v] : null, scroll: s.page.scroll(), card: card ? card.z1 : null, cap: cap ? cap.z1 : null, ring: ring?.v?.[0] ?? 9 })
  }
  return { rows, plates, events: s.events.map((e) => ({ name: e.name, time: e.step / stepHz })) }
})()

if (process.env.PORT_TRACE) writeFileSync(process.env.PORT_TRACE, JSON.stringify(take))

const at = (t: number): Row => take.rows[Math.round(t * 60) - 1]!
const between = (a: number, b: number): Row[] => take.rows.filter((r) => r.time >= a - 1e-6 && r.time <= b + 1e-6)
const WAS: [string, number][] = [['vacuum-on', 168], ['vacuum-slip', 456], ['vacuum-slip', 863], ['vacuum-slip', 1198], ['vacuum-slip', 1390], ['vacuum-lose', 1557], ['ball-seal', 1656], ['tube-run', 1812], ['lights-down', 2004], ['power-on', 2617], ['hit:0:plunger:2:0', 3157], ['strike:plunger:2', 3157], ['plunger', 3157], ['hit:0:corporate.sling.left:1:0', 3601], ['strike:corporate.sling.left:1', 3601], ['sling', 3601], ['carpet-roll', 3644], ['hit:0:corporate.revolving:1:1', 3721], ['strike:corporate.revolving:1', 3721], ['loot', 3721], ['spinner', 3721], ['hit:0:corporate.hq:2:0', 3757], ['strike:corporate.hq:2', 3757], ['doors-slam', 3757], ['tier-fall', 3903], ['hit:0:office.bumper.2:2:1', 4018], ['strike:office.bumper.2:2', 4018], ['loot', 4018], ['flasher', 4018], ['hit:0:office.cubicles.drop.2:2:2', 4107], ['strike:office.cubicles.drop.2:2', 4107], ['loot', 4107], ['drop-target', 4107], ['hit:0:office.cubicles.drop.3:2:2', 4108], ['strike:office.cubicles.drop.3:2', 4108], ['loot', 4108], ['drop-target', 4108], ['hit:0:office.cubicles.drop.4:2:2', 4111], ['strike:office.cubicles.drop.4:2', 4111], ['loot', 4111], ['drop-target', 4111], ['hit:0:office.cubicles.drop.5:2:2', 4115], ['strike:office.cubicles.drop.5:2', 4115], ['loot', 4115], ['drop-target', 4115], ['hit:0:office.sling.left:1:0', 4159], ['strike:office.sling.left:1', 4159], ['sling', 4159], ['hit:0:office.bumper.3:2:1', 4200], ['strike:office.bumper.3:2', 4200], ['loot', 4200], ['flasher', 4200], ['hit:0:office.bumper.3:2:1', 4283], ['strike:office.bumper.3:2', 4283], ['loot', 4283], ['bumper', 4283], ['hit:0:office.sling.left:1:0', 4306], ['strike:office.sling.left:1', 4306], ['sling', 4306], ['hit:0:office.bumper.3:2:1', 4346], ['strike:office.bumper.3:2', 4346], ['loot', 4346], ['bumper', 4346], ['flipper', 4574], ['hit:0:office.bumper.3:2:1', 4606], ['strike:office.bumper.3:2', 4606], ['loot', 4606], ['bumper', 4606], ['frenzy-on', 4633], ['hit:0:office.sling.right:3:1', 4633], ['strike:office.sling.right:3', 4633], ['loot', 4633], ['sling', 4633], ['hit:0:office.sling.left:3:1', 4676], ['strike:office.sling.left:3', 4676], ['loot', 4676], ['sling', 4676], ['hit:0:office.bumper.1:3:1', 4698], ['strike:office.bumper.1:3', 4698], ['loot', 4698], ['bumper', 4698], ['hit:0:office.bumper.3:3:1', 4709], ['strike:office.bumper.3:3', 4709], ['loot', 4709], ['bumper', 4709], ['hit:0:office.bumper.1:3:1', 4718], ['strike:office.bumper.1:3', 4718], ['loot', 4718], ['bumper', 4718], ['hit:0:office.bumper.3:3:1', 4729], ['strike:office.bumper.3:3', 4729], ['loot', 4729], ['bumper', 4729], ['hit:0:office.bumper.1:3:1', 4738], ['strike:office.bumper.1:3', 4738], ['loot', 4738], ['bumper', 4738], ['hit:0:office.bumper.3:3:1', 4749], ['strike:office.bumper.3:3', 4749], ['loot', 4749], ['bumper', 4749], ['hit:0:office.bumper.1:3:1', 4758], ['strike:office.bumper.1:3', 4758], ['loot', 4758], ['bumper', 4758], ['hit:0:office.bumper.3:3:1', 4769], ['strike:office.bumper.3:3', 4769], ['loot', 4769], ['bumper', 4769], ['hit:0:office.bumper.1:3:1', 4778], ['strike:office.bumper.1:3', 4778], ['loot', 4778], ['bumper', 4778], ['hit:0:office.bumper.3:3:1', 4789], ['strike:office.bumper.3:3', 4789], ['loot', 4789], ['bumper', 4789], ['hit:0:office.sling.left:3:1', 4805], ['strike:office.sling.left:3', 4805], ['loot', 4805], ['sling', 4805], ['flipper', 4817], ['hit:0:office.sling.right:3:1', 4843], ['strike:office.sling.right:3', 4843], ['loot', 4843], ['sling', 4843], ['hit:0:office.bumper.2:3:1', 4863], ['strike:office.bumper.2:3', 4863], ['loot', 4863], ['bumper', 4863], ['hit:0:office.bumper.3:3:1', 4874], ['strike:office.bumper.3:3', 4874], ['loot', 4874], ['bumper', 4874], ['flipper', 4882], ['hit:0:office.bumper.2:3:1', 4883], ['strike:office.bumper.2:3', 4883], ['loot', 4883], ['bumper', 4883], ['hit:0:office.bumper.3:3:1', 4894], ['strike:office.bumper.3:3', 4894], ['loot', 4894], ['bumper', 4894], ['hit:0:office.bumper.2:3:1', 4903], ['strike:office.bumper.2:3', 4903], ['loot', 4903], ['bumper', 4903], ['hit:0:office.bumper.3:3:1', 4914], ['strike:office.bumper.3:3', 4914], ['loot', 4914], ['bumper', 4914], ['hit:0:office.bumper.2:3:1', 4923], ['strike:office.bumper.2:3', 4923], ['loot', 4923], ['bumper', 4923], ['hit:0:office.bumper.3:3:1', 4934], ['strike:office.bumper.3:3', 4934], ['loot', 4934], ['bumper', 4934], ['hit:0:office.bumper.2:3:1', 4943], ['strike:office.bumper.2:3', 4943], ['loot', 4943], ['bumper', 4943], ['hit:0:office.bumper.3:3:1', 4954], ['strike:office.bumper.3:3', 4954], ['loot', 4954], ['bumper', 4954], ['hit:0:office.sling.right:3:1', 4968], ['strike:office.sling.right:3', 4968], ['loot', 4968], ['sling', 4968], ['frenzy-hold', 4969], ['hit:0:office.sling.left:3:1', 5017], ['strike:office.sling.left:3', 5017], ['loot', 5017], ['sling', 5017], ['hit:0:office.sling.right:3:1', 5049], ['strike:office.sling.right:3', 5049], ['loot', 5049], ['sling', 5049], ['hit:0:office.sling.left:3:1', 5081], ['strike:office.sling.left:3', 5081], ['loot', 5081], ['sling', 5081], ['hit:0:office.sling.right:3:1', 5113], ['strike:office.sling.right:3', 5113], ['loot', 5113], ['sling', 5113], ['hit:0:office.sling.left:3:1', 5144], ['strike:office.sling.left:3', 5144], ['loot', 5144], ['sling', 5144], ['hit:0:office.sling.right:3:1', 5174], ['strike:office.sling.right:3', 5174], ['loot', 5174], ['sling', 5174], ['hit:0:office.rail:3:0', 5175], ['strike:office.rail:3', 5175], ['frenzy-off', 5185], ['hit:0:office.bumper.2:2:0', 5193], ['strike:office.bumper.2:2', 5193], ['bumper', 5193], ['hit:0:office.sling.right:1:0', 5216], ['strike:office.sling.right:1', 5216], ['sling', 5216], ['ball-drop', 5379], ['ball-drop', 5403], ['ball-drop', 5427], ['inbox-take', 5433], ['hit:0:steel.3:2:0', 5434], ['strike:steel.3:2', 5434], ['flasher', 5434], ['hit:2:office.bumper.2:1:2', 5461], ['flasher', 5461], ['hit:0:office.sling.right:3:0', 5475], ['strike:office.sling.right:3', 5475], ['sling', 5475], ['hit:3:office.bumper.2:1:2', 5476], ['flasher', 5476], ['hit:0:office.bumper.3:3:0', 5487], ['strike:office.bumper.3:3', 5487], ['flasher', 5487], ['hit:0:office.bumper.2:3:0', 5493], ['strike:office.bumper.2:3', 5493], ['flasher', 5493], ['hit:2:office.bumper.1:1:2', 5494], ['flasher', 5494], ['hit:0:office.bumper.3:3:0', 5499], ['strike:office.bumper.3:3', 5499], ['flasher', 5499], ['hit:3:office.bumper.2:1:2', 5499], ['flasher', 5499], ['hit:0:office.bumper.2:3:0', 5505], ['strike:office.bumper.2:3', 5505], ['flasher', 5505], ['hit:0:office.bumper.3:3:0', 5511], ['strike:office.bumper.3:3', 5511], ['flasher', 5511], ['hit:1:office.bumper.1:1:2', 5512], ['flasher', 5512], ['hit:0:office.bumper.2:3:0', 5517], ['strike:office.bumper.2:3', 5517], ['flasher', 5517], ['hit:0:office.bumper.3:3:0', 5523], ['strike:office.bumper.3:3', 5523], ['flasher', 5523], ['hit:2:office.bumper.2:1:2', 5523], ['flasher', 5523], ['hit:0:office.bumper.2:3:0', 5529], ['strike:office.bumper.2:3', 5529], ['flasher', 5529], ['flipper', 5532], ['hit:1:office.bumper.3:1:2', 5541], ['flasher', 5541], ['hit:0:office.sling.right:3:0', 5546], ['strike:office.sling.right:3', 5546], ['sling', 5546], ['hit:1:office.bumper.1:1:2', 5551], ['flasher', 5551], ['hit:2:office.bumper.1:1:2', 5554], ['flasher', 5554], ['hit:3:office.bumper.3:1:2', 5555], ['flasher', 5555], ['hit:1:office.bumper.3:1:2', 5560], ['flasher', 5560], ['hit:3:office.bumper.2:1:2', 5564], ['flasher', 5564], ['hit:3:office.bumper.3:1:2', 5573], ['flasher', 5573], ['hit:0:office.sling.left:3:0', 5578], ['strike:office.sling.left:3', 5578], ['sling', 5578], ['hit:2:office.bumper.2:1:2', 5582], ['flasher', 5582], ['hit:0:office.bumper.3:3:0', 5590], ['strike:office.bumper.3:3', 5590], ['flasher', 5590], ['hit:0:office.bumper.1:3:0', 5596], ['strike:office.bumper.1:3', 5596], ['flasher', 5596], ['hit:3:office.bumper.2:1:2', 5599], ['flasher', 5599], ['hit:0:office.bumper.3:3:0', 5602], ['strike:office.bumper.3:3', 5602], ['flasher', 5602], ['hit:0:office.bumper.1:3:0', 5608], ['strike:office.bumper.1:3', 5608], ['flasher', 5608], ['hit:3:office.bumper.3:1:2', 5610], ['flasher', 5610], ['hit:2:office.bumper.1:1:2', 5611], ['flasher', 5611], ['hit:0:office.bumper.3:3:0', 5614], ['strike:office.bumper.3:3', 5614], ['flasher', 5614], ['hit:0:office.bumper.1:3:0', 5620], ['strike:office.bumper.1:3', 5620], ['flasher', 5620], ['hit:0:office.sling.left:3:0', 5637], ['strike:office.sling.left:3', 5637], ['sling', 5637], ['hit:2:office.bumper.2:1:2', 5640], ['flasher', 5640], ['hit:0:office.bumper.3:3:0', 5652], ['strike:office.bumper.3:3', 5652], ['flasher', 5652], ['hit:3:office.bumper.2:1:2', 5664], ['flasher', 5664], ['hit:0:office.sling.right:3:0', 5669], ['strike:office.sling.right:3', 5669], ['sling', 5669], ['hit:2:office.bumper.1:1:2', 5669], ['flasher', 5669], ['hit:0:office.bumper.3:3:0', 5683], ['strike:office.bumper.3:3', 5683], ['flasher', 5683], ['hit:3:office.bumper.2:1:2', 5686], ['flasher', 5686], ['hit:2:office.bumper.2:1:2', 5698], ['flasher', 5698], ['hit:3:office.bumper.2:1:2', 5708], ['flasher', 5708], ['tier-fall', 5730], ['flipper', 5812], ['frenzy-on', 5833], ['hit:0:street.sling.right:3:0', 5863], ['strike:street.sling.right:3', 5863], ['sling', 5863], ['hit:0:street.bank.drop.2:2:0', 5912], ['strike:street.bank.drop.2:2', 5912], ['drop-target', 5912], ['hit:0:street.bank.drop.3:2:0', 5912], ['strike:street.bank.drop.3:2', 5912], ['drop-target', 5912], ['hit:0:street.bank.drop.4:2:0', 5912], ['strike:street.bank.drop.4:2', 5912], ['drop-target', 5912], ['hit:0:street.sling.right:3:0', 5961], ['strike:street.sling.right:3', 5961], ['sling', 5961], ['hit:0:street.spinner:1:0', 5978], ['strike:street.spinner:1', 5978], ['spinner', 5978], ['hit:0:street.top:3:0', 5993], ['strike:street.top:3', 5993], ['flipper', 6043], ['hit:0:street.flipper.left:3:0', 6048], ['strike:street.flipper.left:3', 6048], ['hit:0:street.top:3:0', 6096], ['strike:street.top:3', 6096], ['hit:0:street.police.roof:3:0', 6142], ['strike:street.police.roof:3', 6142], ['hit:0:street.firehouse.roof:3:0', 6203], ['strike:street.firehouse.roof:3', 6203], ['hit:0:street.top:3:0', 6247], ['strike:street.top:3', 6247], ['flipper', 6293], ['flipper', 6293], ['hit:0:street.flipper.left:3:0', 6299], ['strike:street.flipper.left:3', 6299], ['hit:0:street.top:3:0', 6374], ['strike:street.top:3', 6374], ['flipper', 6416], ['hit:0:street.flipper.right:3:0', 6422], ['strike:street.flipper.right:3', 6422], ['hit:0:street.sling.left:3:0', 6481], ['strike:street.sling.left:3', 6481], ['sling', 6481], ['hit:0:street.top:3:0', 6525], ['strike:street.top:3', 6525], ['flipper', 6570], ['hit:0:street.flipper.left:3:0', 6576], ['strike:street.flipper.left:3', 6576], ['hit:0:street.top:3:0', 6623], ['strike:street.top:3', 6623], ['flipper', 6665], ['hit:0:street.flipper.right:3:0', 6670], ['strike:street.flipper.right:3', 6670], ['hit:0:street.top:3:0', 6726], ['strike:street.top:3', 6726], ['hit:0:street.sling.right:3:0', 6774], ['strike:street.sling.right:3', 6774], ['sling', 6774], ['hit:0:street.bank.drop.5:2:0', 6823], ['strike:street.bank.drop.5:2', 6823], ['drop-target', 6823], ['hit:0:street.sling.right:3:0', 6872], ['strike:street.sling.right:3', 6872], ['sling', 6872], ['hit:0:street.top:3:0', 6924], ['strike:street.top:3', 6924], ['hit:0:street.sling.right:3:0', 6973], ['strike:street.sling.right:3', 6973], ['sling', 6973], ['firehouse-take', 7023], ['frenzy-off', 7064], ['hit:0:street.firehouse:2:0', 7066], ['strike:street.firehouse:2', 7066], ['scoop-kick', 7066], ['ramp-roll', 7093], ['spiral', 7192], ['frenzy-on', 7358], ['flipper', 7379], ['hit:0:street.flipper.right:3:0', 7385], ['strike:street.flipper.right:3', 7385], ['hit:1:street.bank.drop.1:1:0', 7410], ['hit:0:street.top:3:0', 7440], ['strike:street.top:3', 7440], ['hit:0:steel.1:2:0', 7457], ['strike:steel.1:2', 7457], ['flasher', 7457], ['flipper', 7484], ['hit:0:street.flipper.left:3:0', 7490], ['strike:street.flipper.left:3', 7490], ['hit:3:street.top:1:0', 7532], ['hit:0:steel.1:2:0', 7534], ['strike:steel.1:2', 7534], ['flasher', 7534], ['hit:0:street.top:3:0', 7557], ['strike:street.top:3', 7557], ['hit:3:street.firehouse.roof:1:0', 7574], ['hit:2:street.top:1:0', 7575], ['flipper', 7599], ['hit:0:street.flipper.right:3:0', 7605], ['strike:street.flipper.right:3', 7605], ['hit:4:street.top:1:0', 7608], ['hit:4:street.spinner:1:0', 7619], ['hit:2:street.sling.right:1:0', 7633], ['flasher', 7633], ['ramp-roll', 7641], ['hit:5:street.top:1:0', 7643], ['hit:4:street.top:1:0', 7736], ['hit:2:street.top:1:0', 7741], ['hit:3:street.sling.left:1:0', 7748], ['flasher', 7748], ['hit:5:street.sling.right:1:0', 7755], ['flasher', 7755], ['spiral', 7776], ['hit:2:street.police.roof:1:0', 7783], ['hit:3:street.sling.left:1:0', 7786], ['flasher', 7786], ['hit:1:street.top:1:0', 7791], ['hit:4:street.sling.right:1:0', 7801], ['flasher', 7801], ['hit:1:street.sling.left:1:0', 7828], ['flasher', 7828], ['hit:4:street.spinner:1:0', 7841], ['hit:3:street.police.roof:1:0', 7860], ['hit:3:street.top:1:0', 7870], ['hit:3:street.sling.left:1:0', 7920], ['flasher', 7920], ['hit:4:street.police.roof:1:0', 7929], ['hit:1:street.top:1:0', 7941], ['flipper', 7945], ['hit:0:street.flipper.right:3:0', 7951], ['strike:street.flipper.right:3', 7951], ['hit:3:street.spinner:1:0', 7961], ['hit:2:street.top:1:0', 7974], ['hit:1:street.firehouse.roof:1:0', 7983], ['hit:0:steel.1:2:0', 7994], ['strike:steel.1:2', 7994], ['flasher', 7994], ['hit:2:street.sling.right:1:0', 8006], ['flasher', 8006], ['hit:0:street.top:3:0', 8007], ['strike:street.top:3', 8007], ['hit:4:street.sling.left:1:0', 8016], ['flasher', 8016], ['hit:5:street.firehouse.roof:1:0', 8033], ['flipper', 8050], ['hit:0:street.flipper.left:3:0', 8056], ['strike:street.flipper.left:3', 8056], ['hit:3:street.firehouse.roof:1:0', 8070], ['hit:0:steel.5:2:0', 8072], ['strike:steel.5:2', 8072], ['flasher', 8072], ['hit:4:street.top:1:0', 8073], ['hit:4:street.sling.left:1:0', 8120], ['flasher', 8120], ['hit:5:street.sling.right:1:0', 8121], ['flasher', 8121], ['hit:3:street.spinner:1:0', 8123], ['hit:2:street.firehouse.roof:1:0', 8125], ['hit:0:street.top:3:0', 8128], ['strike:street.top:3', 8128], ['hit:2:street.top:1:0', 8135], ['hit:0:steel.3:2:0', 8154], ['strike:steel.3:2', 8154], ['flasher', 8154], ['hit:4:street.top:1:0', 8158], ['riot-blackout', 8160], ['hit:3:street.sling.right:1:0', 8160], ['flasher', 8160], ['flipper', 8172], ['hit:0:street.flipper.right:3:0', 8180], ['strike:street.flipper.right:3', 8180], ['hit:5:street.sling.left:1:0', 8202], ['flasher', 8202], ['hit:0:steel.1:2:0', 8222], ['strike:steel.1:2', 8222], ['flasher', 8222], ['hit:5:street.top:1:0', 8234], ['hit:1:street.top:1:0', 8243], ['flipper', 8262], ['hit:3:street.top:1:0', 8264], ['hit:0:street.flipper.left:3:0', 8268], ['strike:street.flipper.left:3', 8268], ['hit:1:street.sling.left:1:0', 8275], ['flasher', 8275], ['hit:5:street.sling.right:1:0', 8290], ['flasher', 8290], ['hit:0:steel.3:2:0', 8292], ['strike:steel.3:2', 8292], ['flasher', 8292], ['hit:2:street.firehouse.roof:1:0', 8300], ['hit:4:street.top:1:0', 8307], ['hit:0:street.spinner:1:0', 8310], ['strike:street.spinner:1', 8310], ['spinner', 8310], ['hit:5:street.sling.left:1:0', 8366], ['flasher', 8366], ['hit:4:street.police.roof:1:0', 8367], ['hit:1:street.top:1:0', 8429], ['hit:0:street.sling.right:3:0', 8439], ['strike:street.sling.right:3', 8439], ['sling', 8439], ['hit:4:street.sling.left:1:0', 8443], ['flasher', 8443], ['hit:0:steel.3:2:0', 8443], ['strike:steel.3:2', 8443], ['flasher', 8443], ['hit:5:street.firehouse.roof:1:0', 8479], ['hit:2:street.top:1:0', 8486], ['hit:3:street.sling.left:1:0', 8491], ['flasher', 8491], ['hit:0:street.top:3:0', 8524], ['strike:street.top:3', 8524], ['hit:2:street.sling.right:1:0', 8581], ['flasher', 8581], ['flipper', 8590], ['hit:0:street.flipper.right:3:0', 8597], ['strike:street.flipper.right:3', 8597], ['flipper-save', 8597], ['hit:1:steel.1.burst:1:3', 8598], ['hit:2:steel.2.burst:0:3', 8608], ['hit:3:steel.3.burst:2:3', 8616], ['hit:4:steel.4.burst:2:3', 8624], ['hit:5:steel.5.burst:3:3', 8628], ['hit:0:street.top:3:0', 8680], ['strike:street.top:3', 8680], ['hit:0:street.sling.left:3:0', 8723], ['strike:street.sling.left:3', 8723], ['sling', 8723], ['hit:0:street.top:3:0', 8758], ['strike:street.top:3', 8758], ['hit:0:street.sling.right:3:0', 8797], ['strike:street.sling.right:3', 8797], ['sling', 8797], ['hit:0:street.top:3:0', 8835], ['strike:street.top:3', 8835], ['hit:0:street.sling.left:3:0', 8870], ['strike:street.sling.left:3', 8870], ['sling', 8870], ['hit:0:street.sling.right:3:0', 8905], ['strike:street.sling.right:3', 8905], ['sling', 8905], ['hit:0:street.top:3:0', 8957], ['strike:street.top:3', 8957], ['last-shot', 8957], ['frenzy-off', 8957], ['drain', 9026], ['ball-open', 9311], ['flatten', 9311], ['peel-up', 9432], ['button-press', 9840], ['page-turn', 9960]]

describe('the machine page\'s own moments in the film', () => {
  it('gives the result card and its button only heights the shell makes a plate for, at every step from the rise to the end of the take', () => {
    expect(take.plates.length).toBeGreaterThan(2 * 2.4 * stepHz)
    for (const h of take.plates) expect(Math.round(h * 4) / 4).toBe(h)
  })

  it('moves no event of the take', () => {
    expect(take.events.map((e) => [e.name, Math.round(e.time * stepHz)])).toEqual(WAS)
  })

  it('draws the arrow to the port with growing speed and sinks it over more than three frames', () => {
    const pull = between(SEAL - 0.35, SEAL - 0.17)
    const speed = pull.slice(1).map((r, i) => Math.hypot(r.x - pull[i]!.x, r.y - pull[i]!.y))
    for (let i = 1; i < speed.length - 2; i++) expect(speed[i]!).toBeGreaterThan(speed[i - 1]!)
    expect(at(SEAL - 0.17).squash).toBeGreaterThan(at(SEAL - 0.35).squash)
    const sink = between(SEAL - 5 / 60, SEAL)
    expect(sink.length).toBe(6)
    for (let i = 1; i < sink.length; i++) {
      expect(sink[i]!.squash).toBeLessThan(sink[i - 1]!.squash)
      expect(sink[i]!.z).toBeLessThan(sink[i - 1]!.z)
      expect(sink[i]!.z).toBeGreaterThan(0)
      expect(sink[i - 1]!.squash - sink[i]!.squash).toBeLessThan(0.2)
      expect(Math.abs(sink[i]!.turn - sink[i - 1]!.turn)).toBeLessThan(0.4)
    }
    const last = at(SEAL)
    const sealed = at(SEAL + 1 / 60)
    expect(sealed.inBall).toBe(true)
    expect(Math.abs(last.squash - sealed.squash)).toBeLessThan(0.02)
    expect(Math.abs(last.turn - sealed.turn)).toBeLessThan(0.05)
  })

  it('shuts the halves slowly and then fast, and the latch presses the ball and lights the cup again', () => {
    const shut = between(SEAL + 1 / 60, SEAL + 16 / 60).map((r) => r.shell![0]!)
    for (let i = 1; i < shut.length; i++) expect(shut[i]!).toBeGreaterThanOrEqual(shut[i - 1]!)
    const step = shut.slice(1).map((v, i) => v - shut[i]!)
    expect(Math.max(...step.slice(-3))).toBeGreaterThan(3 * Math.max(...step.slice(6, 11)))
    const latch = take.rows.find((r) => r.shell && r.shell[0] === 1)!
    expect(latch.shell![3]).toBeGreaterThan(0)
    expect(latch.ring).toBeLessThan(0.02)
    expect(take.rows[take.rows.indexOf(latch) - 1]!.ring).toBeGreaterThan(0.2)
    expect(at(latch.time + 0.6).shell![3]).toBe(0)
    const close = between(SEAL + 1 / 60, latch.time + 0.2)
    for (let i = 1; i < close.length; i++) expect(Math.abs(close[i]!.turn - close[i - 1]!.turn)).toBeLessThan(0.25)
  })

  it('lets the ball run down the screen, past 640 px of it 23 frames after the release, and brings the view after it', () => {
    const y = (t: number): number => at(t).ball![1]! - at(t).scroll
    expect(y(LATE + 3.95)).toBeLessThan(530)
    expect(y(LATE + 4.35 - 1 / 60)).toBeLessThan(640)
    expect(y(LATE + 4.35)).toBeGreaterThan(640)
    expect(y(LATE + 4.65)).toBeGreaterThan(740)
    expect(y(LATE + 4.65)).toBeLessThan(900)
    expect(y(LATE + 4.95)).toBeLessThan(y(LATE + 4.65) - 80)
    const view = between(LATE + 3.95, LATE + 5.25).map((r) => r.scroll)
    for (let i = 1; i < view.length; i++) expect(view[i]! - view[i - 1]!).toBeLessThan(26)
    expect(Math.abs(at(LATE + 6.65).scroll - WAS_SCROLL)).toBeLessThan(0.01)
  })

  it('rolls the arrow with the way travelled in both tubes', () => {
    const feed = between(LATE + 4.1, LATE + 4.85)
    for (let i = 1; i < feed.length; i++) expect(feed[i]!.turn).toBeGreaterThan(feed[i - 1]!.turn)
    expect(at(LATE + 4.85).turn - at(LATE + 4.1).turn).toBeGreaterThan(Math.PI)
    const drain = between(37.75, 38.5)
    const turned = drain.slice(1).reduce((n, r, i) => n + Math.abs(r.turn - drain[i]!.turn), 0)
    expect(turned).toBeGreaterThan(Math.PI)
  })

  it('raises the card from the page and settles it', () => {
    const rise = take.rows.filter((r) => r.card !== null)
    expect(rise[0]!.card!).toBeLessThan(0.5)
    const top = Math.max(...rise.map((r) => r.card!))
    const end = rise[rise.length - 1]!.card!
    expect(top).toBeGreaterThan(end + 1)
    expect(top).toBeLessThan(end + 2)
    for (let i = 1; i < 20; i++) expect(Math.abs(rise[i]!.card! - rise[i - 1]!.card!)).toBeLessThan(1.2)
    expect(BALL).toBeGreaterThan(0)
  })
})
