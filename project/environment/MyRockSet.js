import { MyScatteredSet } from "./MyScatteredSet.js";
import { MyRock } from "./MyRock.js";

export class MyRockSet extends MyScatteredSet {
  constructor(scene, numRocks, textures, mountainMap, terrainMap, pathTexture, floorSize) {
    super(scene, floorSize);
    this.numRocks = numRocks;
    this.textures = textures;
    this.mountainMap = mountainMap; // Keep for backward compatibility if needed by scene, but not used here
    this.terrainMap = terrainMap;   // Keep for backward compatibility
    this.pathTexture = pathTexture; // Scene uses this, kept for signature

    this.rocks = [];
    this.rockTransforms = [];
    this.heightsCalculated = false;

    this.generateRocks();
  }

  generateRocks() {
    for (let i = 0; i < this.numRocks; i++) {
      let radius = 0.4 + Math.random() * 1.2;
      let rock = new MyRock(this.scene, 7, 7, radius);

      let halfSize = this.floorSize * 0.4; // Stay slightly inside edges
      let pos = this._findValidSpawnPoint(halfSize);
      
      let tx = pos.x;
      let tz = pos.z;
      let ty = 0; // Set later in updateRockHeights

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

  updateRockHeights() {
    if (this.heightsCalculated || !this.isTerrainLoaded()) return;

    // Use the central terrain height function provided by the scene
    for (let i = 0; i < this.numRocks; i++) {
      let transform = this.rockTransforms[i];
      let tx = transform.translate[0];
      let tz = transform.translate[2];
      
      let terrainHeight = this.scene.getTerrainHeightAt(tx, tz);
      let rockHeightOffset = transform.radius * transform.scale[1] * 0.7;

      transform.translate[1] = terrainHeight + rockHeightOffset;
    }
    
    this.heightsCalculated = true;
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
