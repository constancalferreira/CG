import { CGFobject } from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from '../tp2/MyParallelogram.js';
import { MyTriangle } from '../tp2/MyTriangle.js';
import { MyTriangleBig } from '../tp2/MyTriangleBig.js';
import { MyTriangleSmall } from '../tp2/MyTriangleSmall.js';

/**
 * MyTangram
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.diamond = new MyDiamond(this.scene);
        this.parallelogram = new MyParallelogram(this.scene);
        this.triangle = new MyTriangle(this.scene);
        this.btriangle = new MyTriangleBig(this.scene);
        this.striangle = new MyTriangleSmall(this.scene);
    }

    display() {
        const a = Math.PI / 4;

        // Head
        const headMatrix = [
          Math.cos(a), -Math.sin(a), 0, 0,
          Math.sin(a), Math.cos(a), 0, 0,
          0, 0, 1, 0,
          -Math.SQRT2 / 2, Math.SQRT2 / 2, 0, 1
        ]

        this.scene.pushMatrix();
        this.scene.multMatrix(headMatrix);
        this.diamond.display();
        this.scene.popMatrix();

        // Right Ear
        this.scene.pushMatrix();
        this.scene.translate(1, 1 + Math.SQRT2, 0);
        this.scene.rotate(2 * a, 0, 0, 1);
        this.triangle.display();
        this.scene.popMatrix();

        // Left Ear
        this.scene.pushMatrix();
        this.scene.translate(0, Math.SQRT2, 0);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.rotate( Math.PI / 4, 0, 0, 1);
        this.parallelogram.display();
        this.scene.popMatrix()

        // Arms
        this.scene.pushMatrix();
        this.scene.translate(0, -1, 0);
        this.scene.rotate(2 * a, 0, 0, 1);
        this.striangle.display();
        this.scene.popMatrix()

        this.scene.pushMatrix();
        this.scene.translate(-1, -2, 0);
        this.scene.rotate(-2 * a, 0, 0, 1);
        this.striangle.display();
        this.scene.popMatrix()

        // Body
        this.scene.pushMatrix();
        this.scene.translate(0, -2, 0);
        this.scene.rotate(-2 * a, 0, 0, 1);
        this.btriangle.display();
        this.scene.popMatrix()

        // Legs
        this.scene.pushMatrix();
        this.scene.translate(2 - Math.SQRT2, - 2 - Math.SQRT2, 0);
        this.scene.rotate(-3 * a, 0, 0, 1);
        this.btriangle.display();
        this.scene.popMatrix()
    }
}
