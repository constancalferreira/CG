import {CGFobject} from '../lib/CGF.js';

export class MyTriangleBig extends CGFobject {
    constructor(scene, texCoords) {
        super(scene);
        this.initBuffers(texCoords);
    }

    initBuffers(texCoords) {
        this.vertices = [
            // Front 
            -2, 0, 0,    // 0
            2, 0, 0,     // 1
            0, 2, 0,      // 2 

            // Back 
            -2, 0, 0,    // 3
            2, 0, 0,     // 4
            0, 2, 0      // 5 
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

        this.texCoords = texCoords || [
            0.5, 0,
            1.0, 0,
            0.75, 0.5
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}
