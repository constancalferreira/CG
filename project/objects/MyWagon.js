import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyUnitCube } from './MyUnitCube.js';
import { MyWheel } from './MyWheel.js';

export class MyWagon extends CGFobject {
    constructor(scene) {
        super(scene);

        // 1. Initialize Primitives
        // Wheel primitive with spokes (reduced size)
        this.wheel = new MyWheel(this.scene, 0.8, 0.28, 8);
        this.tongue = new MyCylinder(this.scene, 8, 1);
        this.bed = new MyUnitCube(this.scene);

        // 2. Articulation Variables
        this.wheelAngle = 0;     // Controls the rolling of the wheels
        this.steeringAngle = 0;  // Controls the turning of the front axle/tongue

        this.initMaterials();
    }

    initMaterials() {
        this.woodMat = new CGFappearance(this.scene);
        this.woodMat.setAmbient(0.3, 0.2, 0.1, 1);
        this.woodMat.setDiffuse(0.6, 0.4, 0.2, 1);
        // (You can map your wood_plank.avif texture here later)
    }

    // This method will be called from your game loop (update function)
    updateWheels(speed, turnAngle) {
        // Increment wheel rotation based on speed
        // (speed / radius) gives a mathematically accurate roll, adjust multiplier as needed
        this.wheelAngle += speed * 0.1;

        // Set the steering angle directly
        this.steeringAngle = turnAngle;
    }

    display() {
        this.scene.pushMatrix();
        this.woodMat.apply();

        // --- 1. WAGON BED ---
        this.scene.pushMatrix();
        this.scene.translate(0, this.wheel.radius * 2, 0); // Lift off the ground proportionally to wheel size
        this.scene.scale(2, 0.5, 4);   // Width, Height, Length
        this.bed.display();
        this.scene.popMatrix();

        // Temporarily disable face culling so thin wheel geometry is visible from all sides
        const cullFaceWasEnabled = this.scene.gl.isEnabled(this.scene.gl.CULL_FACE);
        if (cullFaceWasEnabled) this.scene.gl.disable(this.scene.gl.CULL_FACE);

        // --- 2. BACK WHEELS (Rolling only) ---
        // Back Left Wheel
        this.scene.pushMatrix();
        this.scene.translate(-1.1, this.wheel.radius, -1.5); // Move to back left
        this.scene.rotate(this.wheelAngle, 1, 0, 0); // Articulation: Roll!
        this.scene.rotate(Math.PI / 2, 0, 1, 0); // Align cylinder to face outwards
        this.scene.scale(1, 1, 1);
        this.wheel.display();
        this.scene.popMatrix();

        // Back Right Wheel
        this.scene.pushMatrix();
        this.scene.translate(1.1, this.wheel.radius, -1.5); // Move to back right
        this.scene.rotate(this.wheelAngle, 1, 0, 0); // Articulation: Roll!
        this.scene.rotate(Math.PI / 2, 0, 1, 0); // Align cylinder
        this.scene.scale(1, 1, 1);
        this.wheel.display();
        this.scene.popMatrix();


        // --- 3. FRONT AXLE (Steering AND Rolling) ---
        this.scene.pushMatrix();
        // Move the pivot point to the center of the front axle (use wheel radius)
        this.scene.translate(0, this.wheel.radius, 1.5);
        // Articulation: Steer the whole front assembly!
        this.scene.rotate(this.steeringAngle, 0, 1, 0);

        // 3a. Front Tongue
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0); // Starts at the axle
        // Cylinder is drawn along Z, so we just scale it to make it long
        this.scene.scale(0.1, 0.1, 2.5);
        this.tongue.display();
        this.scene.popMatrix();

        // 3b. Front Left Wheel
            this.scene.pushMatrix();
            this.scene.translate(-1.1, 0, 0); // Relative to the axle center
        this.scene.rotate(this.wheelAngle, 1, 0, 0); // Articulation: Roll!
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
            this.scene.scale(1, 1, 1);
        this.wheel.display();
        this.scene.popMatrix();

        // 3c. Front Right Wheel
            this.scene.pushMatrix();
            this.scene.translate(1.1, 0, 0); // Relative to the axle center
        this.scene.rotate(this.wheelAngle, 1, 0, 0); // Articulation: Roll!
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
            this.scene.scale(1, 1, 1);
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.popMatrix(); // End of Front Axle Assembly

        // Restore culling state after drawing wheels
        if (cullFaceWasEnabled) this.scene.gl.enable(this.scene.gl.CULL_FACE);

        this.scene.popMatrix(); // End of Wagon
    }
}
// ...