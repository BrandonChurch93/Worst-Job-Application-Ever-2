import { seenBy, FALL } from '/home/user/workspace/wja-scratch/c8/wreck/thu-bd8/src/arena/wounds/fall'
const seen = seenBy(FALL.strike)!
const gx = FALL.at[0] - 960, gy = 540 - FALL.at[1]
console.log('at', FALL.at, 'strike', FALL.strike, 'group', gx, gy, 'body', FALL.body)
const lx = Math.cos(FALL.lens), ly = Math.sin(FALL.lens)
for (const deep of [0, 200, 300, 385, 430, 480]) {
  const row: string[] = []
  for (const ac of [-420, -340, -300, -270, -200, -100, 0, 100, 200, 270, 300, 340, 420]) {
    const x = lx * deep - ly * ac, y = ly * deep + lx * ac
    const [px, k] = seen(x + gx, y + gy)
    row.push(`${ac}:${px.toFixed(0)}/${k.toFixed(2)}`)
  }
  console.log('deep', deep, row.join('  '))
}
