import json
T = '''
5.1|0|button-burst|-2||the tear
6.4|0|slab-fire.1|-3||stone rising
6.4+|0|popup.3|-8||the guns come up, smaller
7.1|0|slab-drop.3|-2||the legs
7.2+|0|healthbar-drop|-5||the hatch locks shut
8.1|0|vacuum-roar|-5|1.4|the turret comes up with the roar: a machine, not a voice
8.4|0|vacuum-roar|-11|0.45|the turret sinks: the sound of its rise, shorter and lower, under his leap
9.1|0|turret-cannon|-4||a gun burst
10.2+|0|button-press|-6||the click
10.3|0|doors-slam|-3||the glass snaps shut
10.4|0|slab-fire.2|-3||the swipe
11.4|0|turret-cannon|-4||rockets
11.4+|0|cannon-fire|-4||rockets
12.3|0|finish-break-1|-4||rocket on its helm
12.3+|0|cannon-fire|-4||rocket two
12.4|0|finish-break-1|-4||rocket three
12.4+|0|turret-cannon|-3||rocket four
13.3|0|arena-split|-4||the beam cuts the pillar
14.2+|0|bolt-hit.2|-5||the catch
14.3|0|slab-drop.2|-5||he skips
15.1|0|slab-slam|-2||the slam
16.1|0|slab-fire.3|-3||the bat
16.2+|0|arena-split|-3||he goes through the left pane: it bursts
17.1|0|slab-drop.1|-3||its foot comes down; the pillar cracks
17.1+|0|slab-drop.2|-6||the pillar's top lands
18.3|0|slab-drop.2|-5||a step
18.4|0|slab-drop.1|-4||a second step
21.1|0|slab-drop.1|-8||the stab, soft
22.3|0|arms-out|0||the first arm
22.4|0|arms-out|0||the second arm
23.3+|0|slab-slam|-2||the ring
25.1|0|slab-fire.1|-2||uppercut
25.3|0|healthbar-drop|-3||he blocks (my row)
26.2+|0|stamp|-3||side kick
26.3|0|slab-drop.2|-5||flurry 1
26.3+|0|flipper-save|-3||flurry 2
26.4|0|slab-drop.2|-5||flurry 3
26.4+|0|flipper-save|-3||flurry 4
27.1|0|cannon-fire|-3||helm butt
27.3|0|slab-fire.2|-3||wing swat
27.3+|0|ball-open|-2||the jagged glass left standing bursts
28.1|0|keys-break|-6||his slide out of the shards
28.2+|0|dart-hit.1|0||the marks, soft
28.3|0|turret-cannon|-4||rocket 1
28.3+|0|cannon-fire|-4||rocket 2
28.4|0|cannon-fire|-4||rocket 3
28.4+|0|cannon-fire|-4||rocket 4
29.1|0|bolt-hit.2|-4||hand blast 1
29.1+|0|bolt-hit.3|-4||hand blast 2
29.1+|1|finish-break-1|-4||the knee's plate bursts off, a sixteenth after
29.3|0|finish-break-3|-3||the knee gives
29.4|0|slab-drop.1|-3||the hull's edge meets the floor
30.1|0|stamp|-3||heel drop
30.2+|0|slab-drop.2|-5||his landing
30.3|0|slab-drop.1|-3||stamp 1
30.3+|0|slab-fire.1|-3||stamp 2
30.4|0|slab-drop.1|-3||stamp 3
31.1|0|arena-split|-4||the weight comes on, the slab cracks
31.3|0|slab-fire.2|-3||the throw
32.1|0|doors-slam|-3||fist on glass that holds
32.2+|0|healthbar-drop|-4||hands on metal
32.3|0|finish-break-2|-3||the tear
32.4|0|bolt-hit.1|-4||rib 1
32.4|1|bolt-hit.1|-4||rib 2
32.4|2|bolt-hit.1|-4||rib 3
32.4|3|bolt-hit.1|-3||rib 4
34.4|0|dart-hit.2|0||small
35.1|0|button-burst|-1||the burst of the second form
35.2|0|bolt-hit.1|-4||bolt 1
35.3|0|bolt-hit.2|-4||bolt 2
35.4|0|bolt-hit.3|-4||bolt 3
36.1|0|slab-fire.1|-3||straight right
36.2|0|healthbar-drop|-4||it blocks
36.3|0|session-expired|-4||he blocks
36.4|0|slab-fire.2|-3||straight left
37.1|0|big-fire|-4|0.45|beam 1
37.2|0|big-fire|-4|0.45|beam 2
37.3|0|big-fire|-3|0.45|beam 3
37.4|0|sizzle|-2|0.45|the beam thrown off
38.1|0|bolt-hit.2|-4||hand blast
38.2|0|bolt-hit.3|-4||second hand blast
38.3|0|slab-drop.1|-3||he lands on the deck (my row)
38.4|0|pin-kick|-4||the lunge
39.1|0|slab-fire.3|-3||a foreleg stabs down
39.2|0|slab-fire.1|-4||swipe
39.3|0|slab-drop.1|-3||stab into the floor (my row)
39.4|0|slab-fire.2|-3||low stab
40.1|0|slab-drop.2|-5||his landing
40.2|0|session-expired|-4||its stamp
40.3|0|slab-slam|-2||the two blows as one
40.4|0|arena-split|-3||the slide, gouging the floor (my row)
41.1|0|slab-drop.2|-5||his landing
41.3|0|healthbar-drop|-4||the block
41.4|0|slab-fire.3|-3||the backhand
42.1|0|cannon-fire|-4||one blast sound
42.3|0|slab-drop.2|-12||a soft footfall
42.4|0|slab-drop.2|-12||a soft footfall
43.1|0|slab-drop.3|-3||its forefeet plant
46.1|0|finish-fire|-2||both fire
48.1|0|slab-drop.1|-3||the stamp
49.3|0|session-expired|-3||the foreleg planted in the beam
50.1|0|slab-drop.2|-5||step
50.3|0|pin-kick|-5||step
50.4|0|slab-drop.2|-5||step
50.4+|0|pin-kick|-5||step
51.3|0|turret-cannon|-2||into the white core
52.1|0|finish-break-1|-2||first break
52.4|0|finish-break-2|-2||second break
53.1|0|finish-break-3|-2||third break
53.2|0|finish-break-4|-2||fourth break
53.3|0|boss-fall|-2||its legs go
54.1|0|finish-break-5|-1||fifth break
54.3|0|finish-break-1|-12||a far one
54.4|0|cannon-fire|-12||a far one
55.1|0|button-press|-3||the button strikes
55.2|0|button-press|-7||the button skips
55.3|0|button-press|-11||the button drops flat
55.4|0|finish-kneel|-8||a small one for him
'''
rows = []
for l in T.strip().split('\n'):
    at, six, snd, g, cut, note = l.split('|')
    rows.append({'at': at, 'sixteenths_after': int(six), 'sound': snd, 'gain_db': float(g), 'cut_s': float(cut) if cut else None, 'what': note})
json.dump({'note': 'First pass. One kept sound a row at most. Nothing here has been heard by any person.', 'rows': rows}, open('sound-table.json', 'w'), indent=1)
print(len(rows))
