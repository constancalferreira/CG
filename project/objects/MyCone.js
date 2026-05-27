import { CGFobject } from "../../lib/CGF.js";

/**
 * MyCone
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - number of divisions around the Y axis
 * @param stacks - number of divisions along the Y axis
 */
export class MyCone extends CGFobject {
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

    var ang = 0;
    var alphaAng = (2 * Math.PI) / this.slices;

    for (var i = 0; i < this.slices; i++) {
      let cosAng = Math.cos(ang);
      let sinAng = Math.sin(ang);

      this.vertices.push(cosAng, 0, -sinAng);
      this.normals.push(cosAng, Math.cos(Math.PI / 4.0), -sinAng);
      // Map circular coordinates on XZ plane to [0,1] range for textures
      this.texCoords.push(0.5 + 0.5 * cosAng, 0.5 - 0.5 * sinAng);

      ang += alphaAng;
    }

    // Add peak vertex
    this.vertices.push(0, 1, 0);
    this.normals.push(0, 1, 0);
    this.texCoords.push(0.5, 0.5);

    // Add indices (triangles connecting base edges to the peak)
    for (var i = 0; i < this.slices; i++) {
      this.indices.push(i, (i + 1) % this.slices, this.slices);
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  updateBuffers(complexity) {
    this.slices = 3 + Math.round(9 * complexity);
    this.initBuffers();
    this.initNormalVizBuffers();
  }
}
