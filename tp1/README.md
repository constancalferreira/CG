# CG 2025/2026

## Group T05G05

## TP 1 Notes

In this first practical assignment, we explored the fundamental concepts of WebGL using the WebCGF library. The main focus was on defining simple geometric primitives and interacting with the scene using an Interface.

### Exercise 1

* **MyTriangle:** We implemented a right-angled triangle in the XY plane, only visible from the front due to its counter-clockwise definition of indices.
* **MyParallelogram:** We implemented a double-sided parallelogram. We achieved this by duplicating the vertices and defining triangle indices in both clockwise and counter-clockwise orders, ensuring the shape is visible from both the front and the back.
* **GUI Integration:** We added `checkbox` controllers to the interface to toggle the visibility of each object independently (`displayDiamond`, `displayTriangle`, `displayParallelogram`).

### Exercise 2

* We added new geometries by creating `MyTriangleSmall` and `MyTriangleBig`.

![Screenshot 1](screenshots/cg-t05g05-tp1-1.png)
