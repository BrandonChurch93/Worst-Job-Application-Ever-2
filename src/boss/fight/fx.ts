import * as THREE from 'three'

// The film's fight, drawn: the balls and the contact flashes of `fightFxAt`. It hangs in the finish group: x is page x less 960, y is 540 less page y, z is px above the floor. `frame` is the film frame, null off the film and outside the fight.
export interface FightFx {
  object: THREE.Object3D
  pose(frame: number | null): void
  dispose(): void
}

export function makeFightFx(): FightFx {
  const object = new THREE.Group()
  object.name = 'fight-fx'
  object.visible = false
  return {
    object,
    pose(frame: number | null): void {
      void frame
    },
    dispose(): void {}
  }
}
