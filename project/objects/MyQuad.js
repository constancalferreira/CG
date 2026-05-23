import { CGFobject } from '../../lib/CGF.js';

export class MyQuad extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.5, -0.5, 0, // 0 - Bottom Left
             0.5, -0.5, 0, // 1 - Bottom Right
             0.5,  0.5, 0, // 2 - Top Right
            -0.5,  0.5, 0  // 3 - Top Left
        ];

        this.indices = [
            0, 1, 2,
            2, 3, 0
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];

        this.texCoords = [
            0, 1,   // Bottom Left
            1, 1,   // Bottom Right
            1, 0,   // Top Right
            0, 0    // Top Left
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}