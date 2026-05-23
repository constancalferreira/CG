import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../../lib/CGF.js';
import { MyQuad } from './MyQuad.js';
import { MyGambrelWall } from './MyGambrelWall.js';
import { MyWindow } from './MyWindow.js';

export class MyBarn extends CGFobject {
  constructor(scene) {
    super(scene);

    this.width = 9;
    this.height = 8;
    this.depth = 12;
    this.roofHeight = 5;
    this.overhang = 0.5;

    this.quad = new MyQuad(this.scene);
    this.gambrelWall = new MyGambrelWall(this.scene);
    this.barnWindow = new MyWindow(this.scene);

    this.barnShader = new CGFshader(
      this.scene.gl,
      'shaders/barn.vert',
      'shaders/barn.frag'
    );
    this.barnShader.setUniformsValues({ uSampler: 0 });

    this.roofShader = new CGFshader(
      this.scene.gl,
      'shaders/roof.vert',
      'shaders/roof.frag'
    );
    this.roofShader.setUniformsValues({ uSampler: 0 });

    let t60 = Math.tan(Math.PI / 3);
    let t15 = Math.tan(Math.PI / 12);
    this.breakX = (this.roofHeight - (this.width / 2) * t60) / (t15 - t60);
    this.breakY = this.height + (this.width / 2 - this.breakX) * t60;

    let lowerDx = this.width / 2 - this.breakX;
    let lowerDy = this.breakY - this.height;
    this.lowerPanelWidth = Math.sqrt(lowerDx * lowerDx + lowerDy * lowerDy);
    this.lowerPanelAngle = Math.atan2(lowerDy, -lowerDx);

    let upperDx = this.breakX;
    let upperDy = (this.height + this.roofHeight) - this.breakY;
    this.upperPanelWidth = Math.sqrt(upperDx * upperDx + upperDy * upperDy);
    this.upperPanelAngle = Math.atan2(upperDy, -upperDx);

    this.lowerPanelX = (this.width / 2 + this.breakX) / 2;
    this.lowerPanelY = (this.height + this.breakY) / 2;
    this.upperPanelX = this.breakX / 2;
    this.upperPanelY = (this.breakY + (this.height + this.roofHeight)) / 2;

    this.panelDepth = this.depth + 2 * this.overhang;

    this.initMaterials();
  }

  initMaterials() {
    this.woodMaterial = new CGFappearance(this.scene);
    this.woodMaterial.setAmbient(0.9, 0.2, 0.1, 1.0);
    this.woodMaterial.setDiffuse(1.0, 0.3, 0.15, 1.0);
    this.woodMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
    this.woodMaterial.setShininess(10.0);
    this.woodTexture = new CGFtexture(this.scene, 'textures/wood_plank.avif');
    this.woodMaterial.setTexture(this.woodTexture);
    this.woodMaterial.setTextureWrap('REPEAT', 'REPEAT');

    this.roofMaterial = new CGFappearance(this.scene);
    this.roofMaterial.setAmbient(0.4, 0.4, 0.4, 1.0);
    this.roofMaterial.setDiffuse(0.6, 0.6, 0.6, 1.0);
    this.roofMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
    this.roofMaterial.setShininess(5.0);
    this.roofTexture = new CGFtexture(this.scene, 'textures/dark_wood.jpg');
    this.roofMaterial.setTexture(this.roofTexture);
    this.roofMaterial.setTextureWrap('REPEAT', 'REPEAT');

    this.windowMaterial = new CGFappearance(this.scene);
    this.windowMaterial.setAmbient(0.6, 0.6, 0.6, 1.0);
    this.windowMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
    this.windowMaterial.setSpecular(0.3, 0.3, 0.3, 1.0);
    this.windowMaterial.setShininess(20.0);
    this.windowTexture = new CGFtexture(this.scene, 'textures/window.png');
    this.windowMaterial.setTexture(this.windowTexture);
    this.windowMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

    this.doorMaterial = new CGFappearance(this.scene);
    this.doorMaterial.setAmbient(0.6, 0.6, 0.6, 1.0);
    this.doorMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
    this.doorMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
    this.doorMaterial.setShininess(5.0);
    this.doorTexture = new CGFtexture(this.scene, 'textures/door.jpg');
    this.doorMaterial.setTexture(this.doorTexture);
    this.doorMaterial.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');

    this.darkGlassMat = new CGFappearance(this.scene);
    this.darkGlassMat.setAmbient(0.05, 0.05, 0.07, 1.0);
    this.darkGlassMat.setDiffuse(0.1, 0.1, 0.15, 1.0);
    this.darkGlassMat.setSpecular(0.8, 0.8, 0.9, 1.0);
    this.darkGlassMat.setShininess(30.0);

    this.whiteMaterial = new CGFappearance(this.scene);
    this.whiteMaterial.setAmbient(0.5, 0.47, 0.42, 1.0);
    this.whiteMaterial.setDiffuse(0.62, 0.58, 0.52, 1.0);
    this.whiteMaterial.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.whiteMaterial.setShininess(1.0);
  }

