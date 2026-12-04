import { test } from 'vitest'
import { spanTake } from '../src/scenes/pinball/kit/s05-standin-take'
import { lateShotAt } from '../src/scenes/pinball/kit/lens/late'
test('scan', () => {
  const names = ['s05','burstStreet','shot5.2','rampThrow','burstOffice','arcTop','burstCorporate','shot5.4','hqStrike','doorTorn','hqDoorsIn','windowFirst','shot5.5','windowsRoof','winLand','drainIn','pipeIn','shot5.6','out','shot5.3','coilSmash','carpetLand','capStrike']
  console.log('s11 names', names.map((k) => { try { return k + ' ' + spanTake.frameOf(k) } catch { return k + ' -' } }).join(', '))
  const take: any = { frameOf: (name: string) => spanTake.frameOf(name), ballAt: (n: number) => { const b = spanTake.ballAt(n); return { ...b, z: b.z - 0.5 } } }
  for (let n = spanTake.frameOf('s05'); n < spanTake.frameOf('out'); n += 2) { const b = spanTake.ballAt(n); let v = '-'; try { v = lateShotAt(take, n)?.view ?? 'none' } catch (e) { v = 'ERR ' + (e as Error).message.slice(0, 40) }
    console.log(`s11 ${n} ${b.x.toFixed(2)},${b.y.toFixed(2)},${b.z.toFixed(2)} ${b.st} speed ${b.speed.toFixed(1)} | ${v}`) }
})
