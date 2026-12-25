import * as THREE from "three";
import { FONT, ball, box, cyl, group, mat, mesh, panel } from "./kit";
import type { Building } from "./places";

/** boost runs 1 to 0 after someone pokes the prop. */
export type Tick = (t: number, boost: number) => void;

const DARK = "#23231f";
const CREAM = "#fffefa";
const ORANGE = "#ff6028";

/** The one thing each building is about. Built twice: on the roof and, larger, inside. */
export function signature(id: Building["id"], g: THREE.Group): Tick {
  switch (id) {
    case "clippy": {
      const clip = group(g,0,1.15,0);
      const points = [[0.14,0.42],[0.14,-0.4],[0,-0.56],[-0.16,-0.4],[-0.16,0.66],[0.1,0.94],[0.42,0.7],[0.42,-0.52],[0.04,-0.91],[-0.46,-0.55],[-0.46,0.52]];
      const curve = new THREE.CatmullRomCurve3(points.map(([x,y])=>new THREE.Vector3(x,y,0)));
      clip.add(mesh(new THREE.TubeGeometry(curve,64,0.085,8,false),mat("#14627c")));
      return (t,b) => {
        clip.rotation.z = -0.5 + Math.sin(t*2)*0.12;
        clip.rotation.y = b*Math.PI*2;
        clip.position.y = 1.18+Math.sin(t*3)*0.08;
      };
    }
    case "gnani": {
      const bars = Array.from({ length: 11 }, (_, i) =>
        box(g, i % 3 ? ORANGE : CREAM, [0.16, 1, 0.16], [(i - 5) * 0.25, 0.4, 0], { r: 0.07, glow: 0.35 }),
      );
      box(g, DARK, [3, 0.18, 0.5]);
      return (t, b) =>
        bars.forEach((bar, i) => {
          const h = 0.35 + Math.abs(Math.sin(t * 3 + i * 0.75) * Math.cos(t * 1.7 + i)) * (1.1 + b * 1.5);
          bar.scale.y = h;
          bar.position.y = 1.1;
        });
    }
    case "100x": {
      box(g, DARK, [3, 0.4, 0.7]);
      box(g, "#6a6a62", [2.9, 0.06, 0.55], [0, 0.4, 0]);
      const crates = [0, 1, 2].map(() => box(g, "#ffd23f", [0.38, 0.34, 0.38], [0, 0.46, 0]));
      const arm = group(g, 0, 0.3, -0.62);
      cyl(arm, "#4b3f94", [0.22, 0.28, 0.4]);
      const upper = group(arm, 0, 0.4, 0);
      box(upper, ORANGE, [0.18, 0.95, 0.18], [0, 0, 0], { r: 0.08 });
      const lower = group(upper, 0, 0.9, 0);
      box(lower, ORANGE, [0.15, 0.7, 0.15], [0, 0, 0], { r: 0.07 });
      ball(lower, DARK, 0.13, [0, 0.72, 0]);
      return (t, b) => {
        const s = t * (0.45 + b * 1.6);
        crates.forEach((c, i) => {
          const k = (s + i / 3) % 1;
          c.position.x = -1.35 + k * 2.7;
          c.scale.setScalar(Math.min(1, k * 9, (1 - k) * 9) || 0.01);
        });
        arm.rotation.y = Math.sin(s * 6) * 0.7;
        upper.rotation.x = 0.35 + Math.sin(s * 12) * 0.12;
        lower.rotation.x = 1.5 + Math.sin(s * 12) * 0.22;
      };
    }
    case "gsoc": {
      cyl(g, DARK, [0.45, 0.6, 0.25]);
      const globe = group(g, 0, 1.25, 0);
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.85, 1)),
        new THREE.LineBasicMaterial({ color: "#2d5a3d" }),
      );
      globe.add(wire);
      ball(globe, "#8fc19b", 0.52);
      const pos = new THREE.IcosahedronGeometry(0.85, 0).getAttribute("position");
      const seen = new Set<string>();
      for (let i = 0; i < pos.count; i++) {
        const p: [number, number, number] = [pos.getX(i), pos.getY(i), pos.getZ(i)];
        const key = p.map((v) => v.toFixed(2)).join();
        if (seen.has(key)) continue;
        seen.add(key);
        ball(globe, seen.size % 3 ? ORANGE : "#ffd23f", 0.11, p, { glow: 0.3 });
      }
      return (t, b) => {
        globe.rotation.y = t * 0.4 + b * b * 9;
        globe.rotation.x = 0.35;
      };
    }
    case "conversa": {
      // A desk phone whose handset jumps when it rings.
      const base = box(g, "#c43f24", [1.5, 0.45, 1.1], [0, 0, 0], { r: 0.16 });
      base.rotation.x = 0.08;
      const dial = cyl(g, CREAM, [0.36, 0.36, 0.08], [0, 0.42, 0.12]);
      for (let i = 0; i < 10; i++)
        ball(g, DARK, 0.045, [Math.sin(i * 0.63) * 0.26, 0.5, 0.12 + Math.cos(i * 0.63) * 0.26]);
      const set = group(g, 0, 0.62, -0.28);
      box(set, "#a83219", [1.5, 0.17, 0.24], [0, 0.1, 0], { r: 0.08 });
      box(set, "#a83219", [0.36, 0.22, 0.36], [-0.68, 0, 0], { r: 0.1 });
      box(set, "#a83219", [0.36, 0.22, 0.36], [0.68, 0, 0], { r: 0.1 });
      const rings = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(
          new THREE.TorusGeometry(0.5, 0.028, 6, 30, Math.PI),
          mat("#ffd23f", 0.5),
        );
        g.add(m);
        return m;
      });
      return (t, b) => {
        const on = b > 0 || t % 4 < 1.5;
        set.position.y = 0.62 + (on ? Math.abs(Math.sin(t * 26)) * 0.09 : 0);
        set.rotation.z = on ? Math.sin(t * 32) * 0.05 : 0;
        dial.rotation.y = t;
        rings.forEach((r, i) => {
          const k = (t * 1.1 + i / 3) % 1;
          r.visible = on;
          r.position.set(0, 0.95 + k * 0.7, -0.28);
          r.scale.setScalar(0.5 + k);
        });
      };
    }
    case "justexecute": {
      cyl(g, DARK, [0.8, 0.95, 0.16]);
      const ship = group(g, 0, 0.45, 0);
      cyl(ship, CREAM, [0.34, 0.42, 1.1]);
      cyl(ship, ORANGE, [0, 0.34, 0.55], [0, 1.1, 0]);
      const port = ball(ship, "#7db4e8", 0.14, [0, 0.75, 0.33], { glow: 0.3 });
      port.scale.z = 0.4;
      for (let i = 0; i < 3; i++) {
        const fin = group(ship);
        fin.rotation.y = (i * Math.PI * 2) / 3;
        const f = box(fin, "#5a4bb0", [0.07, 0.5, 0.35], [0, -0.05, 0.5]);
        f.rotation.x = -0.2;
      }
      const flame = mesh(new THREE.ConeGeometry(0.24, 0.7, 12), mat("#ffb03f", 1.4), false);
      flame.rotation.x = Math.PI;
      ship.add(flame);
      return (t, b) => {
        const up = Math.sin(b * Math.PI) * 2.4;
        ship.position.y = 0.45 + Math.sin(t * 2) * 0.05 + up;
        ship.rotation.y = t * 0.5;
        flame.position.y = -0.3;
        flame.scale.setScalar(0.4 + b * 0.9 + Math.sin(t * 30) * 0.08);
      };
    }
    case "pagelead": {
      box(g, DARK, [2.5, 1.7, 0.16], [0, 0.15, 0], { r: 0.1 });
      panel(g, [2.34, 1.54], [0, 1, 0.09], (c, w, h) => {
        c.fillStyle = "#fffefa";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#e9e5d8";
        c.fillRect(0, 0, w, 90);
        ["#ff6028", "#ffd23f", "#32975d"].forEach((color, i) => {
          c.fillStyle = color;
          c.beginPath();
          c.arc(52 + i * 48, 45, 15, 0, 7);
          c.fill();
        });
        c.fillStyle = "#191916";
        c.fillRect(60, 150, 420, 50);
        c.fillStyle = "#d6d5cc";
        [240, 290, 340].forEach((y, i) => c.fillRect(60, y, 460 - i * 70, 22));
        c.fillStyle = "#ffc4ad";
        c.fillRect(60, 420, 380, h - 480);
      });
      const chat = [0, 1, 2].map((i) =>
        box(g, i === 1 ? CREAM : ORANGE, [0.85, 0.27, 0.12], [i === 1 ? 0.45 : 0.72, 0.35 + (2 - i) * 0.42, 0.2], { r: 0.1 }),
      );
      return (t, b) =>
        chat.forEach((m, i) => {
          const k = ((t * (1 + b * 3)) % 4) - i * 0.7;
          m.scale.setScalar(Math.max(0.01, Math.min(1, k * 5)));
          m.position.z = 0.22 + b * 0.3;
        });
    }
    case "vouch": {
      box(g, DARK, [2.7, 0.18, 0.7]);
      // Vouch scores six dimensions, so six bars.
      const bars = ["#32975d", "#8fc19b", "#ffd23f", ORANGE, "#5a4bb0", "#7db4e8"].map((c, i) =>
        box(g, c, [0.32, 1, 0.4], [(i - 2.5) * 0.42, 0, 0], { r: 0.06 }),
      );
      const star = group(g, 0, 2, 0);
      const shape = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 0.17 : 0.38;
        const a = (i * Math.PI) / 5;
        shape[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r);
      }
      star.add(
        mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelSize: 0.03, bevelThickness: 0.03 }), mat("#ffd23f", 0.4)),
      );
      return (t, b) => {
        bars.forEach((bar, i) => {
          const h = 0.6 + ((i * 37) % 50) / 60 + Math.sin(t * 1.3 + i) * 0.14 + b * 0.5;
          bar.scale.y = h;
          bar.position.y = 0.18 + h / 2;
        });
        star.rotation.y = t * 1.2 + b * 8;
        star.position.y = 2.15 + Math.sin(t * 2) * 0.08;
      };
    }
  }
}

