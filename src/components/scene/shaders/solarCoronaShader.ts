import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Photosphere: animated value-noise granulation + limb darkening      */
/* ------------------------------------------------------------------ */

const photosphereVertex = /* glsl */ `
  varying vec3 vObjPos;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vObjPos = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const photosphereFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActivity;
  uniform float uHighlight;

  varying vec3 vObjPos;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float valueNoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0.0, 0.0, 0.0)), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
      mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
      f.z);
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * valueNoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = normalize(vObjPos);
    float t = uTime * 0.12;
    float granulation = fbm(p * 6.0 + vec3(t, -t * 0.7, t * 0.4));
    float cells = fbm(p * 14.0 - vec3(t * 1.6));
    float n = granulation * 0.7 + cells * 0.3;

    float mu = clamp(dot(normalize(vNormal), normalize(-vViewPos)), 0.0, 1.0);
    float limbDarkening = pow(mu, 0.45);

    vec3 deep = vec3(0.85, 0.28, 0.04);
    vec3 mid = vec3(1.0, 0.62, 0.18);
    vec3 hot = vec3(1.0, 0.93, 0.72);
    vec3 color = mix(deep, mid, smoothstep(0.25, 0.6, n));
    color = mix(color, hot, smoothstep(0.55, 0.85, n));

    color *= limbDarkening * (1.1 + 0.6 * uActivity);
    color += uHighlight * vec3(0.25, 0.18, 0.08);

    gl_FragColor = vec4(color, 1.0);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------ */
/* Corona halo: additive shell, brightest just outside the solar limb  */
/* ------------------------------------------------------------------ */

const coronaVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const coronaFragment = /* glsl */ `
  uniform float uTime;
  uniform float uActivity;
  uniform float uHighlight;
  uniform float uLimbRatio; // starRadius / haloRadius

  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec3 n = normalize(vNormal);
    float mu = clamp(dot(n, normalize(-vViewPos)), 0.0, 1.0);
    // Projected radial fraction of this halo pixel (0 = centre, 1 = halo rim)
    float f = sqrt(1.0 - mu * mu);

    float outerFade = 1.0 - smoothstep(uLimbRatio, 1.0, f);
    float innerFade = smoothstep(uLimbRatio * 0.55, uLimbRatio * 1.02, f);
    float glow = outerFade * innerFade;

    float angle = atan(n.y, n.x);
    float streamers = 0.82 + 0.18 * sin(angle * 7.0 + uTime * 1.3)
                           * sin(angle * 3.0 - uTime * 0.7);

    float alpha = glow * streamers * (0.5 + 0.5 * uActivity + uHighlight * 0.35);
    gl_FragColor = vec4(vec3(1.0, 0.6, 0.24) * alpha * 1.4, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface SolarUniforms {
  [uniform: string]: THREE.IUniform;
  uTime: THREE.IUniform<number>;
  uActivity: THREE.IUniform<number>;
  uHighlight: THREE.IUniform<number>;
}

export type SolarShaderMaterial = THREE.ShaderMaterial & { uniforms: SolarUniforms };

export function createPhotosphereMaterial(): SolarShaderMaterial {
  const uniforms: SolarUniforms = {
    uTime: { value: 0 },
    uActivity: { value: 0 },
    uHighlight: { value: 0 },
  };
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: photosphereVertex,
    fragmentShader: photosphereFragment,
  }) as SolarShaderMaterial;
}

export function createCoronaMaterial(limbRatio: number): SolarShaderMaterial {
  const uniforms: SolarUniforms & { uLimbRatio: THREE.IUniform<number> } = {
    uTime: { value: 0 },
    uActivity: { value: 0 },
    uHighlight: { value: 0 },
    uLimbRatio: { value: limbRatio },
  };
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: coronaVertex,
    fragmentShader: coronaFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }) as SolarShaderMaterial;
}
