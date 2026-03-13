import {CGFobject} from '../lib/CGF.js';
/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}

	initBuffers() {
        this.vertices = [
            // Top
            -0.5, 0.5, 0.5, // 0
            0.5, 0.5, 0.5, // 1
            0.5, 0.5, -0.5, // 2
            -0.5, 0.5, -0.5, // 3
            // Bottom
            -0.5, -0.5, 0.5, // 4
            0.5, -0.5, 0.5, // 5
            0.5, -0.5, -0.5, // 6
            -0.5, -0.5, -0.5, // 7
		];

		// Counter-clockwise reference of vertices
        this.indices = [
            // Top
            0, 1, 2,
            0, 2, 3,
            // Front
            0, 5, 1,
            0, 4, 5,
            // Right side
            2, 1, 5,
            2, 5, 6,
            // Bottom
            6, 5, 4,
            7, 6, 4,
            // Back
            7, 3, 2,
            7, 2, 6,
            // Left side
            3, 4, 0,
            3, 7, 4
		];

		//The defined indices (and corresponding vertices)
		//will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;

		this.initGLBuffers();
	}
}
