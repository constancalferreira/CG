import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyUnitCube } from './MyUnitCube.js';
import { MyWheel } from './MyWheel.js';
import { MyHay } from './MyHay.js';

export class MyWagon extends CGFobject {
    constructor(scene) {
        super(scene);

        // 1. Initialize Primitives
        // Wheel primitive with spokes (reduced size)
        this.wheel = new MyWheel(this.scene, 0.8, 0.28, 8);
        this.tongue = new MyCylinder(this.scene, 8, 1);
        this.bed = new MyUnitCube(this.scene);

        // 1. Global State Variables (starting position in front of barn)
        this.x = -25;
        this.y = 0; // Wagon stays on the ground
        this.z = -5;
        this.heading = 0; // Wagon's rotation around Y axis (Orientation from Z+)
        
        // 2. Kinematics Variables
        this.speed = 0;
        this.maxSpeed = 5;
        this.acceleration = 5;
        
        // 3. Articulation Variables
        this.steeringAngle = 0; // Angle of the front wheels
        this.maxSteeringAngle = Math.PI / 6; // Limit how much the wheels can turn (30 degrees)
        this.wheelAngle = 0; // Rolling animation

        this.hayBale = new MyHay(this.scene);
        this.hayCount = 0;
        this.maxHay = 5;

        this._getHeight = null;
        this._prevValidX = -25;
        this._prevValidZ = -5;

        this.initMaterials();
    }

    initMaterials() {
        this.woodMat = new CGFappearance(this.scene);
        this.woodMat.setAmbient(0.3, 0.2, 0.1, 1);
        this.woodMat.setDiffuse(0.6, 0.4, 0.2, 1);

        this.hayMat = new CGFappearance(this.scene);
        this.hayMat.setAmbient(0.5, 0.35, 0.1, 1.0);
        this.hayMat.setDiffuse(0.8, 0.6, 0.2, 1.0);
        this.hayMat.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.hayMat.setShininess(5.0);
    }

    setHorses(leftHorse, rightHorse) {
        this.leftHorse = leftHorse;
        this.rightHorse = rightHorse;
    }

    setGetHeight(fn) {
        this._getHeight = fn;
    }

    update(deltaTime) {
        let dt = deltaTime / 1000;

        // 1. Rolling friction (wagon slows down when no keys held — release W to coast to a stop)
        if (this.speed > 0) {
            this.speed *= 0.93;
            if (this.speed < 0.01) this.speed = 0;
        }

        // 2. Save previous position for collision rollback
        const prevX = this.x;
        const prevZ = this.z;
        const prevHeading = this.heading;

        // 3. Apply Steering to Heading (only turn while moving)
        if (this.speed > 0) {
            this.heading += this.steeringAngle * this.speed * dt * 0.5;
        }

        // 4. Calculate Directional Vector (Orientation from Z+)
        let dirX = Math.sin(this.heading);
        let dirZ = Math.cos(this.heading);

        // 5. Update Position
        this.x += dirX * this.speed * dt;
        this.z += dirZ * this.speed * dt;

        // 6. Collision detection — reject movement if invalid, with bounce-back
        if (!this._isPositionValid(this.x, this.z)) {
            const bounce = 0.3;
            this.x = prevX - dirX * bounce;
            this.z = prevZ - dirZ * bounce;
            this.heading = prevHeading;
            this.speed = 0;
        } else {
            this._prevValidX = this.x;
            this._prevValidZ = this.z;
        }

        // 7. Update Wheel Animation
        const distance = this.speed * dt;
        if (this.wheel && this.wheel.radius) {
            this.wheelAngle += distance / this.wheel.radius;
        } else {
            this.wheelAngle += distance;
        }
    }

    _isPositionValid(x, z) {
        // Fence / world boundary
        if (x < -58 || x > 8 || z < -73 || z > 10) return false;

        // Barn exclusion zone: barn at (-25, -25), size 9×12.
        // The wagon + horses span ~10 units from center in the heading direction,
        // so expand the barn AABB by that radius so the barn can't clip any part.
        const wagonRadius = 11.0;
        const barnCX = -25, barnCZ = -25;
        const barnHalfW = 4.5, barnHalfD = 6.0;
        const cx = Math.abs(x - barnCX), cz = Math.abs(z - barnCZ);
        if (cx < barnHalfW + wagonRadius && cz < barnHalfD + wagonRadius) return false;

        return true;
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

pickupHay() {
    if (this.hayCount < this.maxHay) this.hayCount++;
}

dropHay() {
    if (this.hayCount > 0) this.hayCount--;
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

        // --- 1b. HAY BALES on the wagon bed ---
        if (this.hayCount > 0) {
            this.hayMat.apply();
            const hayY = this.wheel.radius * 2 + 0.4;
            const haySpacing = 0.7;
            let count = 0;
            for (let iz = -1; iz <= 1 && count < this.hayCount; iz++) {
                for (let ix = -1; ix <= 0 && count < this.hayCount; ix++) {
                    if (ix === -1 && iz === 1) continue;
                    this.scene.pushMatrix();
                    this.scene.translate(ix * haySpacing + 0.35, hayY, iz * haySpacing * 0.8);
                    this.scene.scale(0.7, 0.7, 0.7);
                    this.hayBale.display();
                    this.scene.popMatrix();
                    count++;
                }
            }
            this.woodMat.apply();
        }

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

        // 3a. Front Tongue (extended to reach the double-tree)
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0);
        this.scene.scale(0.1, 0.1, 3.5);
        this.tongue.display();
        this.scene.popMatrix();

        // 3a-i. Harness: double-tree crossbar
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 3.2);
        this.scene.scale(1.4, 0.06, 0.08);
        this.bed.display();
        this.scene.popMatrix();

        // 3a-ii. Harness: left and right trace shafts
        const shaftLen = 0.8;
        this.scene.pushMatrix();
        this.scene.translate(-0.55, -0.3, 3.2);
        this.scene.rotate(-0.3, 1, 0, 0);
        this.scene.scale(0.035, 0.035, shaftLen);
        this.tongue.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0.55, -0.3, 3.2);
        this.scene.rotate(-0.3, 1, 0, 0);
        this.scene.scale(0.035, 0.035, shaftLen);
        this.tongue.display();
        this.scene.popMatrix();

        // 3b. Horses (hitched inside the steering assembly)
        if (this.leftHorse && this.rightHorse) {
            // Model exported from 3ds Max with Z-up → rotate -90° around X maps Z→Y.
            // Head is at negative model-Y, so -model_y faces forward (+Z) automatically.
            const horseScale = 0.05;
            const horseOffsetZ = 3.5;
            const horseSpread = 0.7;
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