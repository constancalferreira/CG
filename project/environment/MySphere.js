import { CGFobject } from "../../lib/CGF.js";

export class MySphere extends CGFobject {
  constructor(scene, slices, stacks) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    for (let stackNumber = 0; stackNumber <= this.stacks; stackNumber++) {
      let theta = (stackNumber * Math.PI) / this.stacks;
      let sinTheta = Math.sin(theta);
      let cosTheta = Math.cos(theta);

      for (let sliceNumber = 0; sliceNumber <= this.slices; sliceNumber++) {
        let phi = (sliceNumber * 2 * Math.PI) / this.slices;
        let sinPhi = Math.sin(phi);
        let cosPhi = Math.cos(phi);

        let x = sinTheta * cosPhi;
        let y = cosTheta;
        let z = sinTheta * sinPhi;

        this.vertices.push(x, y, z);
        this.normals.push(x, y, z);

        let u = sliceNumber / this.slices;
        let v = 1 - stackNumber / this.stacks;
        this.texCoords.push(u, v);
      }
    }

    for (let stackNumber = 0; stackNumber < this.stacks; stackNumber++) {
      for (let sliceNumber = 0; sliceNumber < this.slices; sliceNumber++) {
        let current = stackNumber * (this.slices + 1) + sliceNumber;
        let next = current + (this.slices + 1);

        this.indices.push(current, next, current + 1);
        this.indices.push(current + 1, next, next + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
