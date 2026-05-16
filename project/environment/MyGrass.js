import { CGFobject } from "../../lib/CGF.js";

export class MyGrass extends CGFobject {
  constructor(scene, nrDivs, size, density, pathWidth) {
    super(scene);
    this.nrDivs = nrDivs;
    this.size = size;
    this.patchLength = size / nrDivs;
    this.density = density;
    this.pathWidth = pathWidth || 0;
    this.initBuffers();
  }

  _hash2(x, y) {
    const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453123;
    return s - Math.floor(s);
  }

  _noise(x, y) {
    const ix = Math.floor(x),
      iy = Math.floor(y);
    const fx = x - ix,
      fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = this._hash2(ix, iy),
      b = this._hash2(ix + 1, iy);
    const c = this._hash2(ix, iy + 1),
      d = this._hash2(ix + 1, iy + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  _fbm(x, y) {
    return (
      0.5 * this._noise(x, y) +
      0.25 * this._noise(x * 2, y * 2) +
      0.125 * this._noise(x * 4, y * 4) +
      0.0625 * this._noise(x * 8, y * 8)
    );
  }

  _pathZ(x) {
    return this._fbm(x * 0.04, 0) * 14 - 7;
  }

  _onPath(x, z) {
    if (this.pathWidth <= 0) return false;
    const cz = this._pathZ(x);
    return (
      Math.abs(z - cz) <
      this.pathWidth * 0.5 * (0.6 + 0.8 * this._fbm(x * 0.1, 7.3))
    );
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

    const radius = this.size * 0.5;
    const hw = 0.025;
    let seed = 0;

    for (let j = 0; j < this.nrDivs; j++) {
      for (let i = 0; i < this.nrDivs; i++) {
        const cx = -this.size / 2 + (i + 0.5) * this.patchLength;
        const cz = -this.size / 2 + (j + 0.5) * this.patchLength;

        if (Math.sqrt(cx * cx + cz * cz) > radius) continue;

        for (let b = 0; b < this.density; b++) {
          seed += 1.371;

          const r0 = this._rand(seed);
          const r1 = this._rand(seed + 7.777);
          const bx = cx + (r0 - 0.5) * this.patchLength * 0.8;
          const bz = cz + (r1 - 0.5) * this.patchLength * 0.8;

          if (this._onPath(bx, bz)) continue;

          const r2 = this._rand(seed + 13.139);
          const r3 = this._rand(seed + 23.987);
          const r4 = this._rand(seed + 37.421);

          const height = 0.25 + r2 * 0.35;
          const la = r3 * 2 * Math.PI,
            lm = r4 * 0.025;
          const lx = Math.cos(la) * lm,
            lz = Math.sin(la) * lm;

          const ny = -2 * hw * lz;
          const nz = 2 * hw * height;
          const len = Math.sqrt(ny * ny + nz * nz);
          const nyl = len > 0 ? ny / len : 0;
          const nzl = len > 0 ? nz / len : 1;

          const base = this.vertices.length / 3;

          this.vertices.push(bx - hw, 0, bz);
          this.vertices.push(bx + hw, 0, bz);
          this.vertices.push(bx + lx, height, bz + lz);

          this.normals.push(0, nyl, nzl, 0, nyl, nzl, 0, nyl, nzl);

          this.texCoords.push(r0, height, r0, height, r0, height);

          this.indices.push(base, base + 1, base + 2);
        }
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
