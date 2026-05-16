precision highp float;

varying float vSeed;
varying float vBladeHeight;
varying vec3 vNormal;
varying vec3 vWorldPos;

void main() {
  float hueShift = vSeed * 0.12 - 0.04;
  vec3 darkGreen = vec3(0.12 + hueShift, 0.32, 0.06);
  vec3 lightGreen = vec3(0.22 + hueShift, 0.48, 0.10);

  float tipFactor = vBladeHeight / 0.4;
  tipFactor = clamp(tipFactor, 0.0, 1.0);
  vec3 color = mix(darkGreen, lightGreen, tipFactor);

  vec3 n = normalize(vNormal);
  vec3 lightDir = normalize(vec3(0.6, 0.7, 0.4));
  float diffuse = max(dot(n, lightDir), 0.0);

  float hemiMix = n.y * 0.5 + 0.5;
  vec3 skyLight = vec3(0.9, 0.92, 1.0);
  vec3 groundLight = vec3(0.5, 0.45, 0.4);
  vec3 ambient = mix(groundLight, skyLight, hemiMix);

  color *= ambient * 0.3 + diffuse * 0.5 + 0.2;

  gl_FragColor = vec4(color, 1.0);
}
