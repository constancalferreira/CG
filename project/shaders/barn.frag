precision highp float;
varying vec2 vTextureCoord;
varying float vHeight;
uniform sampler2D uSampler;
void main() {
  vec4 tex = texture2D(uSampler, vTextureCoord);
  float plankLine = smoothstep(0.46, 0.5, abs(fract(vTextureCoord.x * 12.0) - 0.5));
  float bleach = smoothstep(0.0, 0.5, vHeight);
  vec3 red = vec3(0.6, 0.3, 0.2);
  vec3 base = tex.rgb * red;
  vec3 weathered = mix(base * 0.6, base * 1.1, bleach);
  weathered *= 1.0 - plankLine * 0.25;
  gl_FragColor = vec4(weathered, 1.0);
}
