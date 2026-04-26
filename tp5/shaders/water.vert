attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

varying vec2 vTextureCoord;

uniform sampler2D uSampler2;

uniform float timeFactor;

void main() {

	float height = texture2D(uSampler2, aTextureCoord + timeFactor*0.005).r;

    vec3 displacedPosition = aVertexPosition + vec3(0.0, 0.0, height*0.05);

    gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);

	vTextureCoord = aTextureCoord + timeFactor*0.005;
}