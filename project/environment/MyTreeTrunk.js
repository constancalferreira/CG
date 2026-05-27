import { CGFobject } from "../../lib/CGF.js";

/**
 * MyTreeTrunk
 * @constructor
 * @param scene - Reference to MyScene object
 * @param slices - Number of divisions around the longitudinal axis
 * @param stacks - Number of divisions along the height axis
 * @param bendX - Curvature intensity along local X axis
 * @param bendY - Curvature intensity along local Y axis
 */
export class MyTreeTrunk extends CGFobject {
  constructor(scene, slices, stacks, bendX = 0, bendY = 0) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.bendX = bendX;
    this.bendY = bendY;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    let deltaAngle = (2 * Math.PI) / this.slices;

    for (let j = 0; j <= this.stacks; j++) {
      let z = j / this.stacks;
      let v = 1.0 - z;
      
      // Taper: Trunk is wider at the base (z=0) and narrower at the top (z=1)
      let taper = 1.0 - z * 0.6;
      
      // Curve: Quadratic displacement along height (z)
      let bx = this.bendX * z * z;
      let by = this.bendY * z * z;

      for (let i = 0; i <= this.slices; i++) {
        let angle = i * deltaAngle;
        
        // Add subtle organic bark roughness
        let barkNoise = 0.95 + Math.random() * 0.1;
        
        let x = Math.cos(angle) * taper * barkNoise + bx;
        let y = Math.sin(angle) * taper * barkNoise + by;
        let u = i / this.slices;

        this.vertices.push(x, y, z);
        this.normals.push(Math.cos(angle), Math.sin(angle), 0);
        this.texCoords.push(u, v);
      }
    }

    for (let j = 0; j < this.stacks; j++) {
      for (let i = 0; i < this.slices; i++) {
        let first = j * (this.slices + 1) + i;
        let second = first + this.slices + 1;

        this.indices.push(first, first + 1, second);
        this.indices.push(second, first + 1, second + 1);
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
