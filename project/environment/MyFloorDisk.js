import { CGFobject } from "../../lib/CGF.js";

export class MyFloorDisk extends CGFobject {
  constructor(scene, slices) {
    super(scene);
    this.slices = slices;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    // Center vertex
    this.vertices.push(0, 0, 0);
    this.normals.push(0, 1, 0);
    this.texCoords.push(0.5, 0.5);

    // Ring vertices on XZ plane
    for (let i = 0; i <= this.slices; i++) {
      const phi = (i * 2 * Math.PI) / this.slices;
      const x = Math.cos(phi);
      const z = Math.sin(phi);

      this.vertices.push(x, 0, z);
      this.normals.push(0, 1, 0);
      this.texCoords.push(0.5 + 0.5 * x, 0.5 + 0.5 * z);
    }

    // Inward-facing for dome interior (visible from +Y side)
    for (let i = 1; i <= this.slices; i++) {
      this.indices.push(0, i + 1, i);
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
