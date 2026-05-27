import { CGFobject } from "../../lib/CGF.js";

/**
 * MyTreeCanopy
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - Number of divisions around the vertical axis
 * @param stacks - Number of horizontal layers to ruffle
 */
export class MyTreeLeaves extends CGFobject {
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

    let deltaAngle = (2 * Math.PI) / this.slices;

    for (let j = 0; j <= this.stacks; j++) {
      let y = j / this.stacks;
      let v = 1.0 - y;

      // Radius tapers from 1.0 at base (y=0) to 0.0 at peak (y=1)
      let radius = 1.0 - y;

      for (let i = 0; i <= this.slices; i++) {
        let angle = i * deltaAngle;

        // Add random leafy/ruffled noise to the foliage
        // The noise is larger at the base and shrinks to 0 at the peak
        let foliageNoise = 1.0;
        if (y < 1.0) {
          foliageNoise = 0.85 + Math.random() * 0.3;
        }

        let cosAng = Math.cos(angle);
        let sinAng = Math.sin(angle);

        let x = cosAng * radius * foliageNoise;
        let z = -sinAng * radius * foliageNoise;

        // Circular texture coordinate mapping
        let u = 0.5 + 0.5 * cosAng * radius;
        let w = 0.5 - 0.5 * sinAng * radius;

        this.vertices.push(x, y, z);
        this.normals.push(cosAng, Math.cos(Math.PI / 4.0), -sinAng);
        this.texCoords.push(u, w);
      }
    }

    for (let j = 0; j < this.stacks; j++) {
      for (let i = 0; i < this.slices; i++) {
        let current = j * (this.slices + 1) + i;
        let next = current + this.slices + 1;

        this.indices.push(current, next, current + 1);
        this.indices.push(current + 1, next, next + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
