export const day08FireVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const day08FireFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  varying vec2 vUv;

  float random2d(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float valueNoise(vec2 point) {
    vec2 cell = floor(point);
    vec2 offset = fract(point);
    vec2 curve = offset * offset * (3.0 - 2.0 * offset);
    float a = random2d(cell);
    float b = random2d(cell + vec2(1.0, 0.0));
    float c = random2d(cell + vec2(0.0, 1.0));
    float d = random2d(cell + vec2(1.0, 1.0));
    return mix(mix(a, b, curve.x), mix(c, d, curve.x), curve.y);
  }

  float layeredNoise(vec2 point) {
    float value = 0.0;
    float weight = 0.56;
    mat2 turn = mat2(0.81, -0.59, 0.59, 0.81);
    for (int octave = 0; octave < 5; octave++) {
      value += valueNoise(point) * weight;
      point = turn * point * 2.02 + 6.8;
      weight *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    float broad = layeredNoise(vec2(uv.x * 5.2, uv.y * 3.7 - uTime * 0.29));
    float folds = layeredNoise(vec2(
      uv.x * 13.5 + broad * 2.4,
      uv.y * 8.6 - uTime * 0.73
    ));
    float detail = layeredNoise(vec2(
      uv.x * 31.0 - uTime * 0.08,
      uv.y * 16.0 - uTime * 1.07
    ));

    float sideFade = smoothstep(0.015, 0.13, uv.x) * (1.0 - smoothstep(0.87, 0.985, uv.x));
    float rootFade = smoothstep(0.025, 0.16, uv.y);
    float unevenTop = 0.66 + (broad - 0.5) * 0.3 + (folds - 0.5) * 0.12;
    float topFade = 1.0 - smoothstep(unevenTop - 0.16, unevenTop + 0.08, uv.y);
    float tornMass = smoothstep(0.34, 0.74, folds + broad * 0.34 - uv.y * 0.16);
    float fineLicks = smoothstep(0.59, 0.91, detail + folds * 0.2);
    float body = sideFade * rootFade * topFade * mix(0.38, 1.0, max(tornMass, fineLicks * 0.82));

    float hotPocket = smoothstep(0.72, 0.94, folds + detail * 0.2) * (1.0 - smoothstep(0.42, 0.78, uv.y));
    float deepField = smoothstep(0.21, 0.64, broad + folds * 0.28);
    vec3 coal = vec3(0.055, 0.008, 0.006);
    vec3 deepCopper = vec3(0.35, 0.035, 0.014);
    vec3 ember = vec3(0.7, 0.12, 0.025);
    vec3 warmCore = vec3(0.96, 0.38, 0.08);
    vec3 color = mix(coal, deepCopper, deepField);
    color = mix(color, ember, tornMass * 0.48);
    color = mix(color, warmCore, hotPocket * 0.55);

    vec2 sparkFlow = vec2(uv.x * 94.0, (uv.y - uTime * 0.06) * 68.0);
    vec2 sparkCell = floor(sparkFlow);
    vec2 sparkPoint = fract(sparkFlow) - 0.5;
    float spark = (1.0 - smoothstep(0.02, 0.07, length(sparkPoint)))
      * step(0.992, random2d(sparkCell))
      * smoothstep(0.24, 0.46, uv.y)
      * (1.0 - smoothstep(0.88, 1.0, uv.y));

    float alpha = max(body * 0.9, spark * 0.66);
    alpha *= smoothstep(0.0, 0.055, body + spark);
    gl_FragColor = vec4(mix(color, ember, spark * 0.72), alpha);
  }
`
