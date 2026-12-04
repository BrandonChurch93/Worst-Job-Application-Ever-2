// THE SWITCH between the two clocks of the fight: plan.json names the one that plays. As committed it names "cut55", the clock of the 55-bar cut, and
// then `clock` here IS that clock (index.ts), function for function. "plan53" gives the second clock, the cut of 53 bars. No file of the 55-bar cut reads
// this one: it is for the files that join the new plan, so that one word turns them all together. plan.json is never committed with "plan53".
import plan from './plan.json'
import * as cut55 from './index'
import * as plan53 from './plan53'

export type Plan = 'cut55' | 'plan53'
export const PLAN: Plan = (plan as { plan: string }).plan === 'plan53' ? 'plan53' : 'cut55'
export const clock: typeof cut55 | typeof plan53 = PLAN === 'plan53' ? plan53 : cut55
export { cut55, plan53 }
