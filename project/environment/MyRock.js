import { CGFobject } from "../../lib/CGF.js";

export class MyRock extends CGFobject {
  constructor(scene, slices, stacks, radius = 1.0) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.radius = radius;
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

      let firstPerturbation = 0;
      
      // Medium variance (0.8 to 1.2)
      let polePerturbation = 0.8 + Math.random() * 0.4;

      for (let sliceNumber = 0; sliceNumber <= this.slices; sliceNumber++) {
        let phi = (sliceNumber * 2 * Math.PI) / this.slices;
        let sinPhi = Math.sin(phi);
        let cosPhi = Math.cos(phi);

        let x = this.radius * sinTheta * cosPhi;
        let y = this.radius * cosTheta;
        let z = this.radius * sinTheta * sinPhi;

        let perturbation;

        if (stackNumber === 0 || stackNumber === this.stacks) {
          perturbation = polePerturbation;
        } else {
          // Medium variance to create distinct chunks
          perturbation = 0.8 + Math.random() * 0.4;
          
          if (sliceNumber === 0) {
            firstPerturbation = perturbation;
          } else if (sliceNumber === this.slices) {
            perturbation = firstPerturbation;
          }
        }

        // Apply perturbation, and slightly squish the Y axis (multiply by 0.7) 
        // so it looks like a heavy rock resting on the ground
        let px = x * perturbation;
        let py = y * perturbation * 0.7; 
        let pz = z * perturbation;

        this.vertices.push(px, py, pz);

        // Keep normal as a perfect sphere for smooth lighting across the jagged edges
        this.normals.push(x, y, z);

        let u = sliceNumber / this.slices;
        let v = stackNumber / this.stacks;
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