import {
  CGFscene,
  CGFcamera,
  CGFaxis,
  CGFappearance,
  CGFshader,
  CGFtexture,
} from "../lib/CGF.js";
import { MyHalfSphere } from "./environment/MyHalfSphere.js";
import { MyFloorDisk } from "./environment/MyFloorDisk.js";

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
    this.halfSphere = new MyHalfSphere(this, 24, 12);
    this.floorDisk = new MyFloorDisk(this, 64);
    this.skyDomeSize = 200;
    this.lockCameraInside = false;

    // Terrain shader
    this.terrainShader = new CGFshader(
      this.gl,
      "shaders/terrain.vert",
      "shaders/terrain.frag",
    );
    this.terrainShader.setUniformsValues({ uSampler2: 1 });
    this.heightMap = new CGFtexture(this, "textures/terrainMap.jpg");
    this.groundTexture = new CGFtexture(this, "textures/terrainTex.jpg");

    this.initMaterials();

    // Approximate eye-level camera for a standing person inside the dome.
    this.insideCameraPosition = vec3.fromValues(0, 1.7, 0);

    // Objects connected to MyInterface
    this.displayAxis = true;
    this.scaleFactor = 1;
  }

  initLights() {
    this.lights[0].setPosition(15, 2, 5, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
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
    this.landAppearance.loadTexture("textures/terrainmap.jpg");
    this.landAppearance.setTextureWrap("REPEAT", "REPEAT");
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

    // Draw axis
    if (this.displayAxis) this.axis.display();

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
    this.heightMap.bind(1);
    this.groundTexture.bind(0);
    this.scale(this.skyDomeSize, 1, this.skyDomeSize);
    this.floorDisk.display();
    this.popMatrix();

    // ---- END Primitive drawing section
  }
}
