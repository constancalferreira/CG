import { CGFinterface, dat } from "../lib/CGF.js";

/**
 * MyInterface
 * @constructor
 */
export class MyInterface extends CGFinterface {
  constructor() {
    super();
    this._keyState = {};
  }

  init(application) {
    // call CGFinterface init
    super.init(application);

    // init GUI. For more information on the methods, check:
    // https://github.com/dataarts/dat.gui/blob/master/API.md
    this.gui = new dat.GUI();

    this.gui.add(this.scene, "displayAxis").name("Display Axis");
    this.gui
      .add(this.scene, "lockCameraInside")
      .name("Lock Camera Inside")
      .onChange((value) => {
        if (value) this.scene.lockCameraPositionInside();
      });
    this.gui.add(this.scene, 'displayNormals').name("Display normals");

    return true;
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
