attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;
uniform vec2 uWindDirection;
uniform float uWindStrength;
uniform float baseHeightScale;
uniform float mountainHeightScale;
uniform float uFloorSize;

uniform sampler2D uMountainHeightmap;
uniform sampler2D uBaseHeightmap;

varying float vSeed;
varying float vBladeHeight;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  vec3 pos = aVertexPosition;
  float bladeLocalY = pos.y;

  vec2 uv = (pos.xz + uFloorSize * 0.5) / uFloorSize;

  float baseH = texture2D(uBaseHeightmap, uv).r * baseHeightScale;
  float mountainH = texture2D(uMountainHeightmap, uv).r * mountainHeightScale;
  float terrainHeight = baseH + mountainH;

  pos.y = terrainHeight + bladeLocalY;

  float phase = pos.x * 0.8 + pos.z * 0.5 + uTime + vSeed * 6.283;
  float wind = sin(phase) * bladeLocalY * uWindStrength;
  pos.x += wind * uWindDirection.x;
  pos.z += wind * uWindDirection.y;

  gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);

  vSeed = aTextureCoord.x;
  vBladeHeight = aTextureCoord.y;
  vNormal = aVertexNormal;
  vWorldPos = pos;
}
