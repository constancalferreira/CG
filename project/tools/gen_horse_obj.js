function boxVerts(x1, y1, z1, x2, y2, z2) {
  return [
    [x1, y1, z1], [x2, y1, z1], [x2, y1, z2], [x1, y1, z2],
    [x1, y2, z1], [x2, y2, z1], [x2, y2, z2], [x1, y2, z2]
  ];
}

function boxFaces(offset) {
  return [
    [1, 2, 3, 4].map(i => i + offset),
    [5, 8, 7, 6].map(i => i + offset),
    [1, 5, 6, 2].map(i => i + offset),
    [2, 6, 7, 3].map(i => i + offset),
    [3, 7, 8, 4].map(i => i + offset),
    [4, 8, 5, 1].map(i => i + offset)
  ];
}

let verts = [];
let faces = [];

function addBox(x1, y1, z1, x2, y2, z2) {
  let off = verts.length;
  boxVerts(x1, y1, z1, x2, y2, z2).forEach(v => verts.push(v));
  boxFaces(off).forEach(f => faces.push(f));
}

// Body
addBox(-0.6, 0.35, -0.9, 0.6, 0.95, 0.9);
// Head
addBox(-0.15, 0.9, 1.25, 0.15, 1.25, 1.75);
// Neck
addBox(-0.15, 0.85, 0.75, 0.15, 1.15, 1.25);
// Front-left leg
addBox(-0.48, 0.0, 0.5, -0.22, 0.35, 0.76);
// Front-right leg
addBox(0.22, 0.0, 0.5, 0.48, 0.35, 0.76);
// Back-left leg
addBox(-0.48, 0.0, -0.76, -0.22, 0.35, -0.5);
// Back-right leg
addBox(0.22, 0.0, -0.76, 0.48, 0.35, -0.5);
// Ears (small, on top of head)
addBox(-0.08, 1.2, 1.4, 0.08, 1.5, 1.55);
// Tail
addBox(-0.08, 0.3, -1.25, 0.08, 0.7, -0.91);

let out = '# Simple horse model\n';
verts.forEach(v => out += `v ${v[0].toFixed(4)} ${v[1].toFixed(4)} ${v[2].toFixed(4)}\n`);
out += '\n';
faces.forEach(f => out += `f ${f[0]} ${f[1]} ${f[2]} ${f[3]}\n`);

console.log(out);
