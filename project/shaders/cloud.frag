precision highp float;

varying vec3 vWorldPos;
varying vec2 vTexCoord;

uniform float uTime;
uniform float uSkyDomeSize;
uniform vec3 uSunDirection;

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
  float v = 0.0;
  v += 0.5000 * noise(p);
  v += 0.2500 * noise(p * 2.0);
  v += 0.1250 * noise(p * 4.0);
  v += 0.0625 * noise(p * 8.0);
  return v;
}

void main() {
  vec2 p = vTexCoord * 2.0 - 1.0;

  float coverage = fbm(p * 0.5 + 4.7);
  coverage = smoothstep(0.4, 0.75, coverage);
  coverage = coverage * coverage * (3.0 - 2.0 * coverage);

  vec2 warp = vec2(
    fbm(p * 0.6 + vec2(12.3) + uTime * 0.001),
    fbm(p * 0.6 + vec2(45.7) + uTime * 0.0008)
  );
  float cloudNoise = fbm(p * 2.5 + warp * 0.8 + uTime * 0.003);

  float rawDensity = smoothstep(0.5, 0.85, cloudNoise);
  float density = rawDensity * rawDensity * (3.0 - 2.0 * rawDensity);
  density *= coverage;

  vec2 sunDir = normalize(uSunDirection.xz);
  float shadowNoise = fbm((p + sunDir * 0.03) * 2.5 + warp * 0.8 + uTime * 0.003);
  float diff = shadowNoise - cloudNoise;
  float shading = 1.0 - diff * 3.0;
  shading = clamp(shading, 0.0, 1.0);

  vec3 litColor = vec3(1.0, 0.95, 0.85);
  vec3 shadowColor = vec3(0.3, 0.35, 0.5);
  vec3 cloudColor = mix(shadowColor, litColor, pow(shading, 1.5));

  float horizonFade = smoothstep(0.0, 0.3, vWorldPos.y / uSkyDomeSize);

  gl_FragColor = vec4(cloudColor, density * horizonFade);
}
