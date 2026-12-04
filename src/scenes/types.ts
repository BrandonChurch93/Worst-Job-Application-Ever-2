import type { Frame } from '../stage/stage'
import type { CameraPose } from '../stage/types'

// A scene of the film that is a page of its own (order 678, the scene directors): the film shows it in place of an old page for a stretch, behind its switch in
// src/film-order.json (`scenes`), off as committed. Its picture is a plain function of the scene's own frame, 0 on its first: no step, no memory, so any frame
// is drawn alone and a frame drawn alone is the frame drawn in a run. `n` may lie between two frames: the open shutter asks for the moments inside a frame.
export interface SceneFrame { frame: Frame; pose: CameraPose }
// A sound of the scene: the scene's frame it falls on and its name. A line of words on the screen: the frames it stands from and to (the first frame without it).
export interface SceneCue { frame: number; name: string; at?: string }
export interface SceneCaption { from: number; to: number; text: string }
export interface Scene {
  // The name of its entry in `scenes` of src/film-order.json.
  id: string
  // The name of its page: what the view keys its made things by.
  page: string
  width: number
  height: number
  // The frames of its picture, from its own clock. No other place holds a length.
  frames: number
  // The frames the first bar of its track lies before its picture (0 where it has none before), and the second of its track's file that sounds on a
  // frame of the scene (the file may start a little before its first bar).
  trackLead: number
  trackSecondsAt?(n: number): number
  // Its sequences, each from its first frame to the frame before `until`, and the scene's frame of a place of its own clock, written as its clock writes places.
  spans: readonly { id: string; name: string; first: number; until: number }[]
  placeFrame(at: string): number
  frameAt(n: number): SceneFrame
  cues(): SceneCue[]
  captions(): SceneCaption[]
}
