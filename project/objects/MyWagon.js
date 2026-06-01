import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyUnitCube } from './MyUnitCube.js';
import { MyWheel } from './MyWheel.js';
import { MyHay } from './MyHay.js';
import { MyCanopy } from './MyCanopy.js';
import { MyCircle } from './MyCircle.js';

/**
 * MyWagon – hierarchical model of a covered wagon.
 *
 * Component hierarchy (world space, from bottom to top):
 *
 *  Wagon root (translate + heading)
 *  ├── Axle rear  (cylinder along X, at z = -bedHalf)
 *  │   ├── Wheel rear-left
 *  │   └── Wheel rear-right
 *  ├── Axle front (cylinder along X, at z = +bedHalf)  — steers
 *  │   ├── Wheel front-left
 *  │   └── Wheel front-right
 *  ├── Wagon bed (scaled cube)
 *  │   ├── Left side-board
 *  │   ├── Right side-board
 *  │   ├── Front end-board
 *  │   └── Rear end-board
 *  ├── Hay bales (on front half of bed)
 *  ├── Canopy cover (arched, over BACK half of bed)
 *  │   └── Canopy ribs (cylinders)
 *  └── Tongue + shafts (at front axle centre, steers with front axle)
 *      └── Horses (OBJ, attached to shaft tips)
 */
export class MyWagon extends CGFobject {
    constructor(scene) {
        super(scene);

        // --- Dimensions (tweak here to resize everything together) ----------
        this.wheelRadius   = 1.7;    // rear wheel radius
        this.wheelFront    = 1.3;    // front wheel radius (smaller)
        this.wheelThick    = 0.40;
        this.numSpokes     = 10;

        this.bedW  = 2.6;    // half-width of bed (total = 5.2)
        this.bedH  = 0.55;   // height of bed planks
        this.bedHL = 4.2;    // half-length of bed (total ≈ 8.4)

        // Z positions of axles (in wagon-local space, bed centred at 0)
        this.rearAxleZ  = -this.bedHL + 0.3;
        this.frontAxleZ =  this.bedHL - 0.3;

        // Y of axle centres (wheel sits on ground → centre at wheelRadius)
        this.rearAxleY  = this.wheelRadius;
        this.frontAxleY = this.wheelFront;

        // Y of bed bottom surface
        this.bedBottomY = this.rearAxleY + this.wheelRadius * 0.15;
        // (bed is slightly above the rear wheel top so it looks supported)
        this.bedBottomY = this.rearAxleY + 0.05;

        // --- Motion state ---------------------------------------------------
        this.x = -35;   // on the path (barn entrance X = -35)
        this.y = 3;
        this.z = -15;   // partway down the path toward the drop-off (Z=-41)
        this.heading = 0; // facing away from the drop-off, toward the hay fields
        this.speed = 0;
        this.maxSpeed = 6;
        this.acceleration = 10;    // used by WagonController
        this.steeringAngle = 0;
        this.maxSteeringAngle = Math.PI / 6;
        this.wheelAngle = 0;

        // --- Hay payload ----------------------------------------------------
        this.hayCount = 0;
        this.maxHay   = 2;

        // --- Terrain callback -----------------------------------------------
        this._getHeight = null;

        // --- Geometry primitives -------------------------------------------
        this.rearWheel  = new MyWheel(scene, this.wheelRadius, this.wheelThick, this.numSpokes);
        this.frontWheel = new MyWheel(scene, this.wheelFront,  this.wheelThick, 8);
        this.cylinder   = new MyCylinder(scene, 12, 1);
        this.cube       = new MyUnitCube(scene);
        this.hayBale    = new MyHay(scene);
        this.canopy     = new MyCanopy(scene, 8, 14);
        this.diskCap    = new MyCircle(scene, 16);

        this.initMaterials();
    }

