// How long each recording made in the box is, in seconds. A recording
// from MediaRecorder in Chrome doesn't say how long it is, so the player
// is told.
export const recordedLength = new WeakMap<File, number>();
