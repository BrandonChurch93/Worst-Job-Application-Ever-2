// The arrow from one sample. On a film frame for which a trial says so, the arrow is drawn at one time on every sample of the shutter, so he is one sharp body;
// all else on the frame keeps the open shutter. A trial answers true or 'first' for the arrow at the frame's own time, 'last' for the arrow of the shutter's last
// sample. Nobody says so until a trial hands its own answer in, so the film as it stands never takes this way.
export type ArrowSample = 'first' | 'last'
type Says = (frame: number) => boolean | ArrowSample

let says: Says | null = null

export const setArrowOneSample = (f: Says | null): void => {
  says = f
}

export const arrowSample = (frame: number): ArrowSample | null => {
  const way = says === null ? false : says(frame)
  return way === true ? 'first' : way === false ? null : way
}

export const arrowOneSample = (frame: number): boolean => arrowSample(frame) !== null
