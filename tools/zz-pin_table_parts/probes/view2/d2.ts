import { at, has } from '../clock'
for (const k of ['s05', 'rampThrow', 'rampOn', 'flipperOn', 'catchHeld', 'click2', 'coilIn', 'hqStrike']) console.log(k, has(k) ? at(k) : '-')
