import { MathUtils, Vector3 } from "three";
import { LAND, type Building } from "./places";
import { ease } from "./kit";

const center = new Vector3((LAND.x0 + LAND.x1) / 2, 0, (LAND.z0 + LAND.z1) / 2 + 1);
export const FOV = 35;
export type View = "follow" | "map" | "screen";
export type CameraAction = "left" | "right" | "up" | "down" | "in" | "out" | "reset";
const { clamp } = MathUtils;

// Keep orbit and target separate so a half turn never cuts through the building.
export class Orbit {
  private bearing = 0.5;
  private pitch = 0.7;
  private scale = 1;
  private target = center.clone();
  private focusDistance = 0;
  private distance = 0;
  private pitchNow = this.pitch;
  angle = this.bearing;
  look = new Vector3();
  position = new Vector3();

  reset(map: boolean, aspect: number) {
    this.bearing = map ? (aspect < 0.8 ? 1.32 : 0.12) : 0.5;
    this.pitch = map ? 0.98 : 0.7;
    this.scale = 1;
    this.focusDistance = 0;
    this.target.copy(center);
  }

  inspect(b: Building, aspect: number) {
    this.target.set(b.x, 1.9, b.z);
    this.bearing = 0.38;
    this.pitch = 0.55;
    this.scale = 1;
    this.focusDistance = Math.max(26, 19.4 / aspect);
  }

  rotate(horizontal: number, vertical: number) {
    this.bearing += horizontal;
    this.pitch = clamp(this.pitch + vertical, 0.14, 1.55);
  }

  zoom(factor: number, map: boolean) {
    this.scale = clamp(this.scale * factor, map && !this.focusDistance ? 0.12 : 0.52, map ? 1.65 : 2.5);
  }

  pan(dx: number, dy: number, height: number) {
    const unit = (2 * this.distance * Math.tan((FOV * Math.PI) / 360)) / height;
    const { sin, cos } = Math;
    const along = dy / Math.max(0.28, sin(this.pitchNow));
    this.target.x = clamp(
      this.target.x - unit * (dx * cos(this.angle) + along * sin(this.angle)),
      LAND.x0,
      LAND.x1,
    );
    this.target.z = clamp(
      this.target.z + unit * (dx * sin(this.angle) - along * cos(this.angle)),
      LAND.z0,
      LAND.z1,
    );
  }

  command(action: CameraAction, map: boolean, aspect: number) {
    switch (action) {
      case "left":
        return this.rotate(-Math.PI / 6, 0);
      case "right":
        return this.rotate(Math.PI / 6, 0);
      case "up":
        return this.rotate(0, 0.22);
      case "down":
        return this.rotate(0, -0.22);
      case "in":
        return this.zoom(0.78, map);
      case "out":
        return this.zoom(1 / 0.78, map);
      case "reset":
        return this.reset(map, aspect);
    }
  }

  update(view: View, aspect: number, at: Vector3, distance: number, dt: number, snap: boolean) {
    const map = view === "map";
    if (map) {
      at.copy(this.target);
      distance = this.focusDistance || Math.max(63, (aspect < 0.8 ? 73 : 101) / aspect);
    }
    const screen = view === "screen";
    const speed = screen ? 4 : 8;
    const alpha = snap ? 1 : 1 - Math.exp(-speed * dt);
    const delta = (screen ? 0 : this.bearing) - this.angle;
    this.angle += Math.atan2(Math.sin(delta), Math.cos(delta)) * alpha;
    this.pitchNow += ((screen ? 0 : this.pitch) - this.pitchNow) * alpha;
    this.distance = ease(this.distance, distance * (screen ? 1 : this.scale), snap ? 1e5 : 5, dt);
    this.look.lerp(at, alpha);
    const radius = this.distance * Math.cos(this.pitchNow);
    this.position
      .set(Math.sin(this.angle) * radius, this.distance * Math.sin(this.pitchNow), Math.cos(this.angle) * radius)
      .add(this.look);
  }
}
