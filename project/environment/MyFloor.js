import { CGFobject } from "../../lib/CGF.js";

/**
 * MyFloor
 * @constructor
 * @param scene - Reference to MyScene object
 * @param nrDivs - number of divisions in both directions of the surface
 * @param minS - minimum texture coordinate in S
 * @param maxS - maximum texture coordinate in S
 * @param minT - minimum texture coordinate in T
 * @param maxT - maximum texture coordinate in T
 */
export class MyFloor extends CGFobject {
  constructor(scene, nrDivs, minS, maxS, minT, maxT) {
    super(scene);
    nrDivs = typeof nrDivs !== "undefined" ? nrDivs : 1;
    this.nrDivs = nrDivs;
    this.patchLength = 1.0 / nrDivs;
    this.minS = minS || 0;
    this.maxS = maxS || 1;
    this.minT = minT || 0;
    this.maxT = maxT || 1;
    this.q = (this.maxS - this.minS) / this.nrDivs;
    this.w = (this.maxT - this.minT) / this.nrDivs;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.normals = [];
    this.texCoords = [];

    var zCoord = -0.5;
    for (var j = 0; j <= this.nrDivs; j++) {
      var xCoord = -0.5;
      for (var i = 0; i <= this.nrDivs; i++) {
        this.vertices.push(xCoord, 0, zCoord);
        this.normals.push(0, 1, 0);
        this.texCoords.push(this.minS + i * this.q, this.minT + j * this.w);
        xCoord += this.patchLength;
      }
      zCoord += this.patchLength;
    }

    this.indices = [];
    for (var j = 0; j < this.nrDivs; j++) {
      for (var i = 0; i < this.nrDivs; i++) {
        var k1 = j * (this.nrDivs + 1) + i;
        var k2 = k1 + this.nrDivs + 1;

        this.indices.push(k1, k2, k1 + 1);
        this.indices.push(k1 + 1, k2, k2 + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
