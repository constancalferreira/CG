import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MyCylinder } from "../objects/MyCylinder.js";
import { MyCone } from "../objects/MyCone.js";

/**
 * MyTree
 * @constructor
 * @param scene - Reference to MyScene object
 * @param trunkHeight - Height of the trunk cylinder
 * @param trunkRadius - Radius of the trunk cylinder
 * @param coneHeight - Height of the main foliage cone
 * @param coneRadius - Radius of the main foliage cone
 */
export class MyTree extends CGFobject {
  constructor(scene, trunkHeight = 2.0, trunkRadius = 0.25, coneHeight = 3.0, coneRadius = 1.2) {
    super(scene);

    this.trunkHeight = trunkHeight;
    this.trunkRadius = trunkRadius;
    this.coneHeight = coneHeight;
    this.coneRadius = coneRadius;

    this.cylinder = new MyCylinder(this.scene, 12, 1);
    this.cone = new MyCone(this.scene, 12, 1);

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

    // Green foliage texture for canopy (reused from scene's ground/terrain texture)
    this.canopyAppearance = new CGFappearance(this.scene);
    this.canopyAppearance.setAmbient(0.1, 0.35, 0.1, 1.0);
    this.canopyAppearance.setDiffuse(0.2, 0.55, 0.2, 1.0);
    this.canopyAppearance.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.canopyAppearance.setShininess(2.0);
    if (this.scene.groundTexture) {
      this.canopyAppearance.setTexture(this.scene.groundTexture);
      this.canopyAppearance.setTextureWrap("REPEAT", "REPEAT");
    }
  }

  display() {
    // 1. Draw trunk (cylinder goes along local Z axis by default, rotate -90 degrees around X to stand along Y)
    this.scene.pushMatrix();
    this.trunkAppearance.apply();
    this.scene.rotate(-Math.PI / 2, 1, 0, 0);
    this.scene.scale(this.trunkRadius, this.trunkRadius, this.trunkHeight);
    this.cylinder.display();
    this.scene.popMatrix();

    // 2. Draw canopy (stacked cones pointing along Y axis)
    this.canopyAppearance.apply();

    // Draw 3 layers of cones for a classic layered tree / pine tree look
    let numLayers = 3;
    for (let i = 0; i < numLayers; i++) {
      this.scene.pushMatrix();

      // Calculate scale and translation for each stacked layer
      let scaleH = this.coneHeight * (1.0 - i * 0.15);
      let scaleR = this.coneRadius * (1.0 - i * 0.2);
      let yOffset = this.trunkHeight + (i * this.coneHeight * 0.25);

      this.scene.translate(0, yOffset, 0);
      this.scene.scale(scaleR, scaleH, scaleR);

      this.cone.display();
      this.scene.popMatrix();
    }
  }
}
