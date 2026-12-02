import order from './film-order.json'

// The clock of the boss's unit in the film, the film-only way (src/film-order.json: verifyRest, powerUp, fightLong). With all off, nothing here changes a number.
// Every scene of the boss is written in the frames of the film as the file has it. The film may play the unit longer: a rest holds one frame of the file for
// some frames (verifyRest: between the tick and the crack, so that line 6 ends before the page breaks), and the fight of round two is played over the frames
// of its score. The scenes still get the file's frame. A pair of the fight is a frame of the file and the place of the score that falls on it (bar.beat, or
// 'breath' for the end of bar 69, and frames after it), the fight helper's stand-in. `way`: 'hold' runs each row of the file at its own speed from its bar and
// then holds its last frame to the next bar; 'even' stretches the row evenly over its bars. `breath`: the silent beats before bar 70, given to the score.
// `lastSpan`: the beats the film plays between the last bar of the score and the frame of the file the fight ends on (the arms go up).
const OLD = { from: order.fightLong.from, until: order.fightLong.until } as const
const PAIRS = order.fightLong.pairs.map((p) => [Number(p[0]), String(p[1]), Number(p[2])] as const)
const REST = order.verifyRest
const POWER = order.powerUp
const ROUND = order.roundOne
// The power-up: the stretch of the file from POWER.from to POWER.until is played over whole beats of the score, no fewer than the take of its line needs from
// its mark to its end (change note 013 item 10), so that the bar after it still falls on its downbeat. The beats stand in the entry; src/film/takes.ts counts them off the take and the cut tool holds the two equal.
const SCORE = order.fightLong.score
const SILENT = Math.max(0, order.fightLong.breath)
const LAST = Math.max(0, order.fightLong.lastSpan)
const BEAT = SCORE.beatSeconds * SCORE.fps
const framesOf = (beats: number): number => Math.round(beats * BEAT)
// The fight helper's score, counted here from its numbers in the entry (tests/wire-film-clock.test.ts holds them and these three equal to src/boss/fight/score.ts).
export const scoreBeatAt = (at: string): number => {
  const m = /^(\d+)\.([1-4])$/.exec(at)
  if (!m) throw new Error(`no such beat: ${at}`)
  const bar = Number(m[1]), part = Number(m[2]) - 1
  if (bar < SCORE.firstBar || (bar > SCORE.lastBar && bar < SCORE.tailBar) || (bar >= SCORE.tailBar && (bar - SCORE.tailBar) * 4 + part > SCORE.tailBeats)) throw new Error(`not a beat of the film: ${at}`)
  const bars = bar <= SCORE.lastBar ? bar - SCORE.firstBar : SCORE.lastBar - SCORE.firstBar + 1 + bar - SCORE.tailBar
  return framesOf(bars * 4 + part + (bar >= SCORE.breathBar ? SILENT : 0))
}
export const scoreBreathAt = (): number => framesOf((SCORE.breathBar - SCORE.firstBar) * 4)
export const scoreFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SCORE.tailBeats + SILENT)
// The fight as the film plays it: the score, which after its last bar joins the track again at `tailBar` for `tailBeats` beats (the fight helper's numbers), and `lastSpan` beats more before the arms go up.
export const fightPlayedFrames = (): number => framesOf((SCORE.lastBar - SCORE.firstBar + 1) * 4 + SCORE.tailBeats + SILENT + LAST)
export const POWER_UP = { on: POWER.on, from: POWER.from, until: POWER.until, beats: POWER.beats, line: POWER.line, mark: POWER.mark, beatFrames: BEAT } as const
export const POWER_UP_FRAMES = POWER.on ? Math.round(POWER.beats * BEAT) : POWER.until - POWER.from
export const FIGHT_ON = order.fightLong.on
export const FIGHT_WAY = order.fightLong.way as 'hold' | 'even'
export const FIGHT_LONG = FIGHT_ON || REST.on || POWER.on || ROUND.on
export const FIGHT_UNIT = order.fightLong.unit
// The frames the file gives the fight of round two.
export const FIGHT_ROOM = OLD.until - OLD.from
// Round one: from the boss formed (`from`) to the blow that fells the arrow (`hit`) the film plays `beats` whole beats, so that both fall on the track.
// The frames that are too many come out of the stretch `from` to `until`, played evenly; the rest of the round runs as the file has it.
export const ROUND_ONE = { on: ROUND.on, from: ROUND.from, until: ROUND.until, hit: ROUND.hit, beats: ROUND.beats, blows: ROUND.blows.map((b) => ({ name: String(b[0]), cue: String(b[1]), after: Number(b[2]) })) } as const
const ROUND_EXTRA = ROUND.on ? Math.round(ROUND.beats * BEAT) - (ROUND.hit - ROUND.from) : 0
// The frames the unit is played before the fight that the file does not have, and the frames the fight adds.
const POWER_EXTRA = POWER_UP_FRAMES - (POWER.until - POWER.from)
const BEFORE = (REST.on ? REST.frames : 0) + ROUND_EXTRA + POWER_EXTRA
const ADDED = FIGHT_ON ? fightPlayedFrames() - (OLD.until - OLD.from) : 0
export const FIGHT_EXTRA = BEFORE + ADDED
// Knots, a frame of the file and the frame it is played on (counted as the file counts). A frame of the file that is held has two knots.
const KNOTS: (readonly [number, number])[] = []
if (REST.on) KNOTS.push([REST.at, REST.at], [REST.at, REST.at + REST.frames])
if (ROUND.on) KNOTS.push([ROUND.from, ROUND.from + BEFORE - POWER_EXTRA - ROUND_EXTRA], [ROUND.until, ROUND.until + BEFORE - POWER_EXTRA])
if (POWER.on) KNOTS.push([POWER.from, POWER.from + BEFORE - POWER_EXTRA], [POWER.until, POWER.until + BEFORE])
if (FIGHT_ON) {
  const bars = [...PAIRS.map(([old, at, plus]) => [old, SCORE.base + (at === 'breath' ? scoreBreathAt() : scoreBeatAt(at)) + plus] as const), [OLD.until, SCORE.base + fightPlayedFrames()] as const]
  if (bars[0]![0] !== OLD.from || bars[0]![1] !== OLD.from || SCORE.base !== OLD.from) throw new Error('the fight does not start on the frame of the file it starts on')
  for (let i = 0; i < bars.length; i++) {
    const [old, at] = bars[i]!
    if (!(i === 0 && POWER.on && POWER.until === old)) KNOTS.push([old, at + BEFORE])
    const next = bars[i + 1]
    if (!next) break
    const file = next[0] - old, score = next[1] - at
    if (!(file > 0) || !(score >= (FIGHT_WAY === 'hold' ? file : 1))) throw new Error(`the pairs of the fight do not rise at ${next[0]}`)
    if (FIGHT_WAY === 'hold' && score > file) KNOTS.push([next[0] - 1, at + BEFORE + file - 1], [next[0] - 1, next[1] + BEFORE - 1])
  }
}
if (REST.on && !(REST.at < (ROUND.on ? ROUND.from : POWER.on ? POWER.from : OLD.from))) throw new Error('the rest after the tick does not lie before the power-up and the fight')
if (ROUND.on && !(ROUND.from < ROUND.until && ROUND.until <= ROUND.hit && ROUND.hit <= (POWER.on ? POWER.from : OLD.from) && ROUND.until - ROUND.from + ROUND_EXTRA > 0)) throw new Error('round one does not lie before the power-up, or loses more frames than its first stretch has')
if (POWER.on && !(POWER.from < POWER.until && POWER.until <= OLD.from && POWER_UP_FRAMES > 0)) throw new Error('the power-up does not lie before the fight')
// The frame the film plays (counted as the file counts) for a frame of the file; for a held frame, the last frame it is played on.
export const fightFilm = (film: number): number => {
  if (!KNOTS.length || film < KNOTS[0]![0]) return film
  if (film >= KNOTS[KNOTS.length - 1]![0]) return film + FIGHT_EXTRA
  for (let i = KNOTS.length - 1; i >= 1; i--) {
    const a = KNOTS[i - 1]!, b = KNOTS[i]!
    if (film >= a[0]) return b[0] === a[0] ? b[1] : a[1] + ((film - a[0]) * (b[1] - a[1])) / (b[0] - a[0])
  }
  return film
}
// The frame of the file for a frame the film plays.
export const fileFilm = (fight: number): number => {
  if (!KNOTS.length || fight <= KNOTS[0]![1]) return fight
  for (let i = 1; i < KNOTS.length; i++) {
    const a = KNOTS[i - 1]!, b = KNOTS[i]!
    if (fight <= b[1]) return a[0] + ((fight - a[1]) * (b[0] - a[0])) / (b[1] - a[1])
  }
  return fight - FIGHT_EXTRA
}

