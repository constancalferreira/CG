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

        // 1. Global State Variables
        this.x = 0;
        this.y = 0; // Wagon stays on the ground
        this.z = 0;
        this.heading = 0; // Wagon's rotation around Y axis (Orientation from Z+)
        
        // 2. Kinematics Variables
        this.speed = 0;
        this.maxSpeed = 10;
        this.acceleration = 5;
        
        // 3. Articulation Variables
        this.steeringAngle = 0; // Angle of the front wheels
        this.maxSteeringAngle = Math.PI / 6; // Limit how much the wheels can turn (30 degrees)
        this.wheelAngle = 0; // Rolling animation

        this.initMaterials();
    }

    initMaterials() {
        this.woodMat = new CGFappearance(this.scene);
        this.woodMat.setAmbient(0.3, 0.2, 0.1, 1);
        this.woodMat.setDiffuse(0.6, 0.4, 0.2, 1);
        // (You can map your wood_plank.avif texture here later)
    }

    setHorses(leftHorse, rightHorse) {
        this.leftHorse = leftHorse;
        this.rightHorse = rightHorse;
    }

    // This method will be called from your game loop (update function)
    updateWheels(speed, turnAngle) {
        // Increment wheel rotation based on speed
        // (speed / radius) gives a mathematically accurate roll, adjust multiplier as needed
        this.wheelAngle += speed * 0.1;

        // Set the steering angle directly
        this.steeringAngle = turnAngle;
    }

    update(deltaTime) {
        // Convert time to seconds for easier math
        let dt = deltaTime / 1000; 

        // 1. Apply Steering to Heading (Only turn if the wagon is actually moving)
        if (this.speed > 0) {
            // The rate of turning depends on speed and the front wheel steering angle
            this.heading += this.steeringAngle * this.speed * dt * 0.5; 
        }

        // 2. Calculate Directional Vector (Orientation from Z+)
        let dirX = Math.sin(this.heading);
        let dirZ = Math.cos(this.heading);

        // 3. Update Position
        this.x += dirX * this.speed * dt;
        this.z += dirZ * this.speed * dt;

        // 4. Update Wheel Animation (Roll wheels based on distance traveled)
            // Wheel rolling: angular displacement = distance / radius
            // distance = speed * dt
            const distance = this.speed * dt;
            if (this.wheel && this.wheel.radius) {
                this.wheelAngle += distance / this.wheel.radius;
            } else {
                this.wheelAngle += distance; // fallback
            }
    }

// Helper methods called by keyboard input
accelerate(val) {
    this.speed += val;
    if (this.speed < 0) this.speed = 0; // Forward only!
    if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
}

turn(val) {
    this.steeringAngle = val;
}

    display() {
        this.scene.pushMatrix();

        // Apply Global Transform (Move the entire wagon)
        this.scene.translate(this.x, this.y, this.z);
        this.scene.rotate(this.heading, 0, 1, 0);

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

        // 3b. Horses (hitched to the tongue, inside the steering assembly)
        if (this.leftHorse && this.rightHorse) {
            // Model exported from 3ds Max with Z-up → rotate -90° around X maps Z→Y.
            // Head is at negative model-Y, so -model_y faces forward (+Z) automatically.
            const horseScale = 0.05;
            const horseOffsetZ = 5.0;
            const horseSpread = 1.0;
            const horseY = -0.8;
            this.scene.pushMatrix();
            this.scene.translate(-horseSpread, horseY, horseOffsetZ);
            this.scene.scale(horseScale, horseScale, horseScale);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            this.leftHorse.display();
            this.scene.popMatrix();
            this.scene.pushMatrix();
            this.scene.translate(horseSpread, horseY, horseOffsetZ);
            this.scene.scale(horseScale, horseScale, horseScale);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            this.rightHorse.display();
            this.scene.popMatrix();
        }

        // 3c. Front Left Wheel
        this.scene.pushMatrix();
        this.scene.translate(-1.1, 0, 0); // Relative to the axle center
        this.scene.rotate(this.wheelAngle, 1, 0, 0); // Articulation: Roll!
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(1, 1, 1);
        this.wheel.display();
        this.scene.popMatrix();

        // 3d. Front Right Wheel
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