precision highp float;

varying float vSeed;
varying float vBladeHeight;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  // Use vSeed for variations
  float hueShift = vSeed * 0.15 - 0.05;
  vec3 darkGreen = vec3(0.05 + hueShift, 0.22, 0.03);
  vec3 lightGreen = vec3(0.20 + hueShift, 0.55, 0.10);

  // Normalize height for color mix (blades are 0.5 to 0.9 tall)
  float t = clamp(vBladeHeight / 0.8, 0.0, 1.0);
  vec3 color = mix(darkGreen, lightGreen, t);

  // Simple lighting
  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(0.6, 0.7, 0.4));
  float diffuse = max(dot(n, lightDir), 0.0);

  float hemiMix = n.y * 0.5 + 0.5;
  vec3 skyLight = vec3(0.9, 0.95, 1.0);
  vec3 groundLight = vec3(0.3, 0.25, 0.2);
  vec3 ambient = mix(groundLight, skyLight, hemiMix);

  color *= ambient * 0.4 + diffuse * 0.5 + 0.15;

  gl_FragColor = vec4(color, 1.0);
}
