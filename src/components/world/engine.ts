import * as THREE from "three";
import { Avatar } from "./avatar";
import { ball, box, ease, group } from "./kit";
import type { Pt } from "./nav";
import {
  DESK_STAND,
  LAND,
  buildings,
  type PlaceId,
  type Target,
} from "./places";
import { DESK, buildRoom } from "./room";
import { buildScene } from "./scene";

export type Zone = PlaceId | "street";

export type Events = {
  zone: (z: Zone) => void;
  /** The avatar arrived somewhere that has something to show. */
  open: (id: Target) => void;
  close: () => void;
  say: (text: string) => void;
  desk: (cm: number) => void;
  walking: (yes: boolean) => void;
  map: (on: boolean) => void;
};

type View = "follow" | "map" | "screen";

const FOV = 35;
const YAW = 0.5;
const DUCK = [
  "Quack. Have you read the actual error message?",
  "Quack. Check the logs for that exact turn.",
  "Quack. Can you reproduce it?",
  "Quack. Listen to the recording, not the transcript.",
];
const MOVES: Record<string, [number, number]> = {
  arrowup: [0, -1],
  w: [0, -1],
  arrowdown: [0, 1],
  s: [0, 1],
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
};

export type Engine = ReturnType<typeof createEngine>;

/** Runs the 3D world inside `host`. Labels and the bubble are HTML the engine only positions. */
export function createEngine(
  host: HTMLElement,
  html: {
    labels: Map<string, HTMLElement>;
    bubble: HTMLElement;
    tip: HTMLElement;
  },
  on: Events,
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.6 : 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.86;
  const canvas = renderer.domElement;
  host.appendChild(canvas);

  const world = buildScene(() => document.documentElement.dataset.theme === "dark");
  const { scene, nav, shells, sun } = world;
  const room = buildRoom(world.house.g, nav);
  const me = new Avatar();
  scene.add(me.root);
  const pos = me.root.position;
  pos.set(0.9, 0, 0.7);
  const follow = new THREE.PointLight("#ffd9a0", 0, 14, 1.4);
  scene.add(follow);

  // The rubber duck comes along.
  const duck = group(scene, 1.9, 0, 1.4);
  duck.userData.act = "duck";
  ball(duck, "#ffd23f", 0.17, [0, 0.17, 0]).scale.z = 1.25;
  ball(duck, "#ffd23f", 0.12, [0, 0.37, 0.1]);
  box(duck, "#ff6028", [0.09, 0.04, 0.1], [0, 0.33, 0.23], { r: 0.015 });
  for (const s of [-1, 1]) ball(duck, "#191916", 0.018, [s * 0.06, 0.41, 0.2]);
  let hop = 0;
  let quacks = 0;

  // A ring marks where you clicked.
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.22, 0.32, 28),
    new THREE.MeshBasicMaterial({ color: "#ff6028", transparent: true, opacity: 0 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.08;
  scene.add(ring);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 500);
  const look = new THREE.Vector3();
  let view: View = calm ? "follow" : "map";
  let yaw = 0;
  let yawGoal = 0;
  let panelOpen = false;
  let shift = 0;
  let height = 74;
  let atDesk = false;
  let path: Pt[] = [];
  let arrive: (() => void) | null = null;
  let pace = 3.4;
  let zone: Zone = "home";
  let job = 0;
  let poked = 0;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const keys = new Set<string>();
  const v = new THREE.Vector3();

  const place = (id: string) => shells.find((s) => s.id === id)!;

  /** Runs later, unless the visitor has sent the avatar somewhere else by then. */
  function later(ms: number, fn: () => void) {
    const mine = job;
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (mine === job) fn();
    }, ms);
    timers.add(timer);
  }

  function setView(next: View) {
    if (next === view) return;
    view = next;
    on.map(next === "map");
  }

  function interrupt() {
    job++;
    on.walking(false);
    path = [];
    arrive = null;
    if (panelOpen) {
      panelOpen = false;
      on.close();
    }
    if (atDesk || me.pose !== "stand") {
      if (me.pose === "lie") pos.set(-1.1, 0, 1.2);
      else pos.z = -1.05;
      atDesk = false;
      me.pose = "stand";
      me.typing = 0;
    }
  }

  function walk(to: Pt, then?: () => void) {
    interrupt();
    setView("follow");
    path = nav.path(pos, to);
    let length = 0;
    let from: Pt = pos;
    for (const p of path) {
      length += Math.hypot(p.x - from.x, p.z - from.z);
      from = p;
    }
    // Long walks speed up so nobody waits more than a few seconds.
    pace = length > 8 ? Math.min(14, Math.max(8.5, length / 3.6)) : 3.4;
    arrive = then ?? null;
    if (!path.length || calm) finishWalk();
    else on.walking(true);
  }

  function finishWalk() {
    const end = path.at(-1);
    if (end) pos.set(end.x, pos.y, end.z);
    path = [];
    me.speed = 0;
    on.walking(false);
    const done = arrive;
    arrive = null;
    done?.();
  }

  function show(id: Target) {
    panelOpen = true;
    on.open(id);
  }

  function go(id: Target) {
    const inside = buildings.find((b) => b.id === id);
    if (inside) {
      walk({ x: inside.x - 0.9, z: inside.z + 1 }, () => {
        me.heading = YAW;
        me.greet();
        place(id).poke();
        later(450, () => show(id));
      });
      return;
    }
    switch (id) {
      case "home":
        return walk({ x: 0.9, z: 0.7 }, () => (me.heading = YAW));
      case "desk":
        return walk({ x: DESK.x - 0.2, z: -1.2 }, () => {
          atDesk = true;
          me.heading = Math.PI;
          later(calm ? 0 : 750, () => {
            setView("screen");
            later(calm ? 0 : 1250, () => show("desk"));
          });
        });
      case "shelf":
        return walk({ x: -2.75, z: -1.4 }, () => {
          me.heading = -Math.PI / 2;
          later(500, () => show("shelf"));
        });
      case "mail":
        return walk({ x: 9.4, z: 3.7 }, () => {
          me.heading = Math.PI;
          later(400, () => show("mail"));
        });
      case "phone":
        return walk({ x: 4.2, z: 8.2 }, () => {
          me.heading = Math.PI;
          later(400, () => show("phone"));
        });
      case "bed":
        return walk({ x: -1.2, z: 1.1 }, () => {
          me.pose = "lie";
          pos.set(-2.1, 0, 2.1);
          me.heading = Math.PI / 2;
          on.say("Five minutes. Then back to the logs. Zzz…");
        });
      case "coffee":
        return walk({ x: 2.4, z: -2 }, () => {
          me.heading = YAW;
          me.drink();
          on.say("Coffee first, then one more bug.");
        });
      case "lamp":
        room.toggleLamp();
        return on.say(room.lamp ? "Lamp on." : "Lamp off.");
      case "duck":
        hop = 1;
        return on.say(DUCK[quacks++ % DUCK.length]);
    }
  }

  function setDesk(cm: number) {
    height = cm;
  }

  /* ---------- input ---------- */
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let down: { x: number; y: number; yaw: number; moved: boolean } | null = null;

  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      camera,
    );
  }
  function pick(e: PointerEvent): { act?: Target; at?: Pt } {
    aim(e);
    for (const hit of ray.intersectObjects(scene.children, true)) {
      let o: THREE.Object3D | null = hit.object;
      if (o === ring || o instanceof THREE.LineSegments) continue;
      while (o && !o.userData.act) o = o.parent;
      const act = o?.userData.act as string | undefined;
      if (act && act !== zone) return { act: act as Target };
      // Poking the building you are standing in excites its machine instead.
      if (act && act !== "home" && !hit.object.userData.floor && hit.point.y > 0.2) place(act).poke();
      break;
    }
    const p = ray.ray.intersectPlane(ground, v);
    return p ? { at: { x: p.x, z: p.z } } : {};
  }

  const NAMES: Record<string, string> = {
    home: "Ronit’s room",
    desk: "Open the laptop: projects",
    shelf: "About me and skills",
    mail: "Get in touch",
    phone: "Call my AI voice agent",
    bed: "Take a nap",
    coffee: "Drink a coffee",
    lamp: "Lamp",
    duck: "Ask the duck",
    ...Object.fromEntries(buildings.map((b) => [b.id, "Walk into " + b.name])),
  };

  function overMe(e: PointerEvent) {
    aim(e);
    return ray.intersectObject(me.root, true).length > 0;
  }

  function onDown(e: PointerEvent) {
    down = { x: e.clientX, y: e.clientY, yaw: yawGoal, moved: false };
  }
  let hovered = 0;
  function onMove(e: PointerEvent) {
    if (down) {
      const dx = e.clientX - down.x;
      if (Math.hypot(dx, e.clientY - down.y) > 7) down.moved = true;
      if (down.moved) yawGoal = Math.max(-0.45, Math.min(0.6, down.yaw - dx * 0.004));
      html.tip.hidden = true;
      return;
    }
    // Raycasting on every pixel of movement is wasted work.
    if (e.pointerType !== "mouse" || e.timeStamp - hovered < 60) return;
    hovered = e.timeStamp;
    const act = overMe(e) ? "me" : hoverAct(e);
    canvas.style.cursor = act ? "pointer" : "";
    html.tip.hidden = !act;
    if (act) {
      const r = host.getBoundingClientRect();
      html.tip.textContent = act === "me" ? "That’s me" : NAMES[act];
      html.tip.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 16}px)`;
    }
  }
  function hoverAct(e: PointerEvent) {
    aim(e);
    const hit = ray.intersectObjects(scene.children, true).find((h) => h.object !== ring);
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o && !o.userData.act) o = o.parent;
    const act = o?.userData.act as string | undefined;
    return act === zone ? undefined : act;
  }
  function onUp(e: PointerEvent) {
    const was = down;
    down = null;
    if (!was || was.moved || view === "screen") return;
    if (overMe(e)) {
      me.greet();
      hop = 1;
      on.say(["Hey! Pick a building and I’ll walk you there.", "Yes, that’s me. Taller in person.", "Want to see my desk? Ask for projects."][poked++ % 3]);
      return;
    }
    const { act, at } = pick(e);
    if (act) return go(act);
    if (at && at.x > LAND.x0 && at.x < LAND.x1 && at.z > LAND.z0 && at.z < LAND.z1) {
      ring.position.set(at.x, 0.08, at.z);
      ring.material.opacity = 1;
      walk(at);
    }
  }
  const onLeave = () => {
    down = null;
    html.tip.hidden = true;
  };
  function typingSomewhere() {
    const el = document.activeElement;
    return el instanceof HTMLElement && el.matches("input, textarea, select, [contenteditable]");
  }
  function onKey(e: KeyboardEvent) {
    const k = e.key.toLowerCase();
    if (!MOVES[k] || e.metaKey || e.ctrlKey || e.altKey || typingSomewhere() || panelOpen) return;
    if (!visible) return;
    e.preventDefault();
    if (!keys.size) {
      interrupt();
      setView("follow");
    }
    keys.add(k);
  }
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
  const onBlur = () => keys.clear();

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onLeave);
  canvas.addEventListener("pointerleave", onLeave);
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  /* ---------- loop ---------- */
  let visible = true;
  let W = 1;
  let H = 1;
  function resize() {
    W = host.clientWidth || 1;
    H = host.clientHeight || 1;
    renderer.setSize(W, H);
    camera.aspect = W / H;
  }
  const sizer = new ResizeObserver(resize);
  sizer.observe(host);
  resize();
  // More than half on screen counts; otherwise arrow keys should scroll the page.
  const watcher = new IntersectionObserver(
    ([e]) => {
      visible = e.intersectionRatio > 0.45;
      drawn = e.isIntersecting;
      if (!visible) keys.clear();
    },
    { threshold: [0, 0.45, 1] },
  );
  let drawn = true;
  watcher.observe(host);

  function move(dt: number) {
    let dx = 0;
    let dz = 0;
    let speed = 0;
    if (keys.size) {
      for (const k of keys) {
        dx += MOVES[k][0];
        dz += MOVES[k][1];
      }
      const len = Math.hypot(dx, dz);
      if (len) {
        // Up on the keyboard means away from the camera.
        const a = YAW + yaw;
        [dx, dz] = [(dx * Math.cos(a) + dz * Math.sin(a)) / len, (-dx * Math.sin(a) + dz * Math.cos(a)) / len];
        speed = zone === "street" ? 5.5 : 3.2;
      }
    } else if (path.length) {
      // Spend the frame's full distance, even across several short waypoints.
      let remaining = pace * dt;
      while (path.length) {
        const goal = path[0];
        dx = goal.x - pos.x;
        dz = goal.z - pos.z;
        const len = Math.hypot(dx, dz);
        if (len) me.heading = Math.atan2(dx, dz);
        if (len > remaining) {
          pos.x += dx * remaining / len;
          pos.z += dz * remaining / len;
          me.speed = pace;
          return;
        }
        remaining -= len;
        pos.set(goal.x, pos.y, goal.z);
        path.shift();
      }
      finishWalk();
      return;
    }
    me.speed = speed;
    if (!speed) return;
    me.heading = Math.atan2(dx, dz);
    // Try each axis alone so walls slide rather than stick.
    const nx = pos.x + dx * speed * dt;
    const nz = pos.z + dz * speed * dt;
    const stuck = !nav.free(pos.x, pos.z);
    if (stuck || nav.free(nx, pos.z)) pos.x = nx;
    if (stuck || nav.free(pos.x, nz)) pos.z = nz;
  }

  function frameCamera(dt: number, first: boolean) {
    const indoors = zone !== "street";
    const aspect = W / H;
    const tall = aspect < 0.8;
    const goal = new THREE.Vector3();
    const at = new THREE.Vector3();
    yaw = ease(yaw, yawGoal, 8, dt);
    if (view === "screen") {
      room.screen.getWorldPosition(at);
      goal.copy(at);
      goal.z += Math.min(1.9, Math.max(1, 1.75 / aspect));
    } else {
      const here = shells.find((s) => s.id === zone);
      let dist: number;
      let tilt: number;
      if (view === "map") {
        at.set((LAND.x0 + LAND.x1) / 2, 0, (LAND.z0 + LAND.z1) / 2 + 1);
        // Tall screens see the island end-on so it fills the height.
        dist = tall ? Math.max(62, 66 / aspect) : Math.max(62, 98 / aspect);
        tilt = 0.92;
      } else if (indoors && here) {
        // Frame the room, leaning a little towards the avatar.
        at.set(here.x * 0.7 + pos.x * 0.3, 1, here.z * 0.7 + pos.z * 0.3);
        dist = 15.5 * Math.max(1, Math.min(1.7, 1.15 / aspect));
        tilt = 0.7;
      } else {
        at.set(pos.x, 1.4, pos.z - 0.6);
        dist = 23 * Math.max(1, Math.min(1.35, 1 / aspect));
        tilt = 0.66;
      }
      const a = (view === "map" ? (tall ? 1.32 : 0.12) : YAW) + yaw;
      goal.set(
        at.x + Math.sin(a) * Math.cos(tilt) * dist,
        at.y + Math.sin(tilt) * dist,
        at.z + Math.cos(a) * Math.cos(tilt) * dist,
      );
    }
    const s = first || calm ? 1e3 : view === "screen" ? 3.4 : 2.6;
    camera.position.set(
      ease(camera.position.x, goal.x, s, dt),
      ease(camera.position.y, goal.y, s, dt),
      ease(camera.position.z, goal.z, s, dt),
    );
    look.set(ease(look.x, at.x, s, dt), ease(look.y, at.y, s, dt), ease(look.z, at.z, s, dt));
    camera.lookAt(look);
    // Slide the picture out from under an open panel.
    shift = ease(shift, panelOpen && view !== "screen" ? 1 : 0, 5, dt);
    const wide = W > 820;
    camera.setViewOffset(W, H, wide ? shift * Math.min(270, W * 0.2) : 0, wide ? 0 : shift * H * 0.27, W, H);
    // Standing between the camera and the monitor would block it.
    me.root.visible = view !== "screen" || camera.position.distanceTo(pos) > 2.6;
  }

  function put(el: HTMLElement, x: number, y: number, z: number, fit = false) {
    v.set(x, y, z).project(camera);
    const px = (v.x * 0.5 + 0.5) * W;
    const half = fit ? el.offsetWidth / 2 + 8 : 0;
    el.style.transform = `translate(-50%, -100%) translate(${Math.round(Math.max(half, Math.min(W - half, px)))}px, ${Math.round((0.5 - v.y * 0.5) * H)}px)`;
    el.style.visibility = v.z < 1 && Math.abs(v.x) < 1.3 && Math.abs(v.y) < 1.2 ? "" : "hidden";
  }

  let last = 0;
  let time = 0;
  let slowFrames = 0;
  function frame(now: number) {
    if (!drawn || document.hidden) {
      last = 0;
      return;
    }
    const first = !last;
    const elapsed = first ? 0.016 : Math.min(0.5, (now - last) / 1000);
    last = now;
    // Keep collision steps small, but let automatic travel track wall time.
    const dt = Math.min(0.1, elapsed);
    slowFrames = elapsed > 0.055 ? slowFrames + 1 : 0;
    if (slowFrames >= 12 && renderer.getPixelRatio() > 0.75) {
      renderer.setPixelRatio(Math.max(0.75, renderer.getPixelRatio() * 0.75));
      slowFrames = 0;
    }
    time += dt;
    move(path.length && !keys.size ? elapsed : dt);
    if (atDesk) {
      const standing = room.height > DESK_STAND;
      me.pose = standing ? "stand" : "sit";
      me.typing = room.height / 100;
      pos.x = ease(pos.x, DESK.x - 0.2, 10, dt);
      pos.z = ease(pos.z, standing ? -1.98 : -1.78, 8, dt);
    }
    pos.y = ease(pos.y, zone === "street" ? 0.02 : 0.05, 14, dt);
    me.tick(time, dt);

    const here = shells.find((s) => Math.abs(pos.x - s.x) < s.w / 2 && Math.abs(pos.z - s.z) < s.d / 2);
    const next: Zone = here?.id ?? "street";
    if (next !== zone) {
      zone = next;
      on.zone(zone);
    }
    for (const s of shells) {
      const door = s.id === "home" ? [s.x + s.w / 2, 1.5] : [s.x, s.z + s.d / 2];
      s.tick(time, dt, s.id === zone && view !== "map", Math.hypot(pos.x - door[0], pos.z - door[1]) < 2.6);
    }

    // Duck waddles after the avatar.
    const gap = Math.hypot(pos.x - duck.position.x, pos.z - duck.position.z);
    if (gap > 1.3) {
      const s = Math.min(1, (gap > 5 ? 9 : 3.6) * dt / gap);
      duck.rotation.y = Math.atan2(pos.x - duck.position.x, pos.z - duck.position.z);
      duck.position.x += (pos.x - duck.position.x) * s;
      duck.position.z += (pos.z - duck.position.z) * s;
      duck.rotation.z = Math.sin(time * 15) * 0.16;
    } else duck.rotation.z = ease(duck.rotation.z, 0, 8, dt);
    hop = Math.max(0, hop - dt * 1.6);
    duck.position.y = 0.05 + Math.abs(Math.sin(hop * Math.PI * 2)) * 0.5;

    const dark = world.tick(time, dt);
    const before = Math.round(room.height);
    room.tick(time, dt, height, atDesk, dark);
    if (Math.round(room.height) !== before) on.desk(Math.round(room.height));
    follow.position.set(pos.x + 0.6, 2.6, pos.z + 1);
    follow.intensity = dark * 16;
    ring.material.opacity = Math.max(0, ring.material.opacity - dt * 1.2);
    ring.scale.setScalar(2 - ring.material.opacity);

    frameCamera(dt, first);
    const span = view === "map" ? 34 : 17;
    if (sun.shadow.camera.right !== span) {
      Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span });
      sun.shadow.camera.updateProjectionMatrix();
    }
    const c = view === "map" ? { x: 18, z: 8 } : pos;
    sun.target.position.set(c.x, 0, c.z);
    sun.position.set(c.x + 16, 34, c.z + 17);

    if (view === "map") for (const s of shells) {
      const el = html.labels.get(s.id);
      if (el) put(el, s.x, s.id === "home" ? 4.4 : 6.6, s.z);
    }
    const mail = html.labels.get("mail");
    if (mail) put(mail, 9.4, 2.2, 2.6);
    const phone = html.labels.get("phone");
    if (phone) put(phone, 4.2, 3.2, 7);
    put(html.bubble, pos.x, me.pose === "lie" ? 1.5 : 1.95, pos.z, true);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);

  if (!calm)
    later(1500, () => {
      setView("follow");
      later(900, () => me.greet());
    });
  else me.greet();

  return {
    go,
    finishWalk,
    setDesk,
    say: on.say,
    toggleMap() {
      if (view === "map") return setView("follow");
      interrupt();
      setView("map");
    },
    /** Panel closed from the page: stay put, step the camera back. */
    release() {
      panelOpen = false;
      if (view === "screen") setView("follow");
    },
    dispose() {
      renderer.setAnimationLoop(null);
      timers.forEach(clearTimeout);
      sizer.disconnect();
      watcher.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      world.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