    // -------------------------------------------------------------------------
    initMaterials() {
        const s = this.scene;

        // Dark weathered wood
        this.wagonTex = new CGFtexture(s, 'textures/wagon.avif');

        this.woodMat = new CGFappearance(s);
        this.woodMat.setAmbient(0.8, 0.8, 0.8, 1);
        this.woodMat.setDiffuse(0.9, 0.9, 0.9, 1);
        this.woodMat.setSpecular(0.1, 0.1, 0.1, 1);
        this.woodMat.setShininess(8);
        this.woodMat.setTexture(this.wagonTex);
        this.woodMat.setTextureWrap('REPEAT', 'REPEAT');

        // Slightly lighter planks for bed floor
        this.plankMat = new CGFappearance(s);
        this.plankMat.setAmbient(0.9, 0.9, 0.9, 1);
        this.plankMat.setDiffuse(1.0, 1.0, 1.0, 1);
        this.plankMat.setSpecular(0.1, 0.1, 0.1, 1);
        this.plankMat.setShininess(6);
        this.plankMat.setTexture(this.wagonTex);
        this.plankMat.setTextureWrap('REPEAT', 'REPEAT');

        // Iron-grey for metal parts (axle bands, hub rings)
        this.ironMat = new CGFappearance(s);
        this.ironMat.setAmbient(0.10, 0.10, 0.10, 1);
        this.ironMat.setDiffuse(0.25, 0.25, 0.25, 1);
        this.ironMat.setSpecular(0.35, 0.35, 0.35, 1);
        this.ironMat.setShininess(40);

        // Off-white canvas cloth for the canopy
        this.canopyTex = new CGFtexture(s, 'textures/cloth.png');
        this.canopyMat = new CGFappearance(s);
        this.canopyMat.setAmbient(0.8, 0.8, 0.8, 1);
        this.canopyMat.setDiffuse(0.9, 0.9, 0.9, 1);
        this.canopyMat.setSpecular(0.1, 0.1, 0.1, 1);
        this.canopyMat.setShininess(3);
        this.canopyMat.setTexture(this.canopyTex);
        this.canopyMat.setTextureWrap('REPEAT', 'REPEAT');

        // Hay – same texture as the world-space bales
        this.hayMat = new CGFappearance(s);
        this.hayMat.setAmbient(0.50, 0.35, 0.10, 1);
        this.hayMat.setDiffuse(0.80, 0.60, 0.20, 1);
        this.hayMat.setSpecular(0.05, 0.05, 0.05, 1);
        this.hayMat.setShininess(5);
        this.hayTexture = new CGFtexture(s, 'textures/hay.webp');
        this.hayMat.setTexture(this.hayTexture);
        this.hayMat.setTextureWrap('REPEAT', 'REPEAT');

        // Horse body
        this.horseMat = new CGFappearance(s);
        this.horseMat.setAmbient(0.20, 0.12, 0.06, 1);
        this.horseMat.setDiffuse(0.45, 0.28, 0.14, 1);
        this.horseMat.setSpecular(0.05, 0.05, 0.05, 1);
        this.horseMat.setShininess(5);
    }

    // -------------------------------------------------------------------------
    setHorses(leftHorse, rightHorse) {
        this.leftHorse  = leftHorse;
        this.rightHorse = rightHorse;
    }

    setGetHeight(fn) { this._getHeight = fn; }

    // -------------------------------------------------------------------------
    update(deltaTime) {
        const dt = deltaTime / 1000;

        if (this.speed > 0) {
            this.speed *= 0.93;
            if (this.speed < 0.01) this.speed = 0;
        }

        if (this.speed > 0) {
            this.heading += this.steeringAngle * this.speed * dt * 0.5;
        }

        const dirX = Math.sin(this.heading);
        const dirZ = Math.cos(this.heading);
        this.x += dirX * this.speed * dt;
        this.z += dirZ * this.speed * dt;

        const dist = this.speed * dt;
        this.wheelAngle += dist / this.rearWheel.radius;
    }

    accelerate(val) {
        this.speed = Math.max(0, Math.min(this.maxSpeed, this.speed + val));
    }

    turn(val) { this.steeringAngle = val; }

    pickupHay() {
        if (this.hayCount >= this.maxHay) return false;
        this.hayCount++;
        return true;
    }

    dropHay() {
        if (this.hayCount > 0) this.hayCount--;
    }

