import { CGFobject } from "../../lib/CGF.js";
import { MyRock } from "./MyRock.js";

export class MyRockSet extends CGFobject {
  constructor(scene, numRocks, textures, mountainMap, terrainMap) {
    super(scene);
    this.numRocks = numRocks;
    this.textures = textures; // Array of multiple CGFtextures for variety
    this.mountainMap = mountainMap;
    this.terrainMap = terrainMap;

    this.rocks = [];
    this.rockTransforms = [];
    this.heightsCalculated = false;

    this.generateRocks();
  }

  generateRocks() {
    for (let i = 0; i < this.numRocks; i++) {
      let radius = 0.2 + Math.random() * 0.4;
      let rock = new MyRock(this.scene, 7, 7, radius);
      this.rocks.push(rock);

      // Random Position (mapped to your 65x65 floor)
      let tx = (Math.random() - 0.5) * 65;
      let ty = 0; // We calculate this properly in updateRockHeights!
      let tz = (Math.random() - 0.5) * 65;

      let rotY = Math.random() * Math.PI * 2;
      let sx = 0.8 + Math.random() * 0.6;
      let sy = 0.6 + Math.random() * 0.6;
      let sz = 0.8 + Math.random() * 0.6;

      // Pick a random texture from the array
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

  // --- ELEVATION FIX LOGIC ---
  updateRockHeights() {
    if (this.heightsCalculated) return;

    // Wait until the images are fully loaded by the browser
    if (!this.mountainMap.image || !this.terrainMap.image ||
      !this.mountainMap.image.complete || !this.terrainMap.image.complete) {
      return;
    }

    this.heightsCalculated = true; // Only do this once

    let mountainData = this.getImageData(this.mountainMap.image);
    let baseData = this.getImageData(this.terrainMap.image);

    for (let i = 0; i < this.numRocks; i++) {
      let transform = this.rockTransforms[i];
      let tx = transform.translate[0];
      let tz = transform.translate[2];

      // Convert world coordinates (-32.5 to 32.5) to UV coordinates (0 to 1)
      let u = (tx + 32.5) / 65.0;
      let v = (tz + 32.5) / 65.0;

      let baseHeight = this.getPixelBrightness(baseData, u, v, this.terrainMap.image.width, this.terrainMap.image.height);
      let mountainHeight = this.getPixelBrightness(mountainData, u, v, this.mountainMap.image.width, this.mountainMap.image.height);

      // Apply the EXACT SAME MATH used in terrain.vert!
      // totalHeight = (baseHeight * baseHeightScale) + (mountainHeight * mountainHeightScale)
      let totalHeight = (baseHeight * 2.0) + (mountainHeight * 5.0);

      let rockHeightOffset = transform.radius * transform.scale[1] * 0.7;

      // Add the offset to lift the rock out of the ground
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
    // Return the Red channel (0-255) normalized to (0.0-1.0)
    return data[index] / 255.0;
  }

  display() {
    this.updateRockHeights(); // Attempts to fix heights once textures load

    for (let i = 0; i < this.rocks.length; i++) {
      let transform = this.rockTransforms[i];

      this.scene.pushMatrix();

      this.scene.translate(transform.translate[0], transform.translate[1], transform.translate[2]);
      this.scene.rotate(transform.rotateY, 0, 1, 0);
      this.scene.scale(transform.scale[0], transform.scale[1], transform.scale[2]);

      // Apply the same appearance used by `testRock` so these rocks match
      // the original look. Enable textures while applying the appearance,
      // then restore the previous texture-enabled state.
      const prevTextures = this.scene.texturesEnabled;
      if (this.scene.landAppearance) {
        this.scene.enableTextures(true);
        this.scene.landAppearance.apply();
      }

      this.rocks[i].display();

      // Restore previous texture state
      this.scene.enableTextures(prevTextures);

      this.scene.popMatrix();
    }
  }
}