// The frame of the film as it is played, for what flickers, flows or sways: it runs on while the frame of the file is stretched or rests. Null outside a drawn film frame.
// `own`: the same moment counted as the file counts (the unit starts on its frame of the file), which the knots above are written in.
let played: number | null = null
let own: number | null = null
export const setPlayedFrame = (frame: number | null, asFile: number | null = null): void => { played = frame; own = asFile }
export const playedFrameNow = (): number | null => played
export const ownFrameNow = (): number | null => own
// The frames the film has rested on the frame of the file that is on the screen: 0 while the file runs, and outside a drawn film frame.
export const restedNow = (): number => {
  if (own === null) return 0
  for (let i = 1; i < KNOTS.length; i++) { const a = KNOTS[i - 1]!, b = KNOTS[i]!; if (a[0] === b[0] && own >= a[1] && own <= b[1]) return own - a[1] }
  return 0
}
// Inside the rest after the tick: the frames into it, 0 on its first held frame, up to its length; null anywhere else and outside a drawn film frame.
export const REST_FRAMES = REST.on ? REST.frames : 0
export const restFrameNow = (): number | null => (REST.on && own !== null && own >= REST.at && own <= REST.at + REST.frames ? own - REST.at : null)
// The fight's own frame (the score's base and on, to the end of the score and past it) for a frame of the file. The frame of the file that is on the screen answers
// with the frame as played, so the fight goes on through a rest; any other answers with the last frame it is played on.
export const fightOwn = (file: number): number => (file <= OLD.from ? file : (own !== null && Math.abs(fileFilm(own) - file) < 1e-6 ? own : fightFilm(file)) - BEFORE)
export const FIGHT_BREATH = SILENT
// The frames the unit is played longer before the fight begins.
export const FIGHT_BEFORE = BEFORE
