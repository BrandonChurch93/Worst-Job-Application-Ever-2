import re
R='/home/user/workspace/pin741/'
def sub(path, old, new, n=1):
    s=open(R+path).read(); assert s.count(old)==n, (path, old[:50], s.count(old))
    open(R+path,'w').write(s.replace(old,new))
C='src/table/pinfx.ts'; L='src/table/real/lights/pinfx.ts'
sub(C, "smokeGoes: 0.8, smokeSide: 0.7, smokeDark: 1.3, smokeWide: [0.35, 0.8],", "smokeGoes: 0.8, smokeSide: 0.6, smokeDark: 1.3, smokeWide: [0.16, 0.36], smokeLong: 3.4, lamp: [1, 0.5, 0.17], lampBack: 1.1, light: 2.6, lightColour: [1, 0.5, 0.16], pool: 3,")
sub(C, "So it ends where the ball lands, wherever the route puts that.\n", "So it ends where the ball lands, wherever the route puts that.\n// The fire on the wire lights what is round it: the lamp that stands before the ball takes the fire's colour (`lamp`) and stands `lampBack` balls back along the way the ball came, over the fire, so the chrome beside the fire catches a warm light and not a white one ahead of the ball; the fire's own light on the table is `light` times as strong and of `lightColour`, and its pool on the floor `pool` times as strong. The smoke is threads `smokeLong` balls long along the way the ball came.\n")
# smoke threads
sub(L, "sx * 1.5 * BALL - sy * side * 0.5, sy * 1.5 * BALL + sx * side * 0.5, (0.3 + 0.5 * a01) * BALL,", "sx * RIDE.smokeLong * BALL - sy * side * 0.4, sy * RIDE.smokeLong * BALL + sx * side * 0.4, (0.3 + 0.5 * a01) * BALL,")
# lamp
sub(L, "ctx.light({ x: h.x + ex * off, y: h.y + ey * off, z: h.z0 + ez * off, colour: [1, 1, 1], power:",
"""// On the wire it takes the fire's colour and stands back over the fire.
        const lb = Math.hypot(v[14]! - v[5]!, v[15]! - v[6]!, v[16]! - v[7]!) || 1
        const lk = RIDE.lampBack * BALL * ride / lb
        ctx.light({ x: h.x + ex * off + (v[14]! - v[5]!) * lk, y: h.y + ey * off + (v[15]! - v[6]!) * lk, z: h.z0 + ez * off + (v[16]! - v[7]!) * lk, colour: [1 + (RIDE.lamp[0]! - 1) * ride, 1 + (RIDE.lamp[1]! - 1) * ride, 1 + (RIDE.lamp[2]! - 1) * ride], power:""")
sub(L, "* (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet)\n", "* (1 + 0.3 * burst) * (1 + (COMET.light - 1) * comet) * (1 + (RIDE.light - 1) * ride)\n")
sub(L, "colour: steel ? LIGHT_STEEL : LIGHT_CLEAR, power,", "colour: steel ? LIGHT_STEEL : ride > 0 ? [LIGHT_CLEAR[0] + (RIDE.lightColour[0]! - LIGHT_CLEAR[0]) * ride, LIGHT_CLEAR[1] + (RIDE.lightColour[1]! - LIGHT_CLEAR[1]) * ride, LIGHT_CLEAR[2] + (RIDE.lightColour[2]! - LIGHT_CLEAR[2]) * ride] : LIGHT_CLEAR, power,")
sub(L, "glow * flick * (1 + 0.2 * burst) * (1 + (COMET.pool - 1) * comet), steel, ball])", "glow * flick * (1 + 0.2 * burst) * (1 + (COMET.pool - 1) * comet) * (1 + (RIDE.pool - 1) * ride), steel, ball])")
