import { setBreathSilence, breathSilence, beatAt, fightFrames, breathAt, SCORE } from '../../fight-wt/src/boss/fight/score'
import { FIGHT, fightPoseAt, fightPlaceAt, fightSkids, fightContacts } from '../../fight-wt/src/boss/fight/choreo'
import { fightEvents, fightEventCounts } from '../../fight-wt/src/boss/fight/events'
const show = () => {
  const ev = fightEvents(); const br = ev.find((e) => e.name === 'fight-breath')!
  const p = fightPlaceAt(FIGHT.until - 1)!
  console.log('silent', breathSilence(), 'until', FIGHT.until, 'frames', fightFrames(), '70.1', SCORE.base + beatAt('70.1'), '70.3', SCORE.base + beatAt('70.3'), '72.1-1 place', Math.round(p[0]), Math.round(p[1]), 'breath ev', br.frame, 'events', ev.length, 'last ev', ev[ev.length - 1]!.frame, 'contacts', fightContacts().length, 'skids', fightSkids().length, 'pose@9039', JSON.stringify(fightPoseAt(9039)!.hip ?? null), 'pose@12200', !!fightPoseAt(12200), 'pose@until', !!fightPoseAt(FIGHT.until))
}
show(); setBreathSilence(6.5); show(); setBreathSilence(0); show()
console.log(JSON.stringify(fightEventCounts()))
