attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float baseHeightScale;
uniform float mountainHeightScale;
uniform float uFloorSize;
uniform float uPatchScale;
uniform float uDenseGrassAmount;
uniform float uDeadGrassAmount;

varying vec2 vTextureCoord;
varying vec2 vWorldXZ;
varying vec3 vNormal;
varying float vGrassDensity;
varying float vDeadDensity;

uniform sampler2D uSampler2;
uniform sampler2D uSampler3;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  value += 0.5000 * noise(p);
  value += 0.2500 * noise(p * 2.0);
  value += 0.1250 * noise(p * 4.0);
  value += 0.0625 * noise(p * 8.0);
  return value;
}

float sampleHeight(vec2 uv) {
  float base = texture2D(uSampler3, uv).r * baseHeightScale;
  float mountain = texture2D(uSampler2, uv).r * mountainHeightScale;
  return base + mountain;
}

void main() {
  float baseHeight = texture2D(uSampler3, aTextureCoord).r;
  float mountainHeight = texture2D(uSampler2, aTextureCoord).r;

  float totalHeight = (baseHeight * baseHeightScale) + (mountainHeight * mountainHeightScale);

  float du = 1.0 / 128.0;
  float hL = sampleHeight(aTextureCoord - vec2(du, 0.0));
  float hR = sampleHeight(aTextureCoord + vec2(du, 0.0));
  float hD = sampleHeight(aTextureCoord - vec2(0.0, du));
  float hU = sampleHeight(aTextureCoord + vec2(0.0, du));

  float dx = 2.0 * du * uFloorSize;
  float dz = 2.0 * du * uFloorSize;
  vNormal = normalize(vec3(-(hR - hL) / dx, 1.0, -(hU - hD) / dz));

  float patchNoise = fbm(aVertexPosition.xz * uPatchScale * 2.0);
  float density = smoothstep(0.3, 0.7, patchNoise);
  vGrassDensity = density * uDenseGrassAmount;

  float deadNoise = fbm((aVertexPosition.xz + 13.0) * uPatchScale * 2.5);
  float deadDensity = smoothstep(0.65, 0.9, deadNoise);
  vDeadDensity = deadDensity * uDeadGrassAmount;

  float displacement = vGrassDensity * 0.08;

  vec3 displacedPosition = aVertexPosition + vec3(0.0, totalHeight + displacement, 0.0);

  gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);

  vTextureCoord = aTextureCoord;
  vWorldXZ = aVertexPosition.xz;
}
