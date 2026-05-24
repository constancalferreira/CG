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
