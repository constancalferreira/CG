export class WagonController {
  constructor(scene, wagon, iface) {
    this.scene = scene;
    this.wagon = wagon;
    this.iface = iface || null;
    this.accelFactor = 0.05;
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

    // Hay pickup (edge-triggered: once per press, requires proximity)
    const pDown = iface.isKeyPressed('KeyP');
    if (pDown && !this._prevP) {
      const pickups = this.scene.hayPickups;
      if (pickups) {
        let nearest = null;
        let minDist = 15.0;
        for (let p of pickups) {
          if (p.collected) continue;
          let dx = this.wagon.x - p.x;
          let dz = this.wagon.z - p.z;
          let dist = Math.sqrt(dx * dx + dz * dz);
          if (dist < minDist) {
            minDist = dist;
            nearest = p;
          }
        }
        if (nearest) {
          nearest.collected = true;
          if (this.wagon.pickupHay) this.wagon.pickupHay();
          console.log("Hay picked up! Count:", this.wagon.hayCount);
        } else {
          console.log("No hay pile nearby (closest is", Math.round(minDist), "units away)");
        }
      } else {
        if (this.wagon.pickupHay) this.wagon.pickupHay();
      }
    }
    this._prevP = pDown;

    const lDown = iface.isKeyPressed('KeyL');
    if (lDown && !this._prevL) {
      if (this.wagon.dropHay) {
        this.wagon.dropHay();
        if (this.scene.hayPickups) {
          this.scene.hayPickups.push({
            x: this.wagon.x,
            z: this.wagon.z,
            collected: false,
          });
          console.log("Hay dropped on ground! Total pickups:", this.scene.hayPickups.length);
        }
      }
    }
    this._prevL = lDown;
  }
}
