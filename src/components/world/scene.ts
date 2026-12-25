import * as THREE from "three";
import { FONT, bake, ball, box, clearMats, cyl, ease, group, mat, mesh, panel } from "./kit";
import { Nav } from "./nav";
import { FOOT, HOUSE, LAND, buildings, type PlaceId } from "./places";
import { decorate } from "./landmarks";
import { sign, signature, tree, type Tick } from "./props";

const FACTS: Record<string, [string, string]> = {
  gnani: ["2nd place", "Agent Hackathon, among FDEs"],
  "100x": ["80% less", "manual testing effort"],
  gsoc: ["IYP Browser", "Exploring a Neo4j graph"],
  conversa: ["77% → 86%", "pass rate, 880 simulated calls"],
  justexecute: ["1 sentence in", "90-day plan out"],
  pagelead: ["Paste a URL", "get a lead-gen chatbot"],
  clippy: ["3 hint levels", "from nudge to walkthrough"],
  vouch: ["0 to 100", "one score, six dimensions"],
};

export type Shell = {
  id: PlaceId;
  x: number;
  z: number;
  w: number;
  d: number;
  /** Height the camera must clear to pass over the building and whatever stands on its roof. */
  top: number;
  open: number;
  /** Lowers the walls facing the camera, for whenever the building is open. */
  face: (camera: THREE.Vector3, dt: number) => void;
  /** Whether the building stands between the camera and a point. */
  hides: (camera: THREE.Vector3, point: THREE.Vector3) => boolean;
  poke: () => void;
  tick: (t: number, dt: number, open: boolean, near: boolean) => void;
};

