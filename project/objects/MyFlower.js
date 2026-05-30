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

    this.stem = new MyCylinder(this.scene, 8, 4);
    this.receptacle = this.scene.sphere;
    this.petal = new MyCircle(this.scene, 8);
    this.leaf = new MyQuad(this.scene);

    this.greenMat = new CGFappearance(this.scene);
    this.greenMat.setAmbient(0.1, 0.4, 0.1, 1.0);
    this.greenMat.setDiffuse(0.2, 0.6, 0.2, 1.0);
    this.greenMat.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.greenMat.setShininess(5.0);

    this.centerMat = new CGFappearance(this.scene);
    this.centerMat.setAmbient(0.4, 0.4, 0.1, 1.0);
    this.centerMat.setDiffuse(0.8, 0.8, 0.1, 1.0);
    this.centerMat.setSpecular(0.1, 0.1, 0.1, 1.0);
    this.centerMat.setShininess(10.0);
  }

  display() {
    this.scene.pushMatrix();
    this.greenMat.apply();
    this.scene.rotate(-Math.PI / 2, 1, 0, 0);
    this.scene.scale(0.1, 0.1, this.stemHeight);
    this.stem.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    for (let i = 0; i < this.numLeaves; i++) {
      let leafHeight = this.stemHeight * (0.2 + (i * 0.6 / this.numLeaves));
      let leafAngle = i * (Math.PI * 2 / 3);

      this.scene.pushMatrix();
      this.scene.translate(0, leafHeight, 0);
      this.scene.rotate(leafAngle, 0, 1, 0);
      this.scene.rotate(Math.PI / 4, 1, 0, 0);
      this.scene.translate(0, 0.5, 0);
      this.scene.scale(0.3, 0.6, 0.3);
      this.leaf.display();
      this.scene.popMatrix();
    }
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.petalAppearance.apply();
    this.scene.translate(0, this.stemHeight, 0);

    let angleStep = (2 * Math.PI) / this.numPetals;
    for (let i = 0; i < this.numPetals; i++) {
      this.scene.pushMatrix();
      this.scene.rotate(i * angleStep, 0, 1, 0);
      this.scene.rotate(-Math.PI / 8, 1, 0, 0);
      this.scene.translate(0, 0, 0.8);
      this.scene.scale(0.3, 0.3, 0.8);
      this.scene.rotate(-Math.PI / 2, 1, 0, 0);
      this.petal.display();
      this.scene.popMatrix();
    }
    this.scene.popMatrix();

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
