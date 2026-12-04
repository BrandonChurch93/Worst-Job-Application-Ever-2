import sys; sys.path.insert(0,'/tmp/k1')
from PIL import Image
from mkS2 import sheet2
FB=[11606,11614,11622,11630,11640,11650,11660,11668,11670,11675,11689,11705]
O=lambda d,p: Image.open(f'/tmp/k1/o674/{d}/f-{p:05d}.png').convert('RGB')
T=sys.argv[1]; L=sys.argv[2]
head=["ORDER 674. CAMERA. DARK ROOM. Trial in no commit and in no film. DRAFT tier. The fall on the boss's TRIAL 4 (its patch 0d0fb1de).",
"Tree: Thursday's head bd814772 + overlay 8c0d9379 (film-order, uncommitted). Sky commit 4d69064a is in it. No patch of the fight or of the wreck. Played = own - 391.",
"TOP: the FILM'S OWN LENS, row G8 as committed, own 11991 to 12096: high lens to own 12017, moves 12018 to 12044, low lens lens('boss', -120, 12, 420, 46, { lift: 110 }) from 12045.",
f"BOTTOM: my TRIAL LENS {T}: G8's second lens alone changed to {L}. Same row, same move 12018 to 12044, same cut (H1 from own 12097).",
"Tiles at 232 x 130 of 960 x 540 drawn. Own frame and played frame over each tile."]
a=[([f"FILM LENS own {p+391}", f"played {p}"], O('c8-th',p)) for p in FB]
b=[([f"TRIAL {T} own {p+391}", f"played {p}"], O(sys.argv[3],p)) for p in FB]
sheet2(sys.argv[4], head, [(a,232,130),(b,232,130)], lab=2, W=1392)