/** Walls, door and roof. Each wall can drop independently as the camera orbits. */
function shell(
  scene: THREE.Scene,
  nav: Nav,
  glass: THREE.Material,
  o: {
    id: PlaceId;
    x: number;
    z: number;
    w: number;
    d: number;
    h: number;
    wall: string;
    trim: string;
    floor: string;
    door: "south" | "east";
  },
) {
  const g = group(scene, o.x, 0, o.z);
  g.userData.act = o.id;
  const { w, d, h } = o;
  const T = 0.18;
  const floor = box(g, o.floor, [w, 0.05, d], [0, 0, 0], { r: 0, shadow: false });
  floor.userData.floor = true;
  const north = group(g),
    west = group(g),
    east = group(g),
    front = group(g);
  box(north, o.wall, [w, h, T], [0, 0, -d / 2], { r: 0.02 });
  box(west, o.wall, [T, h, d], [-w / 2, 0, 0], { r: 0.02 });
  nav.block(o.x, o.z - d / 2, w, T);
  nav.block(o.x - w / 2, o.z, T, d);

  const cut = o.door === "south" ? front : east;
  const GAP = 1.7;
  const south = o.door === "south";
  const span = south ? w : d;
  const at = south ? 0 : 1.5;
  // The wall holding the door is two pieces plus a lintel.
  for (const [from, to] of [
    [-span / 2, at - GAP / 2],
    [at + GAP / 2, span / 2],
  ]) {
    const len = to - from;
    const mid = (from + to) / 2;
    if (south) {
      box(cut, o.wall, [len, h, T], [mid, 0, d / 2], { r: 0.02 });
      nav.block(o.x + mid, o.z + d / 2, len, T);
    } else {
      box(cut, o.wall, [T, h, len], [w / 2, 0, mid], { r: 0.02 });
      nav.block(o.x + w / 2, o.z + mid, T, len);
    }
  }
  if (south) {
    box(cut, o.wall, [GAP, h - 2.2, T], [0, 2.2, d / 2], { r: 0.02 });
    box(east, o.wall, [T, h, d], [w / 2, 0, 0], { r: 0.02 });
    nav.block(o.x + w / 2, o.z, T, d);
  } else {
    box(cut, o.wall, [T, h - 2.2, GAP], [w / 2, 2.2, at], { r: 0.02 });
    box(front, o.wall, [w, h, T], [0, 0, d / 2], { r: 0.02 });
    nav.block(o.x, o.z + d / 2, w, T);
  }
  // Windows on the two walls the camera sees from outside.
  const pane = (x: number, z: number, side: boolean) => {
    const face = side ? east : front;
    const frame = box(face, "#fffefa", side ? [0.1, 1.1, 1.3] : [1.3, 1.1, 0.1], [x, 0.95, z]);
    const m = mesh(new THREE.BoxGeometry(side ? 0.12 : 1.1, 0.9, side ? 1.1 : 0.12), glass, false);
    m.position.copy(frame.position);
    face.add(m);
  };
  if (south) {
    pane(-w / 2 + 1.35, d / 2 + 0.08, false);
    pane(w / 2 - 1.35, d / 2 + 0.08, false);
    pane(w / 2 + 0.08, -1.2, true);
    pane(w / 2 + 0.08, 1.2, true);
  } else {
    pane(-2, d / 2 + 0.08, false);
    pane(1.4, d / 2 + 0.08, false);
    pane(w / 2 + 0.08, -1.4, true);
  }

  const hinge = south ? group(cut, -GAP / 2, 0, d / 2) : group(cut, w / 2, 0, at + GAP / 2);
  if (!south) hinge.rotation.y = Math.PI / 2;
  const leaf = group(hinge);
  box(leaf, o.trim, [GAP, 2.15, 0.09], [GAP / 2, 0.03, 0]);
  ball(leaf, "#ffd23f", 0.06, [GAP - 0.2, 1.05, 0.09]);

  const roof = group(g);
  box(roof, o.trim, [w + 0.5, 0.24, d + 0.5], [0, h, 0], { r: 0.08 });
  box(roof, o.wall, [w - 0.3, 0.12, d - 0.3], [0, h + 0.24, 0]);

  [front, east].forEach((wall) => bake(wall));
  bake(leaf);
  bake(roof);
  const state = { open: 0, door: 0 };
  // Roof models count too: they can cover the avatar as well as the walls can.
  const top = south ? 8.5 : h + 2;
  const bounds = new THREE.Box3(
    new THREE.Vector3(o.x - w / 2 - 0.3, 0, o.z - d / 2 - 0.3),
    new THREE.Vector3(o.x + w / 2 + 0.3, top, o.z + d / 2 + 0.3),
  );
  const lowered = { front: 0, north: 0, east: 0, west: 0 };
  const sight = new THREE.Ray(),
    hit = new THREE.Vector3();
  return {
    g,
    cut,
    north,
    west,
    east,
    front,
    top,
    face(camera: THREE.Vector3, dt: number) {
      const drop = (wall: THREE.Group, side: keyof typeof lowered, facing: boolean) => {
        lowered[side] = ease(lowered[side], facing ? 1 : 0, 9, dt);
        wall.scale.y = 1 - state.open * lowered[side] * 0.94;
      };
      drop(front, "front", camera.z > o.z + d / 2);
      drop(north, "north", camera.z < o.z - d / 2);
      drop(east, "east", camera.x > o.x + w / 2);
      drop(west, "west", camera.x < o.x - w / 2);
    },
    hides(camera: THREE.Vector3, point: THREE.Vector3) {
      sight.origin.copy(point);
      sight.direction.subVectors(camera, point).normalize();
      return !!sight.intersectBox(bounds, hit) && hit.distanceToSquared(point) < camera.distanceToSquared(point);
    },
    roof,
    state,
    animate(dt: number, open: boolean, near: boolean) {
      state.open = ease(state.open, open ? 1 : 0, open ? 5 : 3.5, dt);
      state.door = ease(state.door, near ? 1 : 0, 7, dt);

      roof.position.y = state.open * 3.5;
      roof.scale.setScalar(Math.max(0.001, 1 - state.open));
      roof.visible = state.open < 0.9;
      leaf.rotation.y = -state.door * 1.75;
    },
  };
}

