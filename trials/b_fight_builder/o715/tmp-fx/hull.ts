import { hullPointAt } from '/home/user/workspace/wja-scratch/c8/fight-join/src/boss/film/top'
const fm = (v: number[]): string => `(${v[0]!.toFixed(0)}, ${v[1]!.toFixed(0)}, ${v[2]!.toFixed(0)})`
for (const f of process.argv.slice(2).map(Number)) {
  console.log(f, 'face lamp 154,-26,214', fm(hullPointAt(f, 154, -26, 214)), 'brow 150,-12,234', fm(hullPointAt(f, 150, -12, 234)), 'brow south 154,-45,234', fm(hullPointAt(f, 154, -45, 234)), 'top back 110,-45,234', fm(hullPointAt(f, 110, -45, 234)), 'face low 154,-45,190', fm(hullPointAt(f, 154, -45, 190)), 'up240', fm(hullPointAt(f, 154, -45, 240)), 'up250', fm(hullPointAt(f, 154, -45, 250)))
}
