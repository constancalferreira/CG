import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyParallelogram } from './MyParallelogram.js';
import { MyQuad } from './MyQuad.js';
import { MyTriangle } from './MyTriangle.js';
import { MyTriangleBig } from './MyTriangleBig.js';
import { MyTriangleSmall } from './MyTriangleSmall.js';

export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initParts();
        this.initMaterials();
    }

    initMaterials() {
        // Yellow
        this.yellow = new CGFappearance(this.scene);
        this.yellow.setAmbient(0.2, 0.2, 0, 1.0);
        this.yellow.setDiffuse(1, 1, 0, 1.0);
        this.yellow.setSpecular(1, 1, 1, 1);
        this.yellow.setShininess(100);

        // Pink
        this.pink = new CGFappearance(this.scene);
        this.pink.setAmbient(0.2, 0.14, 0.16, 1.0);
        this.pink.setDiffuse(1, 0.7, 0.8, 1.0);
        this.pink.setSpecular(1, 1, 1, 1);
        this.pink.setShininess(100);

        // Green
        this.green = new CGFappearance(this.scene);
        this.green.setAmbient(0, 0.2, 0, 1.0);
        this.green.setDiffuse(0, 1, 0, 1.0);
        this.green.setSpecular(1, 1, 1, 1);
        this.green.setShininess(100);

        // Purple
        this.purple = new CGFappearance(this.scene);
        this.purple.setAmbient(0.1, 0.06, 0.14, 1.0);
        this.purple.setDiffuse(0.5, 0.3, 0.7, 1.0);
        this.purple.setSpecular(1, 1, 1, 1);
        this.purple.setShininess(100);

        // Red 
        this.red = new CGFappearance(this.scene);
        this.red.setAmbient(0.2, 0, 0, 1.0);
        this.red.setDiffuse(1, 0, 0, 1.0);
        this.red.setSpecular(1, 1, 1, 1);
        this.red.setShininess(100);

        // Orange
        this.orange = new CGFappearance(this.scene);
        this.orange.setAmbient(0.2, 0.12, 0, 1.0);
        this.orange.setDiffuse(1, 0.6, 0, 1.0);
        this.orange.setSpecular(1, 1, 1, 1);
        this.orange.setShininess(100);

        // Blue
        this.blue = new CGFappearance(this.scene);
        this.blue.setAmbient(0, 0.1, 0.2, 1.0);
        this.blue.setDiffuse(0, 0.5, 1, 1.0);
        this.blue.setSpecular(1, 1, 1, 1);
        this.blue.setShininess(100);

    }

    initParts() {
        this.diamond = new MyDiamond(this.scene);
        this.parallelogram = new MyParallelogram(this.scene);
        this.triangle = new MyTriangle(this.scene);
        this.btriangle = new MyTriangleBig(this.scene, [1, 0, 1, 1, 0.5, 0.5]);
        this.btriangle2 = new MyTriangleBig(this.scene, [0, 0, 0.5, 0.5, 1, 0]);
        this.striangle = new MyTriangleSmall(this.scene, [0, 0, 0.25, 0.25, 0, 0.5]);
        this.striangle2 = new MyTriangleSmall(this.scene, [0.25, 0.75, 0.75, 0.75, 0.5, 0.5]);
    }

    display() {
        const a = Math.PI / 4;

        // Head (Diamond)
        this.scene.pushMatrix();
        this.scene.translate(-Math.SQRT2 / 2, Math.SQRT2 / 2, 0);
        this.scene.rotate(a, 0, 0, 1);
        this.scene.tangramMaterial.apply();
        this.diamond.display();
        this.scene.popMatrix();

        // Right Ear
        this.scene.pushMatrix();
        this.scene.translate(1, 1 + Math.SQRT2, 0);
        this.scene.rotate(2 * a, 0, 0, 1);
        //this.pink.apply();
        this.scene.tangramMaterial.apply();
        this.triangle.display();
        this.scene.popMatrix();

        // Left Ear (Parallelogram)
        this.scene.pushMatrix();
        this.scene.translate(0, Math.SQRT2, 0);
        this.scene.scale(-1, 1, 1); // Mirrored
        this.scene.rotate(a, 0, 0, 1);
        //this.yellow.apply();
        this.scene.tangramMaterial.apply();
        this.parallelogram.display();
        this.scene.popMatrix();

        // Arms (Small Triangles)
        this.scene.pushMatrix();
        this.scene.translate(0, -1, 0);
        this.scene.rotate(2 * a, 0, 0, 1);
        //this.purple.apply();
        this.scene.tangramMaterial.apply();
        this.striangle.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(-1, -2, 0);
        this.scene.rotate(-2 * a, 0, 0, 1);
        //this.red.apply();
        this.scene.tangramMaterial.apply();
        this.striangle2.display();
        this.scene.popMatrix();

        // Body (Big Triangle)
        this.scene.pushMatrix();
        this.scene.translate(0, -2, 0);
        this.scene.rotate(-2 * a, 0, 0, 1);
        //this.orange.apply();
        this.scene.tangramMaterial.apply();
        this.btriangle.display();
        this.scene.popMatrix();

        // Legs (Big Triangle)
        this.scene.pushMatrix();
        this.scene.translate(2 - Math.SQRT2, -2 - Math.SQRT2, 0);
        this.scene.rotate(-3 * a, 0, 0, 1);
        //this.blue.apply();
        this.scene.tangramMaterial.apply();
        this.btriangle2.display();
        this.scene.popMatrix();
    }
}