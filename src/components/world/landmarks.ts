import * as THREE from "three";
import { bake, ball, box, cyl, FONT, group, mat, mesh, panel } from "./kit";
import type { Building } from "./places";

type Structure = Record<"north" | "west" | "east" | "front" | "roof" | "g", THREE.Group>;
const ink = "#20283c",
  white = "#fff9e7",
  gold = "#ffbf43",
  red = "#ed5531";
const flows: Record<Building["id"], string[]> = {
  gnani: ["Caller", "Voice agent", "Resolution"],
  "100x": ["Order", "Approval", "Vendor bill"],
  gsoc: ["Select node", "Expand", "Explore links"],
  conversa: ["Test call", "Edit prompt", "Retest"],
  justexecute: ["Idea", "Evidence", "Launch plan"],
  pagelead: ["Website", "Chatbot", "New lead"],
  clippy: ["Nudge", "Approach", "Walkthrough"],
  vouch: ["Review", "6 ratings", "Score"],
};

export function decorate(b: Building, s: Structure) {
  const { trim } = b;
  const roof = group(s.roof, 0, 3.76, 0);
  const front = group(s.front, 0, 0, 3.16);
  const block = (
    g: THREE.Group,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => box(g, color, [w, h, d], [x, y, z], { r: 0 });
  const sides = [-1, 1];
  const ring = (radius: number, color: string, y: number) => {
    const m = mesh(new THREE.TorusGeometry(radius, 0.056, 6, 48), mat(color, 0.16));
    m.position.y = y;
    m.rotation.x = Math.PI / 2;
    roof.add(m);
    return m;
  };
  // Each roof surrounds the kinetic model at its centre.
  switch (b.id) {
    case "gnani": {
      // Sound booth with a pair of speaker stacks and acoustic fins.
      for (const side of sides) {
        const x = side * 2.4;
        block(roof, ink, x, 0, 0, 1.06, 2.2, 1);
        for (const h of [0.62, 1.62]) {
          const cone = cyl(roof, trim, [0.42, 0.42, 0.12], [x, h - 0.06, 0.52]);
          cone.rotation.x = Math.PI / 2;
          ball(roof, ink, 0.21, [x, h, 0.63]);
        }
        for (let i = 0; i < 7; i++) {
          const h = 0.5 + 1.5 * Math.abs(Math.sin(i * 0.8));
          block(front, i % 2 ? ink : trim, side * (1.3 + i * 0.31), 1.46 - h / 2, 0.04, 0.19, h, 0.18);
        }
      }
      break;
    }
    case "100x": {
      // Striped smokestacks, factory loading bays and parcel rollers.
      for (const side of sides) {
        const x = side * 2.35;
        for (let i = 0; i < 5; i++)
          cyl(roof, i % 2 ? white : trim, [0.32, 0.36, 0.52], [x, i * 0.52, -1.65], {}, 12);
        for (let i = 0; i < 7; i++) block(front, i === 6 ? gold : ink, x, 0.1 + i * 0.335, 0, 1.95, 0.31, 0.18);
        for (let i = 0; i < 3; i++)
          block(roof, gold, x - (i % 2) * side * 0.62, Math.floor(i / 2) * 0.6, 1, 0.57, 0.58, 0.6);
      }
      block(roof, ink, 0, 0, 0, 5.9, 0.08, 1.15);
      break;
    }
    case "gsoc": {
      // Observatory ring, meridian arches and satellite dishes.
      ring(1.95, trim, 0.08);
      for (const side of sides) {
        const arc = ring(1.92, trim, 0.06);
        arc.rotation.x = side * 0.46;
        arc.scale.y = 1.56;
        const dish = group(roof, side * 2.55, 0.83, 0.85);
        cyl(roof, ink, [0.09, 0.24, 0.88], [side * 2.55, 0, 0.85]);
        dish.rotation.z = -side * 0.64;
        cyl(dish, white, [0.7, 0.2, 0.39]);
        cyl(dish, ink, [0.04, 0.04, 0.8]);
        ball(dish, gold, 0.11, [0, 0.85, 0]);
        for (let i = 0; i < 3; i++) block(front, trim, side * (1.42 + i * 0.72), 0, 0, 0.1, 2.38, 0.18);
      }
      break;
    }
    case "conversa": {
      // Two language booths with illuminated call status lights.
      for (const side of sides) {
        const x = side * 2.2;
        block(front, trim, x, 0, 0, 2.08, 2.55, 0.19);
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 2; j++)
            block(front, "#a9d3de", x + (j - 0.5) * 0.85, 0.25 + i * 0.7, 0.12, 0.74, 0.6, 0.1);
        cyl(roof, trim, [0.96, 0.96, 0.24], [x, 0, 0]);
        const bubble = group(roof, x, 1, 0);
        box(bubble, side === 1 ? trim : ink, [1.83, 1.23, 0.55], [0, -0.61, 0], { r: 0.23 });
        block(bubble, side === 1 ? trim : ink, -side * 0.42, -0.82, 0, 0.38, 0.4, 0.3).rotation.z = 0.5;
        panel(
          bubble,
          [1.36, 0.68],
          [0, 0, 0.29],
          (c, w, h) => {
            c.fillStyle = white;
            c.font = "800 380px " + FONT;
            c.textAlign = "center";
            c.fillText(side === 1 ? "EN" : "HI", w / 2, h * 0.76);
          },
          true,
        );
      }
      break;
    }
    case "justexecute": {
      // Launch gantry, pad markings and runway lights.
      for (const side of sides) {
        const x = side * 2.55;
        for (const off of sides) block(roof, trim, x + off * 0.32, 0, -0.84, 0.13, 2.94, 0.3);
        for (let i = 0; i < 4; i++)
          block(roof, trim, x, 0.28 + i * 0.67, -0.84, 0.97, 0.1, 0.2).rotation.z = i % 2 ? 0.77 : -0.77;
        block(roof, red, x - side * 0.45, 2.94, -0.84, 1.83, 0.18, 0.37);
        ball(roof, gold, 0.15, [x, 3.23, -0.84], { glow: 1 });
        for (let i = 0; i < 5; i++)
          block(front, i % 2 ? gold : trim, side * 1.15, 0.1 + i * 0.45, 0, 0.35, 0.45, 0.24);
      }
      ring(1.75, white, 0.07);
      ring(1.48, trim, 0.07);
      break;
    }
    case "pagelead": {
      // Shop awning and two large speech bubbles.
      for (let i = 0; i < 17; i++) {
        const color = i % 2 ? white : trim;
        block(front, color, (i - 8) * 0.395, 2.18, 0.37, 0.398, 0.15, 1.04).rotation.x = 0.28;
        block(front, color, (i - 8) * 0.395, 1.89, 0.85, 0.398, 0.26, 0.1);
      }
      for (const side of sides) {
        const x = side * 2.23;
        box(roof, side < 0 ? trim : ink, [1.7, 1, 0.61], [x, side < 0 ? 1.1 : 0.55, 0], { r: 0.25 });
        for (const dx of [-0.39, 0, 0.39]) ball(roof, white, 0.104, [x + dx, side < 0 ? 1.6 : 1.05, 0.31]);
        block(front, trim, x, 0.56, 0.16, 1.84, 0.14, 0.54);
      }
      break;
    }
    case "clippy": {
      // Open notebook, ruled pages, bookmark and pencil.
      for (const side of sides) {
        const leaf = group(roof, side * 1.38, 0.22, 0);
        leaf.rotation.z = side * 0.12;
        block(leaf, trim, 0, -0.16, 0, 2.85, 0.18, 4.14);
        block(leaf, white, 0, 0, 0, 2.72, 0.24, 3.94);
        for (let i = 0; i < 6; i++) block(leaf, "#87baca", 0, 0.25, -1.4 + 0.49 * i, 2.04, 0.014, 0.045);
        for (let i = 0; i < 5; i++)
          block(
            front,
            [trim, red, gold, ink, trim][i],
            side * (1.34 + i * 0.42),
            0.12,
            0,
            0.36,
            1.65 + (i % 3) * 0.28,
            0.23,
          );
      }
      block(roof, red, 0.34, 0.45, 1.6, 0.32, 0.04, 1.58);
      const pen = group(roof, 2.64, 0.93, 0);
      pen.rotation.x = Math.PI / 2;
      pen.rotation.y = -0.22;
      cyl(pen, gold, [0.15, 0.15, 3.3], [0, -1.65, 0], {}, 6);
      cyl(pen, ink, [0, 0.15, 0.46], [0, 1.65, 0], {}, 6);
      break;
    }
    case "vouch": {
      // Hall of reviews with columns, award ribbons and a tiered podium.
      for (const side of sides) {
        for (const dx of [1.22, 3.05]) {
          cyl(front, white, [0.17, 0.23, 2.5], [dx * side, 0, 0.14], {}, 12);
          for (const y of [0, 2.37]) block(front, gold, dx * side, y, 0.14, 0.57, 0.18, 0.57);
        }
        block(roof, trim, side * 2.38, 0, 0, 1.3, 0.48, 1.3);
        for (const dx of sides)
          block(roof, red, side * 2.38 + dx * 0.17, 0.51, 0, 0.26, 0.9, 0.12).rotation.z = dx * 0.28;
        cyl(roof, gold, [0.56, 0.56, 0.2], [side * 2.38, 1.37, 0]).rotation.x = Math.PI / 2;
      }
      block(front, trim, 0, 3.08, 0, 6.93, 0.18, 0.82);
    }
  }
  // Give each side a readable purpose, including when viewed from behind.
  const display = panel(
    s.north,
    [5.8, 1.85],
    [0, 1.98, -3.12],
    (c, w, h) => {
      c.fillStyle = ink;
      c.fillRect(0, 0, w, h);
      c.fillStyle = white;
      c.textAlign = "center";
      c.font = "750 85px " + FONT;
      c.fillText(b.theme, w / 2, 118, w - 70);
      c.fillStyle = b.wall;
      c.font = "600 49px " + FONT;
      c.fillText(flows[b.id].join("  →  "), w / 2, 240, w - 66);
    },
    true,
  );
  display.rotation.y = Math.PI;
  const inside = display.clone();
  inside.rotation.y = 0;
  inside.position.set(0, 2.53, -2.87);
  inside.scale.setScalar(0.75);
  s.north.add(inside);
  const sidePanel = display.clone();
  sidePanel.rotation.y = -Math.PI / 2;
  sidePanel.position.set(-3.62, 1.96, 0);
  sidePanel.scale.setScalar(0.84);
  s.west.add(sidePanel);
  for (const x of sides) block(s.east, trim, 3.62, 0, x * 2.7, 0.14, 3.4, 0.25);
  block(s.east, trim, 3.62, 2.37, 0, 0.15, 0.22, 5.7);
  for (const part of [roof, front]) bake(part, true);
}
