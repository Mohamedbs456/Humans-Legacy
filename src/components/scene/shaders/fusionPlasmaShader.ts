import * as THREE from 'three';

/**
 * Helical D-T plasma shader for the tokamak core.
 * Torus UVs: x runs the long way round the torus (toroidal), y around the tube (poloidal).
 * Helical filaments = sin(toroidal * N + poloidal * M - t), i.e. twisted magnetic field lines.
 */
const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uHighlight;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  const float TAU = 6.28318530718;

  void main() {
    vec3 viewDir = normalize(-vViewPos);
    float facing = abs(dot(normalize(vNormal), viewDir));
    // Optically thin plasma: limb (grazing) regions accumulate more light
    float limb = pow(1.0 - facing, 1.6);

    float helixA = sin((vUv.x * 36.0 + vUv.y * 2.0) * TAU - uTime * 4.2);
    float helixB = sin((vUv.x * 22.0 - vUv.y * 3.0) * TAU + uTime * 2.6);
    float helixC = sin((vUv.x * 9.0 + vUv.y * 1.0) * TAU - uTime * 1.3);
    float filaments =
      smoothstep(0.55, 1.0, helixA) * 0.8 +
      smoothstep(0.70, 1.0, helixB) * 0.5 +
      smoothstep(0.80, 1.0, helixC) * 0.35;

    vec3 standby = vec3(0.36, 0.24, 0.78);
    float hue = 0.5 + 0.5 * sin(vUv.x * 2.0 * TAU + uTime * 0.8);
    vec3 hot = mix(vec3(1.0, 0.56, 0.18), vec3(1.0, 0.32, 0.72), hue * 0.55);
    vec3 color = mix(standby, hot, uIntensity);

    float body = 0.30 + 0.70 * limb;
    float brightness =
      mix(0.16, 1.0, uIntensity) * (body * 0.65 + filaments * (0.18 + 0.95 * uIntensity));
    brightness += uHighlight * 0.25;

    float alpha = clamp(brightness, 0.0, 1.0);
    gl_FragColor = vec4(color * brightness * 1.7, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface FusionPlasmaUniforms {
  [uniform: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uIntensity: THREE.IUniform<number>;
  uHighlight: THREE.IUniform<number>;
}

export function createFusionPlasmaMaterial(): THREE.ShaderMaterial & {
  uniforms: FusionPlasmaUniforms;
} {
  const uniforms: FusionPlasmaUniforms = {
    uTime: { value: 0 },
    uIntensity: { value: 0 },
    uHighlight: { value: 0 },
  };
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  }) as THREE.ShaderMaterial & { uniforms: FusionPlasmaUniforms };
}
