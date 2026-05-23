precision highp float;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec2 vWorldXZ;

uniform sampler2D uSampler;       // Grass texture
uniform sampler2D uDirtSampler;   // Dirt/Soil texture
uniform sampler2D uPathSampler;   // Pathway texture
uniform float uFloorSize;
uniform float uPatchIntensity;
uniform float uPathWidth;
uniform vec2 uBarnPos;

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

float pathZ(float x, float z) {
  return fbm(vec2(x * 0.04, z * 0.02)) * 14.0 - 7.0;
}

void main() {
  float distFromCenter = length(vWorldXZ);

  if (distFromCenter > 150.0) {
    discard;
  }

  // Continuous UV tiling matching the dome footprint
  vec2 texCoord = vTextureCoord * 18.46;
  vec2 warp = vec2(
    noise(vWorldXZ * 0.05 + 12.3),
    noise(vWorldXZ * 0.05 + 45.7)
  );
  texCoord += warp * 0.3;
  // Blend a second sample at a different scale for seamlessness
  vec2 texCoord2 = vWorldXZ * 0.11 + warp * 0.2;

  vec4 grassColor = mix(
    texture2D(uSampler, texCoord),
    texture2D(uSampler, texCoord2),
    0.35
  );
  vec4 dirtColor = mix(
    texture2D(uDirtSampler, texCoord),
    texture2D(uDirtSampler, texCoord2),
    0.35
  );

  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(0.6, 0.7, 0.4));
  float diffuse = max(dot(n, lightDir), 0.0);

  float blend = noise(vWorldXZ * 0.15);
  blend = mix(blend, 0.3, 1.0 - uPatchIntensity);

  float slope = 1.0 - n.y;
  float shade = 1.0 - diffuse;
  blend = mix(blend, 1.0, smoothstep(0.35, 0.75, slope) * shade * 0.5);

  vec4 color = mix(grassColor, dirtColor, blend);

  // Barn approach path (rendered first so main road overrides it)
  float roadZ_atBarn = pathZ(uBarnPos.x, uBarnPos.y);
  vec2 roadPt = vec2(uBarnPos.x, roadZ_atBarn);
  roadPt = mix(roadPt, uBarnPos, 0.25);
  vec2 segDir = uBarnPos - roadPt;
  float segLen = dot(segDir, segDir);
  if (segLen > 0.0) {
    float t = clamp(dot(vWorldXZ - roadPt, segDir) / segLen, 0.0, 1.0);
    vec2 closestPt = roadPt + segDir * t;
    float distToBarnPath = length(vWorldXZ - closestPt);
    float widthVar2 = mix(0.6, 1.2, fbm(vec2(vWorldXZ.x * 0.15, vWorldXZ.y * 0.08)));
    float barnHalfWidth = uPathWidth * 0.35 * widthVar2;

    if (distToBarnPath < barnHalfWidth) {
      float u2 = (distToBarnPath / barnHalfWidth) * 0.5 + 0.5;
      float v2 = t * 3.0;
      vec4 barnPathTex = texture2D(uPathSampler, vec2(u2, v2));
      vec4 barnSoilTex = texture2D(uDirtSampler, vWorldXZ * 0.15);
      vec4 barnPathColor = mix(barnSoilTex, barnPathTex, 0.5);

      float barnMask = 1.0 - smoothstep(0.0, barnHalfWidth, distToBarnPath);
      barnMask = smoothstep(0.0, 0.4, barnMask);

      float worn2 = 1.0 - smoothstep(0.0, barnHalfWidth * 0.5, distToBarnPath);
      barnPathColor.rgb *= mix(0.8, 1.0, worn2);

      color = mix(color, barnPathColor, barnMask * 0.85);
    }
  }

  // Path with organic meandering
  float radius = uFloorSize * 0.5;
  if (distFromCenter <= radius) {
    float centerZ = pathZ(vWorldXZ.x, vWorldXZ.y);
    float distToPath = abs(vWorldXZ.y - centerZ);
    float widthVar = mix(0.6, 1.4, fbm(vec2(vWorldXZ.x * 0.1, vWorldXZ.y * 0.05)));
    float halfWidth = uPathWidth * 0.5 * widthVar;

    if (distToPath < halfWidth) {
      float u = (vWorldXZ.y - centerZ) / halfWidth * 0.5 + 0.5;
      float v = vWorldXZ.x * 0.15;

      vec4 pathTex = texture2D(uPathSampler, vec2(u, v));
      vec4 soilTex = texture2D(uDirtSampler, vWorldXZ * 0.15);
      vec4 pathColor = mix(soilTex, pathTex, 0.5);

      float pathMask = 1.0 - smoothstep(0.0, halfWidth, distToPath);
      pathMask = smoothstep(0.0, 0.4, pathMask);

      float worn = 1.0 - smoothstep(0.0, halfWidth * 0.5, distToPath);
      pathColor.rgb *= mix(0.8, 1.0, worn);

      color = mix(color, pathColor, pathMask * 0.85);
    }
  }

  // Hemispherical ambient lighting
  float hemiMix = n.y * 0.5 + 0.5;
  vec3 skyLight = vec3(0.9, 0.92, 1.0);
  vec3 groundLight = vec3(0.5, 0.45, 0.4);
  vec3 ambient = mix(groundLight, skyLight, hemiMix);

  color.rgb *= ambient * 0.2 + diffuse * 0.6 + 0.1;

  gl_FragColor = color;
}
