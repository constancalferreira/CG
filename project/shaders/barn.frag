precision highp float;
varying vec2 vTextureCoord;
varying float vHeight;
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
  float plankLine = smoothstep(0.46, 0.5, abs(fract(vTextureCoord.x * 12.0) - 0.5));
  float bleach = smoothstep(0.0, 0.5, vHeight);
  vec3 red = vec3(0.6, 0.3, 0.2);
  vec3 base = tex.rgb * red;
  vec3 weathered = mix(base * 0.6, base * 1.1, bleach);
  weathered *= 1.0 - plankLine * 0.25;

  float fade = fbm(vTextureCoord * 3.0);
  fade = fade * 0.4 + 0.3;
  weathered = mix(weathered, weathered * vec3(1.3, 0.85, 0.65), fade * 0.25);

  float damage = fbm(vTextureCoord * 5.0 + 3.0);
  damage = damage * 0.3 + 0.2;
  weathered.rgb *= 1.0 - damage * 0.2;
  weathered.rgb += damage * vec3(0.03, 0.02, 0.01);

  float stain = noise(vTextureCoord * vec2(2.0, 12.0));
  stain = stain * 0.4 * (1.0 - vHeight * 0.2);
  weathered.rgb -= stain * vec3(0.04, 0.03, 0.01);

  float roofShadow = smoothstep(0.4, 1.0, vHeight);
  weathered *= 1.0 - roofShadow * 0.35;

  float groundSplash = 1.0 - smoothstep(0.0, 0.45, vHeight);
  vec3 mud = vec3(0.3, 0.2, 0.1);
  float mudNoise = fbm(vTextureCoord * 8.0 + 5.0);
  groundSplash *= mudNoise * 0.6 + 0.4;
  weathered = mix(weathered, mud, groundSplash * 0.35);

  gl_FragColor = vec4(weathered, 1.0);
}
