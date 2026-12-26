'use client';

import { useEffect, useRef } from 'react';
import type { ParticleDensity } from '@/lib/types';
import styles from './particles-canvas.module.scss';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

const DENSITY: Record<
  ParticleDensity,
  { divisor: number; min: number; max: number; speed: number; connect: boolean; linkDist: number }
> = {
  subtle: { divisor: 28000, min: 14, max: 36, speed: 0.18, connect: false, linkDist: 0 },
  medium: { divisor: 16000, min: 28, max: 64, speed: 0.32, connect: true, linkDist: 110 },
  dense: { divisor: 10000, min: 48, max: 96, speed: 0.42, connect: true, linkDist: 130 },
};

interface ParticlesCanvasProps {
  enabled: boolean;
  density?: ParticleDensity;
  scrollShift?: number;
  className?: string;
}

export function ParticlesCanvas({
  enabled,
  density = 'medium',
  scrollShift = 0,
  className = '',
}: ParticlesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const host = canvas.parentElement;
    if (!host) return;

    const config = DENSITY[density] ?? DENSITY.medium;
    let frame = 0;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;

    const buildParticles = () => {
      const area = width * height;
      const count = Math.min(config.max, Math.max(config.min, Math.floor(area / config.divisor)));
      particles = Array.from({ length: count }, () => {
        const speed = config.speed * (0.6 + Math.random() * 0.8);
        const angle = Math.random() * Math.PI * 2;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: Math.random() * 1.2 + 0.5,
          alpha: Math.random() * 0.35 + 0.12,
        };
      });
    };

    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    };

    const drawParticle = (x: number, y: number, p: Particle) => {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, p.radius * 4);
      gradient.addColorStop(0, `rgba(196, 181, 253, ${p.alpha})`);
      gradient.addColorStop(0.5, `rgba(167, 139, 250, ${p.alpha * 0.4})`);
      gradient.addColorStop(1, 'rgba(129, 140, 248, 0)');
      ctx.beginPath();
      ctx.fillStyle = gradient;
      ctx.arc(x, y, p.radius * 2.2, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawLinks = (positions: { x: number; y: number; alpha: number }[]) => {
      if (!config.connect) return;
      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          const dx = positions[i].x - positions[j].x;
          const dy = positions[i].y - positions[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist > config.linkDist) continue;
          const opacity = (1 - dist / config.linkDist) * 0.12 * Math.min(positions[i].alpha, positions[j].alpha);
          ctx.beginPath();
          ctx.strokeStyle = `rgba(167, 139, 250, ${opacity})`;
          ctx.lineWidth = 0.6;
          ctx.moveTo(positions[i].x, positions[i].y);
          ctx.lineTo(positions[j].x, positions[j].y);
          ctx.stroke();
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const parallaxY = scrollShift * 0.35;
      const positions: { x: number; y: number; alpha: number }[] = [];

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        if (p.y > height + 8) p.y = -8;

        const x = p.x;
        const y = p.y + parallaxY;
        positions.push({ x, y, alpha: p.alpha });
      }

      drawLinks(positions);
      for (let i = 0; i < particles.length; i++) {
        drawParticle(positions[i].x, positions[i].y, particles[i]);
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    draw();

    const observer = new ResizeObserver(resize);
    observer.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [enabled, density, scrollShift]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`${styles.canvas} ${className}`.trim()}
      aria-hidden
    />
  );
}
