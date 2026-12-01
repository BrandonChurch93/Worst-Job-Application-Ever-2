let live = false
export const setLiveMarks = (on: boolean): void => { live = on }
export const liveMarksNow = (): boolean => live
