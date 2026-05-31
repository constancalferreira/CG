import { MyScatteredSet } from "./MyScatteredSet.js";
import { MyTree } from "./MyTree.js";

/**
 * MyTreeSet
 * @constructor
 * @param scene - Reference to MyScene object
 * @param numTrees - Number of trees to scatter
 * @param floorSize - Size of the terrain floor
 */
export class MyTreeSet extends MyScatteredSet {
  constructor(scene, numTrees, floorSize) {
    super(scene, floorSize);
    this.numTrees = numTrees;

    this.surfaceOffset = -0.1;

    this.trees = [];
    this.heightsCalculated = false;

    this.generateTrees();
  }

  generateTrees() {
    for (let i = 0; i < this.numTrees; i++) {
      let trunkHeight = 14 + Math.random() * 8;
      let trunkRadius = 0.4 + Math.random() * 0.25;
      let coneHeight  = 4 + Math.random() * 2.5;
      let coneRadius  = 3.5 + Math.random() * 1.5;

      let tree = new MyTree(this.scene, trunkHeight, trunkRadius, coneHeight, coneRadius);

      let spawnRange = this.floorSize * 0.45;
      let pos = this._findValidSpawnPoint(spawnRange);

      let rotY = Math.random() * Math.PI * 2;
      let scale = 0.8 + Math.random() * 0.4;

      this.trees.push({
        tree: tree,
        x: pos.x,
        y: 0,
        z: pos.z,
        rotY: rotY,
        scale: scale
      });
    }
  }

  updateTreeHeights() {
    if (this.heightsCalculated || !this.isTerrainLoaded()) return;

    this.heightsCalculated = true;

    for (let t of this.trees) {
      t.y = this.scene.getTerrainHeightAt(t.x, t.z) + this.surfaceOffset;
    }
  }

  display() {
    this.updateTreeHeights();

    for (let t of this.trees) {
      this.scene.pushMatrix();
      this.scene.translate(t.x, t.y, t.z);
      this.scene.rotate(t.rotY, 0, 1, 0);
      this.scene.scale(t.scale, t.scale, t.scale);

      t.tree.display();

      this.scene.popMatrix();
    }
  }
}
