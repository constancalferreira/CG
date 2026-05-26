export class WagonController {
  constructor(scene, wagon, iface) {
    this.scene = scene;
    this.wagon = wagon;
    this.iface = iface || null;
    // tuning
    this.accelFactor = 0.05;
  }

  _getInterface() {
    return this.iface || (this.scene && this.scene.application && this.scene.application.interface) || null;
  }

  update(deltaTime) {
    const iface = this._getInterface();
    if (!iface || !this.wagon) return;

    // deltaTime in ms
    // Handle acceleration
    if (iface.isKeyPressed('KeyW')) {
      if (this.wagon.accelerate) this.wagon.accelerate(this.wagon.acceleration * this.accelFactor);
    } else if (iface.isKeyPressed('KeyS')) {
      if (this.wagon.accelerate) this.wagon.accelerate(-this.wagon.acceleration * this.accelFactor);
    }

    // Handle steering
    let steer = 0;
    if (iface.isKeyPressed('KeyA')) steer = this.wagon ? this.wagon.maxSteeringAngle : 0;
    if (iface.isKeyPressed('KeyD')) steer = this.wagon ? -this.wagon.maxSteeringAngle : 0;
    if (this.wagon.turn) this.wagon.turn(steer);
  }
}
