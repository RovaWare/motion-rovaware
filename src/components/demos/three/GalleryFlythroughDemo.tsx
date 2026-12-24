"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useApp } from "@/components/providers/AppProviders";
import { DEMO_PILL, DEMO_PILL_ACTIVE, DemoToolbar, useInViewActive } from "../shared";

const MOODS = [
  { name: "Night Hall", bg: "#0b0c10", wall: "#1b1d24", floor: "#14151a", accent: "#d8b26a", light: "#ffe2b0", ambient: 0.55, point: 16, fogNear: 5, fogFar: 30 },
  { name: "Ivory Hall", bg: "#e9e4d9", wall: "#f4f0e7", floor: "#d6cfbf", accent: "#8a6a3a", light: "#ffffff", ambient: 0.95, point: 5, fogNear: 9, fogFar: 40 },
];

const ART = ["#b5563a", "#2f4da8", "#d8a23c", "#4f7a5c", "#8b4a6b", "#c9c2b2", "#3a3f55"];

const STOPS = [
  { at: 0, title: "Entrance", note: "Scroll inside the frame to walk the hall." },
  { at: 0.2, title: "Room 01 · Form", note: "Sculptural studies turning slowly on their plinths." },
  { at: 0.5, title: "Room 02 · Colour", note: "Pigment panels hung between the arches." },
  { at: 0.8, title: "Room 03 · Light", note: "The corridor opens toward the final portal." },
];

const SEGMENTS = 7;
const GAP = 6;
const LENGTH = SEGMENTS * GAP;

