precision highp float;
varying vec2 vTextureCoord;
varying float vHeight;
uniform sampler2D uSampler;
void main() {
  vec4 texColor = texture2D(uSampler, vTextureCoord);
  float groundGlow = smoothstep(0.0, 0.3, vHeight);
  texColor.rgb *= mix(0.55, 1.0, groundGlow);
  gl_FragColor = texColor;
}