  display() {
    let hw = this.width / 2;
    let hh = this.height / 2;
    let hd = this.depth / 2;

    this.scene.setActiveShader(this.barnShader);
    this.woodTexture.bind(0);

    let walls = [
      { x: 0, y: hh, z: hd,  sx: this.width,  sy: this.height, ry: 0 },
      { x: 0, y: hh, z: -hd, sx: this.width,  sy: this.height, ry: Math.PI },
      { x: hw, y: hh, z: 0,  sx: this.depth,  sy: this.height, ry: Math.PI / 2 },
      { x: -hw, y: hh, z: 0, sx: this.depth,  sy: this.height, ry: -Math.PI / 2 },
    ];

    for (let w of walls) {
      this.scene.pushMatrix();
      this.scene.translate(w.x, w.y, w.z);
      this.scene.rotate(w.ry, 0, 1, 0);
      this.scene.scale(w.sx, w.sy, 1);
      this.quad.display();
      this.scene.popMatrix();
    }

    this.scene.setActiveShader(this.scene.defaultShader);

    this.scene.setActiveShader(this.roofShader);
    this.roofTexture.bind(0);
    this.scene.pushMatrix();
    this.scene.translate(0, 0, hd);
    this.gambrelWall.display();
    this.scene.popMatrix();
    this.scene.pushMatrix();
    this.scene.translate(0, 0, -hd);
    this.scene.rotate(Math.PI, 0, 1, 0);
    this.gambrelWall.display();
    this.scene.popMatrix();

    this.scene.gl.disable(this.scene.gl.CULL_FACE);

    let panels = [
      { x: this.lowerPanelX,  y: this.lowerPanelY,  a: this.lowerPanelAngle,  w: this.lowerPanelWidth },
      { x: -this.lowerPanelX, y: this.lowerPanelY,  a: -this.lowerPanelAngle, w: this.lowerPanelWidth },
      { x: this.upperPanelX,  y: this.upperPanelY,  a: this.upperPanelAngle,  w: this.upperPanelWidth },
      { x: -this.upperPanelX, y: this.upperPanelY,  a: -this.upperPanelAngle, w: this.upperPanelWidth },
    ];

    for (let p of panels) {
      this.scene.pushMatrix();
      this.scene.translate(p.x, p.y, 0);
      this.scene.rotate(p.a, 0, 0, 1);
      this.scene.rotate(Math.PI / 2, 1, 0, 0);
      this.scene.scale(p.w, this.panelDepth, 1);
      this.quad.display();
      this.scene.popMatrix();
    }
    this.scene.gl.enable(this.scene.gl.CULL_FACE);
    this.scene.setActiveShader(this.scene.defaultShader);

    let ws = 1.2;
    for (let z of [-3, 0, 3]) {
      for (let sx of [-1, 1]) {
        let wx = sx * hw + sx * 0.02;
        let ry = sx * Math.PI / 2;
        this.scene.pushMatrix();
        this.scene.translate(wx, 4.5, z);
        this.scene.rotate(ry, 0, 1, 0);
        this.scene.scale(ws, ws, 1);
        this.barnWindow.display(this.darkGlassMat, this.whiteMaterial);
        this.scene.popMatrix();
      }
    }

    for (let gx of [-1.8, 1.8]) {
      this.scene.pushMatrix();
      this.scene.translate(gx, 10.5, hd + 0.02);
      this.scene.scale(0.8, 1.4, 1);
      this.barnWindow.display(this.darkGlassMat, this.whiteMaterial);
      this.scene.popMatrix();
    }

    this.scene.pushMatrix();
    this.scene.translate(0, 6.5, hd + 0.02);
    this.scene.scale(1.0, 0.85, 1);
    this.barnWindow.display(this.darkGlassMat, this.whiteMaterial);
    this.scene.popMatrix();

    let dh = 3.0;
    let dw = 1.5;
    let doorZ = hd + 0.02;
    let stripeW = 0.05;
    let diagLen = Math.sqrt(dw * dw + dh * dh);
    let diagAngle = Math.atan2(dh, dw);
    for (let dx of [-0.8, 0.8]) {
      this.scene.setActiveShader(this.barnShader);
      this.woodTexture.bind(0);
      this.scene.pushMatrix();
      this.scene.translate(dx, 1.5, doorZ);
      this.scene.scale(dw, dh, 1);
      this.quad.display();
      this.scene.popMatrix();
      this.scene.setActiveShader(this.scene.defaultShader);
      this.whiteMaterial.apply();
      this.scene.pushMatrix();
      this.scene.translate(dx - dw * 0.5 + stripeW * 0.5, 1.5, doorZ + 0.01);
      this.scene.scale(stripeW, dh, 1);
      this.quad.display();
      this.scene.popMatrix();
      this.scene.pushMatrix();
      this.scene.translate(dx + dw * 0.5 - stripeW * 0.5, 1.5, doorZ + 0.01);
      this.scene.scale(stripeW, dh, 1);
      this.quad.display();
      this.scene.popMatrix();
      this.scene.pushMatrix();
      this.scene.translate(dx, 1.5 + dh * 0.5 - stripeW * 0.5, doorZ + 0.01);
      this.scene.scale(dw, stripeW, 1);
      this.quad.display();
      this.scene.popMatrix();
      this.scene.pushMatrix();
      this.scene.translate(dx, 1.5 - dh * 0.5 + stripeW * 0.5, doorZ + 0.01);
      this.scene.scale(dw, stripeW, 1);
      this.quad.display();
      this.scene.popMatrix();
      this.scene.pushMatrix();
      this.scene.translate(dx, 1.5, doorZ + 0.01);
      this.scene.rotate(diagAngle, 0, 0, 1);
      this.scene.scale(diagLen, stripeW, 1);
      this.quad.display();
      this.scene.popMatrix();
      this.scene.pushMatrix();
      this.scene.translate(dx, 1.5, doorZ + 0.01);
      this.scene.rotate(-diagAngle, 0, 0, 1);
      this.scene.scale(diagLen, stripeW, 1);
      this.quad.display();
      this.scene.popMatrix();
    }
  }
}
