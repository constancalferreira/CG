import { CGFobject } from '../../lib/CGF.js';
import { MyUnitCube } from './MyUnitCube.js';

export class MyFence extends CGFobject {
  constructor(scene) {
    super(scene);
    this.timber = new MyUnitCube(this.scene);
  }

  display() {
    this.scene.pushMatrix();
    this.scene.translate(-1.0, 0.6, 0.0);
    this.scene.scale(0.12, 1.2, 0.12);
    this.timber.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, 0.95, 0.0);
    this.scene.rotate(0.05, 0, 0, 1);
    this.scene.scale(2.1, 0.08, 0.06);
    this.timber.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, 0.60, 0.05);
    this.scene.rotate(-0.04, 0, 0, 1);
    this.scene.scale(2.1, 0.08, 0.06);
    this.timber.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, 0.25, -0.05);
    this.scene.rotate(0.03, 0, 0, 1);
    this.scene.scale(2.1, 0.08, 0.06);
    this.timber.display();
    this.scene.popMatrix();
  }
}