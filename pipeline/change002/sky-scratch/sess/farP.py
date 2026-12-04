import sys
r=sys.argv[1]
def edit(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1, (s.count(a), a)
        s=s.replace(a,b)
    open(path,'w').write(s)
edit(r+'/src/arena/roomlight.ts', [(
"// What is left of the room's own light for the picture now being drawn, 1 by day",
"""// The far lightning now, as the sky said it at its last posing: where its foot stands (page px) and how strong it is (0 to 1), or nothing: no far bolt lit, or not a frame of this scene.
export type FarStrike = { x: number; y: number; z: number; k: number }
let far: FarStrike | null = null
export const setFarStrike = (at: FarStrike | null): void => { far = at }
export const farStrikeNow = (): FarStrike | null => (frameIn() === null ? null : far)

// What is left of the room's own light for the picture now being drawn, 1 by day""")])
edit(r+'/src/arena/beyond.ts', [
("roomShaftNow, setRoomStroke } from './roomlight'","roomShaftNow, setFarStrike, setRoomStroke } from './roomlight'"),
("    const lands = down && called.z === bo.under\n","    const lands = down && called.z === bo.under\n    setFarStrike(lands && bolt.visible && glows > 0 ? { x: called.x, y: called.y, z: called.z, k: Math.min(1, glows) } : null)\n")])
