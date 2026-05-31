import { CGFobject } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyUnitCube } from './MyUnitCube.js';

export class MyWheel extends CGFobject {
    constructor(scene, radius = 0.5, thickness = 0.2, numSpokes = 8) {
        super(scene);
        this.radius = radius;
        this.thickness = thickness;
        this.numSpokes = numSpokes;

        this.rim = new MyCylinder(this.scene, 40, 1);
        this.hub = new MyCylinder(this.scene, 20, 1);
        this.spoke = new MyUnitCube(this.scene);
    }

    display() {
        this.scene.pushMatrix();
        this.scene.scale(this.radius, this.radius, this.thickness);
        this.scene.translate(0, 0, -0.5);
        this.rim.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.scale(this.radius * 0.28, this.radius * 0.28, this.thickness * 1.1);
        this.scene.translate(0, 0, -0.5);
        this.hub.display();
        this.scene.popMatrix();

        const angleStep = (2 * Math.PI) / this.numSpokes;
        for (let i = 0; i < this.numSpokes; i++) {
            this.scene.pushMatrix();
            this.scene.rotate(i * angleStep, 0, 0, 1);
            const spokeLen = this.radius * 0.9;
            this.scene.translate(spokeLen / 2, 0, 0);
            this.scene.scale(spokeLen, this.radius * 0.12, this.thickness * 1.02);
            this.spoke.display();
            this.scene.popMatrix();
        }
    }
}
