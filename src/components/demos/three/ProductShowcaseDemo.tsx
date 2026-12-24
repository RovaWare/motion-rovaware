"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";
import StudioEnv from "./StudioEnv";
import { useApp } from "@/components/providers/AppProviders";

const FINISHES = [
  { name: "Titanium Ivory", caseColor: "#C6CBD3", dialColor: "#F3EFE5", handColor: "#1D2026", accent: "#CBAD6B" },
  { name: "Champagne Noir", caseColor: "#D5B26B", dialColor: "#191B20", handColor: "#F3EBD6", accent: "#D5B26B" },
  { name: "Stealth Matte", caseColor: "#30343C", dialColor: "#111318", handColor: "#E8D5A6", accent: "#CBAD6B" },
];

function Gear({ position, radius, speed, paused }: { position: [number, number, number]; radius: number; speed: number; paused?: boolean }) {
  const ref = useRef<THREE.Group | null>(null);
  useFrame((_, dt) => {
    if (ref.current && !paused) ref.current.rotation.y += dt * speed;
  });
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh>
          <cylinderGeometry args={[radius, radius, 0.05, 32]} />
          <meshStandardMaterial color="#C9A45C" metalness={0.9} roughness={0.28} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
            <boxGeometry args={[radius * 2.15, 0.06, 0.06]} />
            <meshStandardMaterial color="#8E6E34" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[radius * 0.22, radius * 0.22, 0.1, 20]} />
          <meshStandardMaterial color="#E5D6B4" metalness={0.95} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

