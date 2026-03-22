import {CGFobject} from '../lib/CGF.js';
/**
 * MyPrism
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyPrism extends CGFobject {
	constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;

		this.initBuffers();
	}

	initBuffers() {
		this.vertices = [];
		this.indices = [];

		let current_angle = 0;
		let delta_angle = 2 * Math.PI / this.slices;

		for (let j = 0; j <= this.stacks; j++) {
			let z = j / this.stacks;
			for (let i = 0; i <= this.slices; i++) {
				current_angle = i * delta_angle;

				let x = Math.cos(current_angle);
				let y = Math.sin(current_angle);

				this.vertices.push(x, y, z);
			}
		}

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}
}
