// Close-up view of the shown object, like looking at an item in an RPG inventory: the object
// floats alone in front of the camera, a drag turns it freely about its own middle, the wheel
// zooms in on the point under the cursor. Everything is scaled to a unit sphere, so a pill and a
// rifle fill the view alike. Zooming narrows the lens instead of moving the camera, so a close
// look never ends up inside the model.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Pose = 'gun' | 'book';
export type InspectView = 'auto' | 'front' | 'side' | 'top';

const FOV = 30;
const DISTANCE = 1.15 / Math.sin((FOV * Math.PI) / 360);
const HALF_HEIGHT = DISTANCE * Math.tan((FOV * Math.PI) / 360);
export const MIN_ZOOM = 0.6;
export const MAX_ZOOM = 24;
/** A drag across the canvas height turns the object this far (radians). */
const TURN = Math.PI * 1.25;
/** Seconds for a flick's spin to fall to 1/e. */
const GLIDE = 0.25;

const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const Z = new THREE.Vector3(0, 0, 1);
const turn = (axis: THREE.Vector3, deg: number) => new THREE.Quaternion().setFromAxisAngle(axis, (deg * Math.PI) / 180);

/**
 * The turn that shows an object of this size best: a flat one (a tool, a gun lying down, a sheet)
 * with its broad side to the viewer, a long one lying across the view, anything else with its
 * front (−Z in the library) to the viewer; then a slight tilt, so that its depth shows. `pose`:
 * a gun goes across the view even when it is only a little longer than wide (a pistol); a book,
 * which lies with its spine side up the page, stands upright, so that its title can be read.
 */
export function bestTurn(size: { x: number; y: number; z: number }, pose?: Pose): THREE.Quaternion {
  const { x, y, z } = size;
  const q = new THREE.Quaternion();
  const thin = Math.min(x, y, z);
  const mid = x + y + z - thin - Math.max(x, y, z);
  // Width and height on the screen after the broad side faces the viewer.
  let w = x, h = y;
  if (thin < mid * 0.6) {
    if (thin === y) { q.premultiply(turn(X, 90)); h = z; }
    else if (thin === x) { q.premultiply(turn(Y, -90)); w = z; }
    else q.premultiply(turn(Y, 180));
  } else if (z > x * 1.5) {
    q.premultiply(turn(Y, -90));
    w = z;
  } else {
    q.premultiply(turn(Y, 180));
  }
  // Its front end to the right: a gun lying on its side then has the grip below.
  if (thin === y && (pose === 'book' ? w > h : h > w * (pose === 'gun' ? 1.1 : 2))) q.premultiply(turn(Z, -90));
  return q.premultiply(turn(Y, -28)).premultiply(turn(X, 20));
}

