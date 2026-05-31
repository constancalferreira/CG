import { CGFappearance } from '../../lib/CGF.js';
import { CGFOBJModel } from './CGFOBJModel.js';

export class MyHorse {
  constructor(scene, objText) {
    this.scene = scene;
    this.model = new CGFOBJModel(scene, objText);
    this.initMaterials();
  }

  initMaterials() {
    this.bodyMat = new CGFappearance(this.scene);
    this.bodyMat.setAmbient(0.2, 0.12, 0.06, 1);
    this.bodyMat.setDiffuse(0.45, 0.28, 0.14, 1);
    this.bodyMat.setSpecular(0.05, 0.05, 0.05, 1);
    this.bodyMat.setShininess(1);

    this.maneMat = new CGFappearance(this.scene);
    this.maneMat.setAmbient(0.08, 0.04, 0.02, 1);
    this.maneMat.setDiffuse(0.15, 0.08, 0.04, 1);
    this.maneMat.setSpecular(0.0, 0.0, 0.0, 1);
    this.maneMat.setShininess(1);
  }

  display() {
    this.bodyMat.apply();
    this.model.display();
  }
}
