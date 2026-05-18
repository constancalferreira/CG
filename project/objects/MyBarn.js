import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { MyUnitCube } from './MyUnitCube.js'; 
import { MyPrism } from './MyPrism.js'; 
import { MyQuad } from './MyQuad.js'; // Imported MyQuad to display the window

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
        this.windowQuad = new MyQuad(this.scene);
        this.doorQuad = new MyQuad(this.scene);
        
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

        // Window Material using window.avif
        this.windowMaterial = new CGFappearance(this.scene);
        this.windowMaterial.setAmbient(0.6, 0.6, 0.6, 1.0);
        this.windowMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.windowMaterial.setSpecular(0.3, 0.3, 0.3, 1.0);
        this.windowMaterial.setShininess(20.0);
        
        this.windowTexture = new CGFtexture(this.scene, 'textures/window.png');
        this.windowMaterial.setTexture(this.windowTexture);
        this.windowMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

        // Door Material
        this.doorMaterial = new CGFappearance(this.scene);
        this.doorMaterial.setAmbient(0.6, 0.6, 0.6, 1.0);
        this.doorMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.doorMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.doorMaterial.setShininess(5.0);
        
        this.doorTexture = new CGFtexture(this.scene, 'textures/door.jpg'); 
        this.doorMaterial.setTexture(this.doorTexture);
        this.doorMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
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

        this.scene.pushMatrix();
        this.windowMaterial.apply();
        
        this.scene.translate((barnWidth / 2) + 0.01, 3.0, 0);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(1.5, 1.5, 1.0);
        
        this.windowQuad.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();

        this.doorMaterial.apply();

        this.scene.translate(0, 1.5, (barnLength / 2) + 0.01);
        this.scene.scale(2.0, 3.0, 1.0); // 2 units wide, 3 units high
        
        this.doorQuad.display();
        this.scene.popMatrix();
    }
}