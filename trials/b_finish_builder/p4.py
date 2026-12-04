p='src/cursor/stand/rig.ts'; s=open(p).read()
o1="  fire: P([10, 25], -0.2, [[58, 44, 14], [60, 35, 15]], [0, 0], [[-39, 0], [24, 0]], { strain: 1, stretch: 1.04, knees: [-1, 1], pitch: [0.25, 0] }),"
o2="  fireOver: P([15, 25], -0.3, [[66, 45, 14], [68, 36, 15]], [0, 0], [[-39, 0], [24, 0]], { strain: 1, stretch: 1.08, pitch: [0.3, 0] }),"
assert o1 in s and o2 in s
s=s.replace(o1,"  // It leans back from the blast (`rise` under 1): seen from straight above the white face shows more of its height, and the chest is puffed.\n  fire: P([10, 25], -0.2, [[58, 30, 14], [60, 22, 15]], [0, 0], [[-39, 0], [24, 0]], { strain: 1, stretch: 1.04, knees: [-1, 1], pitch: [0.25, 0], rise: 0.6, puff: 0.3 }),")
s=s.replace(o2,"  fireOver: P([15, 25], -0.3, [[66, 31, 14], [68, 23, 15]], [0, 0], [[-39, 0], [24, 0]], { strain: 1, stretch: 1.08, pitch: [0.3, 0], rise: 0.6, puff: 0.3 }),")
open(p,'w').write(s)
