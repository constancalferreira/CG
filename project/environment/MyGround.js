import { CGFobject } from "../../lib/CGF.js";

export class MyGround extends CGFobject {
  constructor(scene, nDivs) {
    super(scene);
    this.nDivs = nDivs || 64;
    this.patchLength = 1.0 / this.nDivs;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    for (let j = 0; j <= this.nDivs; j++) {
      const z = -0.5 + j * this.patchLength;
      for (let i = 0; i <= this.nDivs; i++) {
        const x = -0.5 + i * this.patchLength;
        this.vertices.push(x, 0, z);
        this.normals.push(0, 1, 0);
        this.texCoords.push(i / this.nDivs, 1 - j / this.nDivs);
      }
    }

    for (let j = 0; j < this.nDivs; j++) {
      for (let i = 0; i < this.nDivs; i++) {
        const a = i + j * (this.nDivs + 1);
        const b = i + 1 + j * (this.nDivs + 1);
        const c = i + (j + 1) * (this.nDivs + 1);
        const d = i + 1 + (j + 1) * (this.nDivs + 1);

        this.indices.push(a, b, c);
        this.indices.push(b, d, c);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
