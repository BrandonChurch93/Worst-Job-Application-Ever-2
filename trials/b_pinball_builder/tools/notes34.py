import re
p='pipeline/change002/pinball.md'
s=open(p).read().split('\n')
i=next(k for k,l in enumerate(s) if l.startswith('- P1-32.'))
l=s[i]
assert '`FAST.arrow` (0.5)' in l and "so `arrow` is 0.5, the least at which the lamp still sets the arrow's level); as built 3.14 and 2.37." in l
l=l.replace('`FAST.arrow` (0.5)','`FAST.arrow` (0.7, see P1-34; it was 0.5 at 699daeb5)')
l=l.replace("so `arrow` is 0.5, the least at which the lamp still sets the arrow's level); as built 3.14 and 2.37.","so the lamp stays on); at 0.5 3.58 and 2.54; at 0.7, as built, 3.67 and 2.54.")
s[i]=l
j=next(k for k,l in enumerate(s) if l.startswith('- P1-33.'))
new=[
"- P1-34. Ruling of 03:00Z points 4, 5 and 6 (written 03:25Z). Point 4: `tests/b-pinball-heat.test.ts` now takes `Stage.frameAt` at a quarter, a half and three quarters of a step for 4 steps either side of 20.204 and 22.504 s: 3 samples at each edge carry a frenzy flag that is no whole number, and in every sample `strikesIn` gives no `fx.hero` and only whole serials. Point 5, MEASURED at 1920 by 1080 with the same measure as P1-32, inside the ball: 20.90 s review setting (8 samples) 2.15, final setting (24 samples) 1.50, and the final picture is one smear with no stepped arcs (seen); 21.000 s review 3.47, final 2.54, and a fine comb is still on the arrow's face at the final setting (seen). So the comb is not closed by the final setting alone. Cost, MEASURED on this machine at 1920 by 1080: review 69 s a picture, final 204 s, about 8.4 s a sample; 48 samples would be about 6.8 minutes a picture (a sum, not a run). Point 6, MEASURED at 960 wide, final setting, as the mean level (0 to 255) of the arrow's face at 21.000 s: lamp 1 (before) 105.6, lamp 0.5 85.7 (a fall of 19.9, over the 15 of the ruling), lamp 0.7 92.9 (a fall of 12.7); at 20.983 s 134.9, 132.8, 133.8; at 21.017 s 102.2, 95.1, 98.5. So `FAST.arrow` is 0.7. The comb at 0.7 over the three frames 20.983, 21.000, 21.017 s: in the ball 3.16, 3.67, 3.29 (0.5 gave 3.11, 3.58, 3.27; before 3.28, 4.06, 3.67); on the arrow 3.64, 2.54, 2.84 (0.5: 3.58, 2.54, 2.90; before 3.76, 2.79, 3.10). UNKNOWN: why one run of a single frame read 3.14 and 2.37 for the same code as a three frame run that read 3.58 and 2.54.",
"- P1-35. The moments that want a sound from the kept set, as words only (nothing made, nothing spent; all sound is on hold by Brandon's word). The kept names are those of the table under \"Sounds asked of the Builder\". The held instant `frenzy-hold` at 21.604 s: one hard hit, `pin-kick`. The two rattles between the cups, 20.39 to 20.86 s and 21.08 to 21.55 s, ten strikes each: `pin-bumper` on each strike, as the cue of the bumpers already does. The six crossings from 21.81 to 22.46 s: `pin-sling`, which is not made yet. The chain of the cups: `pin-bell` on each link. Each pay-out (event `loot`): `pin-coins`. The end of each frenzy, `frenzy-off` at 22.504 and 29.004 s, has no sound today: one `pin-bell`.",
]
s[j+1:j+1]=new
k=next(n for n,l in enumerate(s) if l.startswith('- `tests/b-pinball-heat.test.ts` is new'))
s[k]=s[k].replace('and that the ball is no strike.','that the ball is no strike, and (P1-34) the samples the blur takes between two steps where the frenzy flag changes.')
open(p,'w').write('\n'.join(s))
