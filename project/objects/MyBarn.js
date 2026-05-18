import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyUnitCube } from './MyUnitCube.js'; 

/**
 * MyBarn
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.cube = new MyUnitCube(this.scene); 
        this.initMaterials();
    }

    initMaterials() {
        this.woodMaterial = new CGFappearance(this.scene);
        this.woodMaterial.setAmbient(0.3, 0.3, 0.3, 1.0);
        this.woodMaterial.setDiffuse(0.8, 0.8, 0.8, 1.0);
        this.woodMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.woodMaterial.setShininess(10.0);

        this.woodTexture = new CGFtexture(this.scene, 'textures/wood.webp'); 
        this.woodMaterial.setTexture(this.woodTexture);
        this.woodMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        this.scene.pushMatrix();
        
        this.woodMaterial.apply();

        this.scene.translate(0, 2.5, 0);

        this.scene.scale(6, 5, 9); 
        
        this.cube.display();
        this.scene.popMatrix();
    }
}