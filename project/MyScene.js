import {
  CGFscene,
  CGFcamera,
  CGFaxis,
  CGFappearance,
  CGFshader,
  CGFtexture,
} from "../lib/CGF.js";
import { MyHalfSphere } from "./environment/MyHalfSphere.js";
import { MySphere } from "./environment/MySphere.js";
import { MyFloor } from "./environment/MyFloor.js";
import { MyGrass } from "./environment/MyGrass.js";
import { MyBarn } from "./objects/MyBarn.js";
import { MyQuad } from "./objects/MyQuad.js";
import { MyFence } from "./objects/MyFence.js";
import { MyHay } from "./objects/MyHay.js";
import { MyUnitCube } from "./objects/MyUnitCube.js";
import { MyRock } from "./environment/MyRock.js";
import { MyRockSet } from "./environment/MyRockSet.js";
import { MyFlowerSet } from "./objects/MyFlowerSet.js";
import { MyTreeSet } from "./environment/MyTreeSet.js";
import { MyTreeLeaves } from "./environment/MyTreeLeaves.js";
import { MyWagon } from "./objects/MyWagon.js";
import { MyHorse } from "./objects/MyHorse.js";
import { WagonController } from "./controls/WagonController.js";

export class MyScene extends CGFscene {
  constructor() {
    super();
  }

  init(application) {
    super.init(application);

    this.application = application;
    this.gui = application.interface || null;

    this.initCameras();
    this.initLights();

    this.gl.clearColor(0.4, 0.6, 0.8, 1.0);
    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);
    this.enableTextures(true);

    this.skyDomeSize = 150;
    let fullFloorSize = this.skyDomeSize * 2.0;
    this.lockCameraInside = false;
    this.cameraMode = "Free"; // "Free" or "Wagon POV"

    this.axis = new CGFaxis(this);
    this.halfSphere = new MyHalfSphere(this, 30, 16);
    this.sphere = new MySphere(this, 30, 16);
    this.floor = new MyFloor(this, 256, this.skyDomeSize * 2.0);

    this.barn = new MyBarn(this);
    this.fenceQuad = new MyQuad(this);
    this.fenceSegment = new MyFence(this);
    this.hay = new MyHay(this);
    this.normalVizScale = 0.2;
    this.halfSphere.initNormalVizBuffers(this.normalVizScale);
    this.floor.initNormalVizBuffers(this.normalVizScale);
    this.testRock = new MyRock(this, 7, 7, 0.4);

    this.terrainShader = new CGFshader(
      this.gl,
      "shaders/terrain.vert",
      "shaders/terrain.frag",
    );

    this.terrainShader.setUniformsValues({
      uSampler: 0,
      uSampler2: 1,
      uSampler3: 2,
      uDirtSampler: 3,
      uPathSampler: 4,
      uFloorSize: this.skyDomeSize * 2.0,
      baseHeightScale: 4.0,
      mountainHeightScale: 10.0,
      uPatchIntensity: 0.3,
      uPathWidth: 14.0,
      uBarnEntrance: [-35.0, -41.0],
    });

    this.heightMap = new CGFtexture(this, "textures/mountainMap.png");
    this.baseHeightMap = new CGFtexture(this, "textures/terrainMap.jpg");
    this.groundTexture = new CGFtexture(this, "textures/terrainTex.jpg");
    this.dirtTexture = new CGFtexture(this, "textures/soil.jpg");
    this.pathTexture = new CGFtexture(this, "textures/pathway.jpg");
    this.rockSet = new MyRockSet(this, 50, [this.groundTexture, this.baseHeightMap], this.heightMap, this.baseHeightMap, this.pathTexture, fullFloorSize);
    this.flowerSet = new MyFlowerSet(this, 180, fullFloorSize, this.pathTexture);
    this.treeSet = new MyTreeSet(this, 35, fullFloorSize);
    this.wagon = new MyWagon(this);
    this.wagon.setGetHeight((x, z) => this.getTerrainHeightAt(x, z));
    this.wagonController = new WagonController(this, this.wagon, this.gui);
    this._wrapSet = false;

    this.gameState = {
      maxHealth: 100,
      currentHealth: 100,
      gamePhase: "playing",
      instantDamage: 0,
      instantHeal: 0,
      instantDamageHoldMs: 0,
      instantHealHoldMs: 0,
      barnDroppedBales: 0,
      scoreSeconds: 0,

      isGameOver: false,
      prevRockContact: false,
      lastUpdateMs: 0,
    };

    this.gameTuning = {
      collisionImpactDamage: 8,
      rockContactDamagePerSec: 4,
      healPerDeliveredBale: 10,
      targetDeliveredBales: 10,
      instantDamageHoldDurationMs: 400,
      instantHealHoldDurationMs: 400,
      barnDropCenter: [-35, -41],
      barnDropRadius: 18,
    };

