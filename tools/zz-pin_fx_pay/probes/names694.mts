import { at, has } from '/home/user/workspace/wja-view/src/scenes/pinball/clock.ts'
for (const k of ['windowFirst','window.1','window.2','window.3','window.4','window.5','window.6','windowsRoof','shot5.6','out']) console.log(k, has(k), has(k) ? at(k) : '-')
