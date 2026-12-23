export const cardVertexShader = /* glsl */ `
  uniform float uVelocity;
  uniform float uFlatten;
  uniform float uReveal;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    float bend = 1.0 - uFlatten;
    float x = world.x;

    // Subtle curvature so side titles remain legible.
    world.z -= bend * (0.04 * x * x + 0.03 * uVelocity * sin(4.0 * x));
    world.y += bend * uVelocity * (0.025 * position.x + 0.012 * cos(3.0 * x));
    world.y -= (1.0 - uReveal) * 0.12;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const cardFragmentShader = /* glsl */ `
  uniform sampler2D uImage;
  uniform vec2 uPlaneSize;
  uniform vec2 uImageSize;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uOpacity;
  uniform float uReveal;
  uniform float uLight;
  varying vec2 vUv;

  float roundBox(vec2 point, vec2 halfSize, float radius) {
    vec2 q = abs(point) - halfSize + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = roundBox(centered * uPlaneSize, 0.5 * uPlaneSize, 0.039);
    float aa = max(fwidth(dist), 0.0001);
    float mask = 1.0 - smoothstep(-aa, 0.0, dist);

    float ratio = (uPlaneSize.x / uPlaneSize.y) / (uImageSize.x / uImageSize.y);
    vec2 cover = min(vec2(ratio, 1.0 / ratio), vec2(1.0));
    vec2 sampleUv = 0.5 + centered * cover / (1.0 + uHover * 0.035);
    vec2 split = vec2(0.004 * abs(uVelocity) * (0.3 + length(centered)), 0.0);
    vec3 rgb = texture2D(uImage, sampleUv).rgb;
    rgb.r = texture2D(uImage, sampleUv + split).r;
    rgb.b = texture2D(uImage, sampleUv - split).b;
    rgb *= uLight + uHover * 0.13;
    float rim = smoothstep(-2.5 * aa, -0.6 * aa, dist);
    rgb = mix(rgb, vec3(0.92, 0.86, 0.70), rim * (0.21 + 0.18 * uHover));
    gl_FragColor = vec4(rgb, mask * uOpacity * uReveal);
    #include <colorspace_fragment>
  }
`;
