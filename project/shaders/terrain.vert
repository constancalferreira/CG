attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform float baseHeightScale;
uniform float mountainHeightScale;
uniform float uFloorSize;

varying vec2 vTextureCoord;
varying vec2 vWorldXZ;

uniform sampler2D uSampler2;
uniform sampler2D uSampler3;

void main() {
  float baseHeight = texture2D(uSampler3, aTextureCoord).r;
  float mountainHeight = texture2D(uSampler2, aTextureCoord).r;

  float totalHeight = (baseHeight * baseHeightScale) + (mountainHeight * mountainHeightScale);

  vec3 displacedPosition = aVertexPosition + vec3(0.0, totalHeight, 0.0);

  gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);

  vTextureCoord = aTextureCoord;
  vWorldXZ = aVertexPosition.xz;
}
