import { CGFobject } from '../../lib/CGF.js';

export class MyGambrelWall extends CGFobject {
  constructor(scene) {
    super(scene);
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [
      -4.5, 8.0, 0.0,
       4.5, 8.0, 0.0,
       1.908, 12.489, 0.0,
       0.0, 13.0, 0.0,
      -1.908, 12.489, 0.0,
    ];

    this.indices = [
      0, 1, 2,
      0, 2, 3,
      0, 3, 4,
    ];

    this.normals = [
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
    ];

    this.texCoords = [
      0.0, 1.0,
      1.0, 1.0,
      0.712, 0.102,
      0.5, 0.0,
      0.288, 0.102,
    ];

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