    // =========================================================================
    //  DISPLAY
    // =========================================================================
    display() {
        const s  = this.scene;
        const gl = s.gl;

        // Apply wagon world transform
        s.pushMatrix();
        s.translate(this.x, this.y, this.z);
        s.rotate(this.heading, 0, 1, 0);

        // Disable face culling so the canopy interior is visible
        const cullWasOn = gl.isEnabled(gl.CULL_FACE);
        if (cullWasOn) gl.disable(gl.CULL_FACE);

        this._drawBed();
        this._drawRearAxleAndWheels();
        this._drawFrontAxleWheelsAndTongue();
        this._drawHayBales();
        this._drawCanopy();

        if (cullWasOn) gl.enable(gl.CULL_FACE);

        s.popMatrix();
    }

    // -------------------------------------------------------------------------
    //  BED  – floor plank + 4 side boards
    // -------------------------------------------------------------------------
    _drawBed() {
        const s = this.scene;
        const bedY = this.bedBottomY + this.bedH / 2;

        // Floor plank
        this.plankMat.apply();
        s.pushMatrix();
        s.translate(0, bedY, 0);
        s.scale(this.bedW * 2, this.bedH, this.bedHL * 2);
        this.cube.display();
        s.popMatrix();

        // Side boards (left & right)
        const sideH = 0.40;
        const sideY = bedY + this.bedH / 2 + sideH / 2;
        const sideT = 0.12;

        this.woodMat.apply();
        for (const sx of [-this.bedW + sideT / 2, this.bedW - sideT / 2]) {
            s.pushMatrix();
            s.translate(sx, sideY, 0);
            s.scale(sideT, sideH, this.bedHL * 2);
            this.cube.display();
            s.popMatrix();
        }

        // Front and rear end-boards
        for (const bz of [-this.bedHL + sideT / 2, this.bedHL - sideT / 2]) {
            s.pushMatrix();
            s.translate(0, sideY, bz);
            s.scale(this.bedW * 2 - sideT * 2, sideH, sideT);
            this.cube.display();
            s.popMatrix();
        }

        // Transverse support beams under bed (3 cross-beams)
        const beamH = 0.18, beamT = 0.16;
        const beamY = bedY - this.bedH / 2 - beamH / 2;
        this.woodMat.apply();
        for (const bz of [this.rearAxleZ, 0, this.frontAxleZ]) {
            s.pushMatrix();
            s.translate(0, beamY, bz);
            s.scale(this.bedW * 2 + 0.15, beamH, beamT);
            this.cube.display();
            s.popMatrix();
        }
    }

    // -------------------------------------------------------------------------
    //  REAR AXLE + WHEELS  (fixed, no steering)
    // -------------------------------------------------------------------------
    _drawRearAxleAndWheels() {
        const s    = this.scene;
        const axleY = this.rearAxleY;
        const axleZ = this.rearAxleZ;
        const axleR = 0.10;
        const axleLen = this.bedW * 2 + 0.6; // protrudes past bed

        // Axle cylinder along X
        this.ironMat.apply();
        s.pushMatrix();
        s.translate(-axleLen / 2, axleY, axleZ);
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.scale(axleR, axleR, axleLen);
        this.cylinder.display();
        s.popMatrix();

        // Left wheel
        s.pushMatrix();
        s.translate(-(this.bedW + 0.3), axleY, axleZ);
        s.rotate(this.wheelAngle, 1, 0, 0);
        s.rotate(Math.PI / 2, 0, 1, 0);
        this.woodMat.apply();
        this.rearWheel.display();
        s.popMatrix();

        // Right wheel (mirror: rotate -PI/2 so the hub faces outward)
        s.pushMatrix();
        s.translate(this.bedW + 0.3, axleY, axleZ);
        s.rotate(this.wheelAngle, 1, 0, 0);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        this.woodMat.apply();
        this.rearWheel.display();
        s.popMatrix();
    }

