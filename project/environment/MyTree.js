import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MyTreeTrunk } from "./MyTreeTrunk.js";
import { MyTreeLeaves } from "./MyTreeLeaves.js";

/**
 * MyTree
 * @constructor
 * @param scene - Reference to MyScene object
 * @param trunkHeight - Height of the trunk
 * @param trunkRadius - Radius of the trunk
 * @param coneHeight - Height of the main foliage
 * @param coneRadius - Radius of the main foliage
 */
export class MyTree extends CGFobject {
  constructor(scene, trunkHeight = 2.0, trunkRadius = 0.25, coneHeight = 3.0, coneRadius = 1.7) {
    super(scene);

    this.trunkHeight = trunkHeight;
    this.trunkRadius = trunkRadius;
    this.coneHeight = coneHeight;
    this.coneRadius = coneRadius;

    let bendX = (Math.random() - 0.5) * 0.35;
    let bendY = (Math.random() - 0.5) * 0.35;

    this.trunk = new MyTreeTrunk(this.scene, 12, 5, bendX, bendY);
    this.leaves = new MyTreeLeaves(this.scene, 12, 5);

    this.initMaterials();
  }

  initMaterials() {
    // Wood bark texture for trunk (reused from scene's fence texture)
    this.trunkAppearance = new CGFappearance(this.scene);
    this.trunkAppearance.setAmbient(0.25, 0.15, 0.05, 1.0);
    this.trunkAppearance.setDiffuse(0.35, 0.2, 0.1, 1.0);
    this.trunkAppearance.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.trunkAppearance.setShininess(2.0);
    if (this.scene.fenceTexture) {
      this.trunkAppearance.setTexture(this.scene.fenceTexture);
      this.trunkAppearance.setTextureWrap("REPEAT", "REPEAT");
    }

    this.treeAppearance = new CGFappearance(this.scene);
    this.treeAppearance.setAmbient(0.1, 0.35, 0.1, 1.0);
    this.treeAppearance.setDiffuse(0.2, 0.55, 0.2, 1.0);
    this.treeAppearance.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.treeAppearance.setShininess(2.0);
    if (this.scene.groundTexture) {
      this.treeAppearance.setTexture(this.scene.groundTexture);
      this.treeAppearance.setTextureWrap("REPEAT", "REPEAT");
    }
  }

  display() {
    this.scene.pushMatrix();
    this.trunkAppearance.apply();
    this.scene.rotate(-Math.PI / 2, 1, 0, 0);
    this.scene.scale(this.trunkRadius, this.trunkRadius, this.trunkHeight);
    this.trunk.display();
    this.scene.popMatrix();

    this.treeAppearance.apply();

    let numLayers = 3;
    for (let i = 0; i < numLayers; i++) {
      this.scene.pushMatrix();

      // Tiers at 30%, 62%, 95% of trunk height — each smaller than the one below
      let yFrac    = 0.30 + i * 0.325;
      let sizeFrac = 1.0  - i * 0.28;
      let scaleH   = this.coneHeight * sizeFrac;
      let scaleR   = this.coneRadius * sizeFrac;
      let yOffset  = this.trunkHeight * yFrac;

      this.scene.translate(0, yOffset, 0);
      this.scene.scale(scaleR, scaleH, scaleR);

      this.leaves.display();
      this.scene.popMatrix();
    }
  }
}
