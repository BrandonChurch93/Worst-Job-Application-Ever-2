import { barrelDroopAt } from '/home/user/workspace/wja-scratch/c8/fight-wt/src/boss/film/top'
console.log([9438, 9464, 9484, 9497, 9525, 9532, 9538, 9540, 9542, 9546, 9552, 9556].map((f) => f + ':' + barrelDroopAt(f).toFixed(3)).join(' '))
