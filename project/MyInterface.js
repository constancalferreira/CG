import { CGFinterface, dat } from "../lib/CGF.js";

/**
 * MyInterface
 * @constructor
 */
export class MyInterface extends CGFinterface {
  constructor() {
    super();
    this._keyState = {};
    this._scoreController = null;
    this._scoreMax = 1200;
  }

  init(application) {
    super.init(application);

    this.gui = new dat.GUI();

    this.gui.add(this.scene, "displayAxis").name("Display Axis");
    this.gui
      .add(this.scene, "lockCameraInside")
      .name("Lock Camera Inside")
      .onChange((value) => {
        if (value) this.scene.lockCameraPositionInside();
      });
    this.gui.add(this.scene, "displayNormals").name("Display normals");

    if (this.scene && this.scene.gameState) {
      const stats = this.scene.gameState;
      const tuning = this.scene.gameTuning || {};

      const damageBarMax = Math.max(40, (tuning.collisionImpactDamage || 8) * 4);
      const healBarMax = Math.max(40, (tuning.healPerDeliveredBale || 10) * 4);
      const expectedMax = 200;

      this.gui.add(stats, "currentHealth", 0, stats.maxHealth).name("Current HP").listen();
      this.gui.add(stats, "instantDamage", 0, damageBarMax).name("Instant Damage").listen();
      this.gui.add(stats, "instantHeal", 0, healBarMax).name("Instant Heal").listen();
      this.gui.add(stats, "barnDroppedBales", 0, expectedMax).name("Bales Dropped at Barn").listen();
      this._scoreController = this.gui.add(stats, "scoreSeconds", 0, this._scoreMax).name("Score (s)").listen();
    }

    return true;
  }

  update() {
    if (!this.scene || !this.scene.gameState || !this._scoreController) return;
    if (this.scene.gameState.scoreSeconds <= this._scoreMax) return;

    this._scoreMax = Math.ceil(this.scene.gameState.scoreSeconds + 60);
    this._scoreController.max(this._scoreMax);
    this._scoreController.updateDisplay();
  }

  processKeyDown(event) {
    this._keyState[event.code] = true;
  }

  processKeyUp(event) {
    this._keyState[event.code] = false;
  }

  isKeyPressed(code) {
    return !!this._keyState[code];
  }
}
