import React, { useEffect, useRef } from 'react';
import {
  BACKDROP_BOARD_IMAGE,
  CINEMA_NOIR_IMAGE,
  HERO_SHOOTER_IMAGE,
} from '../data/catalog';

interface ScrollMotionBackdropProps {
  forcedScene?: 'auto' | 'shooter' | 'board';
  paused?: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export const ScrollMotionBackdrop: React.FC<ScrollMotionBackdropProps> = ({
  forcedScene = 'auto',
  paused = false,
}) => {
  const shooterLayerRef = useRef<HTMLDivElement>(null);
  const boardLayerRef = useRef<HTMLDivElement>(null);
  const cinemaLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const updateScrollLayers = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = p;

      let shooterOp = 1;
      let boardOp = 0;
      let cinemaOp = 0;

      if (forcedScene === 'shooter') {
        shooterOp = 1;
        boardOp = 0;
        cinemaOp = 0;
      } else if (forcedScene === 'board') {
        shooterOp = 0;
        boardOp = 1;
        cinemaOp = 0;
      } else {
        shooterOp = Math.max(0, Math.min(1, 1 - (p - 0.16) / 0.24));
        boardOp =
          p < 0.2
            ? 0
            : p < 0.44
            ? (p - 0.2) / 0.24
            : p < 0.68
            ? 1
            : Math.max(0, 1 - (p - 0.68) / 0.2);
        cinemaOp = p < 0.62 ? 0 : Math.min(1, (p - 0.62) / 0.24);
      }

      if (shooterLayerRef.current) {
        shooterLayerRef.current.style.opacity = shooterOp.toFixed(3);
        const scale = 1.03 + p * 0.1;
        const ty = -p * 42;
        shooterLayerRef.current.style.transform = `translate3d(0, ${ty.toFixed(
          1
        )}px, 0) scale(${scale.toFixed(3)})`;
      }

      if (boardLayerRef.current) {
        boardLayerRef.current.style.opacity = boardOp.toFixed(3);
        const scale = 1.06 - p * 0.05;
        const ty = (0.5 - p) * 32;
        boardLayerRef.current.style.transform = `translate3d(0, ${ty.toFixed(
          1
        )}px, 0) scale(${scale.toFixed(3)})`;
      }

      if (cinemaLayerRef.current) {
        cinemaLayerRef.current.style.opacity = cinemaOp.toFixed(3);
        const scale = 1.02 + (1 - p) * 0.06;
        cinemaLayerRef.current.style.transform = `translate3d(0, 0, 0) scale(${scale.toFixed(
          3
        )})`;
      }
    };

    updateScrollLayers();
    window.addEventListener('scroll', updateScrollLayers, { passive: true });
    window.addEventListener('resize', updateScrollLayers);
    return () => {
      window.removeEventListener('scroll', updateScrollLayers);
      window.removeEventListener('resize', updateScrollLayers);
    };
  }, [forcedScene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Half-res canvas for smooth CPU performance while maintaining atmospheric motion
    canvas.width = 720;
    canvas.height = 450;

    const embers: Ember[] = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 53) % canvas.width,
      y: (i * 31) % canvas.height,
      vx: -0.45 - (i % 4) * 0.14,
      vy: 0.8 + (i % 4) * 0.38,
      size: 1.0 + (i % 3) * 0.5,
      alpha: 0.22 + (i % 4) * 0.09,
    }));

    let rafId = 0;
    let lastDraw = 0;
    let tick = 0;

    const drawFrame = (now: number) => {
      if (paused) return;
      if (now - lastDraw < 48) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      lastDraw = now;
      tick += 0.048;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const p =
        forcedScene === 'shooter'
          ? 0.05
          : forcedScene === 'board'
          ? 0.55
          : scrollProgressRef.current;

      if (p < 0.48) {
        ctx.strokeStyle = 'rgba(228, 228, 231, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < 20; i++) {
          const rx = ((i * 57 + tick * 150) % (w + 60)) - 30;
          const ry = ((i * 89 + tick * 420) % (h + 60)) - 30;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 6, ry + 18);
        }
        ctx.stroke();
      }

      for (const e of embers) {
        e.x += e.vx;
        e.y += p < 0.48 ? e.vy : -e.vy * 0.4;
        if (e.x < 0) e.x = w;
        if (e.y > h) e.y = 0;
        if (e.y < 0) e.y = h;
        ctx.fillStyle = `rgba(245, 158, 11, ${e.alpha})`;
        ctx.fillRect(e.x, e.y, e.size * 1.4, e.size * 1.4);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [forcedScene, paused]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0B0C0F]"
    >
      {/* Layer 1: Tactical Shooter (Call of Duty aesthetic) */}
      <div
        ref={shooterLayerRef}
        className="absolute inset-0 will-change-transform transition-opacity duration-200"
      >
        <img
          src={HERO_SHOOTER_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-70"
        />
      </div>

      {/* Layer 2: Luxury Board Game Tabletop */}
      <div
        ref={boardLayerRef}
        className="absolute inset-0 opacity-0 will-change-transform transition-opacity duration-200"
      >
        <img
          src={BACKDROP_BOARD_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-65"
        />
      </div>

      {/* Layer 3: Cinema & Night Lounge */}
      <div
        ref={cinemaLayerRef}
        className="absolute inset-0 opacity-0 will-change-transform transition-opacity duration-200"
      >
        <img
          src={CINEMA_NOIR_IMAGE}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-55"
        />
      </div>

      {/* Live Procedural Atmospheric Overlay Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full opacity-85"
      />

      {/* Measured Contrast Scrim for WCAG AA readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0C0F]/55 via-[#0B0C0F]/72 to-[#0B0C0F]/90" />
    </div>
  );
};
