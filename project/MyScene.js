import {
  CGFscene,
  CGFcamera,
  CGFaxis,
  CGFappearance,
  CGFshader,
  CGFtexture,
} from "../lib/CGF.js";
import { MyHalfSphere } from "./environment/MyHalfSphere.js";
import { MyFloor } from "./environment/MyFloor.js";
import { MyRock } from "./environment/MyRock.js";
import { MyRockSet } from "./environment/MyRockSet.js";


/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }

  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();

    // Background color
    this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);
    this.enableTextures(true);

    // Initialize scene objects
    this.axis = new CGFaxis(this);
    this.halfSphere = new MyHalfSphere(this, 30, 16);
    this.floor = new MyFloor(this, 128, 65);
    this.normalVizScale = 0.2;
    this.halfSphere.initNormalVizBuffers(this.normalVizScale);
    this.floor.initNormalVizBuffers(this.normalVizScale);
    this.skyDomeSize = 30;
    this.lockCameraInside = false;
    this.testRock = new MyRock(this, 7, 7, 0.4);

    // Terrain shader
    this.terrainShader = new CGFshader(
      this.gl,
      "shaders/terrain.vert",
      "shaders/terrain.frag",
    );
    this.terrainShader.setUniformsValues({
      uSampler: 0,
      uSampler2: 1,
      uSampler3: 2,
      uFloorSize: 65,
      baseHeightScale: 2.0,
      mountainHeightScale: 5.0,
    });
    this.heightMap = new CGFtexture(this, "textures/mountainMap.png");
    this.baseHeightMap = new CGFtexture(this, "textures/terrainMap.jpg");
    this.groundTexture = new CGFtexture(this, "textures/terrainTex.jpg");
    this.rockSet = new MyRockSet(this, 50, [this.groundTexture, this.baseHeightMap], this.heightMap, this.baseHeightMap);
    this.initMaterials();

    // Approximate eye-level camera for a standing person inside the dome.
    this.insideCameraPosition = vec3.fromValues(0, 1.7, 0);

    // Objects connected to MyInterface
    this.displayAxis = true;
    this.displayNormals = false;
    this.scaleFactor = 1;
  }

  initLights() {
    this.lights[0].setPosition(0, 50, 0, 1);
    this.lights[0].setAmbient(0.2, 0.2, 0.2, 1.0);
    this.lights[0].setDiffuse(0.3, 0.3, 0.3, 1.0);
    this.lights[0].enable();
    this.lights[0].update();

    this.sunPosition = [50, 150, 80, 1];
    this.lights[1].setPosition(...this.sunPosition);
    this.lights[1].setDiffuse(1.0, 0.9, 0.7, 1.0);
    this.lights[1].setSpecular(1.0, 1.0, 1.0, 1.0);
    this.lights[1].setConstantAttenuation(1);
    this.lights[1].enable();
    this.lights[1].update();
  }

  initCameras() {
    this.camera = new CGFcamera(
      0.4,
      0.1,
      500,
      vec3.fromValues(15, 15, 15),
      vec3.fromValues(0, 0, 0),
    );
  }

  initMaterials() {
    this.skyAppearance = new CGFappearance(this);
    this.skyAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.skyAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.skyAppearance.setSpecular(0.0, 0.0, 0.0, 1.0);
    this.skyAppearance.setShininess(10.0);
    this.skyAppearance.loadTexture("textures/beautiful-cloudscape.jpg");
    this.skyAppearance.setTextureWrap("REPEAT", "CLAMP_TO_EDGE");

    this.landAppearance = new CGFappearance(this);
    this.landAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.landAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.landAppearance.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.landAppearance.setShininess(10.0);
    this.landAppearance.loadTexture("textures/terrainMap.jpg");
    this.landAppearance.setTextureWrap("REPEAT", "REPEAT");

    this.sunAppearance = new CGFappearance(this);
    this.sunAppearance.setAmbient(0, 0, 0, 1);
    this.sunAppearance.setDiffuse(0, 0, 0, 1);
    this.sunAppearance.setSpecular(0, 0, 0, 1);
    this.sunAppearance.setEmission(1, 0.9, 0.5, 1);
    this.sunAppearance.setShininess(5);
  }

  lockCameraPositionInside() {
    let dirX = this.camera.target[0] - this.camera.position[0];
    let dirY = this.camera.target[1] - this.camera.position[1];
    let dirZ = this.camera.target[2] - this.camera.position[2];

    // Fallback forward direction in case position and target overlap.
    if (Math.abs(dirX) + Math.abs(dirY) + Math.abs(dirZ) < 1e-6) {
      dirX = 0;
      dirY = 0;
      dirZ = 1;
    }

    this.camera.setPosition(this.insideCameraPosition);
    this.camera.setTarget(
      vec3.fromValues(
        this.insideCameraPosition[0] + dirX,
        this.insideCameraPosition[1] + dirY,
        this.insideCameraPosition[2] + dirZ,
      ),
    );
  }

  setDefaultAppearance() {
    this.setAmbient(0.2, 0.4, 0.8, 1.0);
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }

  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation)
    this.updateProjectionMatrix();
    this.loadIdentity();

    if (this.lockCameraInside) this.lockCameraPositionInside();

    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();

    this.lights[0].update();
    this.lights[1].update();

    this.pushMatrix();
    this.translate(
      this.sunPosition[0],
      this.sunPosition[1],
      this.sunPosition[2],
    );
    this.scale(2, 2, 2);
    this.sunAppearance.apply();
    this.halfSphere.display();
    this.popMatrix();

    // Draw axis
    if (this.displayAxis) this.axis.display();

    if (this.displayNormals) {
      this.halfSphere.enableNormalViz();
      this.floor.enableNormalViz();
    } else {
      this.halfSphere.disableNormalViz();
      this.floor.disableNormalViz();
    }

    this.setDefaultAppearance();

    var sca = [
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      this.scaleFactor,
      0.0,
      0.0,
      0.0,
      0.0,
      1.0,
    ];

    this.multMatrix(sca);

    // ---- BEGIN Primitive drawing section
    // Sky dome
    this.pushMatrix();
    this.skyAppearance.apply();
    this.scale(this.skyDomeSize, this.skyDomeSize, this.skyDomeSize);
    this.halfSphere.display();
    this.popMatrix();

    // Terrain with shader
    this.pushMatrix();
    this.setActiveShader(this.terrainShader);
    this.groundTexture.bind(0);
    this.heightMap.bind(1);
    this.baseHeightMap.bind(2);
    this.floor.display();
    this.setActiveShader(this.defaultShader);
    this.popMatrix();

    this.pushMatrix();
    this.translate(5, 2, 5); // Move it slightly away from the origin
    this.landAppearance.apply(); // Borrow your ground texture temporarily
    this.testRock.display();
    this.popMatrix();

    this.pushMatrix();
    this.setDefaultAppearance();
    this.rockSet.display();
    this.popMatrix();
    // ---- END Primitive drawing section
  }
}
