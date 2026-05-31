import { CGFobject } from '../../lib/CGF.js';

/**
 * MyCanopy – a cloth cover shaped as a rounded arch.
 *
 * The canopy sits over the BACK half of the wagon bed.
 * It is built from:
 *   • N vertical half-cylinder "ribs" (just the skin of the arch)
 *   • A long curved surface connecting the ribs (the fabric sheet)
 *   • Two flat semicircular end-panels (front and back of the cover)
 *
 * All geometry is unit-less; callers should scale as needed.
 *
 * Local coordinate system (before any external transforms):
 *   • The cover spans Z = [0, 1] in length.
 *   • The arch radius is 1 in X (width -1..+1).
 *   • The arch height is 1 in Y (rises from Y=0 to Y=1 at the top).
 *   • The bottom of the arch sits at Y = 0.
 *
 * Typical usage from MyWagon:
 *   translate to back-half start, scale(bedWidth, archHeight, halfBedLength)
 */
export class MyCanopy extends CGFobject {
    /**
     * @param {CGFscene} scene
     * @param {number} lengthSegs  – segments along Z (fabric strips, ≥2)
     * @param {number} archSegs    – segments around the half-circle arch (≥4)
     */
    constructor(scene, lengthSegs = 6, archSegs = 12) {
        super(scene);
        this.lengthSegs = lengthSegs;
        this.archSegs   = archSegs;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.normals   = [];
        this.texCoords = [];
        this.indices   = [];
        let idx = 0;

        const L = this.lengthSegs;
        const A = this.archSegs;   // half-circle divided into A segments

        // ------------------------------------------------------------------
        // 1) FABRIC SHEET – a half-cylinder skin (open bottom)
        //    Arch angle goes from 0 (right, +X) → PI (left, -X) over the top.
        //    The arch lives in the XY plane; Z runs [0..1].
        // ------------------------------------------------------------------
        for (let li = 0; li <= L; li++) {
            const z = li / L;
            const v = li / L;
            for (let ai = 0; ai <= A; ai++) {
                const theta = ai / A * Math.PI;   // 0 → PI
                // XY half-circle: x = cos(theta-PI/2) gives -1..+1, y goes up
                // We use: x = -cos(theta), y = sin(theta)
                // so at theta=0 → x=-1,y=0 (left base)
                //    theta=PI/2 → x=0, y=1 (top)
                //    theta=PI  → x=+1,y=0 (right base)
                const x = -Math.cos(theta);
                const y =  Math.sin(theta);
                const u = ai / A;

                this.vertices.push(x, y, z);
                this.normals.push(x, y, 0);   // outward from axis
                this.texCoords.push(u, v);
            }
        }

        // Build quads for the fabric
        for (let li = 0; li < L; li++) {
            for (let ai = 0; ai < A; ai++) {
                const row0 = li       * (A + 1) + ai;
                const row1 = (li + 1) * (A + 1) + ai;
                // Triangle 1
                this.indices.push(row0, row1, row0 + 1);
                // Triangle 2
                this.indices.push(row0 + 1, row1, row1 + 1);
            }
        }
        idx = this.vertices.length / 3;

        // ------------------------------------------------------------------
        // 2) END PANEL – front (z=0) semicircle
        // ------------------------------------------------------------------
        const endNormal = [0, 0, -1]; // facing -Z (front)
        // Centre of end panel
        this.vertices.push(0, 0.5, 0);       // slight Y offset for arch center
        this.normals.push(...endNormal);
        this.texCoords.push(0.5, 0.5);
        const frontCenter = idx;
        idx++;

        for (let ai = 0; ai <= A; ai++) {
            const theta = ai / A * Math.PI;
            const x = -Math.cos(theta);
            const y =  Math.sin(theta);
            this.vertices.push(x, y, 0);
            this.normals.push(...endNormal);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 + 0.5 * y);
            idx++;
        }

        // We also need the two base corners
        this.vertices.push(-1, 0, 0);
        this.normals.push(...endNormal);
        this.texCoords.push(0, 0);
        const frontBottomLeft = idx++;

        this.vertices.push(1, 0, 0);
        this.normals.push(...endNormal);
        this.texCoords.push(1, 0);
        const frontBottomRight = idx++;

        // Fan triangles for the arch part (center → arch edge pairs)
        // The arch vertices run from frontCenter+1 to frontCenter+1+A
        for (let ai = 0; ai < A; ai++) {
            const a0 = frontCenter + 1 + ai;
            const a1 = frontCenter + 1 + ai + 1;
            // wind CW when viewed from -Z → normal pointing -Z
            this.indices.push(frontCenter, a1, a0);
        }

        // Fill the bottom triangle (base of the arch)
        // Left base arc vertex is frontCenter+1 (x=-1, y=0)
        // Right base arc vertex is frontCenter+1+A (x=+1, y=0)
        this.indices.push(frontCenter, frontCenter + 1, frontBottomLeft);
        this.indices.push(frontCenter, frontBottomRight, frontCenter + 1 + A);
        // Bottom rectangle closing the gap
        this.indices.push(frontBottomLeft, frontCenter + 1, frontCenter + 1 + A);
        this.indices.push(frontBottomLeft, frontCenter + 1 + A, frontBottomRight);

        // ------------------------------------------------------------------
        // 3) END PANEL – back (z=1) semicircle  (normal +Z)
        // ------------------------------------------------------------------
        const backNormal = [0, 0, 1];
        const backCenter = idx;
        this.vertices.push(0, 0.5, 1);
        this.normals.push(...backNormal);
        this.texCoords.push(0.5, 0.5);
        idx++;

        for (let ai = 0; ai <= A; ai++) {
            const theta = ai / A * Math.PI;
            const x = -Math.cos(theta);
            const y =  Math.sin(theta);
            this.vertices.push(x, y, 1);
            this.normals.push(...backNormal);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 + 0.5 * y);
            idx++;
        }

        this.vertices.push(-1, 0, 1);
        this.normals.push(...backNormal);
        this.texCoords.push(0, 0);
        const backBottomLeft = idx++;

        this.vertices.push(1, 0, 1);
        this.normals.push(...backNormal);
        this.texCoords.push(1, 0);
        const backBottomRight = idx++;

        for (let ai = 0; ai < A; ai++) {
            const a0 = backCenter + 1 + ai;
            const a1 = backCenter + 1 + ai + 1;
            // wind CCW when viewed from +Z → normal pointing +Z
            this.indices.push(backCenter, a0, a1);
        }

        this.indices.push(backCenter, backBottomLeft, backCenter + 1);
        this.indices.push(backCenter, backCenter + 1 + A, backBottomRight);
        this.indices.push(backBottomLeft, backCenter + 1 + A, backCenter + 1);
        this.indices.push(backBottomLeft, backBottomRight, backCenter + 1 + A);

        // ------------------------------------------------------------------
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
