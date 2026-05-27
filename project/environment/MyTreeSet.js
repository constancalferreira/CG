import { CGFobject } from "../../lib/CGF.js";
import { MyTree } from "./MyTree.js";

/**
 * MyTreeSet
 * @constructor
 * @param scene - Reference to MyScene object
 * @param numTrees - Number of trees to scatter
 * @param floorSize - Size of the terrain floor
 */
export class MyTreeSet extends CGFobject {
  constructor(scene, numTrees, floorSize) {
    super(scene);
    this.numTrees = numTrees;
    this.floorSize = floorSize;
    
    // Slight sink into the terrain to make sure the trunk is firmly rooted
    this.surfaceOffset = -0.1; 

    this.trees = [];
    this.heightsCalculated = false;

    this.generateTrees();
  }

  generateTrees() {
    for (let i = 0; i < this.numTrees; i++) {
      // Variations in trunk and canopy dimensions
      let trunkHeight = 1.5 + Math.random() * 1.0;
      let trunkRadius = 0.18 + Math.random() * 0.1;
      let coneHeight = 2.2 + Math.random() * 1.2;
      let coneRadius = 0.9 + Math.random() * 0.5;

      let tree = new MyTree(this.scene, trunkHeight, trunkRadius, coneHeight, coneRadius);

      // Random placement across terrain, avoiding the paths
      let tx = 0;
      let tz = 0;
      let attempts = 0;
      const maxAttempts = 30;
      let spawnRange = this.floorSize * 0.45;

      do {
        tx = (Math.random() - 0.5) * this.floorSize;
        tz = (Math.random() - 0.5) * this.floorSize;
        attempts++;
      } while (
        (this.scene.rockSet && this.scene.rockSet.isOnPath(tx, tz) || Math.sqrt(tx * tx + tz * tz) > spawnRange) && 
        attempts < maxAttempts
      );

      let rotY = Math.random() * Math.PI * 2;
      let scale = 0.8 + Math.random() * 0.4;

      this.trees.push({
        tree: tree,
        x: tx,
        y: 0,
        z: tz,
        rotY: rotY,
        scale: scale
      });
    }
  }

  updateTreeHeights() {
    if (this.heightsCalculated) return;

    if (
      !this.scene.heightMap.image ||
      !this.scene.baseHeightMap.image ||
      !this.scene.heightMap.image.complete ||
      !this.scene.baseHeightMap.image.complete
    ) {
      return;
    }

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
