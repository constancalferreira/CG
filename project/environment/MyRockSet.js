import { CGFobject } from "../../lib/CGF.js";
import { MyRock } from "./MyRock.js";

export class MyRockSet extends CGFobject {
  constructor(scene, numRocks, textures, mountainMap, terrainMap, pathTexture, floorSize) {
    super(scene);
    this.numRocks = numRocks;
    this.textures = textures;
    this.mountainMap = mountainMap;
    this.terrainMap = terrainMap;
    this.pathTexture = pathTexture;
    this.floorSize = floorSize || 400;

    this.rocks = [];
    this.rockTransforms = [];
    this.heightsCalculated = false;

    this.generateRocks();
  }

  generateRocks() {
    for (let i = 0; i < this.numRocks; i++) {
      let radius = 0.2 + Math.random() * 0.4;
      let rock = new MyRock(this.scene, 7, 7, radius);

      let tx, ty = 0, tz;
      const maxAttempts = 15;
      let attempt = 0;
      let halfSize = this.floorSize * 0.4; // Stay slightly inside edges
      do {
        tx = (Math.random() - 0.5) * this.floorSize;
        tz = (Math.random() - 0.5) * this.floorSize;
        attempt++;
      } while ((this.isOnPath(tx, tz) || Math.sqrt(tx * tx + tz * tz) > halfSize) && attempt < maxAttempts);

      this.rocks.push(rock);

      let rotY = Math.random() * Math.PI * 2;
      let sx = 0.8 + Math.random() * 0.6;
      let sy = 0.6 + Math.random() * 0.6;
      let sz = 0.8 + Math.random() * 0.6;

      let texIndex = Math.floor(Math.random() * this.textures.length);

      this.rockTransforms.push({
        translate: [tx, ty, tz],
        rotateY: rotY,
        scale: [sx, sy, sz],
        texIndex: texIndex,
        radius: radius
      });
    }
  }

  isOnPath(tx, tz) {
    if (this.isOnFallbackPath(tx, tz)) return true;

    if (!this.pathTexture || !this.pathTexture.image || !this.pathTexture.image.complete) return false;

    let u = (tx + this.floorSize * 0.5) / this.floorSize;
    let v = (tz + this.floorSize * 0.5) / this.floorSize;
    u = Math.min(1, Math.max(0, u));
    v = Math.min(1, Math.max(0, v));

    const img = this.pathTexture.image;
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

    if (g < 0.45) return true;
    if (r > g + 0.08 && r > b) return true;
    return false;
  }

  isOnFallbackPath(tx, tz) {
    if (Math.abs(tx) < 6.0 && tz < -17.0 && tz > -33.0) return true;

    const pathCenterZ = this.pathZ(tx, tz);
    const distToPath = Math.abs(tz - pathCenterZ);
    if (distToPath < 1.7) return true;

    const barnRoadZ = this.pathZ(0.0, -16.0);
    let barnP0 = [0.0, barnRoadZ];
    barnP0 = [barnP0[0] * 0.85 + 0.0 * 0.15, barnP0[1] * 0.85 + (-16.0) * 0.15];
    const barnDirX = 0.0 - barnP0[0];
    const barnDirZ = -16.0 - barnP0[1];
    const barnLen2 = barnDirX * barnDirX + barnDirZ * barnDirZ;

    if (barnLen2 > 0.0) {
      let bt = ((tx - barnP0[0]) * barnDirX + (tz - barnP0[1]) * barnDirZ) / barnLen2;
      bt = Math.min(1, Math.max(0, bt));
      const tangentLen = Math.sqrt(barnLen2);
      const tangentX = barnDirX / tangentLen;
      const tangentZ = barnDirZ / tangentLen;
      const perpX = -tangentZ;
      const perpZ = tangentX;
      const curveOffset = Math.sin(bt * Math.PI) * 1.5;
      const closestX = barnP0[0] + barnDirX * bt + perpX * curveOffset;
      const closestZ = barnP0[1] + barnDirZ * bt + perpZ * curveOffset;
      const distToBarnPath = Math.hypot(tx - closestX, tz - closestZ);
      if (distToBarnPath < 1.4) return true;
    }

    const distToBarnCircle = Math.hypot(tx, tz + 15.0);
    if (distToBarnCircle < 15.0) return true;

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

  updateRockHeights() {
    if (this.heightsCalculated) return;

    if (!this.mountainMap.image || !this.terrainMap.image ||
      !this.mountainMap.image.complete || !this.terrainMap.image.complete) {
      return;
    }

    this.heightsCalculated = true;

    let mountainData = this.getImageData(this.mountainMap.image);
    let baseData = this.getImageData(this.terrainMap.image);

    for (let i = 0; i < this.numRocks; i++) {
      let transform = this.rockTransforms[i];
      let tx = transform.translate[0];
      let tz = transform.translate[2];

      let u = (tx + this.floorSize * 0.5) / this.floorSize;
      let v = (tz + this.floorSize * 0.5) / this.floorSize;
      u = Math.min(1, Math.max(0, u));
      v = Math.min(1, Math.max(0, v));

      let baseHeight = this.getPixelBrightness(baseData, u, v, this.terrainMap.image.width, this.terrainMap.image.height);
      let mountainHeight = this.getPixelBrightness(mountainData, u, v, this.mountainMap.image.width, this.mountainMap.image.height);

      let totalHeight = (baseHeight * 4.0) + (mountainHeight * 10.0);
      let rockHeightOffset = transform.radius * transform.scale[1] * 0.7;

      transform.translate[1] = totalHeight + rockHeightOffset;
    }
  }

  getImageData(image) {
    let canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    let ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, image.width, image.height).data;
  }

  getPixelBrightness(data, u, v, width, height) {
    let x = Math.floor(u * (width - 1));
    let y = Math.floor(v * (height - 1));
    let index = (y * width + x) * 4;
    return data[index] / 255.0;
  }

  display() {
    this.updateRockHeights();

    for (let i = 0; i < this.rocks.length; i++) {
      let transform = this.rockTransforms[i];
      this.scene.pushMatrix();
      this.scene.translate(transform.translate[0], transform.translate[1], transform.translate[2]);
      this.scene.rotate(transform.rotateY, 0, 1, 0);
      this.scene.scale(transform.scale[0], transform.scale[1], transform.scale[2]);
      const prevTextures = this.scene.texturesEnabled;
      if (this.scene.landAppearance) {
        this.scene.enableTextures(true);
        this.scene.landAppearance.apply();
      }
      this.rocks[i].display();
      this.scene.enableTextures(prevTextures);
      this.scene.popMatrix();
    }
  }
}
