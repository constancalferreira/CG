import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyUnitCube } from './MyUnitCube.js';
import { MyWheel } from './MyWheel.js';
import { MyHay } from './MyHay.js';

export class MyWagon extends CGFobject {
    constructor(scene) {
        super(scene);

        this.wheel = new MyWheel(this.scene, 0.8, 0.28, 8);
        this.tongue = new MyCylinder(this.scene, 8, 1);
        this.bed = new MyUnitCube(this.scene);

        this.x = -2;
        this.y = 3;
        this.z = -35;
        this.heading = 0;

        this.speed = 0;
        this.maxSpeed = 6;
        this.acceleration = 10;

        this.steeringAngle = 0;
        this.maxSteeringAngle = Math.PI / 6;
        this.wheelAngle = 0;

        this.hayBale = new MyHay(this.scene);
        this.hayCount = 0;
        this.maxHay = 5;

        this._getHeight = null;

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

        if (this.speed > 0) {
            this.speed *= 0.93;
            if (this.speed < 0.01) this.speed = 0;
        }

        if (this.speed > 0) {
            this.heading += this.steeringAngle * this.speed * dt * 0.5;
        }

        let dirX = Math.sin(this.heading);
        let dirZ = Math.cos(this.heading);

        this.x += dirX * this.speed * dt;
        this.z += dirZ * this.speed * dt;

        const distance = this.speed * dt;
        if (this.wheel && this.wheel.radius) {
            this.wheelAngle += distance / this.wheel.radius;
        } else {
            this.wheelAngle += distance;
        }
    }

    accelerate(val) {
        this.speed += val;
        if (this.speed < 0) this.speed = 0;
        if (this.speed > this.maxSpeed) this.speed = this.maxSpeed;
    }

    turn(val) {
        this.steeringAngle = val;
    }

    pickupHay() {
        if (this.hayCount >= this.maxHay) return false;
        this.hayCount++;
        return true;
    }

    dropHay() {
        if (this.hayCount > 0) this.hayCount--;
    }

    display() {
        this.scene.pushMatrix();

        this.scene.translate(this.x, this.y, this.z);
        this.scene.rotate(this.heading, 0, 1, 0);

        this.woodMat.apply();

        this.scene.pushMatrix();
        this.scene.translate(0, this.wheel.radius * 2, 0);
        this.scene.scale(2, 0.5, 4);
        this.bed.display();
        this.scene.popMatrix();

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

        const cullFaceWasEnabled = this.scene.gl.isEnabled(this.scene.gl.CULL_FACE);
        if (cullFaceWasEnabled) this.scene.gl.disable(this.scene.gl.CULL_FACE);

        this.scene.pushMatrix();
        this.scene.translate(-1.1, this.wheel.radius, -1.5);
        this.scene.rotate(this.wheelAngle, 1, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(1.1, this.wheel.radius, -1.5);
        this.scene.rotate(this.wheelAngle, 1, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, this.wheel.radius, 1.5);
        this.scene.rotate(this.steeringAngle, 0, 1, 0);

        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0);
        this.scene.scale(0.1, 0.1, 3.5);
        this.tongue.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, 0, 3.2);
        this.scene.scale(1.4, 0.06, 0.08);
        this.bed.display();
        this.scene.popMatrix();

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

        if (this.leftHorse && this.rightHorse) {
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

        this.scene.pushMatrix();
        this.scene.translate(-1.1, 0, 0);
        this.scene.rotate(this.wheelAngle, 1, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(1.1, 0, 0);
        this.scene.rotate(this.wheelAngle, 1, 0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.wheel.display();
        this.scene.popMatrix();

        this.scene.popMatrix();

        if (cullFaceWasEnabled) this.scene.gl.enable(this.scene.gl.CULL_FACE);

        this.scene.popMatrix();
    }
}
