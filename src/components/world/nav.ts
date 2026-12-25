import { LAND } from "./places";

export type Pt = { x: number; z: number };
export type Box = { x0: number; x1: number; z0: number; z1: number };

const CELL = 0.4;
const RADIUS = 0.3;
const COLS = Math.floor((LAND.x1 - LAND.x0) / CELL);
const ROWS = Math.floor((LAND.z1 - LAND.z0) / CELL);

export class Nav {
  private boxes: Box[] = [];
  private grid: Uint8Array | null = null;

  /** Adds a solid box by centre and size. */
  block(x: number, z: number, w: number, d: number) {
    this.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    this.grid = null;
  }

  free(x: number, z: number) {
    const r = RADIUS;
    if (x < LAND.x0 + 0.8 || x > LAND.x1 - 0.8 || z < LAND.z0 + 0.8 || z > LAND.z1 - 0.8)
      return false;
    return !this.boxes.some(
      (b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r,
    );
  }

  private clear(a: Pt, b: Pt) {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.12);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (!this.free(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return false;
    }
    return true;
  }

  /** A* over a coarse grid, then corners are pulled straight. Ends as close as it can get. */
  path(from: Pt, to: Pt): Pt[] {
    if (this.clear(from, to)) return [to];
    const at = (i: number): Pt => ({
      x: LAND.x0 + ((i % COLS) + 0.5) * CELL,
      z: LAND.z0 + (Math.floor(i / COLS) + 0.5) * CELL,
    });
    if (!this.grid) {
      this.grid = new Uint8Array(COLS * ROWS);
      for (let i = 0; i < this.grid.length; i++) {
        const p = at(i);
        this.grid[i] = this.free(p.x, p.z) ? 1 : 0;
      }
    }
    const grid = this.grid;
    const cx = Math.min(COLS - 1, Math.max(0, Math.floor((from.x - LAND.x0) / CELL)));
    const cz = Math.min(ROWS - 1, Math.max(0, Math.floor((from.z - LAND.z0) / CELL)));
    const start = cz * COLS + cx;
    const left = (i: number) => {
      const p = at(i);
      return Math.hypot(p.x - to.x, p.z - to.z);
    };
    // Float64 on purpose: rounding to Float32 made equal paths look cheaper forever.
    const cost = new Float64Array(grid.length).fill(Infinity);
    const came = new Int32Array(grid.length).fill(-1);
    const heap: [number, number][] = [[left(start), start]];
    cost[start] = 0;
    let best = start;
    let bestLeft = left(start);

    while (heap.length) {
      const [, i] = pop(heap);
      const l = left(i);
      if (l < bestLeft) {
        best = i;
        bestLeft = l;
      }
      if (l < CELL) break;
      const x = i % COLS;
      const z = (i - x) / COLS;
      for (let dz = -1; dz <= 1; dz++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const nz = z + dz;
          if ((!dx && !dz) || nx < 0 || nz < 0 || nx >= COLS || nz >= ROWS) continue;
          const n = nz * COLS + nx;
          if (!grid[n] || (dx && dz && (!grid[z * COLS + nx] || !grid[nz * COLS + x]))) continue;
          const c = cost[i] + (dx && dz ? 1.414 : 1) * CELL;
          if (c < cost[n]) {
            cost[n] = c;
            came[n] = i;
            push(heap, [c + left(n), n]);
          }
        }
    }

    const raw: Pt[] = [];
    for (let i = best; i !== -1 && i !== start; i = came[i]) raw.unshift(at(i));
    if (this.free(to.x, to.z) && bestLeft < CELL * 1.5) raw.push(to);
    const out: Pt[] = [];
    let here = from;
    for (let i = 0; i < raw.length; ) {
      let j = raw.length - 1;
      while (j > i && !this.clear(here, raw[j])) j--;
      out.push(raw[j]);
      here = raw[j];
      i = j + 1;
    }
    return out;
  }
}

function push(h: [number, number][], v: [number, number]) {
  h.push(v);
  let i = h.length - 1;
  while (i) {
    const p = (i - 1) >> 1;
    if (h[p][0] <= h[i][0]) break;
    [h[p], h[i]] = [h[i], h[p]];
    i = p;
  }
}

function pop(h: [number, number][]) {
  const top = h[0];
  const last = h.pop()!;
  if (h.length) {
    h[0] = last;
    for (let i = 0; ; ) {
      const l = i * 2 + 1;
      const r = l + 1;
      let s = i;
      if (l < h.length && h[l][0] < h[s][0]) s = l;
      if (r < h.length && h[r][0] < h[s][0]) s = r;
      if (s === i) break;
      [h[s], h[i]] = [h[i], h[s]];
      i = s;
    }
  }
  return top;
}