function WatchModel({
  explodeRef,
  finishIdx,
  autoSpin,
  targetRot,
  inView,
  reduceMotion,
}: {
  explodeRef: MutableRefObject<number>;
  finishIdx: number;
  autoSpin: boolean;
  targetRot: MutableRefObject<{ x: number; y: number }>;
  inView: boolean;
  reduceMotion: boolean;
}) {
  const root = useRef<THREE.Group | null>(null);
  const crystal = useRef<THREE.Group | null>(null);
  const bezel = useRef<THREE.Group | null>(null);
  const dialG = useRef<THREE.Group | null>(null);
  const movement = useRef<THREE.Group | null>(null);
  const caseGroup = useRef<THREE.Group | null>(null);
  const hourHand = useRef<THREE.Mesh | null>(null);
  const minHand = useRef<THREE.Mesh | null>(null);
  const secHand = useRef<THREE.Mesh | null>(null);
  const expCur = useRef(0);
  const spinAngle = useRef(0);

  const f = FINISHES[finishIdx];
  const active = inView && !reduceMotion;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    expCur.current += (explodeRef.current - expCur.current) * 0.09;
    const e = expCur.current;

    if (crystal.current) crystal.current.position.y = 0.36 + e * 2.05;
    if (bezel.current) bezel.current.position.y = 0.24 + e * 1.35;
    if (dialG.current) dialG.current.position.y = 0.14 + e * 0.65;
    if (movement.current) movement.current.position.y = -0.12 - e * 0.45;
    if (caseGroup.current) caseGroup.current.position.y = -0.22 - e * 1.5;

    if (root.current) {
      if (active && autoSpin) spinAngle.current += dt * 0.35;
      root.current.rotation.y += (targetRot.current.y + spinAngle.current - root.current.rotation.y) * 0.09;
      root.current.rotation.x += (targetRot.current.x - root.current.rotation.x) * 0.09;
    }

    const t = new Date();
    const secs = t.getSeconds() + (active ? performance.now() % 1000 / 1000 : 0);
    const mins = t.getMinutes() + secs / 60;
    const hrs = (t.getHours() % 12) + mins / 60;
    if (secHand.current) secHand.current.rotation.y = -(secs / 60) * Math.PI * 2;
    if (minHand.current) minHand.current.rotation.y = -(mins / 60) * Math.PI * 2;
    if (hourHand.current) hourHand.current.rotation.y = -(hrs / 12) * Math.PI * 2;
  });

  return (
    <>
      <StudioEnv intensity={1.25} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 4]} intensity={2.4} color="#FFF6E5" />
      <directionalLight position={[-5, 3, -4]} intensity={1.4} color="#D9C7A3" />

      <group ref={root} rotation={[0.62, 0.4, -0.12]}>
        {/* Case body, strap & crown */}
        <group ref={caseGroup} position={[0, -0.22, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.7, 1.66, 0.44, 80]} />
            <meshStandardMaterial color={f.caseColor} metalness={0.95} roughness={0.24} />
          </mesh>
          <mesh position={[0, -0.22, 0]}>
            <cylinderGeometry args={[1.52, 1.52, 0.05, 64]} />
            <meshStandardMaterial color="#3B3E45" metalness={0.85} roughness={0.32} />
          </mesh>
          {/* Crown */}
          <mesh position={[1.92, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.28, 32]} />
            <meshStandardMaterial color={f.caseColor} metalness={0.95} roughness={0.22} />
          </mesh>
          {/* Strap segments along Z */}
          {[-1, 1].map((dir) =>
            [0, 1, 2].map((seg) => (
              <mesh key={`${dir}-${seg}`} position={[0, -0.04 - seg * 0.045, dir * (2.15 + seg * 0.72)]} rotation={[dir * seg * 0.1, 0, 0]}>
                <boxGeometry args={[1.35 - seg * 0.06, 0.16, 0.7]} />
                <meshStandardMaterial color="#2B241D" metalness={0.12} roughness={0.78} />
              </mesh>
            ))
          )}
          {/* Lugs */}
          {[1, -1].map((sx) =>
            [1, -1].map((sz) => (
              <mesh key={`lug-${sx}-${sz}`} position={[sx * 0.62, -0.06, sz * 1.72]}>
                <boxGeometry args={[0.24, 0.22, 0.48]} />
                <meshStandardMaterial color={f.caseColor} metalness={0.92} roughness={0.28} />
              </mesh>
            ))
          )}
        </group>

        {/* Mechanical movement */}
        <group ref={movement} position={[0, -0.12, 0]}>
          <mesh>
            <cylinderGeometry args={[1.5, 1.5, 0.08, 64]} />
            <meshStandardMaterial color="#5A4A2E" metalness={0.85} roughness={0.4} />
          </mesh>
          <Gear position={[0.48, 0.07, 0.3]} radius={0.46} speed={0.55} paused={!active} />
          <Gear position={[-0.55, 0.07, 0.18]} radius={0.38} speed={-0.7} paused={!active} />
          <Gear position={[0.1, 0.08, -0.56]} radius={0.34} speed={-0.85} paused={!active} />
          <Gear position={[-0.3, 0.07, 0.72]} radius={0.24} speed={1.1} paused={!active} />
        </group>

        {/* Dial & indices & hands */}
        <group ref={dialG} position={[0, 0.14, 0]}>
          <mesh>
            <cylinderGeometry args={[1.58, 1.58, 0.06, 80]} />
            <meshStandardMaterial color={f.dialColor} metalness={0.25} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.24, 1.28, 80]} />
            <meshBasicMaterial color={f.accent} />
          </mesh>
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.sin(a) * 1.32, 0.045, Math.cos(a) * 1.32]} rotation={[0, a, 0]}>
                <boxGeometry args={[i % 3 === 0 ? 0.11 : 0.065, 0.02, i % 3 === 0 ? 0.28 : 0.2]} />
                <meshStandardMaterial color={f.handColor} metalness={0.5} roughness={0.3} />
              </mesh>
            );
          })}
          {/* Hands rotating around Y */}
<HandPivot length={0.85} width={0.09} y={0.075} color={f.handColor} innerRef={hourHand} />
          {/* Offset hands along geometry so rotation pivots at center */}
          <HandPivot length={1.15} width={0.065} y={0.095} color={f.handColor} innerRef={minHand} />
          <HandPivot length={1.32} width={0.025} y={0.115} color={f.accent} innerRef={secHand} />
          <mesh position={[0, 0.13, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 24]} />
            <meshStandardMaterial color={f.accent} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>

        {/* Bezel ring */}
        <group ref={bezel} position={[0, 0.24, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.61, 0.13, 32, 100]} />
            <meshStandardMaterial color={f.caseColor} metalness={0.98} roughness={0.2} />
          </mesh>
        </group>

        {/* Sapphire crystal */}
        <group ref={crystal} position={[0, 0.36, 0]}>
          <mesh>
            <cylinderGeometry args={[1.5, 1.5, 0.06, 64]} />
            <meshStandardMaterial color="#FFFFFF" metalness={0.1} roughness={0.04} transparent opacity={0.2} depthWrite={false} />
          </mesh>
        </group>
      </group>
    </>
  );
}