    // -------------------------------------------------------------------------
    //  FRONT AXLE + WHEELS + TONGUE (steers with steeringAngle)
    // -------------------------------------------------------------------------
    _drawFrontAxleWheelsAndTongue() {
        const s     = this.scene;
        const axleY = this.frontAxleY;
        const axleZ = this.frontAxleZ;
        const axleR = 0.08;
        const axleLen = this.bedW * 2 + 0.4;

        // All front components steer together
        s.pushMatrix();
        s.translate(0, 0, axleZ);
        s.rotate(this.steeringAngle, 0, 1, 0);

        // Axle
        this.ironMat.apply();
        s.pushMatrix();
        s.translate(-axleLen / 2, axleY, 0);
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.scale(axleR, axleR, axleLen);
        this.cylinder.display();
        s.popMatrix();

        // Left front wheel
        s.pushMatrix();
        s.translate(-(this.bedW + 0.2), axleY, 0);
        s.rotate(this.wheelAngle, 1, 0, 0);
        s.rotate(Math.PI / 2, 0, 1, 0);
        this.woodMat.apply();
        this.frontWheel.display();
        s.popMatrix();

        // Right front wheel
        s.pushMatrix();
        s.translate(this.bedW + 0.2, axleY, 0);
        s.rotate(this.wheelAngle, 1, 0, 0);
        s.rotate(-Math.PI / 2, 0, 1, 0);
        this.woodMat.apply();
        this.frontWheel.display();
        s.popMatrix();

        // ----  TONGUE (drawbar)  ------------------------------------------
        this.woodMat.apply();

        // Main central pole, pointing forward (+Z direction from axle)
        const tongueLen = 3.4;
        const tongueR   = 0.08;
        s.pushMatrix();
        s.translate(0, axleY - 0.25, 0);
        s.scale(tongueR, tongueR, tongueLen);
        this.cylinder.display();
        s.popMatrix();

        // Cross-bar at tongue tip  (yoke)
        const yokeLen = 1.6;
        const yokeR   = 0.055;
        s.pushMatrix();
        s.translate(-yokeLen / 2, axleY - 0.25, tongueLen);
        s.rotate(Math.PI / 2, 0, 1, 0);
        s.scale(yokeR, yokeR, yokeLen);
        this.cylinder.display();
        s.popMatrix();

        // Left shaft (from yoke-end to horse)
        const shaftLen = 1.2;
        const shaftR   = 0.04;
        s.pushMatrix();
        s.translate(-yokeLen / 2 - 0.1, axleY - 0.35, tongueLen);
        s.rotate(-0.18, 1, 0, 0);
        s.scale(shaftR, shaftR, shaftLen);
        this.cylinder.display();
        s.popMatrix();

        // Right shaft
        s.pushMatrix();
        s.translate(yokeLen / 2 + 0.1, axleY - 0.35, tongueLen);
        s.rotate(-0.18, 1, 0, 0);
        s.scale(shaftR, shaftR, shaftLen);
        this.cylinder.display();
        s.popMatrix();

        // ---- HORSES (OBJ) ------------------------------------------------
        if (this.leftHorse && this.rightHorse) {
            const hs  = 0.055;        // uniform scale for the OBJ model
            const hZ  = tongueLen + shaftLen - 0.2;
            const hY  = axleY - 0.85;
            const hSp = 0.80;         // lateral spread between horses

            this.horseMat.apply();

            // Left horse
            s.pushMatrix();
            s.translate(-hSp, hY, hZ);
            s.scale(hs, hs, hs);
            s.rotate(-Math.PI / 2, 1, 0, 0); // OBJ is likely Y-up but laying flat
            this.leftHorse.display();
            s.popMatrix();

            // Right horse
            s.pushMatrix();
            s.translate(hSp, hY, hZ);
            s.scale(hs, hs, hs);
            s.rotate(-Math.PI / 2, 1, 0, 0);
            this.rightHorse.display();
            s.popMatrix();
        }

        s.popMatrix();   // end steering group
    }

