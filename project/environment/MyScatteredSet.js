import { CGFobject } from "../../lib/CGF.js";

/**
 * MyScatteredSet
 * Shared superclass for environmental object sets (rocks, flowers, trees).
 * Handles common functionality like path exclusion and terrain height adaptation.
 */
export class MyScatteredSet extends CGFobject {
  constructor(scene, floorSize) {
    super(scene);
    this.floorSize = floorSize || 400;
  }

  // --- Path Avoidance Logic ---

  isOnPath(tx, tz) {
    // 1. Geometric Fallback Checks
    if (this.isOnFallbackPath(tx, tz)) return true;

    // 2. Pixel-accurate Texture Check
    if (!this.scene.pathTexture || !this.scene.pathTexture.image || !this.scene.pathTexture.image.complete) return false;

    let u = (tx + this.floorSize * 0.5) / this.floorSize;
    let v = (tz + this.floorSize * 0.5) / this.floorSize;
    u = Math.min(1, Math.max(0, u));
    v = Math.min(1, Math.max(0, v));

    const img = this.scene.pathTexture.image;
    const w = img.width;
    const h = img.height;
    const x = Math.floor(u * (w - 1));
    const y = Math.floor(v * (h - 1));

    const canvas = document.createElement('canvas');
    canvas.width = 1; canvas.height = 1;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, -x, -y);
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    const r = pixel[0] / 255.0;
    const g = pixel[1] / 255.0;
    const b = pixel[2] / 255.0;

    // Based on the path texture's visual colour
    if (g < 0.45) return true;
    if (r > g + 0.08 && r > b) return true;
    return false;
  }

  isOnFallbackPath(tx, tz) {
    // 1. Barn Circle (radius 20.0 around -35, -40)
    // We use radius 24 to give a nice margin
    let distToBarnCircle = Math.hypot(tx + 35.0, tz + 40.0);
    if (distToBarnCircle < 24.0) return true;

    // 2. Barn Entrance Corridor (from wagon to barn)
    // The shader mixes uBarnEntrance (-35, -41). It's essentially a corridor along X ≈ -35.
    if (Math.abs(tx + 35.0) < 18.0 && tz < 2.0 && tz > -92.0) return true;

    // 3. East-West Winding Road
    const pathCenterZ = this.pathZ(tx, tz);
    // pathWidth in shader is usually 14.0, so half width is 7.0 * noise multiplier (up to 1.4).
    // We use a safe exclusion distance of 14.0.
    if (Math.abs(tz - pathCenterZ) < 14.0) return true;

    // 4. North-South Winding Road (X ≈ 25)
    // In the shader: float eastWestCenter = pathZ(vWorldXZ.y, vWorldXZ.x) + 25.0;
    const nsCenterX = this.pathZ(tz, tx) + 25.0;
    if (Math.abs(tx - nsCenterX) < 14.0) return true;

    return false;
  }

  pathZ(x, z) {
    return this.fbm([x * 0.04, z * 0.02]) * 14.0 - 7.0;
  }

  random(st) {
    return (Math.sin(st[0] * 12.9898 + st[1] * 78.233) * 43758.5453123) % 1;
  }

  noise(p) {
    const i0 = [Math.floor(p[0]), Math.floor(p[1])];
    const f = [p[0] - i0[0], p[1] - i0[1]];
    const smooth = [f[0] * f[0] * (3.0 - 2.0 * f[0]), f[1] * f[1] * (3.0 - 2.0 * f[1])];
    const a = this.random(i0);
    const b = this.random([i0[0] + 1.0, i0[1]]);
    const c = this.random([i0[0], i0[1] + 1.0]);
    const d = this.random([i0[0] + 1.0, i0[1] + 1.0]);
    const mixX1 = a + (b - a) * smooth[0];
    const mixX2 = c + (d - c) * smooth[0];
    return mixX1 + (mixX2 - mixX1) * smooth[1];
  }

  fbm(p) {
    let value = 0.0;
    value += 0.5000 * this.noise(p);
    value += 0.2500 * this.noise([p[0] * 2.0, p[1] * 2.0]);
    value += 0.1250 * this.noise([p[0] * 4.0, p[1] * 4.0]);
    value += 0.0625 * this.noise([p[0] * 8.0, p[1] * 8.0]);
    return value;
  }

  // --- Utility for Spawning ---

  _findValidSpawnPoint(radiusLimit = Infinity) {
    let tx = 0;
    let tz = 0;
    // Loop indefinitely until a point not on the path and within radius is found
    do {
      tx = (Math.random() - 0.5) * this.floorSize;
      tz = (Math.random() - 0.5) * this.floorSize;
    } while (this.isOnPath(tx, tz) || Math.sqrt(tx * tx + tz * tz) > radiusLimit);
    return { x: tx, z: tz };
  }

  // --- Terrain Loading Check ---
  isTerrainLoaded() {
    return (
      this.scene.heightMap && this.scene.heightMap.image && this.scene.heightMap.image.complete &&
      this.scene.baseHeightMap && this.scene.baseHeightMap.image && this.scene.baseHeightMap.image.complete
    );
  }
}
