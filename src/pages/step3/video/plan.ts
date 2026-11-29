import { config, stepHz } from '../../../config'

export const VIDEO = {
  // The film unit the video is cut from.
  unit: 'pinball',
  // The event the join in is counted back from: the ball leaves the cup.
  inEvent: 'tube-run',
  // Seconds of rest kept between the join in and that event, so the first pictures of the video stand still.
  inLead: 0.04,
  // The event the join out is counted on from: the flattened arrow is peeled up.
  outEvent: 'peel-up',
  // Seconds after that event at which the result card begins to rise. The last picture of the video is the last film frame that ends before it: a film frame gathers light over its whole sixtieth, and one that straddles the card shows half a card.
  outLag: 0.2,
  // Seconds the page waits at the join in for a video that is not ready, before it plays the table itself as it did before there was a video.
  waitMax: 1,
  // Seconds before the end of the video at which the page lays its own picture of the last frame under it.
  underlay: 0.3,
  // Seconds over which the video is faded in over the page's picture of its first frame, and out over the page's picture of its last. The video stands on that frame meanwhile.
  fade: 0.2,
  // Seconds the video's clock may stand still while it should run before the page stops waiting for it and goes to the join out.
  stallMax: 3,
  // Seconds before its moment at which a cue is sounded in a browser: half a display frame at 60 Hz, since the page looks at the video's clock once a display frame and a cue would else be late by half a frame on average.
  cueLead: 1 / 120,
  // The largest step of the video's clock, in seconds, that is taken as play. A larger one is a seek or a tab that slept: its cues are not sounded.
  jumpMax: 0.25,
  // The widest drawing buffer of the stage, in pixels, that is given the small file of the video, and the width of that file. A wider stage is given the large one.
  // The large file shrunk by the browser onto a narrow stage shows the table's ground speckled and its rims jagged (pipeline/change002/video.md, "The small file").
  smallUpTo: 960
} as const

export interface Join { frame: number; step: number; time: number; hash: string }

export const frameStep = (frame: number): number => Math.round((frame / config.film.fps) * stepHz)

export function joinsOf(events: readonly { name: string; step: number }[]): { from: number; to: number } {
  const at = (name: string): number => {
    const e = events.find((x) => x.name === name)
    if (!e) throw new Error(`The scene has no event "${name}" to join the video on`)
    return e.step / stepHz
  }
  return { from: Math.floor((at(VIDEO.inEvent) - VIDEO.inLead) * config.film.fps), to: Math.floor((at(VIDEO.outEvent) + VIDEO.outLag) * config.film.fps) - 1 }
}

// The file the player takes, once, for a stage whose drawing buffer is `buffer` pixels wide: of the files of its size (small up to VIDEO.smallUpTo, large above) the first the browser says it probably plays, else the first it may play.
// Where no file of that size can be played, one of the other size is taken the same way: a video of the wrong size is better than none.
export function pickFile<T extends { width: number; mime: string }>(files: readonly T[], buffer: number, plays: (mime: string) => string): T | undefined {
  const small = buffer <= VIDEO.smallUpTo
  const best = (list: readonly T[]): T | undefined => list.find((f) => plays(f.mime) === 'probably') ?? list.find((f) => plays(f.mime) !== '')
  return best(files.filter((f) => f.width <= VIDEO.smallUpTo === small)) ?? best(files.filter((f) => f.width <= VIDEO.smallUpTo !== small))
}
