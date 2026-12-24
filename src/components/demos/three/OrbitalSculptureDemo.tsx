"use client";

import { useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";
import StudioEnv from "./StudioEnv";
import { useApp } from "@/components/providers/AppProviders";

const MATERIALS = [
  { name: "Liquid Chrome", color: "#E9E7E2", metalness: 1, roughness: 0.08, flat: false },
  { name: "Champagne Gold", color: "#D8B26A", metalness: 1, roughness: 0.19, flat: false },
  { name: "Obsidian", color: "#262930", metalness: 0.85, roughness: 0.24, flat: false },
  { name: "Faceted Onyx", color: "#B89B62", metalness: 0.92, roughness: 0.16, flat: true },
];

const SHAPES = ["Torus Knot", "Geodesic", "Ribbon Torus", "Double Spiral"];

function SculptureContent({
  shapeIdx,
  matIdx,
  autoRotate,
  speed,
  targetRot,
  popRef,
  inView,
  reduceMotion,
}: {
  shapeIdx: number;
  matIdx: number;
  autoRotate: boolean;
  speed: number;
  targetRot: MutableRefObject<{ x: number; y: number }>;
  popRef: MutableRefObject<number>;
  inView: boolean;
  reduceMotion: boolean;
}) {
  const group = useRef<THREE.Group | null>(null);
  const orbitRef = useRef<THREE.Group | null>(null);
  const satelliteRef = useRef<THREE.Mesh | null>(null);
  const angleRef = useRef(0);
  const mat = MATERIALS[matIdx];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!group.current) return;
    const active = inView && !reduceMotion;
    if (active && autoRotate) angleRef.current += dt * 0.55 * speed;
    group.current.rotation.y += (targetRot.current.y + angleRef.current - group.current.rotation.y) * 0.08;
    group.current.rotation.x += (targetRot.current.x - group.current.rotation.x) * 0.08;
    if (popRef.current < 1) {
      popRef.current = Math.min(1, popRef.current + dt * 1.8);
      const p = popRef.current;
      const eased = 1 + Math.sin(p * Math.PI) * 0.12 - Math.pow(1 - p, 3);
      group.current.scale.setScalar(Math.max(0.01, eased));
    } else {
      group.current.scale.setScalar(1);
    }

    if (orbitRef.current && active) orbitRef.current.rotation.z += dt * 0.22 * speed;
    if (satelliteRef.current && active) {
      const t = angleRef.current * 1.4 + performance.now() * 0.00035;
      satelliteRef.current.position.set(Math.cos(t) * 2.45, Math.sin(t * 1.3) * 0.5, Math.sin(t) * 2.45);
    }
  });

  return (
    <>
      <StudioEnv intensity={1.35} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[5, 6, 5]} intensity={2.2} color="#FFF3DC" />
      <pointLight position={[-4, -2, 3]} intensity={12} color="#D8B06A" distance={14} />

      <group ref={group}>
        <mesh castShadow receiveShadow scale={shapeIdx === 2 ? [1, 1.2, 1] : 1}>
          {shapeIdx === 0 && <torusKnotGeometry args={[1.05, 0.33, 220, 36]} />}
          {shapeIdx === 1 && <icosahedronGeometry args={[1.7, 0]} />}
          {shapeIdx === 2 && <torusGeometry args={[1.35, 0.46, 56, 160]} />}
          {shapeIdx === 3 && <torusKnotGeometry args={[1.05, 0.24, 260, 32, 2, 5]} />}
          <meshStandardMaterial
            color={mat.color}
            metalness={mat.metalness}
            roughness={mat.roughness}
            flatShading={mat.flat}
            envMapIntensity={1.5}
          />
        </mesh>
      </group>

      <group ref={orbitRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <mesh>
          <torusGeometry args={[2.5, 0.012, 12, 150]} />
          <meshBasicMaterial color="#CBAD6B" transparent opacity={0.45} />
        </mesh>
        <mesh rotation={[0.4, 0.8, 0]}>
          <torusGeometry args={[2.85, 0.008, 12, 150]} />
          <meshBasicMaterial color="#F3F0E8" transparent opacity={0.22} />
        </mesh>
      </group>

      <mesh ref={satelliteRef} position={[2.4, 0, 0]}>
        <sphereGeometry args={[0.11, 24, 24]} />
        <meshStandardMaterial color="#F6E3B4" metalness={1} roughness={0.12} />
      </mesh>
    </>
  );
}

export default function OrbitalSculptureDemo() {
  const [shapeIdx, setShapeIdx] = useState(0);
  const [matIdx, setMatIdx] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [speed, setSpeed] = useState(1);
  const targetRot = useRef({ x: 0.2, y: 0 });
  const popRef = useRef(1);
  const dragRef = useRef<{ dragging: boolean; x: number; y: number }>({ dragging: false, x: 0, y: 0 });
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();

  const running = inView && !reduceMotion;

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#0D0E12]">
      <div
        className="relative h-[380px] cursor-grab touch-pan-y bg-[radial-gradient(circle_at_50%_45%,#232630,#0B0C10_75%)] active:cursor-grabbing sm:h-[470px]"
        onPointerDown={(e) => { dragRef.current = { dragging: true, x: e.clientX, y: e.clientY }; }}
        onPointerMove={(e) => {
          if (!dragRef.current.dragging) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          dragRef.current.x = e.clientX;
          dragRef.current.y = e.clientY;
          targetRot.current.y += dx * 0.009;
          targetRot.current.x = Math.max(-1.4, Math.min(1.4, targetRot.current.x + dy * 0.009));
        }}
        onPointerUp={() => { dragRef.current.dragging = false; }}
        onPointerLeave={() => { dragRef.current.dragging = false; }}
      >
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.3, 6.6], fov: 40 }} frameloop={inView ? "always" : "never"}>
          <SculptureContent
            shapeIdx={shapeIdx}
            matIdx={matIdx}
            autoRotate={autoRotate}
            speed={speed}
            targetRot={targetRot}
            popRef={popRef}
            inView={inView}
            reduceMotion={reduceMotion}
          />
        </Canvas>
        <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-cream backdrop-blur">
          Drag to rotate · {MATERIALS[matIdx].name}
        </div>
        {!running && reduceMotion && (
          <div className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-black/60 px-3 py-1 text-[11px] text-cream-muted">Reduced-motion still view — drag to inspect</div>
        )}
      </div>

      <DemoToolbar
        onReplay={() => { popRef.current = 0; targetRot.current = { x: 0.3, y: targetRot.current.y + Math.PI * 1.5 }; }}
        onReset={() => { setShapeIdx(0); setMatIdx(0); setAutoRotate(true); setSpeed(1); targetRot.current = { x: 0.2, y: 0 }; popRef.current = 0; }}
      >
        <div className="flex flex-wrap gap-1.5">
          {SHAPES.map((s, i) => (
            <button key={s} type="button" onClick={() => setShapeIdx(i)} className={shapeIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {MATERIALS.map((m, i) => (
            <button
              key={m.name}
              type="button"
              title={m.name}
              aria-label={`Material ${m.name}`}
              onClick={() => setMatIdx(i)}
              className={`h-6 w-6 rounded-full border-2 ${matIdx === i ? "border-gold scale-110" : "border-white/25"}`}
              style={{ background: m.color }}
            />
          ))}
        </div>
        <button type="button" onClick={() => setAutoRotate((v) => !v)} className={autoRotate ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          Auto-spin {autoRotate ? "On" : "Off"}
        </button>
      </DemoToolbar>
    </div>
  );
}
