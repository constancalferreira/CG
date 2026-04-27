import { CGFobject } from '../lib/CGF.js';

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

        //stacks are horizintal slices (0 to 90 for a half sphere)
        for (let stackNumber = 0; stackNumber <= this.stacks; stackNumber++) {

            // vertical angle theta (0 to 90 degrees)
            let theta = (stackNumber * Math.PI / 2) / this.stacks;
            let sinTheta = Math.sin(theta);
            let cosTheta = Math.cos(theta);

            // slices are vertical slices (like an orange)
            for (let sliceNumber = 0; sliceNumber <= this.slices; sliceNumber++) {
                // horizontal angle phi - go all around (0 to 2PI)
                let phi = (sliceNumber * 2 * Math.PI) / this.slices;
                let sinPhi = Math.sin(phi);
                let cosPhi = Math.cos(phi);

                // coordinate vertices (x, y, z)
                let x = cosTheta * cosPhi;
                let y = sinTheta;
                let z = cosTheta * sinPhi;

                this.vertices.push(x, y, z);

                //inverted normals
                this.normals.push(-x, -y, -z);

                let u = sliceNumber / this.slices;
                let v = 1 - (stackNumber / this.stacks);
                this.texCoords.push(u, v);
            }
        }

        for (let stackNumber = 0; stackNumber < this.stacks; stackNumber++) {
            for (let sliceNumber = 0; sliceNumber < this.slices; sliceNumber++) {
                // (this.slices + 1) is the number of vertices in a single stack ring
                let current = stackNumber * (this.slices + 1) + sliceNumber;
                let next = current + (this.slices + 1);

                // Inward-facing winding (camera is inside the dome)
                this.indices.push(current, current + 1, next);
                this.indices.push(current + 1, next + 1, next);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}