    this.hayPickups = [
      // Barn area: just the one that says "pick up"
      { x: -10, z: -30, collected: false }, 
      
      // Hay field (inside the fences: X from 35 to 86, Z from -85 to -8)
      { x: 40, z: -10, collected: false },
      { x: 55, z: -15, collected: false },
      { x: 70, z: -12, collected: false },
      { x: 75, z: -18, collected: false }, // moved away from X=85 fence
      { x: 45, z: -30, collected: false },
      { x: 60, z: -35, collected: false },
      { x: 75, z: -28, collected: false },
      { x: 50, z: -50, collected: false },
      { x: 65, z: -55, collected: false },
      { x: 80, z: -45, collected: false },
      { x: 38, z: -65, collected: false },
      { x: 55, z: -70, collected: false },
      { x: 70, z: -75, collected: false },
      { x: 75, z: -80, collected: false }, // moved away from X=85 and Z=-85 fences

      // Scattered throughout the rest of the map
      { x: -60, z: -60, collected: false }, // far left
      { x: -70, z: 20, collected: false },  // left bottom
      { x: -30, z: 60, collected: false },  // bottom middle
      { x: 20, z: 40, collected: false },   // center bottom
      { x: 60, z: 60, collected: false },   // right bottom
      { x: 80, z: 10, collected: false },   // mid right
    ];

    // Generate 30 random hay bales scattered around the map
    for (let i = 0; i < 30; i++) {
      let rx = (Math.random() * 160) - 80;
      let rz = (Math.random() * 160) - 80;
      this.hayPickups.push({ x: rx, z: rz, collected: false });
    }
    this.arrowCone = new MyTreeLeaves(this, 12, 5);

    this.deliveredHay = [];


    fetch("models/horse.obj")
      .then(r => r.text())
      .then(text => {
        let leftHorse = new MyHorse(this, text);
        let rightHorse = new MyHorse(this, text);
        this.wagon.setHorses(leftHorse, rightHorse);
      })
      .catch(err => console.warn("Failed to load horse.obj:", err));

    this.cloudShader = new CGFshader(
      this.gl,
      "shaders/cloud.vert",
      "shaders/cloud.frag",
    );
    let sx = 0.597, sy = 0.696, sz = 0.398;
    this.cloudShader.setUniformsValues({
      uTime: 0,
      uSkyDomeSize: this.skyDomeSize,
      uSunDirection: [sx, sy, sz],
    });
    this.cloudTime = 0.05;
    this.grassShader = new CGFshader(
      this.gl,
      "shaders/grass.vert",
      "shaders/grass.frag",
    );
    this.grassShader.setUniformsValues({
      uMountainHeightmap: 1,
      uBaseHeightmap: 2,
      uFloorSize: fullFloorSize,
      baseHeightScale: 4.0,
      mountainHeightScale: 10.0,
      uWindDirection: [1.0, 0.4],
      uWindStrength: 0.1,
      uTime: 0,
      uPathWidth: 14.0,
      uBarnEntrance: [-35.0, -41.0],
    });
    this.grassPatches = [];
    let numPatches = 8;
    let patchSize = fullFloorSize / numPatches;
    for (let i = 0; i < numPatches; i++) {
      for (let j = 0; j < numPatches; j++) {
        let minX = -this.skyDomeSize + i * patchSize;
        let minZ = -this.skyDomeSize + j * patchSize;
        this.grassPatches.push(new MyGrass(this, minX, minZ, patchSize, 20, 15));
      }
    }
    this.initMaterials();

    this.labelQuad = new MyQuad(this);
    this._pickupLabelTex = this._makeLabel('PICK ME UP', '#ffd700');
    this._dropLabelTex = this._makeLabel('DROP OFF', '#4f4');
    this._hayFieldLabelTex = this._makeLabel('HAY FIELD', '#ffd700');
    this._barnLabelTex = this._makeLabel('BARN', '#ffd700');
    this.signPost = new MyUnitCube(this);
    this._labelApp = new CGFappearance(this);
    this._labelApp.setTextureWrap('CLAMP_TO_EDGE', 'CLAMP_TO_EDGE');
    this._labelApp.setAmbient(1, 1, 1, 1);
    this._labelApp.setDiffuse(1, 1, 1, 1);

    this.insideCameraPosition = vec3.fromValues(0, 1.7, 0);
    this.displayAxis = true;
    this.displayNormals = false;
    this.scaleFactor = 1;

    this.setUpdatePeriod(50);
    this.lastTime = 0;

