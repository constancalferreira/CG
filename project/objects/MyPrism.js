import { CGFobject } from '../../lib/CGF.js';

export class MyPrism extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -0.5, -0.5,  0.5,
             0.5, -0.5,  0.5,
             0.0,  0.5,  0.5,

            -0.5, -0.5, -0.5,
             0.5, -0.5, -0.5,
             0.0,  0.5, -0.5,

             0.5, -0.5,  0.5,
             0.5, -0.5, -0.5,
             0.0,  0.5, -0.5,
             0.0,  0.5,  0.5,

             0.0,  0.5,  0.5,
             0.0,  0.5, -0.5,
            -0.5, -0.5, -0.5,
            -0.5, -0.5,  0.5,

            -0.5, -0.5, -0.5,
             0.5, -0.5, -0.5,
             0.5, -0.5,  0.5,
            -0.5, -0.5,  0.5
        ];

        this.indices = [
            0, 1, 2,
            5, 4, 3,
            6, 7, 8,    6, 8, 9,
            10, 11, 12, 10, 12, 13,
            14, 15, 16, 14, 16, 17
        ];

        let nRight = [2/Math.sqrt(5), 1/Math.sqrt(5), 0];
        let nLeft  = [-2/Math.sqrt(5), 1/Math.sqrt(5), 0];

        this.normals = [
            0, 0, 1,   0, 0, 1,   0, 0, 1,
            0, 0,-1,   0, 0,-1,   0, 0,-1,
            ...nRight, ...nRight, ...nRight, ...nRight,
            ...nLeft,  ...nLeft,  ...nLeft,  ...nLeft,
            0,-1, 0,   0,-1, 0,   0,-1, 0,   0,-1, 0
        ];

        this.texCoords = [
            0, 1,   1, 1,   0.5, 0,
            1, 1,   0, 1,   0.5, 0,
            0, 1,   1, 1,   1, 0,   0, 0,
            0, 0,   1, 0,   1, 1,   0, 1,
            0, 0,   1, 0,   1, 1,   0, 1
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
