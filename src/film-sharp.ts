// The arrow from one sample. On a film frame for which a trial says so, the arrow is drawn at the frame's own time on every sample of the shutter, so he is one
// sharp body; all else on the frame keeps the open shutter. Nobody says so until a trial hands its own answer in, so the film as it stands never takes this way.
type Says = (frame: number) => boolean

let says: Says | null = null

export const setArrowOneSample = (f: Says | null): void => {
  says = f
}

export const arrowOneSample = (frame: number): boolean => says !== null && says(frame)
