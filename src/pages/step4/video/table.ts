// The one switch of the boss film on the live site. Off: step 4 is the playable fight, as it was. On: the visitor ticks the box and watches the fight as a video, then presses Submit.
export const LIVE = { bossFilm: false }

// The video of step 4, in film frames (60 a second, counted as the film counts them). A new video is put in by its file names here and these frames.
export const BOSS_VIDEO = {
  unit: 'boss',
  // The first film frame after the film's own tick of the box: the visitor's tick stands in for it, and the video is joined on this frame.
  joinFrame: 7507,
  // The frame of the hand-back: the body is gone and the Submit button lies on the ground.
  standFrame: 10069,
  // The frame on which the film turns its page away, and the last frame of the video.
  turnFrame: 10407,
  lastFrame: 10436,
  // What the hand-back is. `stand`: the video stands on the frame of the hand-back until the visitor presses the button in it, then runs to its end. `live`: the video is faded out over the page's own picture, and the visitor presses the page's button.
  handBack: 'stand' as 'live' | 'stand',
  // The Submit button on the frame of the hand-back, in px of a 1920 by 1080 picture.
  button: { x: 708, y: 584, w: 148, h: 174 },
  // Px around that box, of the same picture, within which a press counts as a press of the button.
  pressMargin: 40,
  // The files, large first: its width in px, its pictures a second, the film frame of its first picture, its length and weight.
  files: [
    { file: 'boss.mp4', width: 960, height: 540, fps: 15, first: 7278, seconds: 52.667, megabytes: 37.7, mime: 'video/mp4; codecs="avc1.64001F"' }
  ]
}

export const BOSS_PLAY = {
  // Seconds the page waits at the join in for a video that is not ready, before the visitor plays the fight as before.
  waitMax: 1,
  // Seconds over which the video is faded in over the page's picture, and out.
  fade: 0.2,
  // Seconds the video's clock may stand still while it should run before the page goes on without it.
  stallMax: 3,
  cueLead: 1 / 120,
  jumpMax: 0.25,
  // Seconds after the page was last stepped at which a video that is over is faded out: the next page arrives under it.
  outAfter: 0.1,
  // Seconds over which the page takes the visitor's arrow on the tick and brings it to the place the film's arrow has on the frame of the join in, before the video is faded in.
  ease: 0.3,
  // The ring of light over the button while the video stands: px it lies outside the button's box, and the seconds of one pulse.
  ring: { out: 14, seconds: 1.6 },
  smallUpTo: 960
} as const