function HandPivot({ length, width, y, color, innerRef }: { length: number; width: number; y: number; color: string; innerRef: React.RefObject<THREE.Mesh | null> }) {
  return (
    <mesh ref={innerRef} position={[0, y, 0]}>
      <mesh position={[0, 0, length * 0.34]}>
        <boxGeometry args={[width, 0.02, length]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.3} />
      </mesh>
    </mesh>
  );
}

const LAYER_LABELS = [
  { label: "Sapphire Crystal", top: "8%" },
  { label: "Brushed Bezel", top: "23%" },
  { label: "Dial & Hands", top: "40%" },
  { label: "Automatic Movement", top: "58%" },
  { label: "Case & Strap", top: "77%" },
];

export default function ProductShowcaseDemo() {
  const [explode, setExplode] = useState(0);
  const explodeRef = useRef(0);
  const [finishIdx, setFinishIdx] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const targetRot = useRef({ x: 0.55, y: 0.4 });
  const drag = useRef({ on: false, x: 0, y: 0 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();

  useEffect(() => { explodeRef.current = explode / 100; }, [explode]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div
        className="relative h-[390px] cursor-grab touch-pan-y overflow-hidden bg-[radial-gradient(circle_at_50%_40%,#262932,#0D0E12_78%)] active:cursor-grabbing sm:h-[480px]"
        onPointerDown={(e) => { drag.current = { on: true, x: e.clientX, y: e.clientY }; }}
        onPointerMove={(e) => {
          if (!drag.current.on) return;
          targetRot.current.y += (e.clientX - drag.current.x) * 0.009;
          targetRot.current.x = Math.max(-0.4, Math.min(1.7, targetRot.current.x + (e.clientY - drag.current.y) * 0.009));
          drag.current.x = e.clientX; drag.current.y = e.clientY;
        }}
        onPointerUp={() => { drag.current.on = false; }}
        onPointerLeave={() => { drag.current.on = false; }}
      >
        <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1.2, 8.8], fov: 38 }} frameloop={inView ? "always" : "never"}>
          <WatchModel
            explodeRef={explodeRef}
            finishIdx={finishIdx}
            autoSpin={autoSpin}
            targetRot={targetRot}
            inView={inView}
            reduceMotion={reduceMotion}
          />
        </Canvas>

        <div className="pointer-events-none absolute right-3 top-4 flex flex-col gap-3 sm:right-6">
          {LAYER_LABELS.map((l, i) => (
            <div
              key={l.label}
              className={`rounded-full border px-2.5 py-1 text-[10px] font-medium transition-all duration-300 sm:text-xs ${
                explode > 18 ? "translate-x-0 border-gold/40 bg-black/65 text-gold opacity-100" : "translate-x-3 border-white/10 bg-black/30 text-cream-muted opacity-55"
              }`}
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              {l.label}
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-cream backdrop-blur">
          Chrono R-01 · {FINISHES[finishIdx].name}
        </div>
      </div>

      <DemoToolbar
        onReplay={() => {
          timers.current.forEach(clearTimeout);
          timers.current = [];
          setExplode(100);
          timers.current.push(setTimeout(() => setExplode(0), 650));
        }}
        onReset={() => {
          timers.current.forEach(clearTimeout);
          timers.current = [];
          setExplode(0); setFinishIdx(0); setAutoSpin(true);
          targetRot.current = { x: 0.55, y: 0.4 };
        }}
      >
        <label className="flex items-center gap-2">
          <span className="whitespace-nowrap">Exploded {explode}%</span>
          <input type="range" min="0" max="100" value={explode} onChange={(e) => setExplode(Number(e.target.value))} className="w-24 accent-[#cbae6e]" aria-label="Exploded view amount" />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FINISHES.map((f, i) => (
            <button key={f.name} type="button" onClick={() => setFinishIdx(i)} className={finishIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
              {f.name.split(" ")[0]}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setAutoSpin((v) => !v)} className={autoSpin ? DEMO_PILL_ACTIVE : DEMO_PILL}>
          Rotate {autoSpin ? "On" : "Off"}
        </button>
      </DemoToolbar>
    </div>
  );
}
