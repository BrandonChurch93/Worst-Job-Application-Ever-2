import { at, has } from '../clock'
for (const k of ['doorStrike','doorTurn2','doorThrow','s02','hqStrike','doorTorn','hqDoorsIn','window.1','window.2','window.3','window.4','window.5','window.6','windowsRoof','winLand','drainIn','houseDoors','steelOut','signHit','houseLeaf','houseKick']) console.log(k, has(k) ? at(k) : '-')
