import {CGFobject} from '../lib/CGF.js';
/**
 * MyDiamond
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyDiamond extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}
	
	initBuffers() {
		this.vertices = [
			// Front 
			-1, 0, 0,	// 0
			0, -1, 0,	// 1
			0, 1, 0,	// 2
			1, 0, 0,	// 3

			// Back 
			-1, 0, 0,	// 4
			0, -1, 0,	// 5
			0, 1, 0,	// 6
			1, 0, 0		// 7
		];

		//Counter-clockwise reference of vertices
		this.indices = [
			// Front 
			0, 1, 2,
			1, 3, 2,

			// Back
			4, 6, 5,
        	5, 6, 7
		];

		this.normals = [
            // Front
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
			0, 0, 1,

            // Back
            0, 0, -1,
            0, 0, -1,
            0, 0, -1,
			0, 0, -1
        ];

		this.texCoords = [
			0.00, 0.50, 
			0.25, 0.75, 
			0.25, 0.25, 
			0.50, 0.50, 
			0.00, 0.50,
        	0.25, 0.75,
        	0.25, 0.25,
        	0.50, 0.50 
		];


		this.primitiveType = this.scene.gl.TRIANGLES;

		this.initGLBuffers();
	}
}

