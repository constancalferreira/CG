precision highp float;
varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec2 vWorldXZ;
uniform sampler2D uSampler;
uniform sampler2D uDirtSampler;
uniform sampler2D uPathSampler;
uniform float uFloorSize;
uniform float uPatchIntensity;
uniform float uPathWidth;
uniform vec2 uBarnEntrance;
uniform vec2 uWagonPos;
uniform float uWagonHay;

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

  vec2 texCoord = vTextureCoord * 18.46;
  vec2 warp = vec2(
    noise(vWorldXZ * 0.05 + 12.3),
    noise(vWorldXZ * 0.05 + 45.7)
  );
  texCoord += warp * 0.3;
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

  float barnRoadZ = pathZ(uBarnEntrance.x, uBarnEntrance.y);
  vec2 barnP0 = vec2(uBarnEntrance.x, barnRoadZ);
  barnP0 = mix(barnP0, uBarnEntrance, 0.15);
  vec2 barnDir = uBarnEntrance - barnP0;
  float barnLen2 = dot(barnDir, barnDir);
  if (barnLen2 > 0.0) {
    float bt = clamp(dot(vWorldXZ - barnP0, barnDir) / barnLen2, 0.0, 1.0);
    vec2 tangent = barnDir / sqrt(barnLen2);
    vec2 perp = vec2(-tangent.y, tangent.x);
    float curveOffset = sin(bt * 3.14159) * 1.5;
    vec2 closestPt = barnP0 + barnDir * bt + perp * curveOffset;
    float distToBarnPath = length(vWorldXZ - closestPt);
    float barnWidthVar = mix(0.6, 1.2, fbm(vWorldXZ * 0.1));
    float barnHalfWidth = uPathWidth * 0.3 * barnWidthVar;
    if (distToBarnPath < barnHalfWidth) {
      float u = (distToBarnPath / barnHalfWidth) * 0.5 + 0.5;
      float v = bt * 4.0;
      vec4 pathTex = texture2D(uPathSampler, vec2(u, v));
      vec4 soilTex = texture2D(uDirtSampler, vWorldXZ * 0.15);
      vec4 pathColor = mix(soilTex, pathTex, 0.5);
      float pathMask = 1.0 - smoothstep(0.0, barnHalfWidth, distToBarnPath);
      pathMask = smoothstep(0.0, 0.4, pathMask);
      float worn = 1.0 - smoothstep(0.0, barnHalfWidth * 0.5, distToBarnPath);
      pathColor.rgb *= mix(0.8, 1.0, worn);
      color = mix(color, pathColor, pathMask * 0.85);
    }
  }

    float distToBarnCircle = length(vWorldXZ - vec2(-35.0, -40.0));
  float barnCircleRadius = 20.0;
  if (distToBarnCircle < barnCircleRadius) {
    vec4 pathTex = texture2D(uPathSampler, vWorldXZ * 0.15);
    vec4 soilTex = texture2D(uDirtSampler, vWorldXZ * 0.15);
    vec4 circleColor = mix(soilTex, pathTex, 0.4);
    float circleMask = 1.0 - smoothstep(0.0, barnCircleRadius, distToBarnCircle);
    float worn = 1.0 - smoothstep(0.0, barnCircleRadius * 0.5, distToBarnCircle);
    circleColor.rgb *= mix(0.9, 1.0, worn);
    color = mix(color, circleColor, circleMask);

    // Highlight when wagon is inside the circle
    float wagonDist = length(uWagonPos - vec2(-35.0, -40.0));
    if (wagonDist < barnCircleRadius) {
      float ring = 1.0 - smoothstep(0.8, 1.0, distToBarnCircle / barnCircleRadius);
      vec3 highlightColor = uWagonHay > 0.5 ? vec3(0.3, 1.0, 0.4) : vec3(1.0, 0.85, 0.3);
      color.rgb = mix(color.rgb, highlightColor, ring * 0.5);
    }
  }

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

  float eastWestCenter = pathZ(vWorldXZ.y, vWorldXZ.x) + 25.0;
  float distToEW = abs(vWorldXZ.x - eastWestCenter);
  float ewWidthVar = mix(0.6, 1.4, fbm(vec2(vWorldXZ.y * 0.1, vWorldXZ.x * 0.05)));
  float ewHalf = uPathWidth * 0.5 * ewWidthVar;
  if (distToEW < ewHalf) {
    float u = (vWorldXZ.x - eastWestCenter) / ewHalf * 0.5 + 0.5;
    float v = vWorldXZ.y * 0.15;
    vec4 pt = texture2D(uPathSampler, vec2(u, v));
    vec4 st = texture2D(uDirtSampler, vWorldXZ * 0.15);
    vec4 pc = mix(st, pt, 0.5);
    float pm = 1.0 - smoothstep(0.0, ewHalf, distToEW);
    pm = smoothstep(0.0, 0.4, pm);
    float wn = 1.0 - smoothstep(0.0, ewHalf * 0.5, distToEW);
    pc.rgb *= mix(0.8, 1.0, wn);
    color = mix(color, pc, pm * 0.85);
  }

  float hemiMix = n.y * 0.5 + 0.5;
  vec3 skyLight = vec3(0.9, 0.92, 1.0);
  vec3 groundLight = vec3(0.5, 0.45, 0.4);
  vec3 ambient = mix(groundLight, skyLight, hemiMix);
  color.rgb *= ambient * 0.2 + diffuse * 0.6 + 0.1;
  gl_FragColor = color;
}
