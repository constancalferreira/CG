# CG 2025/2026

## Group T05G05

## TP 3 Notes

In this third practical assignment, we explored the concepts of lighting (ambient, diffuse, and specular components), defining normals for 3D geometry, and the visual difference between faceted (Flat) and smoothed (Gouraud) shading.

### Exercise 1

* **Lighing and Normals:** We integrated the MyTangram and MyUnitCube objects from the previous assignment.
  * **Normals:** We defined normal vectors for all vertices. For the cube, vertices were duplicated to ensure each face has independent perpendicular normals.

  * **Materials:** Distinct materials were created, including a wood-like material for the cube and materials with high specular components for the Tangram pieces to simulate the original tangram image given.

    ![Screenshot 1](screenshots/cg-t05g05-tp3-1.png)
    ![Screenshot 2](screenshots/cg-t05g05-tp3-2.png)


### Exercise 2

* **MyPrism:** We developed a parametric prism with configurable slices and stacks. The prism is drawn using rectangular faces (each formed by two triangles). It is inscribed in a cylinder of radius 1 and height 1 along the Z-axis. Each side is generated as a rectangular face composed of two triangles. To ensure each face appeared flat, we defined the normals to be perpendicular to the face rather than the vertices. This required duplicating the vertices at each edge so that each face has its own set of normals.

    ![Screenshot 3](screenshots/cg-t05g05-tp3-3.png)

### Exercise 3

* **MyCylinder:** We developed a cylindrical surface to demonstrate the application of Gouraud Shading. Unlike the prism, this object uses Radial Vertex Normals. We simplified the vertex list so that adjacent faces share the same vertices and normals along their common edges. Each normal points directly outward from the Z-axis (x,y,0).

    ![Screenshot 4](screenshots/cg-t05g05-tp3-4.png)
