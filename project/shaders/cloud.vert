attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uSkyDomeSize;

varying vec3 vWorldPos;
varying vec2 vTexCoord;

void main() {
  gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
  vWorldPos = aVertexPosition * uSkyDomeSize;
  vTexCoord = aTextureCoord;
}
