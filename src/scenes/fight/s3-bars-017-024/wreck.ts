// FIGHT SCENE, WALK UP AND WAKING, the wreck layer (the wreck helper's cell).
// Every break of the ledger from its beat on, drawn by the old wreck's own body (../kit/wreck.ts). What breaks and when: ../kit/wreck-ledger.ts.
import type { Draw } from '../contract'
import { wreckShape } from '../kit/wreck'

export const draw: Draw = (at, out) => { out.push(wreckShape(at.n)) }
