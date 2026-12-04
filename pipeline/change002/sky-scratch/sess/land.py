import sys
p=sys.argv[1]+'/src/arena/beyond.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:70]
    s=s.replace(a,b,1)
rep("foot: the size and the strength of the glow at a far foot as shares of the flare from above.",
    "foot: the size and the strength of the glow at a foot beside the arrow as shares of the flare from above. landed: no bolt ends in the air: where a far bolt goes down behind the ground it lands with a flash, as [how wide, px of a picture `ref` high, how strong, how fast it falls off from its middle, how many times wider than high it lies, what share of the way up from the foot to the floor's height its middle stands]; it stands on the bolt and is hidden by whatever stands in front of it, so it is seen rising over the line of the ground that hides the foot.")
rep("topAt: [0.16, -0.03], foot: [0.3, 0.4],", "topAt: [0.16, -0.03], foot: [0.3, 0.4], landed: [%s]," % sys.argv[2])
rep("uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: BEYOND.land.flare }, uColour: { value: v3(BEYOND.bolt.colour) } },",
    "uniforms: { uK: { value: 0 }, uPx: { value: 1 }, uWide: { value: BEYOND.land.flare }, uColour: { value: v3(BEYOND.bolt.colour) }, uSoft: { value: 0 } },")
rep("      uniform float uK; uniform vec3 uColour;\n      void main() {\n        float r = length((gl_PointCoord - 0.5) * 2.0);\n        float hot = exp(-r * r * 26.0) + 0.12 * exp(-r * 4.0) * (1.0 - smoothstep(0.5, 1.0, r));",
    "      uniform float uK; uniform vec3 uColour; uniform float uSoft;\n      void main() {\n        float r = length((gl_PointCoord - 0.5) * 2.0 * vec2(1.0, uSoft > 0.0 ? ${BEYOND.bolt.landed[3].toFixed(2)} : 1.0));\n        float hot = uSoft > 0.0 ? exp(-r * r * uSoft) * (1.0 - smoothstep(0.6, 1.0, r)) : exp(-r * r * 26.0) + 0.12 * exp(-r * 4.0) * (1.0 - smoothstep(0.5, 1.0, r));")
rep("    if (down) flare.position.set(fx, fy, 6)\n    else flare.position.set(tx, ty, tz + 6)\n    flareMat.uniforms.uWide!.value = BEYOND.land.flare * (down ? bo.foot[0] : 1)\n    flareMat.uniforms.uK!.value = BEYOND.land.gain * glows * (down ? bo.foot[1] : 1)\n",
    "    const lands = down && called.z === bo.under\n    if (lands) flare.position.set(fx, fy, called.z * (1 - bo.landed[4]))\n    else if (down) flare.position.set(fx, fy, 6)\n    else flare.position.set(tx, ty, tz + 6)\n    flareMat.depthTest = lands\n    flareMat.uniforms.uSoft!.value = lands ? bo.landed[2] : 0\n    flareMat.uniforms.uWide!.value = lands ? bo.landed[0] : BEYOND.land.flare * (down ? bo.foot[0] : 1)\n    flareMat.uniforms.uK!.value = lands ? bo.landed[1] * glows : BEYOND.land.gain * glows * (down ? bo.foot[1] : 1)\n")
open(p,'w').write(s)
