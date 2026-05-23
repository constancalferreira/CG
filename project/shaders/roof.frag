precision highp float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  v += 0.5000 * noise(p);
  v += 0.2500 * noise(p * 2.0);
  v += 0.1250 * noise(p * 4.0);
  return v;
}

void main() {
  vec4 tex = texture2D(uSampler, vTextureCoord);
  vec3 color = tex.rgb * 0.5;

  float h = hash(floor(vTextureCoord * vec2(6.0, 10.0)));
  color *= mix(0.9, 1.05, h);

  float sunBleach = smoothstep(0.0, 1.0, vTextureCoord.y);
  color = mix(color, color * 1.25 + vec3(0.1, 0.08, 0.03), sunBleach * 0.3);

  float wear = fbm(vTextureCoord * 6.0);
  float wearMask = wear * 0.5 + 0.5;
  color.rgb *= mix(0.85, 1.0, wearMask);
  color.rgb += (1.0 - wearMask) * vec3(0.04, 0.03, 0.01);

  float damp = fbm(vTextureCoord * 5.0 + 2.0);
  damp = damp * 0.3 + 0.2;
  color.rgb *= 1.0 - damp * 0.2;
  color.rgb += damp * vec3(0.02, 0.015, 0.01);

  float streak = noise(vTextureCoord * vec2(1.5, 30.0));
  float streakMask = streak * 0.6 * (1.0 - vTextureCoord.y * 0.6);
  color.rgb -= streakMask * vec3(0.05, 0.04, 0.02);

  gl_FragColor = vec4(color, 1.0);
}
