export class WagonController {
  constructor(scene, wagon, iface) {
    this.scene = scene;
    this.wagon = wagon;
    this.iface = iface || null;
    this.accelFactor = 0.07;
    this._prevP = false;
    this._prevL = false;
  }

  _getInterface() {
    return this.iface || (this.scene && this.scene.application && this.scene.application.interface) || null;
  }

  update(deltaTime) {
    const iface = this._getInterface();
    if (!iface || !this.wagon) return;

    // Acceleration / Brake
    if (iface.isKeyPressed('KeyW')) {
      if (this.wagon.accelerate) this.wagon.accelerate(this.wagon.acceleration * this.accelFactor);
    }
    if (iface.isKeyPressed('KeyS')) {
      if (this.wagon.accelerate) this.wagon.accelerate(-this.wagon.acceleration * this.accelFactor * 3);
    }

    // Steering
    let steer = 0;
    if (iface.isKeyPressed('KeyA')) steer = this.wagon ? this.wagon.maxSteeringAngle : 0;
    if (iface.isKeyPressed('KeyD')) steer = this.wagon ? -this.wagon.maxSteeringAngle : 0;
    if (this.wagon.turn) this.wagon.turn(steer);

    // Hay pickup/drop (edge-triggered: once per press)
    const pDown = iface.isKeyPressed('KeyP');
    if (pDown && !this._prevP && this.wagon.pickupHay) this.wagon.pickupHay();
    this._prevP = pDown;

    const lDown = iface.isKeyPressed('KeyL');
    if (lDown && !this._prevL && this.wagon.dropHay) this.wagon.dropHay();
    this._prevL = lDown;
  }
}
