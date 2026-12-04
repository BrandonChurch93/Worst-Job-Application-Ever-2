import { at } from './clock'

// THE STATE ON EVERY BORDER of the pinball scene, from the pinball director's table (the choreography, second sending, md5 11d22ceb). Wiring's file.
// The frame of a border is read from the take by its name; the words are what must be so on that frame, on both sides of it. Speeds are the shots' targets
// (0 to 10): the take gives the figures.
export interface Border { name: string; frame: number; ball: string; he: string; table: string; lens: string }
const border = (name: string, ball: string, he: string, table: string, lens: string): Border => ({ name, frame: at(name), ball, he, table, lens })

export const borders: readonly Border[] = [
  border('s01', "Dropping from the tube's mouth into the plunger cup.", 'Tumbling to rest.', 'Dark, no lamp. Nothing broken. All six flippers down.', 'A cut. Shot 1.1 starts near on the cup.'),
  border('s02', 'Lands in the Office, on the top coffee cup, speed about 9.', 'Tumbling.', "Corporate lit behind; the Office's cups ahead. Nothing burning, nothing broken.", 'The fall over the edge ends; a cut on the landing.'),
  border('s03', "Drops into the firehouse's mouth, speed about 10.", "Spent, smoking (the smoulder's glow in the glass).", 'The Office behind, its lamps as the storm left them; the firehouse lit. The lightning has stopped; paper hangs over the Office.', 'A cut on the slam.'),
  border('s04', 'Flying off the right Street flipper up the wire, on fire, point first, speed 10.', 'Point first.', 'The Street lit; the ring has run out over the glass. Scorch trail on the Street. The right Street flipper has flipped once.', 'The near view at the flipper ends; a cut.'),
  border('s05', 'On the wire, full fire with its crown, speed 10.', 'Point first.', "Dark but for HQ's door and Unemployment Office. The sign You're Fired burning. The three steel balls are gone down the drain.", 'Over his shoulder ends; `rail` begins.'),
  border('out', 'None: the arrow lies in the bowl.', 'As in the frame the old page takes over on.', 'As in that frame: the table is not in view.', 'As in that frame.')
]
