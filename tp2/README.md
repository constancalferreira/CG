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

    ![Screenshot 2](screenshots/cg-t05g05-tp2-2.png)

### Exercise 3

* **MyUnitCubeQuad:**

    ![Screenshot 3](screenshots/cg-t05g05-tp2-3.png)
