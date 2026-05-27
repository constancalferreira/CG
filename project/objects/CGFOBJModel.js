import { CGFobject } from '../../lib/CGF.js';

export class CGFOBJModel extends CGFobject {
  constructor(scene, objText) {
    super(scene);
    this.objText = objText;
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    if (this.objText) {
      this.parseOBJ();
      this.initBuffers();
    }
  }

  parseOBJ() {
    let positions = [];
    let texcoords = [];
    let normals = [];
    let faces = [];

    let lines = this.objText.split('\n');
    for (let line of lines) {
      line = line.trim();
      if (!line || line.startsWith('#')) continue;

      let parts = line.split(/\s+/);
      let type = parts[0];

      if (type === 'v') {
        positions.push([
          parseFloat(parts[1]),
          parseFloat(parts[2]),
          parseFloat(parts[3])
        ]);
      } else if (type === 'vt') {
        texcoords.push([
          parseFloat(parts[1]),
          parseFloat(parts[2])
        ]);
      } else if (type === 'vn') {
        normals.push([
          parseFloat(parts[1]),
          parseFloat(parts[2]),
          parseFloat(parts[3])
        ]);
      } else if (type === 'f') {
        let vertIndices = [];
        let texIndices = [];
        let normIndices = [];

        for (let i = 1; i < parts.length; i++) {
          let triplet = parts[i].split('/');
          vertIndices.push(parseInt(triplet[0]) - 1);
          texIndices.push(triplet[1] ? parseInt(triplet[1]) - 1 : -1);
          normIndices.push(triplet[2] ? parseInt(triplet[2]) - 1 : -1);
        }

        if (vertIndices.length === 3) {
          faces.push({ v: vertIndices, vt: texIndices, vn: normIndices });
        } else if (vertIndices.length === 4) {
          faces.push({ v: [vertIndices[0], vertIndices[1], vertIndices[2]], vt: [texIndices[0], texIndices[1], texIndices[2]], vn: [normIndices[0], normIndices[1], normIndices[2]] });
          faces.push({ v: [vertIndices[0], vertIndices[2], vertIndices[3]], vt: [texIndices[0], texIndices[2], texIndices[3]], vn: [normIndices[0], normIndices[2], normIndices[3]] });
        }
      }
    }

    let hasTexcoords = texcoords.length > 0;
    let hasNormals = normals.length > 0;

    for (let face of faces) {
      for (let i = 0; i < 3; i++) {
        let vi = face.v[i];
        this.vertices.push(positions[vi][0], positions[vi][1], positions[vi][2]);
        this.indices.push(this.indices.length);

        if (hasNormals) {
          let ni = face.vn[i];
          if (ni >= 0 && ni < normals.length) {
            this.normals.push(normals[ni][0], normals[ni][1], normals[ni][2]);
          } else {
            this.normals.push(0, 1, 0);
          }
        }

        if (hasTexcoords) {
          let ti = face.vt[i];
          if (ti >= 0 && ti < texcoords.length) {
            this.texCoords.push(texcoords[ti][0], texcoords[ti][1]);
          } else {
            this.texCoords.push(0, 0);
          }
        }
      }
    }

    if (!hasNormals) this.computeNormals();
    if (!hasTexcoords) this.computeTexCoords();
  }

  computeNormals() {
    let n = new Array(this.vertices.length / 3);
    for (let i = 0; i < n.length; i++) n[i] = [0, 0, 0];

    for (let i = 0; i < this.indices.length; i += 3) {
      let i0 = this.indices[i];
      let i1 = this.indices[i + 1];
      let i2 = this.indices[i + 2];

      let ax = this.vertices[i1 * 3] - this.vertices[i0 * 3];
      let ay = this.vertices[i1 * 3 + 1] - this.vertices[i0 * 3 + 1];
      let az = this.vertices[i1 * 3 + 2] - this.vertices[i0 * 3 + 2];
      let bx = this.vertices[i2 * 3] - this.vertices[i0 * 3];
      let by = this.vertices[i2 * 3 + 1] - this.vertices[i0 * 3 + 1];
      let bz = this.vertices[i2 * 3 + 2] - this.vertices[i0 * 3 + 2];

      let nx = ay * bz - az * by;
      let ny = az * bx - ax * bz;
      let nz = ax * by - ay * bx;
      let len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (len > 0) { nx /= len; ny /= len; nz /= len; }

      n[i0][0] += nx; n[i0][1] += ny; n[i0][2] += nz;
      n[i1][0] += nx; n[i1][1] += ny; n[i1][2] += nz;
      n[i2][0] += nx; n[i2][1] += ny; n[i2][2] += nz;
    }

    for (let i = 0; i < n.length; i++) {
      let len = Math.sqrt(n[i][0] * n[i][0] + n[i][1] * n[i][1] + n[i][2] * n[i][2]);
      if (len > 0) {
        this.normals.push(n[i][0] / len, n[i][1] / len, n[i][2] / len);
      } else {
        this.normals.push(0, 1, 0);
      }
    }
  }

  computeTexCoords() {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (let i = 0; i < this.vertices.length; i += 3) {
      if (this.vertices[i] < minX) minX = this.vertices[i];
      if (this.vertices[i] > maxX) maxX = this.vertices[i];
      if (this.vertices[i + 2] < minZ) minZ = this.vertices[i + 2];
      if (this.vertices[i + 2] > maxZ) maxZ = this.vertices[i + 2];
    }
    let dx = maxX - minX || 1;
    let dz = maxZ - minZ || 1;
    for (let i = 0; i < this.vertices.length; i += 3) {
      this.texCoords.push(
        (this.vertices[i] - minX) / dx,
        (this.vertices[i + 2] - minZ) / dz
      );
    }
  }

  initBuffers() {
    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }

  display() {
    var gl = this.scene.gl;
    var shader = this.scene.activeShader;

    gl.uniformMatrix4fv(shader.uniforms.uMVMatrix, false, this.scene.activeMatrix);
    gl.enableVertexAttribArray(shader.attributes.aVertexPosition);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertsBuffer);
    gl.vertexAttribPointer(shader.attributes.aVertexPosition, 3, gl.FLOAT, false, 0, 0);

    if (shader.uniforms.uNMatrix) this.scene.updateInverseMatrix();
    gl.uniformMatrix4fv(shader.uniforms.uNMatrix, false, this.scene.invMatrix);

    if (shader.attributes.aVertexNormal) {
      gl.enableVertexAttribArray(shader.attributes.aVertexNormal);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.normsBuffer);
      gl.vertexAttribPointer(shader.attributes.aVertexNormal, 3, gl.FLOAT, false, 0, 0);
    }

    var texEnabled = this.scene.texturesEnabled;
    if (shader.attributes.aTextureCoord) {
      if (this.hasTexCoords && texEnabled && this.scene.activeTexture) {
        gl.enableVertexAttribArray(shader.attributes.aTextureCoord);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.texCoordsBuffer);
        gl.vertexAttribPointer(shader.attributes.aTextureCoord, 2, gl.FLOAT, false, 0, 0);
      } else {
        this.scene.enableTextures(false);
        gl.disableVertexAttribArray(shader.attributes.aTextureCoord);
      }
    }

    gl.drawArrays(gl.TRIANGLES, 0, this.vertices.length / 3);

    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    this.scene.enableTextures(texEnabled);
  }
}
