import { CGFobject } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCircle } from './MyCircle.js';

export class MyHay extends CGFobject {
  constructor(scene) {
    super(scene);
    this.baleBody = new MyCylinder(this.scene, 20, 1);
    this.baleCap = new MyCircle(this.scene, 20);
  }

  display() {
    let gl = this.scene.gl;

    this.scene.pushMatrix();
    this.scene.rotate(Math.PI / 2, 0, 1, 0);
    this.scene.scale(0.7, 0.7, 1.4);
    this.scene.translate(0, 0, -0.5);

    this.baleBody.display();

    gl.disable(gl.CULL_FACE);

    this.scene.pushMatrix();
    this.scene.translate(0, 0, 1.0);
    this.baleCap.display();
    this.scene.popMatrix();

    this.scene.pushMatrix();
    this.scene.translate(0, 0, 0.0);
    this.baleCap.display();
    this.scene.popMatrix();

    gl.enable(gl.CULL_FACE);

    this.scene.popMatrix();
  }
}
