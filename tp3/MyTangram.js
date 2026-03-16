import { CGFobject } from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from './MyParallelogram.js';
import { MyTriangle } from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';

export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initParts();
    }

    initParts() {
        this.diamond = new MyDiamond(this.scene);
        this.parallelogram = new MyParallelogram(this.scene);
        this.triangle = new MyTriangle(this.scene);
        this.btriangle = new MyTriangleBig(this.scene);
        this.striangle = new MyTriangleSmall(this.scene);
    }

    enableNormalViz() {
        this.diamond.enableNormalViz();
        this.parallelogram.enableNormalViz();
        this.triangle.enableNormalViz();
        this.btriangle.enableNormalViz();
        this.striangle.enableNormalViz();
    }

    disableNormalViz() {
        this.diamond.disableNormalViz();
        this.parallelogram.disableNormalViz();
        this.triangle.disableNormalViz();
        this.btriangle.disableNormalViz();
        this.striangle.disableNormalViz();
    }

    display() {
        const a = Math.PI / 4;

        // Head (Diamond)
        this.scene.pushMatrix();
        this.scene.translate(-Math.SQRT2 / 2, Math.SQRT2 / 2, 0);
        this.scene.rotate(a, 0, 0, 1);
        this.diamond.display();
        this.scene.popMatrix();

        // Right Ear
        this.scene.pushMatrix();
        this.scene.translate(1, 1 + Math.SQRT2, 0);
        this.scene.rotate(2 * a, 0, 0, 1);
        this.triangle.display();
        this.scene.popMatrix();

        // Left Ear (Parallelogram)
        this.scene.pushMatrix();
        this.scene.translate(0, Math.SQRT2, 0);
        this.scene.scale(-1, 1, 1); // Mirrored
        this.scene.rotate(a, 0, 0, 1);
        this.parallelogram.display();
        this.scene.popMatrix();

        // Arms (Small Triangles)
        this.scene.pushMatrix();
        this.scene.translate(0, -1, 0);
        this.scene.rotate(2 * a, 0, 0, 1);
        this.striangle.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-1, -2, 0);
        this.scene.rotate(-2 * a, 0, 0, 1);
        this.striangle.display();
        this.scene.popMatrix();

        // Body (Big Triangle)
        this.scene.pushMatrix();
        this.scene.translate(0, -2, 0);
        this.scene.rotate(-2 * a, 0, 0, 1);
        this.btriangle.display();
        this.scene.popMatrix();

        // Legs (Big Triangle)
        this.scene.pushMatrix();
        this.scene.translate(2 - Math.SQRT2, -2 - Math.SQRT2, 0);
        this.scene.rotate(-3 * a, 0, 0, 1);
        this.btriangle.display();
        this.scene.popMatrix();
    }
}