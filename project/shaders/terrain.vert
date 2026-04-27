attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

varying vec2 vTextureCoord;

uniform sampler2D uSampler2;

void main() {
  float height = texture2D(uSampler2, aTextureCoord).r;

  vec3 displacedPosition = aVertexPosition + vec3(0.0, height * 0.05, 0.0);

  gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);

  vTextureCoord = aTextureCoord;
}