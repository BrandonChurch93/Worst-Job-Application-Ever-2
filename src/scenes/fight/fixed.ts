import type { CameraPose } from '../../stage/types'

// THE FIRST FRAME OF THE FIXED PART after the fight: frame 10070 of the film as the file has it, the walk's cue. The film draws it from the old page as before;
// the scene's last frame must look like it. MEASURED by wiring from the film's own state on that frame, Thursday's settings on
// ("EXIT fx1-lens(filmState of the same frames, 10 lines) 0 Fri Dec  4 08:21:53 UTC 2026"), and the same with the scene on
// ("EXIT sf1-lens(filmState of the same frames, 6 lines) 0 Fri Dec  4 08:32:36 UTC 2026").
// The lens: straight down over the page, world units (page px from the page's middle, y up). The last shot of the fight returns this pose.
// ITS ROLL: the old film's top lens is turned 5 degrees (UPRIGHT = -95 in src/boss/finish/camera.ts, read only; poseOf gives up = [-cos az, -sin az, 0] straight down).
// The film's state line carries eye, target and field alone, so the first reading missed it. Found by acting on the button's edges of the first fixed frame (4.99 degrees).
export const FIXED_LENS: CameraPose = { eye: [-35.5088691925741, -50.79604932854613, 1509.7511588804928], target: [-35.508869192574096, -50.79604932854604, 0], up: [0.08715574274765824, 0.9961946980917455, 0], fov: 20 }
// Where the arrow's tip is on the screen of 1920 by 1080 on that frame.
export const FIXED_HERO_SCREEN = { x: 211.7358613127626, y: 726.3336948951763 } as const
