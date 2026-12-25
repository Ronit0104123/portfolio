import * as THREE from "three";
import { FONT, bake, ball, box, cyl, ease, group, mat, mesh, panel } from "./kit";
import type { Nav } from "./nav";
import { DESK_STAND } from "./places";

export const DESK = { x: -0.4, z: -2.75 };

/** Everything inside Ronit's room. Coordinates are the house's own, which sits at the origin. */
export function buildRoom(parent: THREE.Object3D, nav: Nav, north: THREE.Group) {
  const F = 0.05;

  // Desk: the base stays put, the inner legs and everything on top move.
  const base = group(parent, DESK.x, F, DESK.z);
  const lift = group(base);
  const inner: THREE.Mesh[] = [];
  for (const s of [-0.82, 0.82]) {
    box(base, "#23231f", [0.1, 0.06, 0.78], [s, 0, 0]);
    box(base, "#23231f", [0.11, 0.58, 0.13], [s, 0.04, -0.05]);
    inner.push(box(base, "#b4b2a8", [0.07, 1, 0.09], [s, 0, -0.05]));
  }
  const top = group(lift);
  top.userData.act = "desk";
  box(top, "#a87245", [2.1, 0.06, 0.86], [0, -0.06, 0]);
  box(top, "#23231f", [0.18, 0.04, 0.08], [0.75, -0.1, 0.42]);
  // Ultrawide monitor
  box(top, "#23231f", [0.34, 0.03, 0.22], [-0.2, 0, -0.2]);
  box(top, "#23231f", [0.06, 0.34, 0.05], [-0.2, 0, -0.26]);
  box(top, "#23231f", [1.16, 0.66, 0.05], [-0.2, 0.2, -0.2], { r: 0.03 });
  const screen = panel(
    top,
    [1.1, 0.6],
    [-0.2, 0.53, -0.172],
    (c, w, h) => {
      c.fillStyle = "#12221a";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#1d3528";
      c.fillRect(0, 0, w, 58);
      c.fillStyle = "#a6f0c1";
      c.font = `600 30px ui-monospace, monospace`;
      c.fillText("ronit-os ~/projects", 32, 40);
      ["Conversa", "JustExecute", "PageLead", "Vouch", "Clippy"].forEach((name, i) => {
        const x = 40 + (i % 2) * 480;
        const y = 96 + Math.floor(i / 2) * 147;
        c.fillStyle = ["#ffd9a8", "#d5cdfa", "#ffc4ad", "#c5e0c9", "#abe1ee"][i];
        c.beginPath();
        c.roundRect(x, y, i === 4 ? 930 : 450, 129, 22);
        c.fill();
        c.fillStyle = "#191916";
        c.font = `700 52px ${FONT}`;
        c.fillText(name, x + 32, y + 82);
      });
    },
    true,
  );
  // Laptop with a lid that opens
  const laptop = group(top, 0.72, 0, 0.02);
  laptop.rotation.y = -0.35;
  box(laptop, "#c9c8c2", [0.42, 0.02, 0.29]);
  box(laptop, "#3a3a35", [0.36, 0.004, 0.13], [0, 0.02, -0.05], { r: 0 });
  const lid = group(laptop, 0, 0.02, -0.14);
  box(lid, "#c9c8c2", [0.42, 0.27, 0.015]);
  box(lid, "#a6f0c1", [0.38, 0.23, 0.004], [0, 0.02, 0.009], { r: 0, glow: 0.7 });
  // Keyboard, mouse, mug, duck
  box(top, "#efe6cd", [0.52, 0.03, 0.17], [-0.2, 0, 0.2]);
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 11; i++)
      box(top, i === 10 && r === 1 ? "#ff6028" : "#fffefa", [0.034, 0.014, 0.034], [-0.42 + i * 0.044, 0.028, 0.15 + r * 0.045], { r: 0.006, shadow: false });
  box(top, "#efe6cd", [0.07, 0.03, 0.11], [0.2, 0, 0.21], { r: 0.015 });
  const mug = group(top, -0.92, 0, 0.12);
  mug.userData.act = "coffee";
  cyl(mug, "#fffefa", [0.055, 0.05, 0.12]);
  cyl(mug, "#6b3f22", [0.046, 0.046, 0.005], [0, 0.117, 0]);
  const steam = [0, 1, 2].map(() => {
    const p = ball(mug, "#ffffff", 0.022, [0, 0.2, 0], { shadow: false });
    p.material = new THREE.MeshBasicMaterial({ color: "#fff", transparent: true });
    return p;
  });
  // Lamp
  const lamp = group(top, 0.96, 0, -0.3);
  lamp.userData.act = "lamp";
  cyl(lamp, "#ff6028", [0.08, 0.1, 0.03]);
  const stem = box(lamp, "#23231f", [0.025, 0.5, 0.025]);
  stem.rotation.z = 0.2;
  const shade = cyl(lamp, "#ff6028", [0.05, 0.13, 0.16], [-0.1, 0.46, 0.05]);
  shade.rotation.z = -0.35;
  const glow = new THREE.PointLight("#ffc676", 0, 7, 1.6);
  glow.position.set(-0.2, 0.45, 0.3);
  lamp.add(glow);
  const lampBulb = new THREE.MeshStandardMaterial({ color: "#fff3cf", emissive: "#ffd98a", emissiveIntensity: 0 });
  const b = mesh(new THREE.SphereGeometry(0.05, 10, 8), lampBulb, false);
  b.position.set(-0.12, 0.46, 0.07);
  lamp.add(b);
  nav.block(DESK.x, DESK.z, 2.1, 0.8);

  // Chair
  const chair = group(parent, DESK.x - 0.2, F, -1.72);
  box(chair, "#4b3f94", [0.52, 0.1, 0.5], [0, 0.4, 0], { r: 0.05 });
  box(chair, "#4b3f94", [0.5, 0.62, 0.09], [0, 0.56, 0.27], { r: 0.045 });
  cyl(chair, "#23231f", [0.035, 0.035, 0.34], [0, 0.08, 0]);
  for (let i = 0; i < 5; i++) {
    const leg = group(chair);
    leg.rotation.y = (i * Math.PI * 2) / 5;
    box(leg, "#23231f", [0.05, 0.05, 0.3], [0, 0.05, 0.15]);
  }

  // Bookshelf
  const shelf = group(parent, -3.62, F, -1.5);
  shelf.userData.act = "shelf";
  box(shelf, "#a87245", [0.42, 2.1, 0.06], [0, 0, -0.85]);
  box(shelf, "#a87245", [0.42, 2.1, 0.06], [0, 0, 0.85]);
  box(shelf, "#8f5f38", [0.04, 2.1, 1.7], [-0.19, 0, 0]);
  const spines = ["#ff6028", "#5a4bb0", "#32975d", "#fffefa", "#ffd23f", "#23231f", "#7db4e8"];
  for (let r = 0; r < 4; r++) {
    box(shelf, "#a87245", [0.42, 0.05, 1.7], [0, r * 0.53, 0]);
    for (let z = -0.72, i = r * 3; z < 0.62 - (r % 2) * 0.5; i++) {
      const w = 0.07 + ((i * 13) % 5) * 0.012;
      box(shelf, spines[(i * 5 + r) % 7], [0.26, 0.28 + ((i * 7) % 5) * 0.025, w], [0.02, r * 0.53 + 0.05, z + w / 2], { r: 0.01 });
      z += w + 0.008;
    }
  }
  nav.block(-3.62, -1.5, 0.5, 1.8);

  // Bed
  const bed = group(parent, -2.75, F, 2.1);
  bed.userData.act = "bed";
  box(bed, "#8f5f38", [2.3, 0.3, 1.5], [0, 0, 0]);
  box(bed, "#fffefa", [2.2, 0.22, 1.4], [0, 0.28, 0], { r: 0.1 });
  box(bed, "#5a4bb0", [1.5, 0.1, 1.46], [0.38, 0.44, 0], { r: 0.05 });
  box(bed, "#ffd9a8", [0.45, 0.16, 0.95], [-0.8, 0.46, 0], { r: 0.08 });
  box(bed, "#8f5f38", [0.1, 0.9, 1.5], [-1.15, 0, 0]);
  nav.block(-2.75, 2.1, 2.3, 1.5);

  // Coffee corner
  const bar = group(parent, 2.9, F, -2.95);
  bar.userData.act = "coffee";
  box(bar, "#fffefa", [1.7, 0.9, 0.7]);
  box(bar, "#a87245", [1.78, 0.06, 0.76], [0, 0.9, 0]);
  box(bar, "#23231f", [0.44, 0.5, 0.4], [-0.4, 0.96, -0.02]);
  box(bar, "#ff6028", [0.34, 0.05, 0.3], [-0.4, 1.46, -0.02]);
  cyl(bar, "#fffefa", [0.06, 0.05, 0.12], [-0.4, 0.97, 0.24]);
  for (const x of [0.2, 0.38, 0.56]) cyl(bar, spines[Math.round(x * 10)], [0.06, 0.05, 0.12], [x, 0.96, 0]);
  nav.block(2.9, -2.95, 1.78, 0.76);

  // Rug, wall window, frames, plant
  const rug = cyl(parent, "#ffc4ad", [1.5, 1.5, 0.015], [0.9, F, 0.7], { shadow: false }, 48);
  rug.scale.x = 1.2;
  const rug2 = cyl(parent, "#fff1e6", [1.1, 1.1, 0.018], [0.9, F, 0.7], { shadow: false }, 48);
  rug2.scale.x = 1.2;
  const view = panel(north, [1.9, 1.1], [2.6, 2.05, -3.39], (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#8fc4cf");
    g.addColorStop(1, "#ffe3c2");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#ffd23f";
    c.beginPath();
    c.arc(w * 0.7, h * 0.45, 62, 0, 7);
    c.fill();
    c.fillStyle = "#5b9468";
    c.beginPath();
    c.ellipse(w * 0.3, h * 1.1, w * 0.5, h * 0.42, 0, 0, 7);
    c.ellipse(w * 0.85, h * 1.12, w * 0.4, h * 0.35, 0, 0, 7);
    c.fill();
    c.fillStyle = "#fffefa";
    c.fillRect(w / 2 - 12, 0, 24, h);
    c.fillRect(0, h / 2 - 12, w, 24);
    c.lineWidth = 44;
    c.strokeStyle = "#fffefa";
    c.strokeRect(0, 0, w, h);
  });
  view.receiveShadow = false;
  const frame = (x: number, bg: string, lines: string[], act: string) => {
    const f = group(north, x, 1.95, -3.38);
    f.userData.act = act;
    box(f, "#8f5f38", [0.98, 0.74, 0.04], [0, -0.37, 0], { r: 0.02 });
    panel(f, [0.88, 0.64], [0, 0, 0.024], (c, w, h) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#191916";
      c.textAlign = "center";
      lines.forEach((l, i) => {
        c.font = `${i ? 500 : 750} ${i ? 76 : 150}px ${FONT}`;
        c.fillText(l, w / 2, h * 0.42 + i * 120, w * 0.86);
      });
    });
  };
  frame(-2.6, "#fffefa", ["BITS Pilani", "K K Birla Goa Campus", "Oct 2022 – Jul 2026"], "shelf");
  cyl(parent, "#ff6028", [0.24, 0.18, 0.38], [-3.5, F, -3]);
  for (let i = 0; i < 6; i++) {
    const leaf = mesh(new THREE.SphereGeometry(0.2, 10, 8), mat("#5b9468"));
    leaf.scale.set(0.5, 1.9, 0.3);
    leaf.position.set(-3.5 + Math.sin(i) * 0.16, 0.85 + (i % 3) * 0.1, -3 + Math.cos(i) * 0.16);
    leaf.rotation.set(Math.cos(i) * 0.5, i, -Math.sin(i) * 0.5);
    parent.add(leaf);
  }
  nav.block(-3.5, -3, 0.5, 0.5);

  bake(top, false, [screen]);
  [chair, shelf, bed, bar, parent].forEach((g) => bake(g));
  bake(base, false, inner);

  let shown = 74;
  let lampOn = false;
  return {
    screen,
    get height() {
      return shown;
    },
    get lamp() {
      return lampOn;
    },
    toggleLamp: () => (lampOn = !lampOn),
    tick(t: number, dt: number, height: number, lidOpen: boolean, dark: number) {
      // Motors move at a steady speed, unlike everything else here.
      const step = 26 * dt;
      shown += Math.max(-step, Math.min(step, height - shown));
      const y = shown / 100;
      lift.position.y = y;
      inner.forEach((l) => {
        l.scale.y = y - 0.1;
        l.position.y = 0.04 + (y - 0.1) / 2;
      });
      const away = shown > DESK_STAND ? 1 : 0;
      chair.position.x = ease(chair.position.x, DESK.x - 0.2 + away * 1.35, 5, dt);
      chair.rotation.y = ease(chair.rotation.y, away * 0.9, 5, dt);
      lid.rotation.x = ease(lid.rotation.x, lidOpen ? -0.3 : 1.55, 5, dt);
      glow.intensity = ease(glow.intensity, lampOn ? 5 + dark * 5 : 0, 9, dt);
      lampBulb.emissiveIntensity = lampOn ? 3 : 0;
      steam.forEach((p, i) => {
        const k = (t * 0.5 + i / 3) % 1;
        p.position.set(Math.sin(t * 2 + i * 2) * 0.02, 0.15 + k * 0.22, 0);
        (p.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.6;
      });
    },
  };
}
