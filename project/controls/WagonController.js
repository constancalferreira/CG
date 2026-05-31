export class WagonController {
  constructor(scene, wagon, gui) {
    this.scene = scene;
    this.wagon = wagon;
    this.gui = gui || null;
    this.accelFactor = 0.05;
    this._prevP = false;
    this._prevL = false;
  }

  _getInterface() {
    return this.gui || (this.scene && this.scene.application && this.scene.application.interface) || null;
  }

  update(deltaTime) {
    const iface = this._getInterface();
    if (!iface || !this.wagon) return;

    if (this.scene && this.scene.gameState && this.scene.gameState.gamePhase !== 'playing') {
      return;
    }

    if (iface.isKeyPressed('KeyW')) {
      this.wagon.accelerate(this.wagon.acceleration * this.accelFactor);
    }
    if (iface.isKeyPressed('KeyS')) {
      this.wagon.accelerate(-this.wagon.acceleration * this.accelFactor * 3);
    }

    let steer = 0;
    if (iface.isKeyPressed('KeyA')) steer = this.wagon.maxSteeringAngle;
    if (iface.isKeyPressed('KeyD')) steer = -this.wagon.maxSteeringAngle;
    this.wagon.turn(steer);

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
          const picked = this.wagon.pickupHay();
          if (picked) nearest.collected = true;
        }
      } else {
        this.wagon.pickupHay();
      }
    }
    this._prevP = pDown;

    const lDown = iface.isKeyPressed('KeyL');
    if (lDown && !this._prevL) {
      if (this.wagon.dropHay) {
        const before = this.wagon.hayCount;
        this.wagon.dropHay();

        const dropped = this.wagon.hayCount < before;
        if (dropped) {
          let delivered = false;
          if (this.scene && this.scene.registerBaleDrop) {
            delivered = this.scene.registerBaleDrop(this.wagon.x, this.wagon.z);
          }

          if (!delivered && this.scene.hayPickups) {
            this.scene.hayPickups.push({
              x: this.wagon.x,
              z: this.wagon.z,
              collected: false,
            });
          }
        }
      }
    }
    this._prevL = lDown;
  }
}
