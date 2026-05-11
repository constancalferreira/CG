import { CGFobject } from "../../lib/CGF.js";

export class MyWagonPath extends CGFobject {
  constructor(scene, lengthDivs, widthDivs) {
    super(scene);
    this.lengthDivs = lengthDivs || 32;
    this.widthDivs = widthDivs || 4;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    const halfWidth = 0.12;

    for (let j = 0; j <= this.lengthDivs; j++) {
      const z = -0.5 + (j / this.lengthDivs);
      for (let i = 0; i <= this.widthDivs; i++) {
        const x = -halfWidth + (i / this.widthDivs) * (2 * halfWidth);
        this.vertices.push(x, 0.01, z);
        this.normals.push(0, 1, 0);
        this.texCoords.push(i / this.widthDivs, j / this.lengthDivs);
      }
    }

    for (let j = 0; j < this.lengthDivs; j++) {
      for (let i = 0; i < this.widthDivs; i++) {
        const a = i + j * (this.widthDivs + 1);
        const b = i + 1 + j * (this.widthDivs + 1);
        const c = i + (j + 1) * (this.widthDivs + 1);
        const d = i + 1 + (j + 1) * (this.widthDivs + 1);

        this.indices.push(a, b, c);
        this.indices.push(b, d, c);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