export function sign(parent: THREE.Object3D, text: string, bg: string, w = 3.6) {
  const m = panel(parent, [w, w * 0.2], [0, 0, 0], (c, cw, ch) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, cw, ch);
    c.fillStyle = CREAM;
    c.font = `700 ${ch * 0.62}px ${FONT}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, cw / 2, ch * 0.54, cw * 0.9);
  });
  return m;
}

export function tree(parent: THREE.Object3D, x: number, z: number, s = 1, kind = 0) {
  const g = group(parent, x, 0, z);
  g.scale.setScalar(s);
  cyl(g, "#7a5236", [0.12, 0.17, 0.9], [0, 0, 0], {}, 8);
  if (kind) {
    [0, 1, 2].forEach((i) => {
      const cone = mesh(new THREE.ConeGeometry(0.95 - i * 0.22, 1.1, 9), mat(i % 2 ? "#4f8a5f" : "#437a53"));
      cone.position.y = 1.3 + i * 0.62;
      g.add(cone);
    });
  } else {
    const leaf = (r: number, px: number, py: number, pz: number, c: string) => {
      const m = mesh(new THREE.IcosahedronGeometry(r, 1), mat(c));
      m.position.set(px, py, pz);
      g.add(m);
    };
    leaf(0.85, 0, 1.6, 0, "#6ba377");
    leaf(0.55, 0.55, 1.35, 0.25, "#7cb488");
    leaf(0.5, -0.45, 1.95, 0.15, "#5b9468");
  }
  return g;
}
