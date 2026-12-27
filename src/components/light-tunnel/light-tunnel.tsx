'use client';

import { useEffect, useRef } from 'react';
import styles from './light-tunnel.module.scss';

interface LightTunnelProps {
  className?: string;
}

/**
 * Lightweight 2D Canvas perspective neon light tunnel (Celer-exact cyan / pink / amber).
 * - Zero per-frame gradient allocations
 * - Capped at DPR <= 1.5 for crisp 60fps rendering
 * - Pauses off-screen (IntersectionObserver) or when tab is hidden
 * - Renders a single static frame under prefers-reduced-motion: reduce
 */
export function LightTunnel({ className = '' }: LightTunnelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rings = 12;
    const rays = 12;
    let w = 0;
    let h = 0;
    let raf = 0;
    let offset = 0;
    let inView = true;
    let running = false;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.44;
      const maxR = Math.hypot(w, h) * 0.58;

      ctx.lineWidth = 1;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2 + 0.16;
        const x1 = cx + Math.cos(angle) * 26;
        const y1 = cy + Math.sin(angle) * 16;
        const x2 = cx + Math.cos(angle) * maxR;
        const y2 = cy + Math.sin(angle) * maxR;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle =
          i % 3 === 0
            ? 'rgba(56, 189, 248, 0.20)'
            : i % 3 === 1
              ? 'rgba(255, 63, 160, 0.24)'
              : 'rgba(245, 158, 11, 0.16)';
        ctx.stroke();
      }

      for (let i = 0; i < rings; i++) {
        const p = (i / rings + offset) % 1;
        const eased = p * p * p;
        const rx = 26 + eased * maxR * 0.94;
        const ry = 16 + eased * maxR * 0.54;
        const alpha = Math.sin(p * Math.PI) * 0.42;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.lineWidth = 0.8 + eased * 1.4;
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(255, 63, 160, ${alpha.toFixed(3)})`
            : i % 3 === 1
              ? `rgba(56, 189, 248, ${(alpha * 0.78).toFixed(3)})`
              : `rgba(245, 158, 11, ${(alpha * 0.62).toFixed(3)})`;
        ctx.stroke();
      }
    };

    const tick = () => {
      if (!running || !inView || document.hidden) {
        raf = 0;
        return;
      }
      drawFrame();
      offset = (offset + 0.0018) % 1;
      raf = requestAnimationFrame(tick);
    };

    const syncRunning = () => {
      const shouldRun = !reducedMotion && !document.hidden && inView;
      if (shouldRun && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!shouldRun) {
        running = false;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        syncRunning();
      },
      { threshold: 0 },
    );

    const ro = new ResizeObserver(() => {
      resize();
      drawFrame();
    });

    resize();
    drawFrame();
    io.observe(host);
    ro.observe(host);
    document.addEventListener('visibilitychange', syncRunning);
    syncRunning();

    return () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', syncRunning);
    };
  }, []);

  return (
    <div className={`${styles.wrap} ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.scrim} />
    </div>
  );
}
