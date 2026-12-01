// The seconds a video has stood on its picture, by the wall's clock, counted only while the page is seen: a visitor who leaves the tab finds the count where it was.
export interface StandClock { start(now: number, hidden: boolean): void; hide(now: number): void; show(now: number): void; seconds(now: number): number }

export function standClock(): StandClock {
  let from = 0
  let away = 0
  let hid = -1
  return {
    start(now, hidden) {
      from = now
      away = 0
      hid = hidden ? now : -1
    },
    hide(now) {
      if (hid < 0) hid = now
    },
    show(now) {
      if (hid < 0) return
      away += now - hid
      hid = -1
    },
    seconds: (now) => Math.max(0, (hid >= 0 ? hid : now) - from - away) / 1000
  }
}
