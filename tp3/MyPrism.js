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
		this.normals = [];

        let delta_angle = 2 * Math.PI / this.slices;

        for (let j = 0; j < this.stacks; j++) {
            for (let i = 0; i < this.slices; i++) {
                let angle_start = i * delta_angle;
                let angle_end = (i + 1) * delta_angle;

                let normal_angle = angle_start + delta_angle / 2;
                let normal_x = Math.cos(normal_angle);
                let normal_y = Math.sin(normal_angle);

                for (let k = 0; k < 4; k++) {
                    // k=0: bottom-left, k=1: bottom-right, k=2: top-left, k=3: top-right
                    let z = (k < 2) ? j / this.stacks : (j + 1) / this.stacks;
                    let angle = (k % 2 === 0) ? angle_start : angle_end;
                    let s = k % 2;
                    let t = Math.floor(k / 2);

                    this.vertices.push(Math.cos(angle), Math.sin(angle), z);
                    this.normals.push(normal_x, normal_y, 0);
                }

                let index = (j * this.slices + i) * 4;
                this.indices.push(index, index + 1, index + 2); // bottom-left, bottom-right, top-left
                this.indices.push(index + 1, index + 3, index + 2); // bottom-right, top-right, top-left
            }
        }

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}
    updateBuffers() {}
}