function Hall({ progressRef, moodIdx, active }: { progressRef: MutableRefObject<number>; moodIdx: number; active: boolean }) {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const sculptures = useRef<(THREE.Mesh | null)[]>([]);
  const mood = MOODS[moodIdx];

  useEffect(() => {
    scene.background = new THREE.Color(mood.bg);
    scene.fog = new THREE.Fog(mood.bg, mood.fogNear, mood.fogFar);
    return () => {
      scene.fog = null;
      scene.background = null;
    };
  }, [scene, mood]);

  useFrame((_, delta) => {
    const p = progressRef.current;
    const targetZ = 3 - p * (LENGTH - 6);
    camera.position.z += (targetZ - camera.position.z) * 0.08;
    camera.position.x += (Math.sin(p * Math.PI * 2) * 0.4 - camera.position.x) * 0.06;
    camera.position.y = 1.7;
    camera.rotation.set(0, Math.sin(p * Math.PI * 3) * 0.16, 0);
    if (active) {
      const dt = Math.min(delta, 0.05);
      sculptures.current.forEach((m, i) => {
        if (m) m.rotation.y += dt * (0.4 + (i % 3) * 0.15);
      });
    }
  });

  return (
    <>
      <ambientLight intensity={mood.ambient} />
      <directionalLight position={[2, 6, 4]} intensity={moodIdx === 0 ? 0.9 : 1.3} color={mood.light} />

      {/* Floor, ceiling and side walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -LENGTH / 2 + 3]}>
        <planeGeometry args={[8, LENGTH + 12]} />
        <meshStandardMaterial color={mood.floor} roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.5, -LENGTH / 2 + 3]}>
        <planeGeometry args={[8, LENGTH + 12]} />
        <meshStandardMaterial color={mood.wall} roughness={0.95} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 2.9, 2.25, -LENGTH / 2 + 3]} rotation={[0, (-side * Math.PI) / 2, 0]}>
          <planeGeometry args={[LENGTH + 12, 4.6]} />
          <meshStandardMaterial color={mood.wall} roughness={0.9} />
        </mesh>
      ))}

      {/* Glowing portal at the end of the hall */}
      <mesh position={[0, 2.2, -LENGTH + 1]}>
        <planeGeometry args={[4.6, 4.2]} />
        <meshBasicMaterial color={mood.light} fog={false} />
      </mesh>

      {Array.from({ length: SEGMENTS }).map((_, i) => {
        const z = -i * GAP;
        const side = i % 2 === 0 ? -1 : 1;
        return (
          <group key={i}>
            {/* Arch */}
            <mesh position={[-2.55, 2.1, z]}>
              <boxGeometry args={[0.45, 4.2, 0.45]} />
              <meshStandardMaterial color={mood.wall} roughness={0.8} />
            </mesh>
            <mesh position={[2.55, 2.1, z]}>
              <boxGeometry args={[0.45, 4.2, 0.45]} />
              <meshStandardMaterial color={mood.wall} roughness={0.8} />
            </mesh>
            <mesh position={[0, 4.15, z]}>
              <boxGeometry args={[5.55, 0.45, 0.45]} />
              <meshStandardMaterial color={mood.wall} roughness={0.8} />
            </mesh>

            <pointLight position={[0, 3.6, z - 3]} intensity={mood.point} distance={9} color={mood.light} />

            {/* Framed panel on the wall opposite the sculpture */}
            <group position={[-side * 2.86, 2, z - 3]} rotation={[0, (side * Math.PI) / 2, 0]}>
              <mesh position={[0, 0, -0.02]}>
                <boxGeometry args={[2.3, 1.7, 0.06]} />
                <meshStandardMaterial color={mood.accent} metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0, 0.03]}>
                <planeGeometry args={[2, 1.4]} />
                <meshStandardMaterial color={ART[i % ART.length]} roughness={0.7} />
              </mesh>
            </group>

            {/* Plinth and rotating sculpture */}
            <mesh position={[side * 1.35, 0.5, z - 3]}>
              <boxGeometry args={[0.7, 1, 0.7]} />
              <meshStandardMaterial color={mood.floor} roughness={0.6} />
            </mesh>
            <mesh
              ref={(m) => {
                sculptures.current[i] = m;
              }}
              position={[side * 1.35, 1.5, z - 3]}
            >
              {i % 3 === 0 && <torusKnotGeometry args={[0.28, 0.1, 100, 16]} />}
              {i % 3 === 1 && <icosahedronGeometry args={[0.42, 0]} />}
              {i % 3 === 2 && <torusGeometry args={[0.32, 0.12, 24, 64]} />}
              <meshStandardMaterial color={mood.accent} metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}

export default function GalleryFlythroughDemo() {
  const [moodIdx, setMoodIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const { ref: wrapRef, inView } = useInViewActive<HTMLDivElement>();
  const { reduceMotion } = useApp();

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    const p = Math.min(1, Math.max(0, el.scrollTop / max));
    progressRef.current = p;
    setProgress(Math.round(p * 100) / 100);
  };

  const tour = () => {
    const el = scrollerRef.current;
    if (!el) return;
    cancelAnimationFrame(rafRef.current);
    const max = el.scrollHeight - el.clientHeight;
    if (reduceMotion) {
      el.scrollTop = max * 0.5;
      return;
    }
    el.scrollTop = 0;
    const start = performance.now();
    const dur = 7000;
    const step = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / dur));
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      el.scrollTop = eased * max;
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const stop = [...STOPS].reverse().find((s) => progress >= s.at) ?? STOPS[0];
  const light = moodIdx === 1;

  return (
    <div ref={wrapRef} className="overflow-hidden rounded-2xl border border-white/12 bg-[#101216]">
      <div data-demo-stage className="relative h-[400px] sm:h-[480px]">
        <div className="absolute inset-0">
          <Canvas dpr={[1, 1.5]} camera={{ position: [0, 1.7, 3], fov: 58, near: 0.1, far: 80 }} frameloop={inView ? "always" : "never"}>
            <Hall progressRef={progressRef} moodIdx={moodIdx} active={inView && !reduceMotion} />
          </Canvas>
        </div>

        {/* Transparent scroll layer drives the camera */}
        <div
          ref={scrollerRef}
          onScroll={onScroll}
          onWheel={() => cancelAnimationFrame(rafRef.current)}
          onTouchStart={() => cancelAnimationFrame(rafRef.current)}
          data-lenis-prevent
          tabIndex={0}
          aria-label="Scroll inside this area to move through the 3D gallery"
          className="absolute inset-0 z-10 overflow-y-auto overscroll-contain"
        >
          <div style={{ height: "420%" }} />
        </div>

        <div className="pointer-events-none absolute inset-0 z-20">
          <div className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-white backdrop-blur">
            Scroll to walk · {Math.round(progress * 100)}%
          </div>
          <div className="absolute right-4 top-4 h-28 w-1 overflow-hidden rounded-full bg-white/20">
            <div className="w-full rounded-full bg-[#d8b26a]" style={{ height: `${progress * 100}%` }} />
          </div>
          <div
            className="absolute bottom-4 left-4 max-w-[270px] rounded-2xl border p-4 backdrop-blur-md"
            style={{
              background: light ? "rgba(255,255,255,0.78)" : "rgba(12,13,17,0.72)",
              borderColor: light ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.16)",
              color: light ? "#1d1b17" : "#f3f0e8",
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: light ? "#8a6a3a" : "#d8b26a" }}>
              {stop.title}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed opacity-85">{stop.note}</p>
          </div>
        </div>
      </div>

      <DemoToolbar
        onReplay={tour}
        onReset={() => {
          cancelAnimationFrame(rafRef.current);
          if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
          progressRef.current = 0;
          setProgress(0);
          setMoodIdx(0);
        }}
      >
        {MOODS.map((m, i) => (
          <button key={m.name} type="button" onClick={() => setMoodIdx(i)} className={moodIdx === i ? DEMO_PILL_ACTIVE : DEMO_PILL}>
            {m.name}
          </button>
        ))}
        <span>Replay runs an automatic walk-through.</span>
      </DemoToolbar>
    </div>
  );
}
