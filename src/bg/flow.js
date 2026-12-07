/**
 * Scroll progress in [0, 1].
 * @param {number} scrollY
 * @param {number} scrollHeight
 * @param {number} innerHeight
 * @returns {number}
 */
export function progress(scrollY, scrollHeight, innerHeight) {
  const d = scrollHeight - innerHeight;
  if (d <= 0) return 0;
  return Math.min(Math.max(scrollY / d, 0), 1);
}

/**
 * Stream intensity from scroll progress.
 * @param {number} p - scroll progress in [0, 1]
 * @returns {number} intensity: 0 at the very top, then [0.03, 1]
 */
export function intensity(p) {
  // Nothing flows until the reader starts scrolling
  if (!(p > 0)) return 0;
  const c = Math.min(p, 1);
  return 0.03 + 0.97 * c ** 1.5;
}

/**
 * Packets per second at a given intensity.
 * @param {number} I
 * @returns {number}
 */
export function spawnRate(I) {
  if (!(I > 0)) return 0;
  return 0.5 + 90 * I * I;
}

/**
 * Number of active paths at a given intensity.
 * @param {number} I
 * @param {number} total
 * @returns {number}
 */
export function activePathCount(I, total) {
  return Math.max(2, Math.min(total, Math.round(total * (0.25 + 0.75 * I))));
}

/**
 * Create a packet flow simulation.
 * @param {{ paths: Array, rng: () => number, maxPackets?: number, rate?: number }} opts  rate scales spawnRate (phones use less)
 * @returns {{ packets: Array, arrivals: number, step: (dt: number, I: number) => { spawned: number, arrived: number } }}
 */
export function createFlow({ paths, rng, maxPackets = 520, rate = 1 }) {
  let acc = 0;
  const packets = [];

  const flow = {
    packets,
    arrivals: 0,
    step(dt, I) {
      dt = Math.min(Math.max(dt, 0), 0.1);

      // 1. Advance existing packets; remove those with t >= 1
      let arrived = 0;
      let w = 0;
      for (let i = 0; i < packets.length; i++) {
        packets[i].t += packets[i].speed * dt;
        if (packets[i].t < 1) {
          packets[w++] = packets[i];
        } else {
          arrived++;
        }
      }
      packets.length = w;
      flow.arrivals += arrived;

      // 2. Spawn new packets
      acc += spawnRate(I) * rate * dt;
      let spawned = 0;
      const nPaths = paths.length;
      while (acc >= 1 && packets.length < maxPackets) {
        acc -= 1;
        const path = Math.floor(rng() * activePathCount(I, nPaths));
        const speed = 0.18 + rng() * 0.24;
        const size = 1.2 + rng() * 1.4;
        packets.push({ path, t: 0, speed, size });
        spawned++;
      }

      // 3. Drop backlog when full
      if (packets.length >= maxPackets) acc = 0;

      return { spawned, arrived };
    },
  };

  return flow;
}
