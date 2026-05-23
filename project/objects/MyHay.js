import { CGFobject } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js'; 
import { MyCircle } from './MyCircle.js'; // 1. Import the new circle primitive

export class MyHay extends CGFobject {
  constructor(scene) {
    super(scene);
    this.baleBody = new MyCylinder(this.scene, 20, 1);
    this.baleCap = new MyCircle(this.scene, 20); // 2. Change this from MyCylinder to MyCircle
  }

  display() {
    let gl = this.scene.gl;

    this.scene.pushMatrix();
    this.scene.rotate(Math.PI / 2, 0, 1, 0); 
    this.scene.scale(0.7, 0.7, 1.4);
    this.scene.translate(0, 0, -0.5);

    // Draw the hollow outer tube cylinder
    this.baleBody.display();

    // Disable face culling so the flat caps render from both outer perspectives
    gl.disable(gl.CULL_FACE);

    // Draw Right End Cap
    this.scene.pushMatrix();
    this.scene.translate(0, 0, 1.0);
    this.baleCap.display();
    this.scene.popMatrix();

    // Draw Left End Cap
    this.scene.pushMatrix();
    this.scene.translate(0, 0, 0.0);
    this.baleCap.display();
    this.scene.popMatrix();

    // Restore face culling state for the rest of your scene
    gl.enable(gl.CULL_FACE);

    this.scene.popMatrix();
  }
}