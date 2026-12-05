# q1.sh : probe of the stepping flood's first two steps on two film frames after the first and the second catch at the door: mend16 with no step
# at all, with one step, and the same with the hall pane's six shares made equal; draws through dr20.sh; restores the tree. Switch on for the draw only.
cd /tmp
sed 's/hold: 99,/hold: 0,/' kit-m32.ts > kit-m32h0.ts
sed 's/hold: 99,/hold: 1,/' kit-m32.ts > kit-m32h1.ts
sed 's/glow: 3.6, grow: 3,/glow: 3.6, grow: 1,/' kit-m32.ts > kit-m32g1.ts
sed 's/hold: 99,/hold: 1,/' kit-m32g1.ts > kit-m32g1h1.ts
bash /tmp/dr20.sh m32h0 door-flood Q-h0 4076,4094
bash /tmp/dr20.sh m32h1 door-flood Q-h1 4094
bash /tmp/dr20.sh m32g1 door-flood Q-g1 4076,4094
bash /tmp/dr20.sh m32g1h1 door-flood Q-g1h1 4094
