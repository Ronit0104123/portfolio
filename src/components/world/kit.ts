import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const mats = new Map<string, THREE.MeshStandardMaterial>();

/** Shared matte material per colour. Pass glow to make it emit light at night. */
export function mat(color: string, glow = 0) {
  const key = color + glow;
  let m = mats.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
    if (glow) {
      m.emissive.set(color);
      m.emissiveIntensity = glow;
    }
    mats.set(key, m);
  }
  return m;
}

export function clearMats() {
  mats.forEach((m) => m.dispose());
  mats.clear();
}

type Opts = { r?: number; glow?: number; shadow?: boolean };

export function mesh(geo: THREE.BufferGeometry, material: THREE.Material, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

/** Rounded box placed by its bottom centre. */
export function box(
  parent: THREE.Object3D,
  color: string,
  [w, h, d]: [number, number, number],
  [x, y, z]: [number, number, number] = [0, 0, 0],
  { r = 0.04, glow = 0, shadow = true }: Opts = {},
) {
  const radius = Math.min(r, w / 2.1, h / 2.1, d / 2.1);
  const m = mesh(
    r ? new RoundedBoxGeometry(w, h, d, 2, radius) : new THREE.BoxGeometry(w, h, d),
    mat(color, glow),
    shadow,
  );
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}

export function cyl(
  parent: THREE.Object3D,
  color: string,
  [top, bottom, h]: [number, number, number],
  [x, y, z]: [number, number, number] = [0, 0, 0],
  { glow = 0, shadow = true }: Opts = {},
  sides = 20,
) {
  const m = mesh(new THREE.CylinderGeometry(top, bottom, h, sides), mat(color, glow), shadow);
  m.position.set(x, y + h / 2, z);
  parent.add(m);
  return m;
}

export function ball(
  parent: THREE.Object3D,
  color: string,
  r: number,
  [x, y, z]: [number, number, number] = [0, 0, 0],
  { glow = 0, shadow = true }: Opts = {},
) {
  const m = mesh(new THREE.SphereGeometry(r, 20, 14), mat(color, glow), shadow);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** A flat panel you can draw on with the 2D canvas API. */
export function panel(
  parent: THREE.Object3D,
  [w, h]: [number, number],
  [x, y, z]: [number, number, number],
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  lit = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(1024 * Math.min(1, w / h));
  canvas.height = Math.round(1024 * Math.min(1, h / w));
  draw(canvas.getContext("2d")!, canvas.width, canvas.height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const material = lit
    ? new THREE.MeshBasicMaterial({ map, toneMapped: false })
    : new THREE.MeshStandardMaterial({ map, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export const FONT = '"Geist Variable", Arial, sans-serif';

export function group(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

/** Frame-rate independent easing towards a value. */
export const ease = (from: number, to: number, speed: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-speed * dt));

/**
 * Merges still meshes that share a material into one, so hundreds of small boxes cost one draw call.
 * Only direct children are merged unless deep is set; never bake something that moves by itself.
 */
export function bake(parent: THREE.Object3D, deep = false, keep: THREE.Object3D[] = []) {
  parent.updateMatrixWorld(true);
  const undo = parent.matrixWorld.clone().invert();
  const sets = new Map<string, THREE.Mesh[]>();
  const add = (o: THREE.Object3D) => {
    if (!(o instanceof THREE.Mesh) || keep.includes(o) || o.userData.floor) return;
    const key = `${(o.material as THREE.Material).uuid}${o.castShadow}`;
    sets.set(key, [...(sets.get(key) ?? []), o]);
  };
  if (deep) parent.traverse(add);
  else parent.children.forEach(add);
  for (const list of sets.values()) {
    if (list.length < 2) continue;
    const parts = list.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      return g.applyMatrix4(undo.clone().multiply(m.matrixWorld));
    });
    const merged = mesh(mergeGeometries(parts), list[0].material as THREE.Material, list[0].castShadow);
    parts.forEach((g) => g.dispose());
    list.forEach((m) => {
      m.geometry.dispose();
      m.removeFromParent();
    });
    parent.add(merged);
  }
}
