import { take } from '/home/user/workspace/wjae/src/scenes/pinball/kit/lens'
for (const k of ['houseOut','houseKick','slingHazard','wallTop','slowFull','try3Land','click1','shot4.1','slingWire','coilOut','bank.1','bank.2','signHit','s05']) { try { console.log(k, take.frameOf(k)) } catch (e) { console.log(k, 'not on the clock') } }
