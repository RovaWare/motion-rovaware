"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

function ThreeSculpture() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const { reduceMotion } = useApp();

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    host.appendChild(renderer.domElement);

    // Studio lighting rig
    const ambient = new THREE.AmbientLight(0x93c5fd, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimBlue = new THREE.PointLight(0x3b82f6, 18, 22);
    rimBlue.position.set(-4.5, 2.5, 3.5);
    scene.add(rimBlue);

    const rimViolet = new THREE.PointLight(0x818cf8, 16, 22);
    rimViolet.position.set(4.5, -3, 2.5);
    scene.add(rimViolet);

    const backLight = new THREE.PointLight(0x60a5fa, 12, 18);
    backLight.position.set(0, 0, -4.5);
    scene.add(backLight);

    // Master sculpture group
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    // 1. Extruded beveled metallic Hexagon Ring (echoing the official RovaWare emblem)
    const hexShape = new THREE.Shape();
    const outerR = 1.55;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * outerR;
      const y = Math.sin(a) * outerR;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    const hole = new THREE.Path();
    const innerR = 1.02;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * innerR;
      const y = Math.sin(a) * innerR;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    hexShape.holes.push(hole);

    const hexGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.07,
      bevelSegments: 5,
    });
    hexGeo.center();

    const hexMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.92,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 1.0,
    });
    const hexMesh = new THREE.Mesh(hexGeo, hexMat);
    sculpture.add(hexMesh);

    // Glowing crisp wireframe edges on the outer hex
    const edgeGeo = new THREE.EdgesGeometry(hexGeo, 24);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.5,
    });
    const hexEdges = new THREE.LineSegments(edgeGeo, edgeMat);
    sculpture.add(hexEdges);

    // 2. Inner glowing faceted crystal core
    const coreGeo = new THREE.IcosahedronGeometry(0.68, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.55,
      metalness: 0.3,
      roughness: 0.12,
      transmission: 0.65,
      thickness: 1.2,
      ior: 1.45,
      clearcoat: 1.0,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculpture.add(coreMesh);

    // Wireframe lattice cage around the core
    const cageGeo = new THREE.IcosahedronGeometry(0.84, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    sculpture.add(cageMesh);

    // 3. Two counter-rotating chrome orbital rings
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.14,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.032, 24, 128), ringMat1);
    ring1.rotation.x = Math.PI * 0.34;
    sculpture.add(ring1);

    const ringMat2 = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
      metalness: 0.88,
      roughness: 0.18,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.02, 24, 128), ringMat2);
    ring2.rotation.x = -Math.PI * 0.28;
    ring2.rotation.y = Math.PI * 0.18;
    sculpture.add(ring2);

    // Orbiting small metallic sphere node on ring1
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    ring1.add(bead);
    bead.position.set(2.15, 0, 0);

    // 4. Floating ambient 3D particle dust
    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.036,
      transparent: true,
      opacity: 0.65,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Smooth pointer tracking
    const mouse = { tx: 0, ty: 0, x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      mouse.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let raf = 0;
    const startTime = performance.now();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = reduceMotion ? 0 : (performance.now() - startTime) * 0.001;

      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      sculpture.rotation.y = t * 0.38 + mouse.x * 0.72;
      sculpture.rotation.x = Math.sin(t * 0.25) * 0.18 + mouse.y * 0.45;
      sculpture.position.y = Math.sin(t * 0.9) * 0.12;

      coreMesh.rotation.y = -t * 0.65;
      coreMesh.rotation.z = t * 0.35;
      cageMesh.rotation.y = t * 0.32;

      ring1.rotation.z = t * 0.45;
      ring2.rotation.z = -t * 0.32;

      particles.rotation.y = t * 0.06;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      hexGeo.dispose();
      hexMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reduceMotion]);

  return <div ref={hostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}

export default function HeroSection() {
  return (
    <section className="px-3 pb-10 pt-3 sm:px-5 sm:pb-16 sm:pt-4">
      <div className="relative mx-auto max-w-[1380px] overflow-hidden rounded-[28px] border border-white/10 bg-[#05070d] text-white shadow-[0_36px_110px_-30px_rgba(15,23,42,0.62)] sm:rounded-[36px]">
        {/* Ambient radial backdrop glows */}
        <div
          className="pointer-events-none absolute -right-20 top-1/2 h-[540px] w-[540px] -translate-y-1/2 rounded-full bg-blue-600/20 blur-[140px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-[380px] w-[380px] rounded-full bg-indigo-600/15 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative z-10 grid min-h-[600px] grid-cols-1 items-center gap-6 px-6 py-10 sm:min-h-[680px] sm:px-12 lg:grid-cols-12 lg:gap-4 lg:px-14">
          {/* Left editorial typography */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6 inline-flex w-fit items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-blue-200 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-400" />
              RovaWare Motion · 3D &amp; Prompts
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[3rem] font-bold leading-[0.95] tracking-[-0.045em] text-white sm:text-6xl lg:text-[5rem]"
            >
              ROVA<span className="bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">WARE</span>
              <span className="mt-2 block font-serif-display text-[2.4rem] font-normal italic tracking-[-0.02em] text-slate-300 sm:text-5xl lg:text-[3.6rem]">
                motion in real time.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 max-w-md text-sm leading-relaxed text-slate-400 sm:text-base"
            >
              Interactive WebGL2 scenes, mouse-scrub video heroes, and liquid-glass interfaces — preview live and copy the exact prompt.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <a
                href="#featured-gallery"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_14px_40px_-10px_rgba(255,255,255,0.35)] transition hover:bg-blue-100"
              >
                Explore Projects
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
              </a>
              <Link
                href="/animations"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-medium text-white backdrop-blur transition hover:border-white/35 hover:bg-white/[0.12]"
              >
                <Play className="h-3.5 w-3.5 text-blue-300" /> Motion Lab
              </Link>
              <a
                href="https://rovaware.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 inline-flex items-center gap-1 text-xs font-medium text-slate-400 transition hover:text-white"
              >
                rovaware.com <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </motion.div>
          </div>

          {/* Right real-time Three.js 3D geometric RovaWare sculpture */}
          <div className="relative h-[360px] w-full sm:h-[460px] lg:col-span-6 lg:h-[580px]">
            <ThreeSculpture />
          </div>
        </div>
      </div>
    </section>
  );
}
