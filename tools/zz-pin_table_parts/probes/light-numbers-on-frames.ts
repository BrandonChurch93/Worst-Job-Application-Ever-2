// Scratch probe (never wired): the light kit's own numbers on the frames about a name.
import { lightsAt } from '../kit/table-lights'
import { at } from '../clock'
const name = process.argv[2]!
for (let k = Number(process.argv[3]); k <= Number(process.argv[4]); k += 2) console.log(name, '+', k, JSON.stringify(lightsAt(at(name) + k)))
