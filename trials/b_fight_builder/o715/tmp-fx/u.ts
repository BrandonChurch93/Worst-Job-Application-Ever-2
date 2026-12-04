const { config } = await import(process.cwd() + '/src/config.ts')
const R = await import(process.cwd() + '/src/cursor/stand/rig.ts')
console.log(config.cursor.heightPxAt1080, JSON.stringify(R.OUTLINE_BOX ?? null), R.STAND.leg, R.STAND.ankle, JSON.stringify(R.STAND.shoulders ?? R.STAND.arm ?? null), Object.keys(R.STAND).join(' '))
