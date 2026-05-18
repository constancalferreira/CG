import { CGFobject } from '../../lib/CGF.js';

/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyPrism extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            // Front
            -0.5, -0.5,  0.5, // 0  (Bottom Left)
             0.5, -0.5,  0.5, // 1  (Bottom Right)
             0.0,  0.5,  0.5, // 2  (Top Peak)

            // Back
            -0.5, -0.5, -0.5, // 3  (Bottom Left)
             0.5, -0.5, -0.5, // 4  (Bottom Right)
             0.0,  0.5, -0.5, // 5  (Top Peak)

            // Right
             0.5, -0.5,  0.5, // 6  (Bottom Right Front)
             0.5, -0.5, -0.5, // 7  (Bottom Right Back)
             0.0,  0.5, -0.5, // 8  (Top Peak Back)
             0.0,  0.5,  0.5, // 9  (Top Peak Front)

            // Left
             0.0,  0.5,  0.5, // 10 (Top Peak Front)
             0.0,  0.5, -0.5, // 11 (Top Peak Back)
            -0.5, -0.5, -0.5, // 12 (Bottom Left Back)
            -0.5, -0.5,  0.5, // 13 (Bottom Left Front)

            // Bottom
            -0.5, -0.5, -0.5, // 14 (Bottom Left Back)
             0.5, -0.5, -0.5, // 15 (Bottom Right Back)
             0.5, -0.5,  0.5, // 16 (Bottom Right Front)
            -0.5, -0.5,  0.5  // 17 (Bottom Left Front)
        ];

        this.indices = [
            // Front
            0, 1, 2,
            // Back
            5, 4, 3,
            // Right
            6, 7, 8,    6, 8, 9,
            // Left
            10, 11, 12, 10, 12, 13,
            // Bottom
            14, 15, 16, 14, 16, 17
        ];

        let nRight = [2/Math.sqrt(5), 1/Math.sqrt(5), 0]; 
        let nLeft  = [-2/Math.sqrt(5), 1/Math.sqrt(5), 0]; 

        this.normals = [
            // Front / Back
            0, 0, 1,   0, 0, 1,   0, 0, 1,
            0, 0,-1,   0, 0,-1,   0, 0,-1,
            // Right
            ...nRight, ...nRight, ...nRight, ...nRight,
            // Left
            ...nLeft,  ...nLeft,  ...nLeft,  ...nLeft,
            // Bottom
            0,-1, 0,   0,-1, 0,   0,-1, 0,   0,-1, 0
        ];

        this.texCoords = [
            // Front Cap
            0, 1,   1, 1,   0.5, 0,
            // Back Cap
            1, 1,   0, 1,   0.5, 0,
            // Right Face
            0, 1,   1, 1,   1, 0,   0, 0,
            // Left Face
            0, 0,   1, 0,   1, 1,   0, 1,
            // Bottom Face
            0, 0,   1, 0,   1, 1,   0, 1
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}