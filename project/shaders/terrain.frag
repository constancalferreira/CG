precision highp float;

varying vec2 vTextureCoord;
varying vec2 vWorldXZ;

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform sampler2D uDirtSampler;
uniform float uFloorSize;
uniform float uPatchScale;
uniform float uPatchIntensity;
uniform float uPathWidth;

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

float pathZ(float x) {
  return sin(x * 0.1) * 10.0;
}

void main() {
  float distFromCenter = length(vWorldXZ);
  float radius = uFloorSize * 0.5;

  if (distFromCenter > radius) {
    discard;
  }

  vec4 grassColor = texture2D(uSampler, vTextureCoord);
  vec4 dirtColor = texture2D(uDirtSampler, vTextureCoord);

  float blend = noise(vWorldXZ * uPatchScale);
  blend = mix(blend, 0.3, 1.0 - uPatchIntensity);

  vec4 color = mix(grassColor, dirtColor, blend);

  float centerZ = pathZ(vWorldXZ.x);
  float distToPath = abs(vWorldXZ.y - centerZ);
  float halfWidth = uPathWidth * 0.5;

  if (distToPath < halfWidth) {
    float pathBlend = 1.0 - smoothstep(0.0, halfWidth, distToPath);

    vec4 pathColor = texture2D(uDirtSampler, vTextureCoord * 2.0);
    color = mix(color, pathColor, pathBlend * 0.8);
  }

  gl_FragColor = color;
}
