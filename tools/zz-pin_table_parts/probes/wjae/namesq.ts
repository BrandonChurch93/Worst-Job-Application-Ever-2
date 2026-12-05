// Scratch probe (never wired): does the parts kit load and give its record and its draw list on every frame of the lay in take.json?
export {}
// Prints OK, or each thing it could not do with the reason. Run over copies of a lay with one name taken out to find the names read unasked.
const said = new Set<string>()
try {
  const kit = await import('../kit/table-parts')
  const clock = await import('../clock')
  for (let n = 0; n < clock.FRAMES; n++) {
    try { kit.tableShapes(kit.partsAt(n)) } catch (e) { said.add(String((e as Error).message)) }
  }
} catch (e) { said.add('LOAD: ' + String((e as Error).message)) }
console.log(said.size === 0 ? 'OK' : [...said].join(' | '))
