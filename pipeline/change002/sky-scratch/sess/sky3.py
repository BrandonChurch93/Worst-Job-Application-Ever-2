import sys
t=sys.argv[1]; args=sys.argv[2] if len(sys.argv)>2 else None
p=t+'/src/arena/beyond.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:80]
    s=s.replace(a,b)
close = "close: { keys: [['HIT2', 0, 0], ['TURN', 0, 1], ['POWERUP', 0, 1], ['POWERUP', 20, 0]], open: [0.16, 0.42], dark: 0.55 }"
sheet = "sheet: { at: [['CRAWL', 11, 0.3, 0.1, 0.7], ['CRAWL', 44, 0.72, 0.07, 0.6], ['CRAWL', 143, 0.15, 0.07, 0.8], ['HOLD', 10, 0.62, 0.12, 0.8], ['MUSIC', 3, 0.6, 0.1, 0.9], ['MUSIC', 69, 0.85, 0.08, 0.9], ['TURN', 41, 0.3, 0.1, 1]], strokes: [[0, 2, 1], [4, 2, 0.5], [8, 3, 0.8]], wide: 1000, gain: 1.6, room: 0.25 }"
if args:
    exec(open(args).read())
rep("  // day: the same sky at room light 0:", """  // close: the sky closes in while the arrow lies beaten: [cue, frames after it, share] keys, eased from one to the next; open: what the deck leaves open at 1; dark: the share of the sky's light it takes at 1.
  %s,
  // sheet: far lightning inside the cloud through the same stretch, with no bolt and no light on the room: each as [cue, frames after it, where in the picture it stands (x from the left and y from the top, as shares), its strength]; strokes: its flickers as [frames after its start, frames it lasts, share]; wide: its radius on the deck (px); gain: how much stronger than a bolt's patch it lights the cloud; room: the share of a full stroke it throws into the room.
  %s,
  // day: the same sky at room light 0:""" % (close, sheet))
rep("// The film frames of the power-up's pulses: see `pool.pulses`.\n", """// How far the sky has closed in at a film frame, 0 to 1: see `close`.
export function closedAt(frame: number | null): number {
  if (frame === null) return 0
  const keys = BEYOND.close.keys.map((k) => [CUE[k[0]] + k[1], k[2]] as const)
  if (!(frame > keys[0]![0])) return keys[0]![1]
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1]!, b = keys[i]!
    if (frame <= b[0]) return a[1] + (b[1] - a[1]) * smooth((frame - a[0]) / (b[0] - a[0]))
  }
  return keys[keys.length - 1]![1]
}

// The sheet lightning at a film frame: its strength now and where in the picture it stands: see `sheet`.
export function sheetAt(frame: number | null): { k: number; x: number; y: number } {
  const none = { k: 0, x: 0, y: 0 }
  if (frame === null) return none
  for (const e of BEYOND.sheet.at) {
    const age = frame - (CUE[e[0]] + e[1])
    for (const s of BEYOND.sheet.strokes) if (age >= s[0] && age < s[0] + s[1]) return { k: e[4] * s[2], x: e[2], y: e[3] }
  }
  return none
}

// The film frames of the power-up's pulses: see `pool.pulses`.
""")
rep("    skyMat.uniforms.uCharge!.value = BEYOND.deck.charge * smooth((f - CUE.ARMS) / (BEYOND.deck.chargeIn * SCENE.fps)) * (1 - smooth((f - CUE.FIRE) / 12))\n",
"""    const shut = closedAt(frame)
    skyMat.uniforms.uCharge!.value = Math.max(BEYOND.deck.charge * smooth((f - CUE.ARMS) / (BEYOND.deck.chargeIn * SCENE.fps)) * (1 - smooth((f - CUE.FIRE) / 12)), BEYOND.close.dark * shut)
    skyMat.uniforms.uOpen!.value.set(BEYOND.deck.open[0] + (BEYOND.close.open[0] - BEYOND.deck.open[0]) * shut, BEYOND.deck.open[1] + (BEYOND.close.open[1] - BEYOND.deck.open[1]) * shut)
""")
rep("    skyMat.uniforms.uBoltAt!.value.w = bolt.visible && down ? BEYOND.deck.patch[1] * Math.max(glows, BEYOND.deck.patch[2] * flash.k) : 0\n",
"""    Object.assign(chan.sheet, bolt.visible && down ? { k: 0 } : sheetAt(frame))
    skyMat.uniforms.uBoltAt!.value.w = bolt.visible && down ? BEYOND.deck.patch[1] * Math.max(glows, BEYOND.deck.patch[2] * flash.k) : BEYOND.deck.patch[1] * BEYOND.sheet.gain * chan.sheet.k
""")
rep("    skyMat.uniforms.uBoltAt!.value.z = flared ? BEYOND.wind.flare[0] : BEYOND.deck.patch[0]\n", "    skyMat.uniforms.uBoltAt!.value.z = flared ? BEYOND.wind.flare[0] : chan.sheet.k > 0 ? BEYOND.sheet.wide : BEYOND.deck.patch[0]\n")
a="  const chan = { on: false, foot: new THREE.Vector3(), top: new THREE.Vector3()"
assert s.count(a)==1
s=s.replace(a,"  const chan = { on: false, sheet: { k: 0, x: 0, y: 0 }, foot: new THREE.Vector3(), top: new THREE.Vector3()")
rep("""    if (chan.on) {
      const dx = chan.top.x - near.x, dy = chan.top.y - near.y, dz = chan.top.z - near.z, far = Math.max(Math.hypot(dx, dy, dz), 1)
""", """    if (chan.sheet.k > 0) object.worldToLocal(aimed.set(chan.sheet.x * 2 - 1, 1 - chan.sheet.y * 2, 0.5).unproject(camera))
    if (chan.on || chan.sheet.k > 0) {
      const to = chan.on ? chan.top : aimed
      const dx = to.x - near.x, dy = to.y - near.y, dz = to.z - near.z, far = Math.max(Math.hypot(dx, dy, dz), 1)
""")
rep("  sky.onBeforeRender = (renderer, _scene, camera): void => {\n", "  const aimed = new THREE.Vector3()\n  sky.onBeforeRender = (renderer, _scene, camera): void => {\n")

a="    setRoomStroke(flash.k * (low > BEYOND.bolt.low ? (beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1))\n"
rep(a, "    setRoomStroke(Math.max(flash.k * (low > BEYOND.bolt.low ? (beside ? BEYOND.bolt.near.room : BEYOND.deck.wide) : 1), BEYOND.sheet.room * sheetAt(frame).k))\n")
open(p,'w').write(s)
p=t+'/src/arena/roomlight.ts'; s=open(p).read()
rep("""export function roomLight(frame: number): number {
  if (!(frame > CUE.GONE)) return along(ROOM.keys, frame)
""", """export function roomLight(frame: number): number {
  if (frame > CUE.HIT2 && frame <= CUE.POWERUP + 20) {
    const base = along(ROOM.keys, frame)
    return frame > CUE.POWERUP ? Math.max(base, ROOM.closed) : base + (ROOM.closed - base) * ease((frame - CUE.HIT2) / (CUE.TURN - CUE.HIT2))
  }
  if (!(frame > CUE.GONE)) return along(ROOM.keys, frame)
""")
rep("  dark: 0.93,\n", "  dark: 0.93,\n  // closed: the dusk the room has come down to by TURN while the arrow lies beaten, by degrees from HIT2, held to the power-up's own dark.\n  closed: 0.84,\n")
open(p,'w').write(s); print('sky3 applied')
