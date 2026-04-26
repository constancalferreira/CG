# CG 2025/2026

## Group T05G05

## TP 5 Notes

In this assignment, we explored shader basics, vertex shaders for geometry manipulation, and fragment shaders for color and texture effects.

### Exercise 1: Shaders on the Teapot

We created several custom shaders:

- **Color by position**: Yellow in upper half, blue in lower half
- **Sine wave animation**: Back-and-forth translation on X axis using scaleFactor
- **Grayscale**: Convert RGB to grayscale

![Screenshot 1](screenshots/cg-t05g05-tp5-1.png)

### Exercise 2: Water Effect on the Plane

We created a water shader that displaces plane vertices based on a heightmap texture (waterMap.jpg) and animates the effect over time.

- We implemented `water.vert` to read the heightmap and displace vertices on Z
- We implemented `water.frag` to apply the water texture
- The animation varies texture coordinates over time using `timeFactor`

![Screenshot 3](screenshots/cg-t05g05-tp5-3.png)
