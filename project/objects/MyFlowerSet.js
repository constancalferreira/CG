import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MyFlower } from "../objects/MyFlower.js";

export class MyFlowerSet extends CGFobject {
  constructor(scene, numFlowers, floorSize, pathTexture) {
    super(scene);
    this.numFlowers = numFlowers;
    this.floorSize = floorSize;
    this.pathTexture = pathTexture;
    this.mountainMap = scene.heightMap;
    this.baseHeightMap = scene.baseHeightMap;
    this.baseHeightScale = 4.0;
    this.mountainHeightScale = 10.0;
    this.surfaceOffset = 0.15;
    this.flowers = [];
    this.heightsCalculated = false;

    // Variation Thresholds 
    this.baseStemHeight = 1.5;
    this.stemHeightVariation = 0.8; // Will vary between 1.5 - 0.8 and 1.5 + 0.8

    this.basePetals = 8;
    this.petalVariation = 4;

    this.baseLeaves = 3;
    this.leafVariation = 2;

    this.initColors();
    this.generateFlowers();
  }

  initColors() {
    // Define a palette of color appearances for the "Color variation" requirement
    const colorValues = [
      [0.8, 0.2, 0.2], // Red
      [0.2, 0.4, 0.8], // Blue
      [0.8, 0.4, 0.8], // Purple
      [0.9, 0.9, 0.9], // White
    ];

    this.petalAppearances = [];
    for (let rgb of colorValues) {
      let appearance = new CGFappearance(this.scene);
      appearance.setAmbient(rgb[0] * 0.5, rgb[1] * 0.5, rgb[2] * 0.5, 1);
      appearance.setDiffuse(rgb[0], rgb[1], rgb[2], 1);
      appearance.setSpecular(0.1, 0.1, 0.1, 1);
      appearance.setShininess(5.0);
      this.petalAppearances.push(appearance);
    }
  }

  generateFlowers() {
    for (let i = 0; i < this.numFlowers; i++) {
      // 1. Calculate parameters based on thresholds
      let stemHeight = this.baseStemHeight + (Math.random() * 2 - 1) * this.stemHeightVariation;
      let numPetals = this.basePetals + Math.floor((Math.random() * 2 - 1) * this.petalVariation);
      let numLeaves = this.baseLeaves + Math.floor((Math.random() * 2 - 1) * this.leafVariation);

      // Color Variation
      let appearanceIndex = Math.floor(Math.random() * this.petalAppearances.length);
      let appearance = this.petalAppearances[appearanceIndex];

      // Instantiate flower
      let flower = new MyFlower(this.scene, stemHeight, numPetals, numLeaves, appearance);

      // 2. Uniform placement across the terrain, rejecting path positions.
      let tx = 0;
      let tz = 0;
      let attempts = 0;
      const maxAttempts = 20;
      do {
        tx = (Math.random() - 0.5) * this.floorSize;
        tz = (Math.random() - 0.5) * this.floorSize;
        attempts++;
      } while (this.isOnPath(tx, tz) && attempts < maxAttempts);

      let rotY = Math.random() * Math.PI * 2;
      let globalScale = 0.3 + Math.random() * 0.25; // Smaller flowers

      this.flowers.push({
        flower: flower,
        x: tx,
        y: 0,
        z: tz,
        rotY: rotY,
        scale: globalScale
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
    canvas.width = 1;
    canvas.height = 1;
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

  updateFlowerHeights() {
    if (this.heightsCalculated) return;

    if (!this.mountainMap.image || !this.baseHeightMap.image ||
      !this.mountainMap.image.complete || !this.baseHeightMap.image.complete) {
      return;
    }

    this.heightsCalculated = true;

    let mountainData = this.getImageData(this.mountainMap.image);
    let baseData = this.getImageData(this.baseHeightMap.image);

    for (let f of this.flowers) {
      f.y = this.calculateTerrainHeight(f.x, f.z, mountainData, baseData);
    }
  }

  calculateTerrainHeight(x, z, mountainData, baseData) {
    let u = (x + this.floorSize * 0.5) / this.floorSize;
    let v = (z + this.floorSize * 0.5) / this.floorSize;
    u = Math.min(1, Math.max(0, u));
    v = Math.min(1, Math.max(0, v));

    let baseHeight = this.getPixelBrightness(
      baseData,
      u,
      v,
      this.baseHeightMap.image.width,
      this.baseHeightMap.image.height,
    );
    let mountainHeight = this.getPixelBrightness(
      mountainData,
      u,
      v,
      this.mountainMap.image.width,
      this.mountainMap.image.height,
    );

    return (baseHeight * this.baseHeightScale) +
      (mountainHeight * this.mountainHeightScale) +
      this.surfaceOffset;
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
    this.updateFlowerHeights();

    for (let f of this.flowers) {
      this.scene.pushMatrix();

      this.scene.translate(f.x, f.y, f.z);

      this.scene.rotate(f.rotY, 0, 1, 0);
      this.scene.scale(f.scale, f.scale, f.scale);
      f.flower.display();
      this.scene.popMatrix();
    }
  }
}