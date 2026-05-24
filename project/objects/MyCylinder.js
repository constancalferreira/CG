import {CGFobject} from '../../lib/CGF.js';

export class MyCylinder extends CGFobject {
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
        this.texCoords = [];

        let delta_angle = 2 * Math.PI / this.slices;

        for (let j = 0; j <= this.stacks; j++) {
            let z = j / this.stacks;
            let v = 1.0 - (j / this.stacks);
            
            for (let i = 0; i <= this.slices; i++) {
                let angle = i * delta_angle;
                let x = Math.cos(angle);
                let y = Math.sin(angle);
                let u = i / this.slices;

                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0);
                this.texCoords.push(u, v);
            }
        }

        for (let j = 0; j < this.stacks; j++) {
            for (let i = 0; i < this.slices; i++) {
                let first = j * (this.slices + 1) + i;
                let second = first + this.slices + 1;

                this.indices.push(first, first + 1, second);
                this.indices.push(second, first + 1, second + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}