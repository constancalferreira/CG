import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCircle } from './MyCircle.js';
import { MyQuad } from './MyQuad.js';

export class MyFlower extends CGFobject {
  constructor(scene, stemHeight, numPetals, numLeaves, petalAppearance) {
    super(scene);

    this.stemHeight = stemHeight;
    this.numPetals = numPetals;
    this.numLeaves = numLeaves;
    this.petalAppearance = petalAppearance;

    // Initialize primitives
    this.stem = new MyCylinder(this.scene, 8, 4);
    this.receptacle = this.scene.sphere; // Use the shared sphere primitive from the scene
    this.petal = new MyCircle(this.scene, 8); // Can scale this to look like a petal
    this.leaf = new MyQuad(this.scene); // Can also use MyCircle or a custom leaf primitive

    // Green material for stem and leaves
    this.greenMat = new CGFappearance(this.scene);
    this.greenMat.setAmbient(0.1, 0.4, 0.1, 1.0);
    this.greenMat.setDiffuse(0.2, 0.6, 0.2, 1.0);
    this.greenMat.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.greenMat.setShininess(5.0);

    // Yellow material for the center
    this.centerMat = new CGFappearance(this.scene);
    this.centerMat.setAmbient(0.4, 0.4, 0.1, 1.0);
    this.centerMat.setDiffuse(0.8, 0.8, 0.1, 1.0);
    this.centerMat.setSpecular(0.1, 0.1, 0.1, 1.0);
    this.centerMat.setShininess(10.0);
  }

  display() {
    // 1. Draw Stem
    this.scene.pushMatrix();
    this.greenMat.apply();
    // Cylinder is drawn along Z, so we rotate it to stand up on Y
    this.scene.rotate(-Math.PI / 2, 1, 0, 0);
    this.scene.scale(0.1, 0.1, this.stemHeight);
    this.stem.display();
    this.scene.popMatrix();

    // 2. Draw Leaves
    this.scene.pushMatrix();
    for (let i = 0; i < this.numLeaves; i++) {
      let leafHeight = this.stemHeight * (0.2 + (i * 0.6 / this.numLeaves)); // Distribute along stem
      let leafAngle = i * (Math.PI * 2 / 3); // Alternate rotation

      this.scene.pushMatrix();
      this.scene.translate(0, leafHeight, 0);
      this.scene.rotate(leafAngle, 0, 1, 0); // Spin around stem
      this.scene.rotate(Math.PI / 4, 1, 0, 0); // Tilt upwards
      this.scene.translate(0, 0.5, 0); // Move out from stem
      this.scene.scale(0.3, 0.6, 0.3); // Scale to look like a leaf
      this.leaf.display();
      this.scene.popMatrix();
    }
    this.scene.popMatrix();

    // 3. Draw Petals
    this.scene.pushMatrix();
    this.petalAppearance.apply();
    this.scene.translate(0, this.stemHeight, 0);

    let angleStep = (2 * Math.PI) / this.numPetals;
    for (let i = 0; i < this.numPetals; i++) {
      this.scene.pushMatrix();
      this.scene.rotate(i * angleStep, 0, 1, 0); // Rotate around center
      this.scene.rotate(-Math.PI / 8, 1, 0, 0); // Slight tilt outwards
      this.scene.translate(0, 0, 0.8); // Push out from center
      this.scene.scale(0.3, 0.3, 0.8); // Scale to an oval shape
      this.scene.rotate(-Math.PI / 2, 1, 0, 0); // Flatten the circle
      this.petal.display();
      this.scene.popMatrix();
    }
    this.scene.popMatrix();

    // 4. Draw Receptacle (Center)
    this.scene.pushMatrix();
    this.centerMat.apply();
    this.scene.translate(0, this.stemHeight, 0);
    this.scene.scale(0.4, 0.4, 0.4);
    const cullFaceWasEnabled = this.scene.gl.isEnabled(this.scene.gl.CULL_FACE);
    if (cullFaceWasEnabled) this.scene.gl.disable(this.scene.gl.CULL_FACE);
    this.receptacle.display();
    if (cullFaceWasEnabled) this.scene.gl.enable(this.scene.gl.CULL_FACE);
    this.scene.popMatrix();
  }
}