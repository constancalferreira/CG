precision highp float;

varying vec2 vTextureCoord;

uniform sampler2D uSampler;

void main() {
  vec4 color = texture2D(uSampler, vTextureCoord);

  if (color.a < 0.1) {
    discard;
  }

  if (color.r > 0.9 && color.g > 0.9 && color.b > 0.9 && color.a > 0.9) {
    discard;
  }

  gl_FragColor = color;
}
