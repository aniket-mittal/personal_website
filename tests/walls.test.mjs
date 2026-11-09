// node tests/walls.test.mjs — a car driven flat out with fixed steering can
// never get past the barriers, and can always drive away from them again.
import { allTracks } from '../tracks.js';
import { makeCarState, stepCar, collideWalls, wallOffsets } from '../physics.js';

const DT = 1 / 60;
let failures = 0;
for (const track of allTracks()) {
  const walls = wallOffsets(track);
  let worst = -Infinity, hits = 0, stuck = 0, runs = 0;
  for (let s0 = 0; s0 < track.length; s0 += track.length / 40) {
    for (const steer of [-1, -0.3, 0, 0.3, 1]) {
      const st = makeCarState(track, s0);
      runs++;
      let touched = false, dist0 = 0;
      for (let k = 0; k < 60 * 25; k++) {
        stepCar(st, { throttle: 1, brake: 0, steer: touched ? 0 : steer }, DT, track);
        const hit = collideWalls(st, track, DT);
        if (hit && !touched) { touched = true; hits++; dist0 = st.distance; }
        const wall = st.d >= 0 ? walls.right[st.i] : walls.left[st.i];
        worst = Math.max(worst, Math.abs(st.d) - wall);
      }
      if (touched && st.distance - dist0 < 100) stuck++;   // 25 s of throttle must get it moving along the wall
    }
  }
  const ok = worst < -0.5 && stuck === 0 && hits > 0;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${track.circuit.padEnd(18)} runs ${runs}  wall hits ${hits}  closest ${(-worst).toFixed(2)} m inside  stuck ${stuck}`);
}
process.exit(failures ? 1 : 0);
