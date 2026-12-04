# round 6: the point stays inside the frame: the room for the body's length counts the curl and the sway of its point, and the floor under the length is lower. Applies to the p_sp26 state.
import sys
T=sys.argv[1]
L=T+'/src/table/real/lights/pinfx.ts'
s=open(L).read()
a=s.index("    if (abs(wayB.y) > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!")
b=s.index("    float base = max(min(wayB.z, room / ")
new='''    // How far the point goes up and to the side for each radius of length: along its way, and by its curl upward and its sway across it.
    float goY = wayB.y + ${RIDE.slowBody.curl.toFixed(2)} * wayB.x * wayB.x + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.x);
    float goX = abs(wayB.x) + ${RIDE.slowBody.curl.toFixed(2)} * abs(wayB.x * wayB.y) + ${(RIDE.slowBody.sway * 0.5 + RIDE.slowBody.wave[2]! * 0.5).toFixed(2)} * abs(wayB.y);
    if (goY > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.y) / (rN.y * goY) - rootB);
    if (wayB.y < -0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} + hn.y) / (rN.y * -wayB.y) - rootB);
    if (goX > 0.05) room = min(room, (1.0 - ${RIDE.slowBody.room[0]!.toFixed(2)} - hn.x * sign(wayB.x)) / (rN.x * goX) - rootB);
'''
s=s[:a]+new+s[b:]
open(L,'w').write(s)
P=T+'/src/table/pinfx.ts'; c=open(P).read()
x="room: [0.08, 1.2, 0.8],"
assert c.count(x)==1
open(P,'w').write(c.replace(x,"room: [0.1, 1.2, 0.55],"))
print('p_sp27 applied to',T)
