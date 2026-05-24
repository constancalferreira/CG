import { CGFobject } from '../../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

export class MyWindow extends CGFobject {
  constructor(scene) {
    super(scene);
    this.quad = new MyQuad(this.scene);
  }

  display(darkGlassMat, whiteTrimMat) {
    darkGlassMat.apply();
    this.scene.pushMatrix();
    this.scene.scale(1.0, 1.0, 1.0);
    this.quad.display();
    this.scene.popMatrix();

    whiteTrimMat.apply();
    this.scene.pushMatrix();
    this.scene.translate(-0.5, 0.0, 0.005);
    this.scene.scale(0.06, 1.0, 1.0);
    this.quad.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.5, 0.0, 0.005);
    this.scene.scale(0.06, 1.0, 1.0);
    this.quad.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, 0.5, 0.005);
    this.scene.scale(1.0, 0.06, 1.0);
    this.quad.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, -0.5, 0.005);
    this.scene.scale(1.0, 0.06, 1.0);
    this.quad.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, 0.0, 0.006);
    this.scene.scale(1.0, 0.04, 1.0);
    this.quad.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0.0, 0.0, 0.006);
    this.scene.scale(0.04, 1.0, 1.0);
    this.quad.display();
    this.scene.popMatrix();
  }
}
