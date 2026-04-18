# CG 2025/2026

## Group T05G05

## TP 4 Notes

In this assignment, we implemented 2D texture mapping using normalized (s,t) coordinates and explored texture filtering techniques.

### Exercise 1

In this exercise, we replaced solid colors with a single texture atlas (tangram.png).

* We mapped 3D vertices to 2D texture coordinates (s,t) ranging from 0.0 to 1.0. Each shape (Diamond, Triangle, Parallelogram) was assigned specific coordinates to crop its respective color from the given texture.

![Screenshot 1](screenshots/cg-t05g05-tp4-1.png)

### Exercise 2

We implemented a multi-textured unit cube and optimized it for low-resolution assets.

* The MyUnitCubeQuad class was modified to accept six CGFtexture parameters. We used the bind() method for each face (+X, -X, +Y, -Y, +Z, -Z) individually during the display() loop.

* We applied gl.texParameteri(..., gl.TEXTURE_MAG_FILTER, gl.NEAREST). This approach prevents color blending, preserving the sharp, blocky aesthetic required for pixel art.

![Screenshot 2](screenshots/cg-t05g05-tp4-2.png)
