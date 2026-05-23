attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float baseHeightScale;
uniform float mountainHeightScale;
uniform float uFloorSize;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec2 vWorldXZ;

uniform sampler2D uSampler2; // mountainMap
uniform sampler2D uSampler3; // terrainMap

void main() {
  vTextureCoord = aTextureCoord;
  vWorldXZ = aVertexPosition.xz;

  float baseHeight = texture2D(uSampler3, aTextureCoord).r;
  float mountainHeight = texture2D(uSampler2, aTextureCoord).r;
  float totalHeight = (baseHeight * baseHeightScale) + (mountainHeight * mountainHeightScale);

  float du = 1.0 / 128.0;
  float hL = (texture2D(uSampler3, clamp(aTextureCoord - vec2(du, 0.0), 0.0, 1.0)).r * baseHeightScale) + 
             (texture2D(uSampler2, clamp(aTextureCoord - vec2(du, 0.0), 0.0, 1.0)).r * mountainHeightScale);
  float hR = (texture2D(uSampler3, clamp(aTextureCoord + vec2(du, 0.0), 0.0, 1.0)).r * baseHeightScale) + 
             (texture2D(uSampler2, clamp(aTextureCoord + vec2(du, 0.0), 0.0, 1.0)).r * mountainHeightScale);
  float hD = (texture2D(uSampler3, clamp(aTextureCoord - vec2(0.0, du), 0.0, 1.0)).r * baseHeightScale) + 
             (texture2D(uSampler2, clamp(aTextureCoord - vec2(0.0, du), 0.0, 1.0)).r * mountainHeightScale);
  float hU = (texture2D(uSampler3, clamp(aTextureCoord + vec2(0.0, du), 0.0, 1.0)).r * baseHeightScale) + 
             (texture2D(uSampler2, clamp(aTextureCoord + vec2(0.0, du), 0.0, 1.0)).r * mountainHeightScale);

  float dx = 2.0 * du * uFloorSize;
  float dz = 2.0 * du * uFloorSize;
  vec3 computedNormal = normalize(vec3(-(hR - hL) / dx, 1.0, -(hU - hD) / dz));

  vNormal = computedNormal;

  vec3 finalPosition = aVertexPosition + vec3(0.0, totalHeight, 0.0);
  gl_Position = uPMatrix * uMVMatrix * vec4(finalPosition, 1.0);
}
