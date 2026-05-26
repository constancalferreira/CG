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
        // Draw rim (a fat cylinder)
        this.scene.pushMatrix();
        this.scene.scale(this.radius, this.radius, this.thickness);
        this.rim.display();
        this.scene.popMatrix();

        // Draw hub (small center cylinder)
        this.scene.pushMatrix();
        this.scene.scale(this.radius * 0.28, this.radius * 0.28, this.thickness * 1.1);
        this.hub.display();
        this.scene.popMatrix();

        // Draw spokes as thin scaled cubes radiating from center in the wheel plane (XY)
        const angleStep = (2 * Math.PI) / this.numSpokes;
        for (let i = 0; i < this.numSpokes; i++) {
            this.scene.pushMatrix();
            this.scene.rotate(i * angleStep, 0, 0, 1); // rotate around wheel axis (Z)
            // Move outward along X to sit between hub and rim
            const spokeLen = this.radius * 0.9;
            this.scene.translate(spokeLen / 2, 0, 0);
            // Spoke thickness: long along X, thin in Y, slight thickness in Z
            this.scene.scale(spokeLen, this.radius * 0.12, this.thickness * 1.02);
            this.spoke.display();
            this.scene.popMatrix();
        }
    }
}
