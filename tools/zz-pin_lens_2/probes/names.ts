import { NAMES, at } from '/home/user/workspace/base/src/scenes/pinball/clock'
console.log(NAMES.filter((q) => q.frame >= at('houseOut')).map((q) => `${q.name} ${q.frame}`).join(', '))
