import { config, filmSeconds, filmStart, sourceFrame } from '../config'
import order from '../film-order.json'
import { SCENES } from '../scenes'
import type { Scene } from '../scenes/types'
import { placing, type Stretch } from './place'

// The scenes that are pages of their own, as src/film-order.json switches them: `scenes`, each entry off as committed and each switched alone. A settings
// file without the key has none on. An entry names the frames of the film it replaces, `from` to `until` - 1, as frames of the film as the FILE has it (the
// numbers the old scenes are written in), in its unit: the film's own frames for them are found here, whatever the other switches make of the film.
// A scene's length comes from its own clock and stands nowhere else.
interface Entry { on: boolean; unit: string; from: number; until: number }
const book = order as unknown as { scenes?: Record<string, Entry> }
const fps = config.film.fps

const span = (name: string, e: Entry): [number, number] => {
  const u = config.film.units.find((x) => x.id === e.unit)
  if (!u) throw new Error(`"${name}" is switched on in a unit the film does not play: ${e.unit}`)
  const first = Math.round(filmStart(u.id) * fps), end = Math.round((filmStart(u.id) + u.seconds) * fps)
  // The first frame the film plays of a frame of the file; the unit's end for the frame after the unit's last.
  const playedOf = (file: number): number => {
    for (let p = first; p < end; p++) {
      const f = sourceFrame(p, true)
      if (f === file) return p
      if (f > file) break
    }
    if (file === sourceFrame(end - 1, true) + 1) return end
    throw new Error(`"${name}": the film does not play frame ${file} of the file in its ${e.unit} unit`)
  }
  return [playedOf(e.from), playedOf(e.until)]
}

const on: (Stretch & { unit: string; scene: Scene })[] = []
for (const [name, e] of Object.entries(book.scenes ?? {})) {
  if (!e.on) continue
  const scene = SCENES[name]
  if (!scene) throw new Error(`no scene called "${name}"`)
  const [from, until] = span(name, e)
  on.push({ id: name, from, until, frames: scene.frames, unit: e.unit, scene })
}

export const PLACED = placing(on)
export const SCENES_ON = on.length > 0
// The scene on a frame of the film, its own frame there and the unit it plays in; null where the film plays its own.
export const sceneAt = (frame: number): { scene: Scene; n: number; unit: string; first: number } | null => {
  const hit = PLACED.at(frame)
  if (!hit) return null
  const s = on.find((x) => x.id === hit.id)!
  return { scene: s.scene, n: hit.n, unit: s.unit, first: frame - hit.n }
}
// The film's own frame (as its other switches play it) of a frame of the film with its scenes in it, and the other way.
export const innerOf = (frame: number): number => PLACED.inner(frame)
export const outerOf = (frame: number): number => PLACED.outer(frame)
// The frames of the film with its scenes in it.
export const filmFrames = (): number => PLACED.count(Math.round(filmSeconds() * fps))
