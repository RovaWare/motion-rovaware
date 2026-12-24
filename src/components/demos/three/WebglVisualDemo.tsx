"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const vertexShader = /* glsl */ `
  attribute vec3 aWave;
  attribute vec3 aHelix;
  attribute vec3 aTorus;
  uniform float uTime;
  uniform vec4 uWeights;
  uniform vec3 uMouse;
  uniform float uPixelRatio;
  varying float vMix;

  void main() {
    vec3 pos = position * uWeights.x + aWave * uWeights.y + aHelix * uWeights.z + aTorus * uWeights.w;
    pos.y += sin(pos.x * 1.4 + uTime * 0.9) * 0.12 * (uWeights.y + uWeights.w);
    pos *= 1.0 + sin(uTime * 0.6) * 0.025;

    vec3 diff = pos - uMouse;
    float d = length(diff);
    float repel = smoothstep(2.1, 0.0, d);
    pos += normalize(diff + vec3(0.0001)) * repel * 1.25;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (26.0 * uPixelRatio) / max(1.0, -mv.z);
    vMix = clamp((pos.y + 3.0) / 6.0, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision mediump float;
  varying float vMix;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.05, d);
    vec3 gold = vec3(0.847, 0.682, 0.408);
    vec3 ivory = vec3(0.975, 0.945, 0.875);
    vec3 ember = vec3(0.76, 0.47, 0.27);
    vec3 col = mix(ember, gold, smoothstep(0.0, 0.5, vMix));
    col = mix(col, ivory, smoothstep(0.5, 1.0, vMix));
    gl_FragColor = vec4(col, alpha * 0.92);
  }
`;

const FORMS = ["Sphere", "Wave", "Helix", "Torus"];

function ParticleField({ weightsRef, activeMode, reduceMotion }: { weightsRef: React.MutableRefObject<THREE.Vector4>; activeMode: number; reduceMotion: boolean }) {
  void activeMode;
  const pointsRef = useRef<THREE.Points | null>(null);

  const { geometry, material } = useMemo(() => {
    const count = typeof window !== "undefined" && window.innerWidth < 768 ? 7500 : 12000;
    const sphere = new Float32Array(count * 3);
    const wave = new Float32Array(count * 3);
    const helix = new Float32Array(count * 3);
    const torus = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Fibonacci sphere
      const y = 1 - (i / (count - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const theta = Math.PI * (3 - Math.sqrt(5)) * i;
      const R = 2.75;
      sphere[i3] = Math.cos(theta) * rad * R;
      sphere[i3 + 1] = y * R;
      sphere[i3 + 2] = Math.sin(theta) * rad * R;

      // Wave grid
      const side = Math.ceil(Math.sqrt(count));
      const gx = (i % side) / side - 0.5;
      const gz = Math.floor(i / side) / side - 0.5;
      wave[i3] = gx * 9.5;
      wave[i3 + 1] = Math.sin(gx * 12) * Math.cos(gz * 12) * 1.05;
      wave[i3 + 2] = gz * 7.5;

      // Helix
      const t = (i / count) * Math.PI * 14;
      const strand = i % 2 === 0 ? 0 : Math.PI;
      helix[i3] = Math.cos(t + strand) * 1.7;
      helix[i3 + 1] = (i / count - 0.5) * 7.2;
      helix[i3 + 2] = Math.sin(t + strand) * 1.7;

      // Torus
      const u = (i / count) * Math.PI * 2 * 3;
      const v = ((i * 0.61803398875) % 1) * Math.PI * 2;
      const tr = 2.2;
      torus[i3] = (tr + 0.75 * Math.cos(v)) * Math.cos(u);
      torus[i3 + 1] = 0.75 * Math.sin(v);
      torus[i3 + 2] = (tr + 0.75 * Math.cos(v)) * Math.sin(u);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(sphere, 3));
    geo.setAttribute("aWave", new THREE.BufferAttribute(wave, 3));
    geo.setAttribute("aHelix", new THREE.BufferAttribute(helix, 3));
    geo.setAttribute("aTorus", new THREE.BufferAttribute(torus, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uWeights: { value: new THREE.Vector4(1, 0, 0, 0) },
        uMouse: { value: new THREE.Vector3(99, 99, 0) },
        uPixelRatio: { value: Math.min(typeof window !== "undefined" ? window.devicePixelRatio : 1, 1.75) },
      },
    });
    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useFrame((state, delta) => {
    material.uniforms.uWeights.value.lerp(weightsRef.current, reduceMotion ? 1 : 0.045);
    if (!reduceMotion) material.uniforms.uTime.value += delta;
    material.uniforms.uMouse.value.set(state.pointer.x * 4.2, state.pointer.y * 3.0, 0);
    if (pointsRef.current && !reduceMotion) {
      pointsRef.current.rotation.y += delta * 0.07;
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}

export default function WebglVisualDemo() {
  const [mode, setMode] = useState(0);
  const weightsRef = useRef(new THREE.Vector4(1, 0, 0, 0));
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();

  const goToForm = (i: number) => {
    setMode(i);
    const next = new THREE.Vector4(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0, i === 3 ? 1 : 0);
    weightsRef.current.copy(next);
  };

  const replayTour = () => {
    setMode(0);
    const tour = [0, 1, 2, 3, 0];
    tour.forEach((m, idx) => {
      setTimeout(() => goToForm(m), idx * (reduceMotion ? 60 : 850));
    });
  };

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div className="relative h-[380px] overflow-hidden bg-[radial-gradient(circle_at_center,#1A1B22,#07080B_80%)] sm:h-[470px]">
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.2, 9.5], fov: 46 }} frameloop={inView ? "always" : "never"}>
          <ParticleField weightsRef={weightsRef} activeMode={mode} reduceMotion={reduceMotion} />
        </Canvas>
        <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-gold backdrop-blur">
          12,000 GPU Particles · Formation: {FORMS[mode]}
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 text-[11px] text-cream-muted/80">
          Move your cursor across the field to disturb particles
        </div>
      </div>

      <DemoToolbar onReplay={replayTour} onReset={() => goToForm(0)}>
        <div className="flex flex-wrap gap-1.5">
          {FORMS.map((f, i) => (
            <button key={f} type="button" onClick={() => goToForm(i)} className={mode === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {f}
            </button>
          ))}
        </div>
      </DemoToolbar>
    </div>
  );
}