    // -------------------------------------------------------------------------
    //  HAY BALES – on the FRONT half of the bed (z < 0)
    // -------------------------------------------------------------------------
    _drawHayBales() {
        if (this.hayCount === 0) return;

        const s = this.scene;

        // A hay bale is ~1 unit diameter in MyHay local space.
        // Fit 2 columns across the front-half width, with some padding.
        const baleR   = this.bedW * 0.72;         // uniform scale applied to MyHay
        const baleRad = baleR * 0.7;              // actual world-space radius (MyHay local radius = 0.7)
        const colX    = this.bedW * 0.45;         // lateral offset of each column from centre
        const row1Z   = -this.bedHL * 0.30;       // front row Z  (front half = negative Z)
        const row2Z   = -this.bedHL * 0.70;       // rear row Z
        const stackY  = baleRad * 2.0;            // centre-to-centre = full bale diameter

        // bedFloorY = Y of wagon bed top surface; add baleRad so bale sits ON the floor
        const bedFloorY = this.bedBottomY + this.bedH + baleRad;
        const positions = [
            [ colX,  0,       row1Z],
            [-colX,  0,       row1Z],
            [ colX,  0,       row2Z],
            [-colX,  0,       row2Z],
            [ 0,     stackY,  (row1Z + row2Z) / 2],
        ];

        this.hayMat.apply();
        let count = 0;
        for (const [px, py, pz] of positions) {
            if (count >= this.hayCount) break;
            s.pushMatrix();
            s.translate(px, bedFloorY + py, pz);
            s.scale(baleR, baleR, baleR);
            this.hayBale.display();
            s.popMatrix();
            count++;
        }
    }

    // -------------------------------------------------------------------------
    //  CANOPY – arched cloth over the BACK half of the bed
    //  (from z=0 to z=+bedHL, i.e. the half with no hay so it can be seen)
    // -------------------------------------------------------------------------
    _drawCanopy() {
        const s = this.scene;

        const bedTopY   = this.bedBottomY + this.bedH;
        const archW     = this.bedW * 2 - 0.20;   // slightly inside side boards
        const archH     = 4.5;                     // height of the arch
        const coverLen  = this.bedHL;              // half the bed length

        // Number of visible bow/rib arches under the cloth
        const numRibs = 4;
        const ribR    = 0.045;

        // Position: back half of the bed (z = 0 to z = +bedHL)
        // MyCanopy local: Z spans [0,1], X spans [-1,+1], Y spans [0,1]
        // We translate to the start of the back half, then scale.
        // MyCanopy local X spans [-1, +1] (width = 2).
        // Scale X by archW/2 so the arch spans [-archW/2, +archW/2] = full bed width.
        // Keep translate centred at x=0 on the wagon.
        s.pushMatrix();
        s.translate(0, bedTopY, 0);
        s.scale(archW / 2, archH, coverLen);

        this.canopyMat.apply();
        this.canopy.display();
        s.popMatrix();

        // --- Wooden bows (ribs) supporting the canopy ---------------------
        this.woodMat.apply();
        for (let i = 0; i <= numRibs; i++) {
            const ribZ = i / numRibs * coverLen; // 0 .. coverLen
            this._drawRib(bedTopY, ribZ, archW, archH, ribR);
        }
    }

    /**
     * Draw a single arch rib at the given Z position.
     * The rib is a half-circle of thin cylinders.
     */
    _drawRib(bedTopY, ribZ, archW, archH, ribR) {
        const s       = this.scene;
        const segs    = 8;          // number of cylinder segments per half-arch
        const scaleX  = archW / 2;  // half-width of arch
        const scaleY  = archH;

        s.pushMatrix();
        s.translate(0, bedTopY, ribZ);

        for (let i = 0; i < segs; i++) {
            const t0 = i       / segs;
            const t1 = (i + 1) / segs;
            const a0 = t0 * Math.PI;
            const a1 = t1 * Math.PI;

            // Arch in XY plane: x = -cos(a), y = sin(a)
            const x0 = -Math.cos(a0) * scaleX;
            const y0 =  Math.sin(a0) * scaleY;
            const x1 = -Math.cos(a1) * scaleX;
            const y1 =  Math.sin(a1) * scaleY;

            const dx  = x1 - x0;
            const dy  = y1 - y0;
            const len = Math.sqrt(dx * dx + dy * dy);
            const cx  = (x0 + x1) / 2;
            const cy  = (y0 + y1) / 2;
            const ang = Math.atan2(dy, dx);

            s.pushMatrix();
            s.translate(cx, cy, 0);
            s.rotate(ang, 0, 0, 1);
            // Cylinder goes along Z in local space; rotate so it lies along the segment
            s.rotate(Math.PI / 2, 0, 1, 0);
            s.scale(ribR, ribR, len);
            this.cylinder.display();
            s.popMatrix();
        }

        s.popMatrix();
    }
}
