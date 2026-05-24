import { CGFobject } from "../../lib/CGF.js";

/**
 * MyGrass - Generates a dense grid of grass blades.
 * Uses vertex shader for height and exclusion logic.
 */
export class MyGrass extends CGFobject {
  constructor(scene, minX, minZ, size, nrDivs, density) {
    super(scene);
    this.minX = minX;
    this.minZ = minZ;
    this.size = size;
    this.nrDivs = nrDivs;
    this.patchLength = size / nrDivs;
    this.density = density;
    this.initBuffers();
  }

  _rand(s) {
    const x = Math.sin(s * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  initBuffers() {
    this.vertices = [];
    this.normals = [];
    this.texCoords = [];
    this.indices = [];

    const hw = 0.05;
    let seed = Math.abs(this.minX * 1.5 + this.minZ * 2.5);

    for (let j = 0; j < this.nrDivs; j++) {
      for (let i = 0; i < this.nrDivs; i++) {
        const cx = this.minX + (i + 0.5) * this.patchLength;
        const cz = this.minZ + (j + 0.5) * this.patchLength;

        for (let b = 0; b < this.density; b++) {
          seed += 1.371;
          const r0 = this._rand(seed);
          const r1 = this._rand(seed + 7.777);
          const r2 = this._rand(seed + 13.139);
          const r3 = this._rand(seed + 23.987);

          const bx = cx + (r0 - 0.5) * this.patchLength;
          const bz = cz + (r1 - 0.5) * this.patchLength;

          const height = 0.6 + r2 * 0.4;
          const angle = r3 * 2.0 * Math.PI;
          const offsetX = Math.cos(angle) * 0.06;
          const offsetZ = Math.sin(angle) * 0.06;

          const base = this.vertices.length / 3;

          this.vertices.push(bx - hw, 0, bz);
          this.vertices.push(bx + hw, 0, bz);
          this.vertices.push(bx + offsetX, height, bz + offsetZ);

          this.texCoords.push(bx, bz, bx, bz, bx, bz);

          this.normals.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
          this.indices.push(base, base + 1, base + 2);
        }
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
