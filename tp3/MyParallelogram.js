import { CGFobject } from '../lib/CGF.js';
/**
 * MyDiamond
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyParallelogram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            //Bottom
            0, 0, 0, // 0
            1, 0, 0, // 1
            2, 0, 0, // 2
            //Top
            3, 1, 0, // 3
            2, 1, 0, // 4
            1, 1, 0 // 5
        ];

        this.indices = [
           // Front Faces (Counter-clockwise)
            0, 1, 5,
            1, 2, 5,
            2, 4, 5,
            2, 3, 4,

            // Back Faces (Clockwise)
            5, 1, 0,
            5, 2, 1,
            5, 4, 2,
            4, 3, 2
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


        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}
