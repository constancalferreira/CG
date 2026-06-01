# CGRA Final Project - Farm Wagon Scene

> Faculdade de Engenharia da Universidade do Porto - L.EIC - CGRA - Final project

## Project & Team

- **T05 - G05**
- **Group members:**
  - Constança Lemos Ferreira (202306850)
  - Leonor Alexandra Grilo Matias (202303772)
  - Pedro Andrade de Castro (202200044)

## Short description

This project is an interactive 3D farm scene built with the CGF framework. It features a steerable wagon, horses, a barn and fenced hay fields, a terrain heightmap, shaders for terrain/roof/grass, and a simple gameplay loop where the player collects and delivers hay bales.

## Features implemented

- Wagon with steering and physics-like movement (acceleration, braking, steering)
- Horse models loaded and rendered alongside the wagon
- Barn, fences and scene geometry with textures and shaders
- Hay pickup and drop-off gameplay and scoring
- Camera modes (Free and Follow Wagon) and on-screen GUI (dat.GUI)
- Terrain heightmap and lighting shader support
- Basic collision handling (wagon vs. environment)

## How to run

Requirements: a modern web browser (Chrome/Edge/Firefox). The project uses only static files; serve with a simple HTTP server to avoid CORS issues.

From the repository root run (Python 3):

```sh
python -m http.server 8000
# then open http://localhost:8000/project/index.html
```

Alternatively, use VS Code Live Server or any static file server and open `project/index.html`.

## Keyboard controls

| Key |   Code | Action                  |
| --- | -----: | ----------------------- |
| W   | `KeyW` | Accelerate / forward    |
| S   | `KeyS` | Brake / reverse         |
| A   | `KeyA` | Steer left              |
| D   | `KeyD` | Steer right             |
| P   | `KeyP` | Pick up nearby hay bale |
| L   | `KeyL` | Drop hay (release bale) |

Notes: additional GUI toggles available via the on-screen dat.GUI panel (axis, normals display, camera mode, stats).

## Screenshot thumbnails / links

- ![Screenshot 1](screenshots/project-t05g05-1.png)
- ![Screenshot 2](screenshots/project-t05g05-2.png)
- ![Screenshot 3](screenshots/project-t05g05-3.png)
- ![Screenshot 4](screenshots/project-t05g05-4.gif)

## Known issues / limitations

- Horse model is a single OBJ mesh in the repository; individual leg articulation is not implemented.

## AI use declaration

Some development tasks were assisted by AI tools for productivity and prototyping. AI was used to:

- Generate and refactor README content;
- Propose code edits and algorithm sketches (e.g., collision helpers, wheel centering) that were manually reviewed and integrated as appropriate.