    this._overlayPhaseShown = "playing";
    this.initGameOverlay();
    this.updateGameOverlay();
  }

  initLights() {
    this.lights[0].setPosition(0, 50, 0, 1);
    this.lights[0].setAmbient(0.2, 0.2, 0.2, 1.0);
    this.lights[0].setDiffuse(0.3, 0.3, 0.3, 1.0);
    this.lights[0].enable();
    this.lights[0].update();

    this.sunPosition = [0, 25, 10, 1];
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
      1500,
      vec3.fromValues(25, 20, 25),
      vec3.fromValues(0, 2, 0)
    );
  }

  initMaterials() {
    this.skyAppearance = new CGFappearance(this);
    this.skyAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.skyAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.skyAppearance.setSpecular(0.0, 0.0, 0.0, 1.0);
    this.skyAppearance.setShininess(10.0);
    this.skyAppearance.loadTexture("textures/beautiful-cloudscape.jpg");
    this.skyAppearance.setTextureWrap("CLAMP_TO_EDGE", "CLAMP_TO_EDGE");

    this.sunAppearance = new CGFappearance(this);
    this.sunAppearance.setAmbient(0, 0, 0, 1);
    this.sunAppearance.setDiffuse(0, 0, 0, 1);
    this.sunAppearance.setSpecular(0, 0, 0, 1);
    this.sunAppearance.setEmission(1.0, 0.95, 0.7, 1);
    this.sunAppearance.setShininess(5);

    this.landAppearance = new CGFappearance(this);
    this.landAppearance.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.landAppearance.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.landAppearance.setSpecular(0.05, 0.05, 0.05, 1.0);
    this.landAppearance.setShininess(10.0);
    this.landAppearance.loadTexture("textures/terrainMap.jpg");
    this.landAppearance.setTextureWrap("REPEAT", "REPEAT");

    this.hayAppearance = new CGFappearance(this);
    this.hayAppearance.setAmbient(0.5, 0.35, 0.1, 1.0);
    this.hayAppearance.setDiffuse(0.8, 0.6, 0.2, 1.0);
    this.hayAppearance.setSpecular(0.1, 0.1, 0.1, 1.0);
    this.hayAppearance.setShininess(5.0);

    this.hayTexture = new CGFtexture(this, "textures/hay.webp");
    this.hayAppearance.setTexture(this.hayTexture);
    this.hayAppearance.setTextureWrap("REPEAT", "REPEAT");

    this.fenceMat = new CGFappearance(this);
    this.fenceMat.setAmbient(0.3, 0.25, 0.2, 1.0);
    this.fenceMat.setDiffuse(0.45, 0.4, 0.35, 1.0);
    this.fenceMat.setSpecular(0.0, 0.0, 0.0, 1.0);
    this.fenceMat.setShininess(1.0);
    this.fenceTexture = new CGFtexture(this, "textures/dark_wood.jpg");
    this.fenceMat.setTexture(this.fenceTexture);
    this.fenceMat.setTextureWrap("REPEAT", "REPEAT");
  }

  _makeLabel(text, color) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 2000;
    canvas.height = 600;

    ctx.fillStyle = '#8B7355';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 14; i++) {
      ctx.strokeStyle = 'rgba(60,40,25,0.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      let y = Math.random() * canvas.height;
      ctx.moveTo(0, y);
      for (let x = 0; x <= canvas.width; x += 40) {
        ctx.lineTo(x, y + (Math.random() - 0.5) * 6);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = '#5C4033';
    ctx.lineWidth = 14;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    ctx.strokeStyle = '#3A271D';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

    ctx.font = 'bold 240px "Times New Roman", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 7;
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2 + 6);
    ctx.fillStyle = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 6);

    const dataUrl = canvas.toDataURL('image/png');
    return new CGFtexture(this, dataUrl);
  }

  getImageData(texture) {
    if (!texture || !texture.image) return null;
    if (texture._imageData) return texture._imageData;
    const img = texture.image;
    if (!img.complete || img.naturalWidth === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    try {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      texture._imageData = data;
      return data;
    } catch (e) {
      return null;
    }
  }

  getPixelBrightness(imageData, u, v) {
    if (!imageData) return 0;
    const w = imageData.width, h = imageData.height;
    u = Math.max(0, Math.min(1, u));
    v = Math.max(0, Math.min(1, v));
    const x = Math.floor(u * (w - 1));
    const y = Math.floor((1 - v) * (h - 1));
    const idx = (y * w + x) * 4;
    const d = imageData.data;
    const r = d[idx], g = d[idx + 1], b = d[idx + 2];
    return (r + g + b) / (3 * 255);
  }

  getTerrainHeightAt(x, z) {
    const floorSize = this.skyDomeSize * 2.0;
    const u = (x + floorSize / 2) / floorSize;
    const v = (z + floorSize / 2) / floorSize;

    const baseData = this.getImageData(this.baseHeightMap);
    const heightData = this.getImageData(this.heightMap);

    const baseBrightness = this.getPixelBrightness(baseData, u, v);
    const mountainBrightness = this.getPixelBrightness(heightData, u, v);

    const baseScale = 4.0;
    const mountainScale = 10.0;

    const y = baseBrightness * baseScale + mountainBrightness * mountainScale;
    return y;
  }

  isInsideBarnDropZone(x, z) {
    if (!this.gameTuning) return false;

    const center = this.gameTuning.barnDropCenter || [-35, -41];
    const radius = this.gameTuning.barnDropRadius || 0;
    const dx = x - center[0];
    const dz = z - center[1];
    return dx * dx + dz * dz <= radius * radius;
  }

  applyDamage(amount) {
    if (!this.gameState || amount <= 0) return;
    if (this.gameState.gamePhase !== "playing") return;

    const prev = this.gameState.currentHealth;
    const next = Math.max(0, prev - amount);
    const applied = prev - next;

    this.gameState.currentHealth = next;
    this.gameState.instantDamage += applied;
    if (applied > 0) {
      this.gameState.instantDamageHoldMs = this.gameTuning.instantDamageHoldDurationMs;
    }
    this.gameState.isGameOver = next <= 0;
    if (next <= 0) {
      this.gameState.gamePhase = "lost";
      this.stopWagonMotion();
    }
  }

  applyHeal(amount) {
    if (!this.gameState || amount <= 0) return;

    const prev = this.gameState.currentHealth;
    const next = Math.min(this.gameState.maxHealth, prev + amount);
    const applied = next - prev;

    this.gameState.currentHealth = next;
    this.gameState.instantHeal += applied;
    if (applied > 0) {
      this.gameState.instantHealHoldMs = this.gameTuning.instantHealHoldDurationMs;
    }
  }

  registerBaleDrop(x, z) {
    if (!this.gameState) return false;
    if (this.gameState.gamePhase !== "playing") return false;
    if (!this.isInsideBarnDropZone(x, z)) return false;

    this.gameState.barnDroppedBales += 1;
    this.applyHeal(this.gameTuning.healPerDeliveredBale);
    this.deliveredHay.push({ x, z });

    if (this.gameState.barnDroppedBales >= this.gameTuning.targetDeliveredBales) {
      this.gameState.gamePhase = "won";
      this.stopWagonMotion();
    }

    return true;
  }

  stopWagonMotion() {
    if (!this.wagon) return;
    this.wagon.speed = 0;
    this.wagon.turn(0);
  }


  initGameOverlay() {
    if (this.gameOverlayElement) return;

    this.gameOverlayElement = document.createElement("div");
    this.gameOverlayElement.style.position = "fixed";
    this.gameOverlayElement.style.inset = "0";
    this.gameOverlayElement.style.display = "none";
    this.gameOverlayElement.style.alignItems = "center";
    this.gameOverlayElement.style.justifyContent = "center";
    this.gameOverlayElement.style.background = "rgba(5, 8, 16, 0.55)";
    this.gameOverlayElement.style.zIndex = "999";
    this.gameOverlayElement.style.pointerEvents = "none";

    const panel = document.createElement("div");
    panel.style.textAlign = "center";
    panel.style.color = "#f8f8f2";
    panel.style.textShadow = "0 6px 18px rgba(0, 0, 0, 0.75)";
    panel.style.fontFamily = "Georgia, 'Times New Roman', serif";
    panel.style.padding = "3rem 2.5rem";
    panel.style.border = "3px solid rgba(255, 255, 255, 0.75)";
    panel.style.background = "rgba(0, 0, 0, 0.22)";

    this.gameOverlayTitle = document.createElement("div");
    this.gameOverlayTitle.style.fontSize = "clamp(3.2rem, 10vw, 7rem)";
    this.gameOverlayTitle.style.fontWeight = "700";
    this.gameOverlayTitle.style.letterSpacing = "0.08em";
    this.gameOverlayTitle.style.marginBottom = "1.2rem";

    this.gameOverlayScore = document.createElement("div");
    this.gameOverlayScore.style.fontSize = "clamp(1.2rem, 3.2vw, 2.1rem)";
    this.gameOverlayScore.style.marginBottom = "0.6rem";

    this.gameOverlayHint = document.createElement("div");
    this.gameOverlayHint.style.fontSize = "clamp(1rem, 2.2vw, 1.5rem)";
    this.gameOverlayHint.style.opacity = "0.92";
    this.gameOverlayHint.textContent = "Refresh the page to restart";

    panel.appendChild(this.gameOverlayTitle);
    panel.appendChild(this.gameOverlayScore);
    panel.appendChild(this.gameOverlayHint);
    this.gameOverlayElement.appendChild(panel);
    document.body.appendChild(this.gameOverlayElement);
  }

  updateGameOverlay() {
    if (!this.gameOverlayElement || !this.gameState) return;

    const phase = this.gameState.gamePhase;
    if (phase === "playing") {
      this.gameOverlayElement.style.display = "none";
      this._overlayPhaseShown = "playing";
      return;
    }

    if (phase !== this._overlayPhaseShown) {
      this.gameOverlayTitle.textContent = phase === "won" ? "YOU WIN" : "GAME OVER";
      this._overlayPhaseShown = phase;
    }

    this.gameOverlayScore.textContent = `Score: ${this.gameState.scoreSeconds.toFixed(1)} s`;
    this.gameOverlayElement.style.display = "flex";
  }

  updateInstantStatVisibility(deltaTimeMs) {
    if (!this.gameState) return;

    this.gameState.instantDamageHoldMs = Math.max(0, this.gameState.instantDamageHoldMs - deltaTimeMs);
    this.gameState.instantHealHoldMs = Math.max(0, this.gameState.instantHealHoldMs - deltaTimeMs);

    if (this.gameState.instantDamageHoldMs <= 0) {
      this.gameState.instantDamage = 0;
    }
    if (this.gameState.instantHealHoldMs <= 0) {
      this.gameState.instantHeal = 0;
    }
  }



  update(t) {
    if (this.lastTime === 0) {
      this.lastTime = t;
    }
    let deltaTime = t - this.lastTime;
    this.lastTime = t;
    const dtSec = deltaTime / 1000;

    if (this.gameState) {
      this.gameState.lastUpdateMs = t;

      const gameActive = this.gameState.gamePhase === "playing";
      if (gameActive && dtSec > 0) {
        this.gameState.scoreSeconds += dtSec;
      }
    }

    const playing = this.gameState && this.gameState.gamePhase === "playing";

    if (playing) {
      // Passive health decrease over time
      this.applyDamage(0.5 * dtSec);

      if (this.wagonController) this.wagonController.update(deltaTime);
      if (this.wagon && this.wagon.update) {
        this.wagon.update(deltaTime);
      }
    }

    let hasObstacleContact = false;
    const wagonRadius = 1.35;
    
    // Check Rock Collisions
    if (playing && this.wagon && this.rockSet && this.rockSet.rockTransforms) {
      for (let transform of this.rockSet.rockTransforms) {
        if (!transform || !transform.translate || !transform.scale) continue;

        const rx = transform.translate[0];
        const rz = transform.translate[2];
        const rockRadius = (transform.radius || 0) * Math.max(transform.scale[0], transform.scale[2]);
        const dx = this.wagon.x - rx;
        const dz = this.wagon.z - rz;
        const minDist = rockRadius + wagonRadius;

        if (dx * dx + dz * dz < minDist * minDist) {
          hasObstacleContact = true;
          break;
        }
      }
    }

    // Check Tree Collisions
    if (playing && this.wagon && this.treeSet && this.treeSet.trees && !hasObstacleContact) {
      for (let t of this.treeSet.trees) {
        const tx = t.x;
        const tz = t.z;
        // The trunk itself is very thin (0.4-0.6), but from a top-down view the tree is huge.
        // We use a much larger effective radius (2.5) so hitting the main leafy area triggers the crash.
        const treeEffectiveRadius = 2.5 * t.scale;
        const dx = this.wagon.x - tx;
        const dz = this.wagon.z - tz;
        const minDist = treeEffectiveRadius + wagonRadius;

        if (dx * dx + dz * dz < minDist * minDist) {
          hasObstacleContact = true;
          break;
        }
      }
    }

    if (this.gameState) {
      if (playing && hasObstacleContact && !this.gameState.prevRockContact) {
        this.applyDamage(this.gameTuning.collisionImpactDamage);
      }
      if (playing && hasObstacleContact && dtSec > 0) {
        this.applyDamage(this.gameTuning.rockContactDamagePerSec * dtSec);
      }
      this.gameState.prevRockContact = hasObstacleContact;
    }

    this.updateInstantStatVisibility(deltaTime);
    this.updateGameOverlay();
  }

  lockCameraPositionInside() {
    let dirX = this.camera.target[0] - this.camera.position[0];
    let dirY = this.camera.target[1] - this.camera.position[1];
    let dirZ = this.camera.target[2] - this.camera.position[2];

    if (Math.abs(dirX) + Math.abs(dirY) + Math.abs(dirZ) < 1e-6) {
      dirX = 0; dirY = 0; dirZ = 1;
    }

    this.camera.setPosition(this.insideCameraPosition);
    this.camera.setTarget([
      this.insideCameraPosition[0] + dirX,
      this.insideCameraPosition[1] + dirY,
      this.insideCameraPosition[2] + dirZ
    ]);
  }

  setDefaultAppearance() {
    this.setAmbient(0.2, 0.4, 0.8, 1.0);
    this.setDiffuse(0.2, 0.4, 0.8, 1.0);
    this.setSpecular(0.2, 0.4, 0.8, 1.0);
    this.setShininess(10.0);
  }

  display() {
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    this.updateProjectionMatrix();
    this.loadIdentity();

    if (this.lockCameraInside) this.lockCameraPositionInside();

    if (this.cameraMode === "Follow Wagon" && this.wagon) {
      // High and wide chase camera, pushed even further back
      let seatY = this.wagon.y + 42.0;
      
      let forwardOffset = -60.0; 
      let cx = this.wagon.x + Math.sin(this.wagon.heading) * forwardOffset;
      let cz = this.wagon.z + Math.cos(this.wagon.heading) * forwardOffset;
      
      // Aim the camera just far enough ahead to keep the wagon at the bottom of the screen WITHOUT cutting off the back wheels
      let targetDist = 12.0;
      let tx = this.wagon.x + Math.sin(this.wagon.heading) * targetDist;
      let tz = this.wagon.z + Math.cos(this.wagon.heading) * targetDist;
      let ty = this.wagon.y + 3.0; 
      
      this.camera.setPosition(vec3.fromValues(cx, seatY, cz));
      this.camera.setTarget(vec3.fromValues(tx, ty, tz));
    }

    this.applyViewMatrix();
    this.lights[0].update();
    this.lights[1].update();

    if (this.displayAxis) this.axis.display();

    if (this.displayNormals) {
      this.halfSphere.enableNormalViz();
      this.floor.enableNormalViz();
    } else {
      this.halfSphere.disableNormalViz();
      this.floor.disableNormalViz();
    }

    this.setDefaultAppearance();

    let sca = [
      this.scaleFactor, 0.0, 0.0, 0.0,
      0.0, this.scaleFactor, 0.0, 0.0,
      0.0, 0.0, this.scaleFactor, 0.0,
      0.0, 0.0, 0.0, 1.0
    ];
    this.multMatrix(sca);

    this.pushMatrix();
    this.skyAppearance.apply();
    this.scale(this.skyDomeSize, this.skyDomeSize, this.skyDomeSize);
    this.halfSphere.display();
    this.popMatrix();

    this.cloudTime += 0.8;
    this.cloudShader.setUniformsValues({ uTime: this.cloudTime });
    this.gl.enable(this.gl.BLEND);
    this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
    this.pushMatrix();
    this.setActiveShader(this.cloudShader);
    this.scale(this.skyDomeSize * 0.98, this.skyDomeSize * 0.98, this.skyDomeSize * 0.98);
    this.halfSphere.display();
    this.setActiveShader(this.defaultShader);
    this.popMatrix();

    this.gl.disable(this.gl.BLEND);
    if (!this._wrapSet) {
      let gl = this.gl;
      for (let tex of [this.groundTexture, this.dirtTexture]) {
        if (tex.texID !== -1) {
          gl.bindTexture(gl.TEXTURE_2D, tex.texID);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        }
      }
      this._wrapSet = true;
    }

    this.terrainShader.setUniformsValues({ uWagonPos: [this.wagon.x, this.wagon.z], uWagonHay: this.wagon.hayCount });
    this.pushMatrix();
    this.setActiveShader(this.terrainShader);
    this.groundTexture.bind(0);
    this.heightMap.bind(1);
    this.baseHeightMap.bind(2);
    this.dirtTexture.bind(3);
    this.pathTexture.bind(4);
    this.floor.display();
    this.setActiveShader(this.defaultShader);
    this.popMatrix();

    this.pushMatrix();
    this.grassShader.setUniformsValues({ uTime: this.cloudTime * 0.04 });
    this.setActiveShader(this.grassShader);
    this.groundTexture.bind(0);
    this.heightMap.bind(1);
    this.baseHeightMap.bind(2);
    this.gl.disable(this.gl.CULL_FACE);
    for (let patch of this.grassPatches) {
      patch.display();
    }
    this.gl.enable(this.gl.CULL_FACE);
    this.setActiveShader(this.defaultShader);
    this.popMatrix();

    this.gl.enable(this.gl.BLEND);
    this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
    this.pushMatrix();
    this.translate(5, 2, 5);
    this.landAppearance.apply();
    this.testRock.display();
    this.popMatrix();

    this.pushMatrix();
    this.setDefaultAppearance();
    this.rockSet.display();
    this.popMatrix();
    this.pushMatrix();
    this.flowerSet.display();
    this.popMatrix();
    this.pushMatrix();
    this.treeSet.display();
    this.popMatrix();
    this.pushMatrix();
    this.translate(-35, 3.0, -75);
    this.scale(1.6, 1.6, 1.6);
    this.barn.display();
    this.popMatrix();

    let wagonY = this.getTerrainHeightAt(this.wagon.x, this.wagon.z);
    if (wagonY === null || isNaN(wagonY)) wagonY = 0.0;
    wagonY += 0.15;
    this.wagon.y = wagonY;
    this.pushMatrix();
    this.wagon.display();
    this.popMatrix();

    this.gl.disable(this.gl.BLEND);

    this.fenceMat.apply();
    let fencePositions = [];
    let startX = -70.0, endX = 5.0;
    let startZ = -90.0, roadZ = -6.0;
    let segmentLength = 2.0;
    for (let x = startX; x <= endX; x += segmentLength) {
      fencePositions.push({ px: x, pz: startZ, angle: 0 });
    }
    for (let z = startZ; z <= roadZ; z += segmentLength) {
      fencePositions.push({ px: startX, pz: z, angle: Math.PI / 2 });
      fencePositions.push({ px: endX, pz: z, angle: Math.PI / 2 });
    }
    for (let fp of fencePositions) {
      this.pushMatrix();
      this.translate(fp.px, 3.0, fp.pz);
      this.rotate(fp.angle, 0, 1, 0);
      this.fenceSegment.display();
      this.popMatrix();
    }

    this.hayAppearance.apply();
    this.pushMatrix();
    this.translate(-35, 0, 0);

    let hayPositions = [
      { x: -10.0, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -8.5, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.0, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -5.5, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -9.25, y: 5.3, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.75, y: 5.3, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -6.25, y: 5.3, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -8.5, y: 6.6, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.0, y: 6.6, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.75, y: 7.9, z: -44, scale: 1.1, rotY: Math.PI / 2 },

      { x: -10.0, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -8.5, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.0, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -5.5, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -9.25, y: 5.3, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.75, y: 5.3, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -6.25, y: 5.3, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -8.5, y: 6.6, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.0, y: 6.6, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.75, y: 7.9, z: -46, scale: 1.1, rotY: Math.PI / 2 },

      { x: -10.0, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -8.5, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.0, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -5.5, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -9.25, y: 5.3, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.75, y: 5.3, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -6.25, y: 5.3, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -8.5, y: 6.6, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.0, y: 6.6, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: -7.75, y: 7.9, z: -48, scale: 1.1, rotY: Math.PI / 2 },

      { x: 5.5, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.0, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 8.5, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 10.0, y: 4.0, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 6.25, y: 5.3, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.75, y: 5.3, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 9.25, y: 5.3, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.0, y: 6.6, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 8.5, y: 6.6, z: -44, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.75, y: 7.9, z: -44, scale: 1.1, rotY: Math.PI / 2 },

      { x: 5.5, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.0, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 8.5, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 10.0, y: 4.0, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 6.25, y: 5.3, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.75, y: 5.3, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 9.25, y: 5.3, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.0, y: 6.6, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 8.5, y: 6.6, z: -46, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.75, y: 7.9, z: -46, scale: 1.1, rotY: Math.PI / 2 },

      { x: 5.5, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.0, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 8.5, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 10.0, y: 4.0, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 6.25, y: 5.3, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.75, y: 5.3, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 9.25, y: 5.3, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.0, y: 6.6, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 8.5, y: 6.6, z: -48, scale: 1.1, rotY: Math.PI / 2 },
      { x: 7.75, y: 7.9, z: -48, scale: 1.1, rotY: Math.PI / 2 },
    ];

    for (let bale of hayPositions) {
      this.pushMatrix();
      this.translate(bale.x, bale.y, bale.z);
      this.rotate(bale.rotY, 0, 1, 0);
      this.scale(bale.scale * 2.0, bale.scale * 2.0, bale.scale * 2.0);
      this.hay.display();
      this.popMatrix();
    }

    for (let p of this.hayPickups) {
      if (p.collected) continue;
      let py = this.getTerrainHeightAt(p.x, p.z);
      if (py === null || isNaN(py)) py = 0;

      let dx = this.wagon.x - p.x;
      let dz = this.wagon.z - p.z;
      let nearby = (dx * dx + dz * dz) < 625.0; // Appear within ~25 units

      this.pushMatrix();
      if (!nearby) {
        // Draw an animated bouncing arrow pointing down
        let t = Date.now() / 200.0;
        let bounceY = Math.sin(t) * 0.5;
        this.translate(p.x + 35, py + 4.0 + bounceY, p.z);
        this.rotate(Math.PI, 1, 0, 0); // Point downwards
        this.scale(0.8, 1.5, 0.8);
        this.hayAppearance.setEmission(1, 0, 0, 1);
        this.hayAppearance.apply();
        this.arrowCone.display();
        this.hayAppearance.setEmission(0, 0, 0, 1);
        this.hayAppearance.apply();
      } else {
        // Draw the actual hay bale
        this.translate(p.x + 35, py + 1.0, p.z);
        this.scale(2.5, 2.5, 2.5);
        this.hayAppearance.setEmission(0.4, 0.3, 0.1, 1);
        this.hayAppearance.apply();
        this.hay.display();
        this.hayAppearance.setEmission(0, 0, 0, 1);
        this.hayAppearance.apply();
      }
      this.popMatrix();
    }

    for (let p of this.deliveredHay) {
      let py = this.getTerrainHeightAt(p.x, p.z);
      if (py === null || isNaN(py)) py = 0;

      this.pushMatrix();
      this.translate(p.x + 35, py + 1.0, p.z);
      this.scale(2.5, 2.5, 2.5);
      this.hay.display();
      this.popMatrix();
    }

    this.popMatrix();

    this.gl.enable(this.gl.BLEND);
    this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);

    if (this.hayPickups) {
      let target = null;
      for (let p of this.hayPickups) {
        if (p.collected) continue;
        target = p;
        break;
      }
      if (target) {
        let py = this.getTerrainHeightAt(target.x, target.z);
        if (py === null || isNaN(py)) py = 0;

        this.pushMatrix();
        this.translate(target.x, py + 4.0, target.z);

        let cam = this.camera;
        let dx = cam.position[0] - target.x;
        let dz = cam.position[2] - target.z;
        this.rotate(Math.atan2(dx, dz), 0, 1, 0);

        this._labelApp.setTexture(this._pickupLabelTex);
        this._labelApp.apply();
        this.scale(10, 3.0, 1);
        this.labelQuad.display();
        this.popMatrix();
      }
    }

    this.pushMatrix();
    this.translate(-35, 8, -41);
    let cam2 = this.camera;
    let dx2 = cam2.position[0] - (-35);
    let dz2 = cam2.position[2] - (-41);
    this.rotate(Math.atan2(dx2, dz2), 0, 1, 0);
    this._labelApp.setTexture(this._dropLabelTex);
    this._labelApp.apply();
    this.scale(10, 3.0, 1);
    this.labelQuad.display();
    this.popMatrix();

    this.gl.disable(this.gl.BLEND);

    let fMinX = 35, fMaxX = 86;
    let fMinZ = -85, fMaxZ = -8;
    let fSeg = 2.0;

    this.fenceMat.apply();

    for (let z = fMinZ; z <= fMaxZ; z += fSeg) {
      this.pushMatrix();
      this.translate(fMinX, 3.0, z);
      this.rotate(Math.PI / 2, 0, 1, 0);
      this.fenceSegment.display();
      this.popMatrix();
      this.pushMatrix();
      this.translate(fMaxX, 3.0, z);
      this.rotate(-Math.PI / 2, 0, 1, 0);
      this.fenceSegment.display();
      this.popMatrix();
    }

    for (let x = fMinX; x <= fMaxX; x += fSeg) {
      this.pushMatrix();
      this.translate(x, 3.0, fMinZ);
      this.fenceSegment.display();
      this.popMatrix();
    }

    this.gl.enable(this.gl.BLEND);
    this.gl.enable(this.gl.BLEND);
    this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);

    let signX = fMaxX + 2, signZ = fMaxZ + 2;
    let signRotation = Math.PI / 4;

    this.pushMatrix();
    this.translate(signX, 0, signZ);
    this.rotate(signRotation, 0, 1, 0);

    [-2.5, 2.5].forEach(zOffset => {
      this.pushMatrix();
      this.translate(0, 4.5, zOffset);
      this.scale(0.4, 6.0, 0.4);
      this.signPost.display();
      this.popMatrix();
    });

    [1.8, 7.5].forEach(yOffset => {
      this.pushMatrix();
      this.translate(0, yOffset, 0);
      this.scale(0.2, 0.2, 5.2);
      this.signPost.display();
      this.popMatrix();
    });

    this.pushMatrix();
    this.translate(0, 8.6, 0);

    let cam = this.camera;
    let ldx = cam.position[0] - signX;
    let ldz = cam.position[2] - signZ;
    if (Math.abs(ldx) < 1e-8 && Math.abs(ldz) < 1e-8) ldz = 1;
    this.rotate(Math.atan2(ldx, ldz) - signRotation, 0, 1, 0);

    this._labelApp.setTexture(this._hayFieldLabelTex);
    this._labelApp.apply();

    this.scale(16, 5.0, 1);
    this.labelQuad.display();
    this.popMatrix();

    this.popMatrix();

    let barnSignX = -72, barnSignZ = -4;
    this.fenceMat.apply();
    this.pushMatrix();
    this.translate(barnSignX, 0, barnSignZ);
    [-2.5, 2.5].forEach(zOff => {
      this.pushMatrix();
      this.translate(0, 4.5, zOff);
      this.scale(0.4, 6.0, 0.4);
      this.signPost.display();
      this.popMatrix();
    });
    [1.8, 7.5].forEach(yOff => {
      this.pushMatrix();
      this.translate(0, yOff, 0);
      this.scale(0.2, 0.2, 5.2);
      this.signPost.display();
      this.popMatrix();
    });
    this.pushMatrix();
    this.translate(0, 8.6, 0);
    let cam4 = this.camera;
    let dx4 = cam4.position[0] - barnSignX;
    let dz4 = cam4.position[2] - barnSignZ;
    if (Math.abs(dx4) < 1e-8 && Math.abs(dz4) < 1e-8) dz4 = 1;
    this.rotate(Math.atan2(dx4, dz4), 0, 1, 0);
    this._labelApp.setTexture(this._barnLabelTex);
    this._labelApp.apply();
    this.scale(16, 5.0, 1);
    this.labelQuad.display();
    this.popMatrix();
    this.popMatrix();

    this.gl.disable(this.gl.BLEND);

    let sunDist = this.skyDomeSize * 0.92;
    let sunLen = Math.sqrt(0 + 25 * 25 + 10 * 10);
    let sunDir = [0, 25 / sunLen, 10 / sunLen];
    this.pushMatrix();
    this.translate(sunDir[0] * sunDist, sunDir[1] * sunDist, sunDir[2] * sunDist);
    this.scale(3, 3, 3);
    this.sunAppearance.apply();
    this.sphere.display();
    this.popMatrix();
  }
}
