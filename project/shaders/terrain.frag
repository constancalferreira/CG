precision highp float;

varying vec2 vTextureCoord;
varying vec2 vWorldXZ;

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform sampler2D uDirtSampler;
uniform float uFloorSize;
uniform float uPatchScale;
uniform float uPatchIntensity;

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

  gl_FragColor = color;
}
