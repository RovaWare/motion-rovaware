"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/components/providers/AppProviders";

interface Coin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotZ: number;
  vRotZ: number;
  spinY: number;
  vSpinY: number;
  life: number;
  maxLife: number;
  variant: number;
}

const COIN_STYLES = [
  { rim: "#d4af37", face: "#111827", glow: "rgba(212,175,55,0.35)" }, // Gold / Obsidian
  { rim: "#60a5fa", face: "#0b1938", glow: "rgba(59,130,246,0.38)" }, // Cobalt / Navy
  { rim: "#e2e8f0", face: "#1e293b", glow: "rgba(148,163,184,0.35)" }, // Silver / Slate
  { rim: "#fb923c", face: "#1c1917", glow: "rgba(249,115,22,0.32)" }, // Bronze / Charcoal
];

export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reduceMotion } = useApp();

  useEffect(() => {
    if (reduceMotion) return;
    let finePointer = false;
    try {
      finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    } catch {
      finePointer = false;
    }
    if (!finePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Load official RovaWare emblem to stamp inside each tumbling coin
    const logo = new Image();
    let logoLoaded = false;
    logo.onload = () => {
      logoLoaded = true;
    };
    logo.src = "/brand/rovaware-mark.webp";

    const coins: Coin[] = [];
    let lastSpawnX = -999;
    let lastSpawnY = -999;
    let variantIdx = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const spawnCoin = (x: number, y: number, vx: number, vy: number, burst = false) => {
      if (coins.length > 42) coins.shift();
      const styleIdx = variantIdx++ % COIN_STYLES.length;
      coins.push({
        x,
        y,
        vx: vx * 0.14 + (Math.random() - 0.5) * (burst ? 4.8 : 2.6),
        vy: vy * 0.14 - (burst ? 3.5 + Math.random() * 2.5 : 1.8 + Math.random() * 1.8),
        size: burst ? 26 + Math.random() * 12 : 22 + Math.random() * 14,
        rotZ: Math.random() * Math.PI * 2,
        vRotZ: (Math.random() - 0.5) * 0.22,
        spinY: Math.random() * Math.PI * 2,
        vSpinY: (Math.random() > 0.5 ? 1 : -1) * (0.1 + Math.random() * 0.12),
        life: 0,
        maxLife: 1.05 + Math.random() * 0.45,
        variant: styleIdx,
      });
    };

    let prevX = 0;
    let prevY = 0;
    let hasPrev = false;

    const onMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const vx = hasPrev ? x - prevX : 0;
      const vy = hasPrev ? y - prevY : 0;
      prevX = x;
      prevY = y;
      hasPrev = true;

      const dist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
      if (dist > 46) {
        spawnCoin(x, y, vx, vy, false);
        lastSpawnX = x;
        lastSpawnY = y;
      }
    };

    const onClick = (e: PointerEvent) => {
      for (let i = 0; i < 4; i++) {
        spawnCoin(e.clientX, e.clientY, (Math.random() - 0.5) * 14, -Math.random() * 10, true);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onClick, { passive: true });

    let raf = 0;
    let lastMs = performance.now();

    const draw = (nowMs: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
      lastMs = nowMs;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          coins.splice(i, 1);
          continue;
        }

        // Physics: gravity + drag + tumbling 3D spin
        c.vy += 420 * dt;
        c.x += c.vx * dt * 60;
        c.y += c.vy * dt;
        c.vx *= 0.985;
        c.rotZ += c.vRotZ;
        c.spinY += c.vSpinY;

        const p = c.life / c.maxLife;
        const popScale = p < 0.14 ? p / 0.14 : 1;
        const fadeScale = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
        const scale = popScale * fadeScale;
        const alpha = p > 0.72 ? 1 - (p - 0.72) / 0.28 : 1;

        const cosY = Math.cos(c.spinY);
        const absCos = Math.max(0.14, Math.abs(cosY));
        const style = COIN_STYLES[c.variant];
        const r = c.size * scale;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotZ);
        ctx.globalAlpha = Math.max(0, alpha);

        // Soft ambient drop shadow
        ctx.shadowColor = style.glow;
        ctx.shadowBlur = 14;

        // 3D metallic coin thickness rim
        ctx.beginPath();
        ctx.ellipse((cosY >= 0 ? -1 : 1) * 3.5 * (1 - absCos), 0, r * absCos, r, 0, 0, Math.PI * 2);
        ctx.fillStyle = style.rim;
        ctx.fill();

        // Coin face
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * absCos, r, 0, 0, Math.PI * 2);
        ctx.fillStyle = style.face;
        ctx.fill();
        ctx.lineWidth = Math.max(1.5, r * 0.1);
        ctx.strokeStyle = style.rim;
        ctx.stroke();

        // Inner glossy ring
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.78 * absCos, r * 0.78, 0, 0, Math.PI * 2);
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.stroke();

        // Official RovaWare emblem stamped on coin face
        if (logoLoaded && absCos > 0.22) {
          ctx.save();
          ctx.scale(absCos * (cosY >= 0 ? 1 : -1), 1);
          const iw = r * 0.95;
          const ih = r * 1.08;
          ctx.drawImage(logo, -iw / 2, -ih / 2, iw, ih);
          ctx.restore();
        }

        // Specular shine sweep across coin
        const grad = ctx.createLinearGradient(-r * 0.5, -r * 0.7, r * 0.5, r * 0.7);
        grad.addColorStop(0, "rgba(255,255,255,0.26)");
        grad.addColorStop(0.5, "rgba(255,255,255,0)");
        grad.addColorStop(1, "rgba(255,255,255,0.12)");
        ctx.beginPath();
        ctx.ellipse(0, 0, r * absCos, r, 0, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.restore();
      }
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onClick);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[9999]"
      aria-hidden="true"
    />
  );
}
