#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec2 vWorldXZ;

uniform sampler2D uSampler;
uniform sampler2D uSampler2;
uniform float uFloorSize;

void main() {
  float distFromCenter = length(vWorldXZ);
  float radius = uFloorSize * 0.5;

  if (distFromCenter > radius) {
    discard;
  }

  vec4 color = texture2D(uSampler, vTextureCoord);

  gl_FragColor = color;
}