export function buildScene(night: () => boolean) {
  const scene = new THREE.Scene();
  const nav = new Nav();
  const glass = new THREE.MeshStandardMaterial({
    color: "#a9cde0",
    roughness: 0.3,
    emissive: "#ffcf7a",
    emissiveIntensity: 0,
  });
  const bulb = new THREE.MeshStandardMaterial({ color: "#fff3cf", emissive: "#ffd98a", emissiveIntensity: 0.2 });

  // Lights
  const sky = new THREE.HemisphereLight("#ffffff", "#c9bfa0", 1.7);
  const sun = new THREE.DirectionalLight("#fff1d6", 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.camera.far = 120;
  scene.add(sky, sun, sun.target);

  // Land and sea
  const cx = (LAND.x0 + LAND.x1) / 2;
  const cz = (LAND.z0 + LAND.z1) / 2;
  const lw = LAND.x1 - LAND.x0;
  const ld = LAND.z1 - LAND.z0;
  const slab = (color: string, grow: number, y: number, h: number) =>
    box(scene, color, [lw + grow, h, ld + grow], [cx, y - h, cz], { r: h / 2.2 });
  slab("#a9cb8f", 0, 0, 1.2);
  slab("#ead9b0", 2.4, -0.5, 1);
  const sea = mesh(new THREE.PlaneGeometry(500, 500), mat("#8fc4cf"), false);
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(cx, -0.95, cz);
  scene.add(sea);

  // Roads: two streets joined by two cross streets
  const road = (x: number, z: number, w: number, d: number) =>
    box(scene, "#eee5cf", [w, 0.03, d], [x, 0, z], { r: 0, shadow: false });
  road(25, 5, 36, 2.4);
  road(20, 19, 44, 2.4);
  road(7, 10.4, 2.4, 19.6);
  road(41, 12, 2.4, 16.4);
  road(5.4, 1.5, 3.4, 1.7);
  for (const b of buildings) road(b.x, b.z + 3.6, 1.7, 1.2);
  for (let x = 10; x < 40; x += 1.6)
    for (const z of [5, 19]) box(scene, "#d8ccb0", [0.7, 0.01, 0.09], [x, 0.031, z], { r: 0, shadow: false });

  // Work and product buildings
  const shells: Shell[] = buildings.map((b) => {
    const s = shell(scene, nav, glass, { ...b, ...FOOT, floor: "#e9dfc8", door: "south" });
    decorate(b, s);
    const board = sign(s.cut, b.name, b.trim, 3.2);
    board.position.set(0, 2.78, FOOT.d / 2 + 0.11);

    const top = group(s.roof, 0, FOOT.h + 0.36, 0);
    top.scale.setScalar(1.15);
    const onRoof = signature(b.id, top);
    const inside = group(s.g, 0, 0.05, -1.75);
    inside.scale.setScalar(0.95);
    const indoors = signature(b.id, inside);
    nav.block(b.x, b.z - 1.75, 3.1, 1.3);
    const [big, small] = FACTS[b.id];
    const poster = panel(s.west, [2.3, 1.15], [0, 0, 0], (c, w, h) => {
      c.fillStyle = b.trim;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#fffefa";
      c.textAlign = "center";
      c.font = `750 ${h * 0.27}px ${FONT}`;
      c.fillText(big, w / 2, h * 0.48, w * 0.88);
      c.font = `500 ${h * 0.12}px ${FONT}`;
      c.fillText(small, w / 2, h * 0.73, w * 0.88);
    });
    poster.rotation.y = Math.PI / 2;
    poster.position.set(-FOOT.w / 2 + 0.11, 1.9, 0.6);
    // Furniture: a bench of screens and a plant.
    box(s.g, "#c49a6c", [0.8, 0.08, 2.2], [2.8, 0.7, 0.4]);
    for (const z of [-0.5, 1.3]) box(s.g, "#23231f", [0.06, 0.7, 0.06], [2.8, 0, z]);
    for (const z of [-0.1, 0.9]) {
      box(s.g, "#23231f", [0.07, 0.42, 0.7], [2.95, 0.88, z]);
      box(s.g, b.trim, [0.02, 0.34, 0.6], [2.9, 0.92, z], { glow: 0.6 });
    }
    nav.block(b.x + 2.8, b.z + 0.4, 0.8, 2.2);
    cyl(s.g, "#ff6028", [0.24, 0.18, 0.4], [-2.9, 0.05, 2.2]);
    ball(s.g, "#5b9468", 0.4, [-2.9, 0.75, 2.2]);
    nav.block(b.x - 2.9, b.z + 2.2, 0.5, 0.5);

    bake(s.g);

    let boost = 0;
    return {
      face: s.face,
      hides: s.hides,
      top: s.top,
      id: b.id,
      x: b.x,
      z: b.z,
      w: FOOT.w,
      d: FOOT.d,
      get open() {
        return s.state.open;
      },
      poke: () => (boost = 1),
      tick(t, dt, open, near) {
        boost = Math.max(0, boost - dt * 0.55);
        s.animate(dt, open, near);
        (onRoof as Tick)(t, boost);
        if (s.state.open > 0.02) indoors(t, boost);
      },
    };
  });

  // Ronit's house
  const h = shell(scene, nav, glass, {
    id: "home",
    x: 0,
    z: 0,
    ...HOUSE,
    wall: "#fbf4e4",
    trim: "#ff6028",
    floor: "#d9b48a",
    door: "east",
  });
  const plate = sign(h.cut, "Ronit’s room", "#191916", 2.6);
  plate.rotation.y = Math.PI / 2;
  plate.position.set(HOUSE.w / 2 + 0.11, 2.6, 1.5);
  box(h.roof, "#b5400f", [0.7, 1.1, 0.7], [-2.4, HOUSE.h + 0.2, -1.5]);
  sign(h.roof, "Start here", "#191916", 3).position.set(0, HOUSE.h + 0.75, HOUSE.d / 2 - 0.4);
  shells.unshift({
    face: h.face,
    hides: h.hides,
    top: h.top,
    id: "home",
    x: 0,
    z: 0,
    w: HOUSE.w,
    d: HOUSE.d,
    get open() {
      return h.state.open;
    },
    poke: () => {},
    tick: (_t, dt, open, near) => h.animate(dt, open, near),
  });
  for (let i = 0; i < 9; i++)
    box(h.g, "#c9a074", [HOUSE.w - 0.2, 0.004, 0.03], [0, 0.05, -3 + i * 0.75], { r: 0, shadow: false });

  // Greenery, lamps, benches
  const trees: [number, number, number, number][] = [
    [-6.4, -6, 1.3, 1],
    [-6.6, -1.5, 1.1, 0],
    [-6.3, 4.6, 1.2, 1],
    [-2, -6.3, 1.2, 0],
    [3.5, -6.4, 1.1, 1],
    [8.2, -5.6, 1.4, 0],
    [19, -5.6, 1.2, 1],
    [19, 0.6, 0.8, 0],
    [29, 0.6, 0.8, 0],
    [29, -5.8, 1.3, 0],
    [39.6, -5, 1.4, 1],
    [44, -6, 1.2, 0],
    [43.4, 9, 1.1, 1],
    [43, 17, 1.2, 0],
    [-6, 11, 1.2, 0],
    [-6.2, 17, 1.1, 1],
    [19, 14.4, 0.85, 0],
    [29, 14.4, 0.85, 0],
    [38.4, 11, 0.9, 1],
    [10, 23, 0.9, 1],
    [26.5, 23.2, 0.9, 0],
    [37, 23, 1, 1],
    [-4, 22.8, 0.9, 0],
  ];
  const forest = group(scene);
  trees.forEach(([x, z, s, k]) => {
    tree(forest, x, z, s, k);
    nav.block(x, z, 0.5, 0.5);
  });
  for (const [x, z] of [
    [9.2, 6.8],
    [19, 6.8],
    [29, 6.8],
    [38.8, 6.8],
    [9.2, 17.2],
    [19, 17.2],
    [29, 17.2],
    [38.8, 17.2],
  ]) {
    cyl(scene, "#23231f", [0.05, 0.08, 2.7], [x, 0, z], {}, 8);
    const head = mesh(new THREE.SphereGeometry(0.2, 14, 10), bulb, false);
    head.position.set(x, 2.8, z);
    scene.add(head);
    nav.block(x, z, 0.2, 0.2);
  }
  for (const [x, z] of [
    [14, 22],
    [32, 22],
    [24, 8.2],
  ]) {
    box(scene, "#c49a6c", [1.8, 0.1, 0.5], [x, 0.42, z]);
    box(scene, "#c49a6c", [1.8, 0.4, 0.08], [x, 0.55, z + 0.24]);
    for (const s of [-0.7, 0.7]) box(scene, "#23231f", [0.08, 0.42, 0.4], [x + s, 0, z]);
    nav.block(x, z, 1.8, 0.6);
  }
  bake(forest, true);
  // Pond
  const pond = cyl(scene, "#8fc4cf", [2, 2, 0.04], [20, 0, 22.7], { shadow: false }, 32);
  pond.scale.z = 0.62;
  nav.block(20, 22.7, 3.6, 2.2);
  for (let i = 0; i < 46; i++) {
    const x = LAND.x0 + 1.4 + ((i * 7.31) % (lw - 3));
    const z = [7.4, 8.6, 21.2, 23.8, -6.9, 9][i % 6] + Math.sin(i * 9) * 0.3;
    if (Math.abs(x - 7) < 1.8 || Math.abs(x - 41) < 1.8 || !nav.free(x, z)) continue;
    ball(scene, ["#ff6028", "#fffefa", "#cbc2f6", "#ffd23f"][i % 4], 0.09, [x, 0.13, z], { shadow: false });
  }

  // Post box: contact
  const post = group(scene, 9.4, 0, 2.6);
  post.userData.act = "mail";
  cyl(post, "#23231f", [0.42, 0.46, 0.14]);
  cyl(post, "#d9381e", [0.36, 0.36, 1.25], [0, 0.14, 0]);
  cyl(post, "#d9381e", [0.12, 0.43, 0.26], [0, 1.39, 0]);
  box(post, "#191916", [0.4, 0.06, 0.06], [0, 1.12, 0.34]);
  panel(post, [0.46, 0.22], [0, 0.85, 0.37], (c, w, hh) => {
    c.fillStyle = "#fffefa";
    c.fillRect(0, 0, w, hh);
    c.fillStyle = "#191916";
    c.font = `700 ${hh * 0.5}px ${FONT}`;
    c.textAlign = "center";
    c.fillText("Email me", w / 2, hh * 0.68, w * 0.86);
  });
  nav.block(9.4, 2.6, 0.8, 0.8);

  // Phone booth: Ronit's AI voice agent
  const booth = group(scene, 4.2, 0, 7);
  booth.userData.act = "phone";
  const P = "#ff6028";
  box(booth, "#23231f", [1.3, 0.12, 1.3]);
  for (const sx of [-0.58, 0.58]) for (const sz of [-0.58, 0.58]) box(booth, P, [0.12, 2.3, 0.12], [sx, 0.1, sz]);
  box(booth, P, [1.4, 0.34, 1.4], [0, 2.36, 0], { r: 0.1 });
  box(booth, P, [1.2, 2.2, 0.06], [0, 0.12, -0.56]);
  for (const y of [0.12, 0.9, 1.65]) box(booth, P, [0.05, 0.08, 1.1], [0.58, y, 0]);
  box(booth, "#23231f", [0.5, 0.7, 0.16], [0, 1.05, -0.45]);
  box(booth, "#fffefa", [0.26, 0.26, 0.03], [0.08, 1.12, -0.36]);
  const handset = box(booth, "#fffefa", [0.1, 0.46, 0.12], [-0.17, 1.17, -0.33], { r: 0.045 });
  const callSign = sign(booth, "Call my AI", "#191916", 1.3);
  callSign.position.set(0, 2.53, 0.712);
  const lit = mesh(new THREE.SphereGeometry(0.1, 12, 8), bulb, false);
  lit.position.set(0, 2.3, 0);
  booth.add(lit);
  bake(booth, false, [handset]);
  nav.block(4.2, 7, 1.3, 1.3);

  // Clouds drift above the map
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const c = group(scene, i * 13 - 12, 11 + (i % 3), -11 - (i % 2) * 5);
    [0, 1, 2].forEach((k) =>
      ball(c, "#ffffff", [1.1, 1.5, 0.9][k], [k * 1.3 - 1.3, k === 1 ? 0.3 : 0, 0], { shadow: false }),
    );
    c.scale.y = 0.6;
    return c;
  });
  const puff = clouds.map(() => 1);

  clouds.forEach((c) => bake(c));
  bake(post);
  bake(scene);

  let dark = -1;
  return {
    scene,
    nav,
    shells,
    house: h,
    sun,
    tick(t: number, dt: number, camera: THREE.Vector3) {
      const goal = night() ? 1 : 0;
      dark = dark < 0 ? goal : ease(dark, goal, 3, dt);
      sky.intensity = 1.7 - dark * 0.95;
      sky.color.set("#ffffff").lerp(new THREE.Color("#7f8fd6"), dark);
      sun.intensity = 2.6 - dark * 2;
      sun.color.set("#fff1d6").lerp(new THREE.Color("#9fb0ff"), dark);
      glass.emissiveIntensity = dark * 1.3;
      bulb.emissiveIntensity = 0.2 + dark * 2.4;
      scene.background = new THREE.Color("#bfe0e4").lerp(new THREE.Color("#161a2c"), dark);
      // Rings every few seconds to be noticed.
      handset.rotation.z = t % 5 < 1.1 ? Math.sin(t * 38) * 0.16 : 0;
      clouds.forEach((c, i) => {
        c.position.x += dt * (0.25 + (i % 3) * 0.1);
        if (c.position.x > 62) c.position.x = -24;
        // Seen from the north, a cloud would drift right across the buildings.
        puff[i] = ease(puff[i], camera.z < c.position.z + 6 ? 0 : 1, 4, dt);
        c.visible = puff[i] > 0.02;
        c.scale.set(puff[i], puff[i] * 0.6, puff[i]);
      });
      return dark;
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of [m.material].flat()) {
          (x as THREE.MeshStandardMaterial)?.map?.dispose();
          x?.dispose();
        }
      });
      clearMats();
    },
  };
}
