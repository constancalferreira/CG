import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyUnitCube } from './MyUnitCube.js'; 
import { MyPrism } from './MyPrism.js'; 

/**
 * MyBarn
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyBarn extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.cube = new MyUnitCube(this.scene); 
        this.roof = new MyPrism(this.scene); 
        
        this.initMaterials();
    }

    initMaterials() {
        // Barn Base Material (Light wood planks)
        this.woodMaterial = new CGFappearance(this.scene);
        this.woodMaterial.setAmbient(0.6, 0.6, 0.6, 1.0);
        this.woodMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.woodMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.woodMaterial.setShininess(10.0);

        this.woodTexture = new CGFtexture(this.scene, 'textures/wood_plank.avif'); 
        this.woodMaterial.setTexture(this.woodTexture);
        this.woodMaterial.setTextureWrap('REPEAT', 'REPEAT');

        this.darkWoodMaterial = new CGFappearance(this.scene);
        this.darkWoodMaterial.setAmbient(0.4, 0.4, 0.4, 1.0); 
        this.darkWoodMaterial.setDiffuse(0.6, 0.6, 0.6, 1.0);
        this.darkWoodMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.darkWoodMaterial.setShininess(5.0);

        this.darkWoodTexture = new CGFtexture(this.scene, 'textures/dark_wood.jpg'); 
        this.darkWoodMaterial.setTexture(this.darkWoodTexture);
        this.darkWoodMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    display() {
        let barnWidth = 6;
        let barnHeight = 5;
        let barnLength = 9;
        let roofHeight = 2.5; 

        this.scene.pushMatrix();
        this.woodMaterial.apply();

        this.scene.translate(0, barnHeight / 2, 0);
        this.scene.scale(barnWidth, barnHeight, barnLength); 
        
        this.cube.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.darkWoodMaterial.apply();

        this.scene.translate(0, barnHeight + (roofHeight / 2), 0);
        
        this.scene.scale(barnWidth, roofHeight, barnLength);
        
        this.roof.display();
        this.scene.popMatrix();
    }
}