import { CGFappearance } from "../../lib/CGF.js";
import { MyScatteredSet } from "../environment/MyScatteredSet.js";
import { MyFlower } from "../objects/MyFlower.js";

export class MyFlowerSet extends MyScatteredSet {
  constructor(scene, numFlowers, floorSize, pathTexture) {
    super(scene, floorSize);
    this.numFlowers = numFlowers;
    this.pathTexture = pathTexture; // Scene passes this
    this.mountainMap = scene.heightMap;
    this.baseHeightMap = scene.baseHeightMap;
    this.surfaceOffset = 0.15;
    this.flowers = [];
    this.heightsCalculated = false;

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
      let stemHeight = this.baseStemHeight + (Math.random() * 2 - 1) * this.stemHeightVariation;
      let numPetals = this.basePetals + Math.floor((Math.random() * 2 - 1) * this.petalVariation);
      let numLeaves = this.baseLeaves + Math.floor((Math.random() * 2 - 1) * this.leafVariation);

      let appearanceIndex = Math.floor(Math.random() * this.petalAppearances.length);
      let appearance = this.petalAppearances[appearanceIndex];

      let flower = new MyFlower(this.scene, stemHeight, numPetals, numLeaves, appearance);
      let pos = this._findValidSpawnPoint();

      let rotY = Math.random() * Math.PI * 2;
      let globalScale = 0.3 + Math.random() * 0.25;

      this.flowers.push({
        flower: flower,
        x: pos.x,
        y: 0,
        z: pos.z,
        rotY: rotY,
        scale: globalScale
      });
    }
  }

  updateFlowerHeights() {
    if (this.heightsCalculated || !this.isTerrainLoaded()) return;

    for (let flower of this.flowers) {
      let terrainHeight = this.scene.getTerrainHeightAt(flower.x, flower.z);
      flower.y = terrainHeight + this.surfaceOffset;
    }
    
    this.heightsCalculated = true;
  }

  display() {
    this.updateFlowerHeights();

    for (let flower of this.flowers) {
      this.scene.pushMatrix();
      this.scene.translate(flower.x, flower.y, flower.z);
      this.scene.rotate(flower.rotY, 0, 1, 0);
      this.scene.scale(flower.scale, flower.scale, flower.scale);
      flower.flower.display();
      this.scene.popMatrix();
    }
  }
}