function backdrop(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const fill = g.createRadialGradient(128, 120, 10, 128, 128, 185);
  fill.addColorStop(0, '#7b7f82');
  fill.addColorStop(0.55, '#4a4e52');
  fill.addColorStop(1, '#1b1e21');
  g.fillStyle = fill;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Inspector3D {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  /** Turned and shifted by the user; holds the object, scaled and centred on the origin. */
  private readonly pivot = new THREE.Group();
  private readonly holder = new THREE.Group();
  private readonly size = new THREE.Vector3(1, 1, 1);
  /** Turning speed left over from a flick (radians per second about the screen's x and y). */
  private readonly spin = new THREE.Vector2();
  private fitZoom = 1;
  private pose: Pose | undefined;
  /** The wheel turn under way: when it last moved, and whether it began over the object. */
  private readonly wheeling = { at: 0, over: false };
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private panning = false;
  private lastMove = 0;
  active = false;

  constructor(private readonly canvas: HTMLCanvasElement, renderer: THREE.WebGLRenderer) {
    this.camera.position.z = DISTANCE;
    this.scene.background = backdrop();
    const pmrem = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.35;
    pmrem.dispose();
    // The lights stay with the viewer: turning the object moves the highlights over it.
    this.scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x4a4038, 0.8));
    const key = new THREE.DirectionalLight(0xfff1dc, 1.9);
    key.position.set(-2.5, 3.5, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.normalBias = 0.01;
    Object.assign(key.shadow.camera, { left: -1.1, right: 1.1, top: 1.1, bottom: -1.1, near: 1, far: 10 });
    const rim = new THREE.DirectionalLight(0xbcd4ff, 1.1);
    rim.position.set(3, 2, -3);
    this.scene.add(key, rim, this.pivot);
    this.pivot.add(this.holder);

    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.up);
    canvas.addEventListener('wheel', this.wheel, { passive: false });
    canvas.addEventListener('dblclick', () => { if (this.active) this.view('auto'); });
    canvas.addEventListener('contextmenu', (e) => { if (this.active) e.preventDefault(); });
  }

  /** Take `object`, whose bounds are `box`, into the close-up. */
  enter(object: THREE.Object3D, box: THREE.Box3, pose?: Pose): void {
    this.pose = pose;
    const radius = Math.max(box.getBoundingSphere(new THREE.Sphere()).radius, 1e-4);
    box.getSize(this.size);
    this.holder.add(object);
    this.holder.scale.setScalar(1 / radius);
    this.holder.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-1 / radius);
    this.active = true;
    this.view('auto');
  }

  leave(): void {
    this.active = false;
    this.pointers.clear();
    this.holder.clear();
  }

  /** Turn to a preset, centred, with the object filling the view. */
  view(view: InspectView): void {
    this.spin.set(0, 0);
    this.pivot.position.set(0, 0, 0);
    this.pivot.quaternion.copy(view === 'auto' ? bestTurn(this.size, this.pose) : view === 'side' ? turn(Y, -90) : view === 'top' ? turn(X, 90) : turn(Y, 180));
    this.fit();
  }

  /** Zoom so that the object, as it is turned now, fills most of the view. */
  private fit(): void {
    const half = this.size.clone().multiplyScalar(this.holder.scale.x / 2);
    let need = 0;
    const p = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      p.set(i & 1 ? half.x : -half.x, i & 2 ? half.y : -half.y, i & 4 ? half.z : -half.z).applyQuaternion(this.pivot.quaternion);
      const near = DISTANCE / (DISTANCE - p.z);
      need = Math.max(need, (Math.abs(p.x) * near) / (HALF_HEIGHT * this.camera.aspect), (Math.abs(p.y) * near) / HALF_HEIGHT);
    }
    this.fitZoom = Math.min(0.72 / Math.max(need, 1e-3), 4);
    this.setZoom(this.fitZoom);
  }

  resize(aspect: number): void {
    const relative = this.camera.zoom / this.fitZoom;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    if (!this.active) return;
    const { x, y } = this.pivot.position;
    this.fit();
    this.setZoom(this.fitZoom * relative);
    this.pivot.position.set(x, y, 0);
  }

  get zoom(): number { return this.camera.zoom; }
  get turned(): number[] { return this.pivot.quaternion.toArray(); }

  private setZoom(zoom: number): void {
    this.camera.zoom = THREE.MathUtils.clamp(zoom, MIN_ZOOM, MAX_ZOOM);
    this.camera.updateProjectionMatrix();
  }

  /** Zoom by `factor`, keeping what is under (x, y), in pixels from the canvas middle, in place. */
  zoomBy(factor: number, x = 0, y = 0): void {
    const before = this.unitsPerPixel();
    this.setZoom(this.camera.zoom * factor);
    const change = this.unitsPerPixel() - before;
    this.pan(x * change, -y * change);
  }

  private unitsPerPixel(): number {
    return (2 * HALF_HEIGHT) / (Math.max(1, this.canvas.clientHeight) * this.camera.zoom);
  }

  /** Shift the object; zooming back out brings it to the middle again. */
  private pan(dx: number, dy: number): void {
    const p = this.pivot.position;
    p.x += dx;
    p.y += dy;
    p.clampLength(0, Math.max(0, 1 - this.fitZoom / this.camera.zoom));
  }

  /** Is the object under this point (−1 to 1 across the canvas)? */
  private hits(x: number, y: number): boolean {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(x, y), this.camera);
    return ray.intersectObject(this.pivot, true).length > 0;
  }

  /** Turn about the screen's axes: `x` radians to the right, `y` radians down. */
  rotate(x: number, y: number): void {
    this.pivot.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(Y, x)).premultiply(new THREE.Quaternion().setFromAxisAngle(X, y)).normalize();
  }

  /** Each frame: let a flicked object glide to a stop. */
  update(dt: number): void {
    if (this.pointers.size || this.spin.lengthSq() < 1e-4) return;
    this.rotate(this.spin.x * dt, this.spin.y * dt);
    this.spin.multiplyScalar(Math.exp(-dt / GLIDE));
  }

  /** Arrow keys turn, + and − zoom, 0 starts over. Returns whether the key was used. */
  key(key: string): boolean {
    const step = Math.PI / 12;
    if (key === 'ArrowLeft') this.rotate(-step, 0);
    else if (key === 'ArrowRight') this.rotate(step, 0);
    else if (key === 'ArrowUp') this.rotate(0, -step);
    else if (key === 'ArrowDown') this.rotate(0, step);
    else if (key === '+' || key === '=') this.zoomBy(1.25);
    else if (key === '-') this.zoomBy(0.8);
    else if (key === '0') this.view('auto');
    else return false;
    return true;
  }

  private readonly down = (e: PointerEvent) => {
    if (!this.active) return;
    this.canvas.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.panning = e.button !== 0 || e.shiftKey;
    this.spin.set(0, 0);
    this.lastMove = e.timeStamp;
  };

  private readonly move = (e: PointerEvent) => {
    const last = this.pointers.get(e.pointerId);
    if (!this.active || !last) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    if (this.pointers.size === 2) {
      // Two fingers: pinch to zoom, move together to shift.
      const other = [...this.pointers].find(([id]) => id !== e.pointerId)![1];
      const was = Math.hypot(last.x - other.x, last.y - other.y), now = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (was > 0 && now > 0) this.zoomBy(now / was);
      this.pan((dx / 2) * this.unitsPerPixel(), (-dy / 2) * this.unitsPerPixel());
    } else if (this.panning) {
      this.pan(dx * this.unitsPerPixel(), -dy * this.unitsPerPixel());
    } else {
      // Finer turning the closer the look.
      const k = TURN / Math.max(1, this.canvas.clientHeight) / Math.sqrt(Math.max(1, this.camera.zoom / this.fitZoom));
      this.rotate(dx * k, dy * k);
      const dt = Math.max(1, e.timeStamp - this.lastMove) / 1000;
      this.spin.lerp(new THREE.Vector2((dx * k) / dt, (dy * k) / dt), 0.5).clampLength(0, 12);
    }
    this.lastMove = e.timeStamp;
    last.x = e.clientX;
    last.y = e.clientY;
  };

  private readonly up = (e: PointerEvent) => {
    if (!this.pointers.delete(e.pointerId)) return;
    // Held still before letting go, or one of two fingers lifted: no glide.
    if (e.timeStamp - this.lastMove > 60 || this.pointers.size) this.spin.set(0, 0);
  };

  private readonly wheel = (e: WheelEvent) => {
    if (!this.active) return;
    e.preventDefault();
    const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    const r = this.canvas.getBoundingClientRect();
    // A trackpad pinch arrives as a wheel with ctrlKey and small steps.
    const factor = Math.exp(-THREE.MathUtils.clamp(pixels, -150, 150) * (e.ctrlKey ? 0.01 : 0.0018));
    const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    // Towards the point under the cursor; from the empty backdrop, towards the middle of the view.
    if (e.timeStamp - this.wheeling.at > 250) this.wheeling.over = this.hits((2 * x) / r.width, (-2 * y) / r.height);
    this.wheeling.at = e.timeStamp;
    if (this.wheeling.over) this.zoomBy(factor, x, y);
    else this.zoomBy(factor);
  };
}
