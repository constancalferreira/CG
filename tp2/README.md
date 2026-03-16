# CG 2025/2026

## Group T05G05

## TP 2 Notes

In this second practical assignment, we used previously defined objects and applied transformations in order to create a larger tangram figure.

### Exercise 1

* **MyTangram:** We assembled a bunny tangram figure by applying linear tranformations to previously defined geometric primitives.
  * **MyDiamond:** For the head, the Diamond object was reused. We manually defined a Matrix that handles rotation by `Math.PI / 4` on the Z axis, and translation to position the diamond.
  * **Other Shapes:** For the other objects/parts of the tangram, regular CGFscene instructions were used to position them.

    ![Screenshot 1](screenshots/cg-t05g05-tp2-1.png)

### Exercise 2

* **MyUnitCube:** We transitioned to 3D modeling by creating a continuous unit cube.
  * We defined the 8 vertices of the cube in 3D space, centered at the origin with side lengths of 1. We then defined 12 triangles (two for each of the 6 faces) using a counter-clockwise winding order for the indices, ensuring that the "front" of each face points outward.
* **Tangram Base:** To create a base for the tangram, we placed and scaled the cube under the tangram figure:
  * The cube is translated to the correct position under the tangram using `translate`.
  * It is then scaled with `scale` to make it wide and flat, forming a platform for the tangram.
  * The tangram itself is slightly raised above the base with `translate` to avoid z-fighting.

    ![Screenshot 2](screenshots/cg-t05g05-tp2-2.png)

### Exercise 3

* **MyUnitCubeQuad:** We created a new cube using six `MyQuad` objects, one for each face. This approach also helps avoid lighting issues that can occur with shared vertices.
  * Each face is positioned using translation and rotation transformations so that all six faces form a cube
* After this, we have replaced the previous cube with the current in `MyScene.js`

    ![Screenshot 3](screenshots/cg-t05g05-tp2-3.png)
