"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/components/providers/AppProviders";

interface Particle {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ch: string;
  isBlue: boolean;
  tint: string;
}

const CHARS = "ROVAWARE01";

export default function RovaWareParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { reduceMotion } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let particles: Particle[] = [];
    let w = 0;
    let h = 0;
    const mouse = { x: -9999, y: -9999, active: false };

    const buildParticles = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth;
      h = Math.max(150, Math.min(260, Math.round(w * 0.19)));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Render "ROVAWARE" on offscreen canvas to sample exact glyph pixels
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.floor(w));
      off.height = Math.max(1, Math.floor(h));
      const octx = off.getContext("2d");
      if (!octx) return;

      const fontSize = Math.min(h * 0.86, w * 0.145);
      octx.clearRect(0, 0, off.width, off.height);
      octx.font = `900 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
      octx.textAlign = "center";
      octx.textBaseline = "middle";
      octx.fillStyle = "#ffffff";
      octx.fillText("ROVAWARE", off.width / 2, off.height / 2 + fontSize * 0.04);

      const rovaMetrics = octx.measureText("ROVA");
      const totalMetrics = octx.measureText("ROVAWARE");
      const splitX = off.width / 2 - totalMetrics.width / 2 + rovaMetrics.width;

      const imgData = octx.getImageData(0, 0, off.width, off.height).data;
      const gap = w < 640 ? 5 : 7;
      const next: Particle[] = [];

      let idx = 0;
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          const alpha = imgData[(y * off.width + x) * 4 + 3];
          if (alpha > 110) {
            const isBlue = x >= splitX;
            const shade = 0.72 + (idx % 5) * 0.07;
            next.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              ch: CHARS[idx % CHARS.length],
              isBlue,
              tint: isBlue
                ? `rgba(79, 134, 247, ${shade})`
                : `rgba(218, 226, 238, ${shade})`,
            });
            idx++;
          }
        }
      }
      particles = next;
    };

    buildParticles();
    const ro = new ResizeObserver(buildParticles);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);

    let raf = 0;
    const radius = 92;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, w, h);

      ctx.font = w < 640 ? "700 4.5px monospace" : "700 6px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!reduceMotion) {
          if (mouse.active) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < radius && dist > 0.001) {
              const force = (1 - dist / radius) * 18;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          // Spring back to exact glyph origin
          p.vx += (p.ox - p.x) * 0.11;
          p.vy += (p.oy - p.y) * 0.11;
          p.vx *= 0.82;
          p.vy *= 0.82;
          p.x += p.vx;
          p.y += p.vy;
        }

        // Subtle bright highlight while pushed away
        const displaced = Math.hypot(p.x - p.ox, p.y - p.oy);
        if (displaced > 10) {
          ctx.fillStyle = p.isBlue ? "#93c5fd" : "#ffffff";
        } else {
          ctx.fillStyle = p.tint;
        }
        ctx.fillText(p.ch, p.x, p.y);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, [reduceMotion]);

  return (
    <div className="relative w-full select-none overflow-hidden py-4 sm:py-6">
      <canvas
        ref={canvasRef}
        className="block w-full cursor-crosshair"
        aria-label="Interactive ROVAWARE particle wordmark"
      />
    </div>
  );
}
