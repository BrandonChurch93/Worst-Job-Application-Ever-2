// The film's own times where they differ from the page's, in seconds of the scene: the waits cut short and the street frenzy made longer by what they gave back.
export const PACE = {
  eject: 20.55,
  drops: [20.61, 20.71, 20.81],
  officeOpen: 21.4,
  officeBy: 22.0,
  firedBy: 28.7,
  firedOn: 27.8,
  firedTow: 28.85,
  scoopKick: 28.93,
  flapOn: 28.93,
  flapBy: 28.99,
  highwayEnd: 29.45,
  spiralEnd: 30.15
}

// The film's ball on the rails of the Street tier, in balls a second: drawn onto the highway from the firehouse's mouth, and the most and the least it rides a rail at. `lag`: the seconds by which the rail camera trails the ball on the highway at that speed. `over`: the rail camera on the ball's second ride, which stands over the wire's upper end and looks back down the wire, so that the ball comes up the wire toward it over the floor: `eye`, where it stands (balls right of the table's middle, balls down the Street tier, balls over the wire's top), `from` and `to`, the two places on the floor its look goes between while the ball climbs, `open`, how far the lens is shut, `till`, the script second the shot ends at. `chase`: the film's rail camera on the ball's first ride, which rides behind the ball on the straight run and goes over to the coil's own camera as one eased move: `lead`, how far ahead of the ball the camera's middle is on the straight run, in balls (under zero is behind, so the ball is in the picture); `from` and `to`, the balls of rail, counted from the top of the straight run and on into the coil, between which it goes over; `coil`, the coil's camera, the same numbers the rail camera has everywhere else: balls behind the ball, balls over it, balls ahead of it that it looks at, the lift of that look, and `chord`, the balls of rail behind and ahead of the ball whose line gives the way it faces.
export const RAILS = { onto: 30, most: 41.5, least: 14, lag: 0.1, over: { eye: [3.6, 3.4, 1.0], from: [-2.6, 5.9], to: [-1.4, 5.6], open: 16, till: 32.2 }, chase: { lead: -1.2, from: 7.5, to: 12, coil: { back: 2.8, up: 2.5, ahead: 0.7, lift: 0, chord: [1.6, 2.2] } } }

// The film's last fall, in seconds of the scene: the second the ball is through the street's gate, so that the drain and all after it stand on their old steps whatever was played before.
export const SINK = { at: 37.608 }

// The film names every strike of every ball once more for the list of the scene's events (`film-events.json`): this word, then the ball, the thing struck, how hard and the loot, with the place on the table in balls where other events carry a place on the screen.
export const HIT_EVENT = 'hit'
