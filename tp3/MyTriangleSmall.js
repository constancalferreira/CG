import {CGFobject} from '../lib/CGF.js';

export class MyTriangleSmall extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            // Front 
            -1, 0, 0,   // 0
            1, 0, 0,    // 1
            0, 1, 0,     // 2

            // Back 
            -1, 0, 0,   // 3
            1, 0, 0,    // 4
            0, 1, 0     // 5
        ];

        this.indices = [
            // Front
            0, 1, 2,

            // Back
            2, 1, 0
        ];

        this.normals = [
            // Front
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,

            // Back
            0, 0, -1,
            0, 0, -1,
            0, 0, -1
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}
