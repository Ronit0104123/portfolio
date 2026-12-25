import * as THREE from "three";
import { ball, box, cyl, ease, group } from "./kit";

export type Pose = "stand" | "sit" | "lie";

const SKIN = "#c98d63";
const HAIR = "#1d1714";
const HOODIE = "#ff6028";
const JEANS = "#2c3550";

export class Avatar {
  root = new THREE.Group();
  pose: Pose = "stand";
  speed = 0;
  heading = 0.5;
  /** How high the hands should be when typing, or 0 when not typing. */
  typing = 0;
  private body: THREE.Group;
  private head: THREE.Group;
  private arms: THREE.Group[] = [];
  private legs: { hip: THREE.Group; knee: THREE.Group }[] = [];
  private eyes: THREE.Mesh[] = [];
  private mug: THREE.Group;
  private stride = 0;
  private wave = 0;
  private sip = 0;
  private outline = new THREE.MeshBasicMaterial({
    color: HOODIE,
    depthFunc: THREE.GreaterDepth,
    depthWrite: false,
    toneMapped: false,
    visible: false,
  });

  constructor() {
    this.root.userData.act = "me";
    this.body = group(this.root);

    for (const s of [-1, 1]) {
      const hip = group(this.body, s * 0.12, 0.64, 0);
      box(hip, JEANS, [0.19, 0.34, 0.22], [0, -0.33, 0], { r: 0.07 });
      const knee = group(hip, 0, -0.31, 0);
      box(knee, JEANS, [0.17, 0.28, 0.2], [0, -0.26, 0], { r: 0.06 });
      box(knee, "#fffefa", [0.19, 0.11, 0.32], [0, -0.33, 0.05], { r: 0.05 });
      this.legs.push({ hip, knee });
    }

    box(this.body, HOODIE, [0.52, 0.56, 0.34], [0, 0.6, 0], { r: 0.13 });
    box(this.body, "#e04c18", [0.3, 0.16, 0.05], [0, 0.7, 0.16], { r: 0.03 });
    const hood = box(this.body, "#e04c18", [0.4, 0.16, 0.2], [0, 1.03, -0.13], { r: 0.08 });
    hood.rotation.x = -0.3;
    box(this.body, "#fffefa", [0.025, 0.16, 0.02], [-0.07, 0.9, 0.17], { r: 0.01 });
    box(this.body, "#fffefa", [0.025, 0.16, 0.02], [0.07, 0.9, 0.17], { r: 0.01 });

    for (const s of [-1, 1]) {
      const arm = group(this.body, s * 0.32, 1.07, 0);
      box(arm, HOODIE, [0.16, 0.44, 0.18], [0, -0.42, 0], { r: 0.075 });
      ball(arm, SKIN, 0.085, [0, -0.46, 0]);
      this.arms.push(arm);
    }
    this.mug = group(this.arms[1], 0, -0.52, 0.1);
    cyl(this.mug, "#fffefa", [0.07, 0.06, 0.14]);
    this.mug.rotation.x = Math.PI / 2;
    this.mug.visible = false;

    this.head = group(this.body, 0, 1.16, 0);
    box(this.head, SKIN, [0.46, 0.44, 0.42], [0, 0, 0], { r: 0.15 });
    box(this.head, HAIR, [0.5, 0.17, 0.47], [0, 0.34, -0.01], { r: 0.08 });
    box(this.head, HAIR, [0.49, 0.3, 0.14], [0, 0.14, -0.17], { r: 0.06 });
    // A swept fringe, built from a few chunky locks.
    [-0.15, -0.02, 0.12].forEach((x, i) => {
      const lock = box(this.head, HAIR, [0.18, 0.13, 0.12], [x, 0.36 + i * 0.02, 0.18], { r: 0.05 });
      lock.rotation.z = -0.25;
    });
    for (const s of [-1, 1]) {
      const eye = ball(this.head, "#191916", 0.032, [s * 0.1, 0.23, 0.205]);
      this.eyes.push(eye);
      box(this.head, HAIR, [0.1, 0.022, 0.03], [s * 0.1, 0.285, 0.2], { r: 0.01 });
      // Headphones: he does listen to calls for a living.
      const cup = cyl(this.head, "#23231f", [0.095, 0.095, 0.07], [s * 0.25, 0.17, 0]);
      cup.rotation.z = Math.PI / 2;
    }
    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.012, 6, 14, Math.PI),
      new THREE.MeshBasicMaterial({ color: "#6d3320" }),
    );
    smile.position.set(0, 0.13, 0.208);
    smile.rotation.z = Math.PI;
    this.head.add(smile);
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.265, 0.026, 8, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#23231f" }),
    );
    band.position.y = 0.25;
    this.head.add(band);

    // A flat copy of every part, drawn only where something covers it. Rendering it after the
    // buildings but before the avatar itself keeps it off the parts you can already see.
    const parts: THREE.Mesh[] = [];
    this.root.traverse((o) => o instanceof THREE.Mesh && parts.push(o));
    for (const part of parts) {
      const copy = new THREE.Mesh(part.geometry, this.outline);
      copy.raycast = () => {};
      copy.renderOrder = 1;
      part.renderOrder = 2;
      part.add(copy);
    }
  }

  /** Shows the avatar as a silhouette through whatever is in front of it. */
  set covered(yes: boolean) {
    this.outline.visible = yes;
  }

  greet() {
    this.wave = 2.4;
  }
  drink() {
    this.sip = 2.6;
  }

  tick(t: number, dt: number, travelTime: number) {
    const { root, body, arms, legs, head } = this;
    const turn = Math.atan2(Math.sin(this.heading - root.rotation.y), Math.cos(this.heading - root.rotation.y));
    root.rotation.y += turn * (1 - Math.exp(-12 * dt));

    const moving = Math.min(1, this.speed / 3);
    const previousStride = this.stride;
    this.stride += travelTime * (5 + this.speed * 1.55) * (moving ? 1 : 0);
    const swing = Math.sin(this.stride) * 0.75 * moving;
    const sit = this.pose === "sit";
    const lie = this.pose === "lie";
    const to = (v: number, goal: number, s = 12) => ease(v, goal, s, dt);

    legs.forEach(({ hip, knee }, i) => {
      const s = i ? -swing : swing;
      hip.rotation.x = to(hip.rotation.x, sit ? -1.5 : s, 16);
      knee.rotation.x = to(knee.rotation.x, sit ? 1.5 : Math.max(0, -s) * 1.1, 16);
    });
    body.position.y = to(
      body.position.y,
      sit ? -0.1 : lie ? 0.62 : Math.abs(Math.cos(this.stride)) * 0.06 * moving,
    );
    body.rotation.x = to(body.rotation.x, lie ? -Math.PI / 2 : moving * 0.09, 7);
    body.scale.y = 1 + Math.sin(t * 2.2) * 0.008;

    this.wave = Math.max(0, this.wave - dt);
    this.sip = Math.max(0, this.sip - dt);
    this.mug.visible = this.sip > 0;
    const reach = this.typing ? -1.25 - (this.typing - 0.75) * 0.7 : 0;
    arms.forEach((arm, i) => {
      let x = reach ? reach + Math.sin(t * 17 + i * 2.4) * 0.05 : i ? swing : -swing;
      let z = (i ? 1 : -1) * (reach ? -0.12 : 0.09);
      if (i && this.wave) {
        x = 0;
        z = 2.65 + Math.sin(t * 11) * 0.28;
      } else if (i && this.sip) {
        x = -2.15;
        z = -0.42;
      }
      arm.rotation.x = to(arm.rotation.x, x, 14);
      arm.rotation.z = to(arm.rotation.z, z, 14);
    });

    head.rotation.x = to(head.rotation.x, this.sip ? -0.2 : 0);
    head.rotation.y = to(head.rotation.y, moving || reach ? 0 : Math.sin(t * 0.7) * 0.22, 4);
    const blink = lie || t % 3.7 < 0.12 ? 0.12 : 1;
    this.eyes.forEach((e) => (e.scale.y = blink));
    // A foot lands at each low point of the body's walking bob.
    const landing = (phase: number) => Math.floor(phase / Math.PI + 0.5);
    return landing(previousStride) !== landing(this.stride);
  }
}
