attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord; // Passes raw world XZ

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float uTime;
uniform vec2 uWindDirection;
uniform float uWindStrength;
uniform float baseHeightScale;
uniform float mountainHeightScale;
uniform float uFloorSize;
uniform float uPathWidth;
uniform vec2 uBarnEntrance;

uniform sampler2D uMountainHeightmap;
uniform sampler2D uBaseHeightmap;

varying float vSeed;
varying float vBladeHeight;
varying vec3 vNormal;
varying vec3 vWorldPos;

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
  vec3 pos = aVertexPosition;
  float bladeLocalY = pos.y;

  // Raw world XZ passed from JS
  vec2 worldXZ = aTextureCoord;
  float wx = worldXZ.x;
  float wz = worldXZ.y;

  // Normalize UV for heightmap sampling based on the ACTUAL uFloorSize
  vec2 uv = (worldXZ + uFloorSize * 0.5) / uFloorSize;
  uv = clamp(uv, 0.0, 1.0);

  // --- EXCLUSION LOGIC ---
  bool skip = false;

  // 1. Terrain edge (radius based on floor size)
  if (length(worldXZ) > uFloorSize * 0.49) skip = true;

  // 2. Barn Footprint
  if (abs(wx + 25.0) < 6.0 && wz < -17.0 && wz > -33.0) skip = true;

  // 3. Main Path
  float cz = pathZ(wx, wz);
  float distToPath = abs(wz - cz);
  float widthVar = mix(0.6, 1.4, fbm(vec2(wx * 0.1, wz * 0.05)));
  float halfWidth = uPathWidth * 0.5 * widthVar;
  if (distToPath < halfWidth + 0.8) skip = true;

  // 4. Barn Path
  float barnRoadZ = pathZ(uBarnEntrance.x, uBarnEntrance.y);
  vec2 barnP0 = vec2(uBarnEntrance.x, barnRoadZ);
  barnP0 = mix(barnP0, uBarnEntrance, 0.15);
  vec2 barnDir = uBarnEntrance - barnP0;
  float barnLen2 = dot(barnDir, barnDir);
  if (barnLen2 > 0.0) {
    float bt = clamp(dot(worldXZ - barnP0, barnDir) / barnLen2, 0.0, 1.0);
    vec2 tangent = barnDir / sqrt(barnLen2);
    vec2 perp = vec2(-tangent.y, tangent.x);
    float curveOffset = sin(bt * 3.14159) * 1.5;
    vec2 closestPt = barnP0 + barnDir * bt + perp * curveOffset;
    float distToBarnPath = length(worldXZ - closestPt);
    float barnWidthVar = mix(0.6, 1.2, fbm(worldXZ * 0.1));
    float barnHalfWidth = uPathWidth * 0.3 * barnWidthVar;
    if (distToBarnPath < barnHalfWidth + 0.8) skip = true;
  }

  // 5. Barn Circle
  float distToBarnCircle = length(worldXZ - vec2(-25.0, -15.0));
  if (distToBarnCircle < 15.0) skip = true;

  float ewCenter = pathZ(wz, wx) + 25.0;
  float distToEW2 = abs(wx - ewCenter);
  float ewWV = mix(0.6, 1.4, fbm(vec2(wz * 0.1, wx * 0.05)));
  float ewH = uPathWidth * 0.5 * ewWV;
  if (distToEW2 < ewH + 0.8) skip = true;

  // 6. Slope exclusion (don't place grass on too steep cliffs)
  // We can estimate slope from heightmap or just skip high mountain areas
  float mountainH_raw = texture2D(uMountainHeightmap, uv).r;
  if (mountainH_raw > 0.85) skip = true; // Skip peaks

  if (skip) {
    pos.y = -100.0;
  } else {
    float baseH = texture2D(uBaseHeightmap, uv).r * baseHeightScale;
    float mountainH = mountainH_raw * mountainHeightScale;
    float terrainHeight = baseH + mountainH;

    // Increased offset to 0.2 to be absolutely sure
    pos.y = terrainHeight + bladeLocalY + 0.2;
  }

  vSeed = random(uv);

  float phase = pos.x * 0.8 + pos.z * 0.5 + uTime + vSeed * 6.283;
  float wind = sin(phase) * bladeLocalY * uWindStrength;
  pos.x += wind * uWindDirection.x;
  pos.z += wind * uWindDirection.y;

  gl_Position = uPMatrix * uMVMatrix * vec4(pos, 1.0);

  vBladeHeight = bladeLocalY;
  vNormal = aVertexNormal;
  vWorldPos = pos;
}
