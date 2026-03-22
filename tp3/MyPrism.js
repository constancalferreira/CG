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

		for (let j = 0; j < this.stacks; j++) {
			for (let i = 0; i < this.slices; i++) {
				let base_index = j * (this.slices + 1) + i;
				let v1 = base_index;
				let v2 = base_index + 1;
				let v3 = base_index + (this.slices + 1);
				let v4 = base_index + (this.slices + 1) + 1;

				this.indices.push(v1, v2, v3);
				this.indices.push(v2, v4, v3);
			}
		}

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
    }

    updateBuffers() {}
}
