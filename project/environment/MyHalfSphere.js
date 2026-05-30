import { CGFobject } from "../../lib/CGF.js";

export class MyHalfSphere extends CGFobject {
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
      let theta = (stackNumber * Math.PI) / 2 / this.stacks;
      let sinTheta = Math.sin(theta);
      let cosTheta = Math.cos(theta);

      for (let sliceNumber = 0; sliceNumber <= this.slices; sliceNumber++) {
        let phi = (sliceNumber * 2 * Math.PI) / this.slices;
        let sinPhi = Math.sin(phi);
        let cosPhi = Math.cos(phi);

        let x = cosTheta * cosPhi;
        let y = sinTheta;
        let z = cosTheta * sinPhi;

        this.vertices.push(x, y, z);

        this.normals.push(-x, -y, -z);

        let u = sliceNumber / this.slices;
        let v = 1 - stackNumber / this.stacks;
        this.texCoords.push(u, v);
      }
    }

    for (let stackNumber = 0; stackNumber < this.stacks; stackNumber++) {
      for (let sliceNumber = 0; sliceNumber < this.slices; sliceNumber++) {
        let current = stackNumber * (this.slices + 1) + sliceNumber;
        let next = current + (this.slices + 1);

        this.indices.push(next, current, current + 1);
        this.indices.push(current + 1, next + 1, next);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
