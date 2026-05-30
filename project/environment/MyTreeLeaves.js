import { CGFobject } from "../../lib/CGF.js";

/**
 * MyTreeLeaves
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

    this.freq = 4 + Math.floor(Math.random() * 4);
    this.amp = 0.12 + Math.random() * 0.1;
    this.yAmp = 0.05 + Math.random() * 0.05;
    this.phase = Math.random() * Math.PI * 2;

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

      let radius = 1.0 - y;

      for (let i = 0; i <= this.slices; i++) {
        let angle = i * deltaAngle;

        let foliageNoise = 1.0;
        let yNoise = 0.0;
        if (y < 1.0) {
          foliageNoise = 1.0 + this.amp * Math.sin(angle * this.freq + this.phase);
          yNoise = this.yAmp * Math.cos(angle * this.freq + this.phase) * (1.0 - y);
        }

        let cosAng = Math.cos(angle);
        let sinAng = Math.sin(angle);

        let x = cosAng * radius * foliageNoise;
        let z = -sinAng * radius * foliageNoise;
        let py = y + yNoise;

        let u = 0.5 + 0.5 * cosAng * radius;
        let w = 0.5 - 0.5 * sinAng * radius;

        this.vertices.push(x, py, z);
        this.normals.push(cosAng, Math.cos(Math.PI / 4.0), -sinAng);
        this.texCoords.push(u, w);
      }
    }

    for (let j = 0; j < this.stacks; j++) {
      for (let i = 0; i < this.slices; i++) {
        let current = j * (this.slices + 1) + i;
        let next = current + this.slices + 1;

        this.indices.push(current, current + 1, next);
        this.indices.push(next, current + 1, next + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
