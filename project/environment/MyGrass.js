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
    const d = x * 12.9898 + y * 78.233;
    const v = Math.sin(d) * 43758.5453123;
    return v - Math.floor(v);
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
    let v = 0;
    v += 0.5 * this._noise(x, y);
    v += 0.25 * this._noise(x * 2, y * 2);
    v += 0.125 * this._noise(x * 4, y * 4);
    v += 0.0625 * this._noise(x * 8, y * 8);
    return v;
  }

  _pathZ(x) {
    return this._fbm(x * 0.04, 0) * 14 - 7;
  }

  _onPath(x, z) {
    if (this.pathWidth <= 0) return false;
    const cz = this._pathZ(x);
    const dist = Math.abs(z - cz);
    const wv = 0.6 + 0.8 * this._fbm(x * 0.1, 7.3);
    return dist < this.pathWidth * 0.5 * wv;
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
    let seed = 0;

    for (let j = 0; j < this.nrDivs; j++) {
      for (let i = 0; i < this.nrDivs; i++) {
        const cx = -this.size / 2 + (i + 0.5) * this.patchLength;
        const cz = -this.size / 2 + (j + 0.5) * this.patchLength;

        if (Math.sqrt(cx * cx + cz * cz) > radius) continue;

        for (let b = 0; b < this.density; b++) {
          seed += 1.371;
          const r = [
            this._rand(seed),
            this._rand(seed + 7.777),
            this._rand(seed + 13.139),
            this._rand(seed + 23.987),
            this._rand(seed + 37.421),
          ];

          const bx = cx + (r[0] - 0.5) * this.patchLength * 0.8;
          const bz = cz + (r[1] - 0.5) * this.patchLength * 0.8;

          if (this._onPath(bx, bz)) continue;

          const height = 0.25 + r[2] * 0.35;
          const la = r[3] * 2 * Math.PI,
            lm = r[4] * 0.025;
          const lx = Math.cos(la) * lm,
            lz = Math.sin(la) * lm;

          const hw = 0.025,
            tw = 0.01;
          const verts = [
            [bx - hw, 0, bz],
            [bx + hw, 0, bz],
            [bx + tw + lx, height, bz + lz],
            [bx - tw + lx, height, bz + lz],
          ];

          const e1x = verts[1][0] - verts[0][0];
          const e1y = verts[1][1] - verts[0][1];
          const e1z = verts[1][2] - verts[0][2];
          const e2x = verts[2][0] - verts[0][0];
          const e2y = verts[2][1] - verts[0][1];
          const e2z = verts[2][2] - verts[0][2];
          let nx = e1y * e2z - e1z * e2y;
          let ny = e1z * e2x - e1x * e2z;
          let nz = e1x * e2y - e1y * e2x;
          const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (len > 0) {
            nx /= len;
            ny /= len;
            nz /= len;
          }

          const base = this.vertices.length / 3;

          for (let k = 0; k < 4; k++) {
            this.vertices.push(verts[k][0], verts[k][1], verts[k][2]);
            this.normals.push(nx, ny, nz);
            this.texCoords.push(r[0], height);
          }

          this.indices.push(base, base + 1, base + 2);
          this.indices.push(base, base + 2, base + 3);
        }
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
