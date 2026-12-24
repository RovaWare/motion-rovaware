"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uRipples[6];
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uAspect;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m; m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * snoise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  float heightField(vec2 uv) {
    vec2 p = vec2(uv.x * uAspect, uv.y);
    vec2 q = vec2(fbm(p * 2.4 + vec2(uTime * 0.12, 0.0)), fbm(p * 2.4 + vec2(4.2, uTime * 0.1)));
    float h = fbm(p * 3.2 + q * 1.7 + uPointer * 0.45);

    for (int i = 0; i < 6; i++) {
      vec3 r = uRipples[i];
      float age = uTime - r.z;
      if (age > 0.0 && age < 4.0) {
        vec2 dp = vec2((uv.x - r.x) * uAspect, uv.y - r.y);
        float d = length(dp);
        h += sin(d * 34.0 - age * 8.0) * exp(-d * 5.5) * exp(-age * 1.15) * 0.85;
      }
    }
    return h;
  }

  void main() {
    float e = 0.004;
    float h = heightField(vUv);
    float hx = heightField(vUv + vec2(e, 0.0)) - h;
    float hy = heightField(vUv + vec2(0.0, e)) - h;
    vec3 normal = normalize(vec3(-hx * 18.0, -hy * 18.0, 1.0));
    vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
    vec3 lightDir = normalize(vec3(-0.45, 0.65, 0.85));

    float diffuse = max(dot(normal, lightDir), 0.0);
    float spec = pow(max(dot(reflect(-lightDir, normal), viewDir), 0.0), 26.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.5);

    vec3 col = mix(uColorA, uColorB, smoothstep(-0.5, 0.7, h + diffuse * 0.55));
    col = mix(col, uColorC, clamp(spec * 0.9 + fresnel * 0.4, 0.0, 1.0));
    float vig = smoothstep(1.05, 0.25, length(vUv - 0.5));
    col *= mix(0.55, 1.05, vig);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const PALETTES = [
  { name: "Molten Gold", a: "#140F08", b: "#B58A3E", c: "#FFF0C8" },
  { name: "Liquid Mercury", a: "#0B0E13", b: "#768394", c: "#F5F8FC" },
  { name: "Rose Bronze", a: "#170C11", b: "#9E4F60", c: "#FADBD8" },
];

function LiquidPlane({ speed, paletteIdx, ripplesRef, timeRef, inView, reduceMotion }: {
  speed: number;
  paletteIdx: number;
  ripplesRef: React.MutableRefObject<THREE.Vector3[]>;
  timeRef: React.MutableRefObject<number>;
  inView: boolean;
  reduceMotion: boolean;
}) {
  const pointerTarget = useRef(new THREE.Vector2(0.5, 0.5));
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uRipples: { value: Array.from({ length: 6 }, () => new THREE.Vector3(-10, -10, -100)) },
    uColorA: { value: new THREE.Color(PALETTES[0].a) },
    uColorB: { value: new THREE.Color(PALETTES[0].b) },
    uColorC: { value: new THREE.Color(PALETTES[0].c) },
    uAspect: { value: 1.5 },
  }), []);

  const targetColors = useMemo(() => ({
    a: new THREE.Color(PALETTES[paletteIdx].a),
    b: new THREE.Color(PALETTES[paletteIdx].b),
    c: new THREE.Color(PALETTES[paletteIdx].c),
  }), [paletteIdx]);

  useFrame((state, delta) => {
    if (inView && !reduceMotion) timeRef.current += delta * speed;
    uniforms.uTime.value = timeRef.current;
    uniforms.uPointer.value.lerp(pointerTarget.current, 0.06);
    for (let i = 0; i < 6; i++) {
      if (ripplesRef.current[i]) uniforms.uRipples.value[i].copy(ripplesRef.current[i]);
    }
    uniforms.uColorA.value.lerp(targetColors.a, 0.07);
    uniforms.uColorB.value.lerp(targetColors.b, 0.07);
    uniforms.uColorC.value.lerp(targetColors.c, 0.07);
    void state;
  });

  const toUv = (e: ThreeEvent<PointerEvent>) => {
    if (e.uv) return e.uv;
    return new THREE.Vector2(0.5, 0.5);
  };

  return (
    <mesh
      scale={[14, 10, 1]}
      onPointerMove={(e) => { const uv = toUv(e); pointerTarget.current.set(uv.x, uv.y); }}
      onPointerDown={(e) => {
        const uv = toUv(e);
        const idx = ripplesRef.current.findIndex((r) => timeRef.current - r.z > 2.5);
        const slot = idx >= 0 ? idx : Math.floor(Math.random() * 6);
        ripplesRef.current[slot] = new THREE.Vector3(uv.x, uv.y, timeRef.current);
      }}
    >
      <planeGeometry args={[1, 1]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
}

export default function LiquidRippleDemo() {
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [speed, setSpeed] = useState(1);
  const ripplesRef = useRef<THREE.Vector3[]>(Array.from({ length: 6 }, () => new THREE.Vector3(-10, -10, -100)));
  const timeRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();

  useEffect(() => () => timersRef.current.forEach(clearTimeout), []);

  const rippleWave = () => {
    const coords = [[0.5, 0.5], [0.28, 0.62], [0.72, 0.62], [0.3, 0.32], [0.72, 0.34], [0.5, 0.78]];
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    coords.forEach(([x, y], i) => {
      timersRef.current.push(setTimeout(() => {
        ripplesRef.current[i] = new THREE.Vector3(x, y, timeRef.current);
      }, reduceMotion ? i * 30 : i * 170));
    });
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="relative h-[380px] cursor-crosshair bg-black sm:h-[470px]">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5], fov: 50 }} frameloop={inView ? "always" : "never"}>
          <LiquidPlane
            speed={speed}
            paletteIdx={paletteIdx}
            ripplesRef={ripplesRef}
            timeRef={timeRef}
            inView={inView}
            reduceMotion={reduceMotion}
          />
        </Canvas>
        <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-gold backdrop-blur">
          GLSL Liquid Shader · {PALETTES[paletteIdx].name}
        </div>
      </div>

      <DemoToolbar
        onReplay={rippleWave}
        onReset={() => { timersRef.current.forEach(clearTimeout); timersRef.current = []; setPaletteIdx(0); setSpeed(1); }}
      >
        {PALETTES.map((p, i) => (
          <button key={p.name} type="button" onClick={() => setPaletteIdx(i)} className={paletteIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {p.name}
          </button>
        ))}
        <label className="flex items-center gap-2">
          Flow
          <input type="range" min="0.3" max="2.4" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-16 accent-[#cbae6e]" aria-label="Fluid flow speed" />
        </label>
      </DemoToolbar>
    </div>
  );
}
