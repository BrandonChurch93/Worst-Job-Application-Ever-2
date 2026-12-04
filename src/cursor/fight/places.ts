// The places his path is blocked on, page px (x right, y down) and px over the floor. Each is PICKED for the first pass; the owner is named.
export const PLACES = {
  // arena: the socket the button is torn from.
  socket: [960, 960],
  // boss, machine-places-v1: the hull's middle from 9.1 to 15.3, the gap between its forefeet and the belly over it, the near rim of the deck, the button's top, the eye with the helm lowered, where the bat of 16.1 meets him.
  hull: [1150, 560],
  gap: [989, 560, 93],
  rim: [1085, 610, 123],
  button: [1150, 560, 133],
  eye: [996, 560, 200],
  bat: [850, 590, 250],
  // boss: his hang on 15.3 lies between these x.
  hang: [740, 900],
  // arena: the left pane's line, and the far and left rims he runs along.
  pane: [372, 350, 750],
  // wreck, by the director's ruling of 1:59 AM: the beam's channel is a horseshoe open to the far side, left end first.
  shoe: [[601, 149], [382, 679], [824, 1037], [1390, 959], [1523, 376]],
  rims: { far: 350, left: 130 },
  // the ledger: where he wakes, and the crater of his power-up.
  waking: [275, 517],
  // the ledger and the director: where he comes to rest in the hush, and his stand on the line of the furrow.
  rest: [620, 640],
  stand: [550, 650]
} as const
