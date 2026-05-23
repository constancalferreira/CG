precision highp float;

varying vec2 vTextureCoord;
varying vec2 vWorldXZ;
varying vec3 vNormal;
varying float vGrassDensity;
varying float vDeadDensity;

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform sampler2D uDirtSampler;
uniform sampler2D uPathSampler;
uniform float uFloorSize;
uniform float uPatchScale;
uniform float uPatchIntensity;
uniform float uPathWidth;
uniform float uDenseGrassAmount;
uniform float uDeadGrassAmount;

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

float pathZ(float x) {
  float m = fbm(vec2(x * 0.04, 0.0)) * 14.0 - 7.0;
  return m;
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

  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(0.6, 0.7, 0.4));
  float diffuse = max(dot(n, lightDir), 0.0);
  float adjustedBlend = mix(blend, 0.0, vGrassDensity);
  adjustedBlend = mix(adjustedBlend, 0.4, vDeadDensity);
  float slope = 1.0 - n.y;
  float shade = 1.0 - diffuse;
  adjustedBlend = mix(adjustedBlend, 1.0, smoothstep(0.35, 0.75, slope) * shade * 0.5);
  vec4 color = mix(grassColor, dirtColor, adjustedBlend);
  color.rgb *= mix(1.0, 0.88, vGrassDensity);

  vec3 strawTint = vec3(1.0, 0.7, 0.3);
  color.rgb = mix(color.rgb, color.rgb * strawTint, vDeadDensity * 0.7);
  color.g *= mix(1.0, 0.35, vDeadDensity);

  float centerZ = pathZ(vWorldXZ.x);
  float distToPath = abs(vWorldXZ.y - centerZ);
  float widthVar = mix(0.6, 1.4, fbm(vec2(vWorldXZ.x * 0.1, 7.3)));
  float halfWidth = uPathWidth * 0.5 * widthVar;

  if (distToPath < halfWidth) {
    float u = (vWorldXZ.y - centerZ) / halfWidth * 0.5 + 0.5;
    float v = vWorldXZ.x * 0.15;

    vec4 pathTex = texture2D(uPathSampler, vec2(u, v));
    vec4 soilTex = texture2D(uDirtSampler, vTextureCoord * 2.0);
    vec4 pathColor = mix(soilTex, pathTex, 0.5);

    float pathMask = 1.0 - smoothstep(0.0, halfWidth, distToPath);
    pathMask = smoothstep(0.0, 0.4, pathMask);

    float worn = 1.0 - smoothstep(0.0, halfWidth * 0.5, distToPath);
    pathColor.rgb *= mix(0.8, 1.0, worn);

    color = mix(color, pathColor, pathMask * 0.85);
  }

  float hemiMix = n.y * 0.5 + 0.5;
  vec3 skyLight = vec3(0.9, 0.92, 1.0);
  vec3 groundLight = vec3(0.5, 0.45, 0.4);
  vec3 ambient = mix(groundLight, skyLight, hemiMix);

  color.rgb *= ambient * 0.2 + diffuse * 0.6 + 0.1;

  gl_FragColor = color;
}
