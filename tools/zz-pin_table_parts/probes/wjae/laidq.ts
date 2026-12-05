// Scratch probe (never wired): whether a span of the stand-in list lies over the lay in take.json, and where two names stand.
import { TARGETS_NOW, at, has } from '../clock'
console.log('laid', TARGETS_NOW, 'out', at('out'), 'houseSlam', has('houseSlam') ? at('houseSlam') : 'none')
