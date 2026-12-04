import { ownFrameNow, playedFrameNow, setPlayedFrame } from '../../film-clock'

// A table that is made once a session and kept must be the same table whatever frame the session began on: the film is drawn in slices, each a fresh session
// (the Builder, 11:29 AM MT Dec 2). With the long fight on, the fight's clock answers the frame of the file that is on the screen with the frame as it is played
// and every other frame with its last played frame, so a table that asks the arrow's place and is first made on a held frame came out as another table
// (MEASURED by the boss helper, 19:10Z Dec 2: the list of jets made on played 12050 had 19 jets, 6 rows other; made on no frame 20).
// So such a table is made as on no frame: the played frame is put away while it is made and given back after, also when the making throws.
export function asOnNoFrame<T>(make: () => T): T {
  const played = playedFrameNow(), own = ownFrameNow()
  if (played === null && own === null) return make()
  setPlayedFrame(null)
  try {
    return make()
  } finally {
    setPlayedFrame(played, own)
  }
}
