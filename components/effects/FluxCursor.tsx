'use client';

import { useEffect, useRef } from 'react';

/** Accent trail that follows the pointer and pulses over interactive elements. Off on touch and reduced motion. */
export default function FluxCursor() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const color = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#9184d9';
    const size = () => {
      const d = devicePixelRatio || 1;
      cv.width = innerWidth * d;
      cv.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size();

    const m = { x: -99, y: -99, hot: false, inside: false };
    let trail: { x: number; y: number }[] = [];
    let raf = 0;

    const move = (e: PointerEvent) => {
      m.x = e.clientX;
      m.y = e.clientY;
      m.inside = true;
      m.hot = !!(e.target as Element | null)?.closest?.('a, button, input, label, select, [role="button"]');
    };
    const leave = () => { m.inside = false; trail = []; };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (!m.inside) return;
      trail.push({ x: m.x, y: m.y });
      if (trail.length > 28) trail.shift();
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      for (let i = 1; i < trail.length; i++) {
        const t = i / trail.length;
        ctx.globalAlpha = t * 0.9;
        ctx.lineWidth = 1 + t * 2.5;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[i].x, trail[i].y);
        ctx.stroke();
      }
      ctx.fillStyle = color;
      if (m.hot) {
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(performance.now() / 180);
        ctx.beginPath(); ctx.arc(m.x, m.y, 16, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(m.x, m.y, 4, 0, Math.PI * 2); ctx.fill();
    };

    const style = document.createElement('style');
    style.textContent = 'html, body, a, button, label, select { cursor: none !important; } input, textarea { cursor: text; }';
    document.head.appendChild(style);
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    addEventListener('resize', size);
    loop();

    return () => {
      cancelAnimationFrame(raf);
      style.remove();
      removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      removeEventListener('resize', size);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 9999 }}
    />
  );
}
