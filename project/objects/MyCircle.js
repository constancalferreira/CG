import { CGFobject } from '../../lib/CGF.js';

export class MyCircle extends CGFobject {
    constructor(scene, slices) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);

        let delta_angle = 2 * Math.PI / this.slices;

        for (let i = 0; i <= this.slices; i++) {
            let angle = i * delta_angle;
            let x = Math.cos(angle);
            let y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            
            let u = 0.5 + 0.5 * x;
            let v = 0.5 - 0.5 * y;
            this.texCoords.push(u, v);
        }

        for (let i = 1; i <= this.slices; i++) {
            this.indices.push(0, i, i + 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}