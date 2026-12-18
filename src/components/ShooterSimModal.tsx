import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Crosshair, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { CatalogItem } from '../data/catalog';
import { playHitSound, playShotSound, playVictoryFanfare } from '../utils/sound';

interface ShooterSimModalProps {
  game: CatalogItem | null;
  onClose: () => void;
  onUnlockReward: (score: number, platform: 'PC' | 'PS5') => void;
}

type SimState = 'title' | 'playing' | 'paused' | 'gameover';

interface Target {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  kind: 'drone' | 'armored' | 'recon';
  hp: number;
  maxHp: number;
  flashTimer: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const TOTAL_SIM_SECONDS = 15 * 60; // 15 minutes
const REWARD_SCORE_THRESHOLD = 300;

export const ShooterSimModal: React.FC<ShooterSimModalProps> = ({
  game,
  onClose,
  onUnlockReward,
}) => {
  const [simState, setSimState] = useState<SimState>('title');
  const [platform, setPlatform] = useState<'PC' | 'PS5'>('PC');
  const [muted, setMuted] = useState(false);
  const [hudStats, setHudStats] = useState({
    score: 0,
    hits: 0,
    ammo: 12,
    secondsLeft: TOTAL_SIM_SECONDS,
    rewardUnlocked: false,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    simState: SimState;
    score: number;
    hits: number;
    ammo: number;
    reloading: number;
    secondsLeft: number;
    targets: Target[];
    nextId: number;
    pointerX: number;
    pointerY: number;
    shakeTrauma: number;
    hitstop: number;
    rewardSent: boolean;
    particles: Particle[];
  }>({
    simState: 'title',
    score: 0,
    hits: 0,
    ammo: 12,
    reloading: 0,
    secondsLeft: TOTAL_SIM_SECONDS,
    targets: [],
    nextId: 1,
    pointerX: 400,
    pointerY: 220,
    shakeTrauma: 0,
    hitstop: 0,
    rewardSent: false,
    particles: Array.from({ length: 80 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      color: '#F59E0B',
    })),
  });

  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const platformRef = useRef(platform);
  platformRef.current = platform;

  useEffect(() => {
    document.body.dataset.state = simState;
    return () => {
      delete document.body.dataset.state;
    };
  }, [simState]);

  const spawnTarget = useCallback((w: number, h: number): Target => {
    const id = stateRef.current.nextId++;
    const roll = id % 3;
    const kind: Target['kind'] =
      roll === 0 ? 'drone' : roll === 1 ? 'recon' : 'armored';
    const radius = kind === 'drone' ? 20 : kind === 'recon' ? 26 : 32;
    const speed = kind === 'drone' ? 145 : kind === 'recon' ? 95 : 55;
    const angle = (id * 1.3) % (Math.PI * 2);
    return {
      id,
      x: 70 + ((id * 137) % Math.max(120, w - 140)),
      y: 75 + ((id * 89) % Math.max(120, h - 150)),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      kind,
      hp: kind === 'armored' ? 2 : 1,
      maxHp: kind === 'armored' ? 2 : 1,
      flashTimer: 0,
    };
  }, []);

  const startSimulation = useCallback(() => {
    const canvas = canvasRef.current;
    const w = canvas?.width || 800;
    const h = canvas?.height || 440;
    const s = stateRef.current;
    s.simState = 'playing';
    s.score = 0;
    s.hits = 0;
    s.ammo = 12;
    s.reloading = 0;
    s.secondsLeft = TOTAL_SIM_SECONDS;
    s.targets = [spawnTarget(w, h), spawnTarget(w, h), spawnTarget(w, h), spawnTarget(w, h)];
    s.shakeTrauma = 0;
    s.hitstop = 0;
    s.rewardSent = false;
    setSimState('playing');
    setHudStats({
      score: 0,
      hits: 0,
      ammo: 12,
      secondsLeft: TOTAL_SIM_SECONDS,
      rewardUnlocked: false,
    });
  }, [spawnTarget]);

  const reloadWeapon = useCallback(() => {
    const s = stateRef.current;
    if (s.simState !== 'playing' || s.reloading > 0 || s.ammo === 12) return;
    s.reloading = 0.65;
  }, []);

  const fireAt = useCallback(
    (clientX: number, clientY: number) => {
      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!canvas || s.simState !== 'playing' || s.reloading > 0) return;

      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;
      s.pointerX = x;
      s.pointerY = y;

      if (s.ammo <= 0) {
        s.reloading = 0.65;
        return;
      }

      s.ammo -= 1;
      s.shakeTrauma = Math.min(1, s.shakeTrauma + 0.28);
      playShotSound(mutedRef.current);

      const assistBonus = platformRef.current === 'PS5' ? 8 : 0;
      let hitTarget: Target | null = null;
      for (let i = s.targets.length - 1; i >= 0; i--) {
        const t = s.targets[i];
        const dist = Math.hypot(x - t.x, y - t.y);
        if (dist <= t.radius + assistBonus) {
          hitTarget = t;
          break;
        }
      }

      if (hitTarget) {
        hitTarget.hp -= 1;
        hitTarget.flashTimer = 0.08;
        s.hitstop = 0.035;
        playHitSound(mutedRef.current);

        // Emit pooled burst particles
        let emitted = 0;
        for (const p of s.particles) {
          if (!p.active) {
            const ang = (emitted / 14) * Math.PI * 2 + Math.random() * 0.4;
            const spd = 70 + Math.random() * 140;
            p.active = true;
            p.x = hitTarget.x;
            p.y = hitTarget.y;
            p.vx = Math.cos(ang) * spd;
            p.vy = Math.sin(ang) * spd;
            p.life = 0.35;
            p.color = hitTarget.hp <= 0 ? '#F59E0B' : '#F4F4F5';
            emitted++;
            if (emitted >= 14) break;
          }
        }

        if (hitTarget.hp <= 0) {
          const pts =
            hitTarget.kind === 'drone' ? 120 : hitTarget.kind === 'armored' ? 160 : 100;
          s.score += pts;
          s.hits += 1;
          s.targets = s.targets.filter((t) => t.id !== hitTarget!.id);
          s.targets.push(spawnTarget(canvas.width, canvas.height));

          if (!s.rewardSent && s.score >= REWARD_SCORE_THRESHOLD) {
            s.rewardSent = true;
            playVictoryFanfare(mutedRef.current);
            onUnlockReward(s.score, platformRef.current);
          }
        }
      }

      if (s.ammo === 0) {
        s.reloading = 0.65;
      }

      setHudStats({
        score: s.score,
        hits: s.hits,
        ammo: s.ammo,
        secondsLeft: Math.ceil(s.secondsLeft),
        rewardUnlocked: s.rewardSent,
      });
    },
    [onUnlockReward, spawnTarget]
  );

  // Keyboard shortcuts
  useEffect(() => {
    if (!game) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        setSimState((prev) => {
          const next = prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev;
          stateRef.current.simState = next;
          return next;
        });
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        stateRef.current.simState === 'title'
      ) {
        e.preventDefault();
        startSimulation();
      } else if (e.key.toLowerCase() === 'r') {
        reloadWeapon();
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [game, reloadWeapon, startSimulation]);

  // Main Canvas2D Loop (runs rAF only while simState === 'playing' to avoid idle CPU burn)
  useEffect(() => {
    if (!game) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderScene = () => {
      const s = stateRef.current;
      const w = canvas.width;
      const h = canvas.height;
      ctx.save();
      const shake = s.shakeTrauma * s.shakeTrauma * 9;
      if (shake > 0.2) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      ctx.fillStyle = '#0D1016';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 0; gy <= h; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      for (const t of s.targets) {
        ctx.save();
        ctx.translate(t.x, t.y);
        const flash = t.flashTimer > 0;
        ctx.fillStyle = flash
          ? '#FFFFFF'
          : t.kind === 'armored'
          ? '#3F3F46'
          : t.kind === 'drone'
          ? '#B45309'
          : '#27272A';
        ctx.strokeStyle = t.kind === 'drone' ? '#FBBF24' : '#F59E0B';
        ctx.lineWidth = 2.5;

        ctx.beginPath();
        ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, t.radius * 0.45, 0, Math.PI * 2);
        ctx.strokeStyle = flash ? '#F59E0B' : '#F4F4F5';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const p of s.particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / 0.35);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;

      if (s.simState === 'playing') {
        const cx = s.pointerX;
        const cy = s.pointerY;
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        ctx.arc(cx, cy, 13, 0, Math.PI * 2);
        ctx.moveTo(cx - 20, cy);
        ctx.lineTo(cx - 7, cy);
        ctx.moveTo(cx + 7, cy);
        ctx.lineTo(cx + 20, cy);
        ctx.moveTo(cx, cy - 20);
        ctx.lineTo(cx, cy - 7);
        ctx.moveTo(cx, cy + 7);
        ctx.lineTo(cx, cy + 20);
        ctx.stroke();
      }

      ctx.restore();
    };

    renderScene();
    if (simState !== 'playing') return;

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const frame = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      const s = stateRef.current;

      if (s.simState === 'playing') {
        s.secondsLeft = Math.max(0, s.secondsLeft - dt);
        if (s.secondsLeft <= 0) {
          s.simState = 'gameover';
          setSimState('gameover');
        }

        if (s.reloading > 0) {
          s.reloading -= dt;
          if (s.reloading <= 0) {
            s.reloading = 0;
            s.ammo = 12;
          }
        }

        if (s.hitstop > 0) {
          s.hitstop -= dt;
        } else {
          for (const t of s.targets) {
            t.x += t.vx * dt;
            t.y += t.vy * dt;
            if (t.x < t.radius + 20 || t.x > canvas.width - t.radius - 20) t.vx *= -1;
            if (t.y < t.radius + 54 || t.y > canvas.height - t.radius - 24) t.vy *= -1;
            if (t.flashTimer > 0) t.flashTimer -= dt;
          }
        }

        for (const p of s.particles) {
          if (!p.active) continue;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) p.active = false;
        }

        s.shakeTrauma = Math.max(0, s.shakeTrauma - dt * 2.4);

        hudSyncAccum += dt;
        if (hudSyncAccum >= 0.25) {
          hudSyncAccum = 0;
          setHudStats({
            score: s.score,
            hits: s.hits,
            ammo: s.ammo,
            secondsLeft: Math.ceil(s.secondsLeft),
            rewardUnlocked: s.rewardSent,
          });
        }
      }

      renderScene();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [game, simState]);

  if (!game) return null;

  const mins = Math.floor(hudStats.secondsLeft / 60);
  const secs = hudStats.secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sim-title"
    >
      <div className="relative w-full max-w-4xl overflow-hidden rounded-xl border border-zinc-800 bg-[#0D1016] shadow-2xl">
        {/* Top Perimeter HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-[#121419] px-4 py-3">
          <div>
            <p className="text-[11px] font-medium text-amber-400">
              Simulación Gratuita 15 Minutos · {platform}
            </p>
            <h3 id="sim-title" className="font-display text-xl font-bold text-zinc-50">
              {game.title}
            </h3>
          </div>

          <div className="flex items-center gap-5 font-mono-tabular text-sm">
            <div>
              <span className="text-[11px] text-zinc-400">Tiempo </span>
              <span className="font-semibold text-zinc-100">{formattedTime}</span>
            </div>
            <div>
              <span className="text-[11px] text-zinc-400">Puntos </span>
              <span className="font-semibold text-amber-400">{hudStats.score}</span>
            </div>
            <div>
              <span className="text-[11px] text-zinc-400">Munición </span>
              <span className="font-semibold text-zinc-100">{hudStats.ammo}/12</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={reloadWeapon}
              title="Recargar [R]"
              aria-label="Recargar arma"
              className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-amber-500 hover:text-amber-300 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              title="Silenciar [M]"
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
              className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-amber-500 hover:text-amber-300 cursor-pointer"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            {simState === 'playing' && (
              <button
                type="button"
                onClick={() => {
                  stateRef.current.simState = 'paused';
                  setSimState('paused');
                }}
                title="Pausar [Esc]"
                aria-label="Pausar simulación"
                className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-amber-500 hover:text-amber-300 cursor-pointer"
              >
                <Pause className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar simulación"
              className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-red-500 hover:text-red-300 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Canvas Arena */}
        <div className="relative aspect-[16/9] w-full bg-[#0D1016]">
          <canvas
            ref={canvasRef}
            width={800}
            height={450}
            data-testid="shooter-sim-canvas"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              stateRef.current.pointerX =
                ((e.clientX - rect.left) * e.currentTarget.width) /
                Math.max(1, rect.width);
              stateRef.current.pointerY =
                ((e.clientY - rect.top) * e.currentTarget.height) /
                Math.max(1, rect.height);
            }}
            onMouseDown={(e) => fireAt(e.clientX, e.clientY)}
            className="h-full w-full cursor-crosshair block"
          />

          {hudStats.rewardUnlocked && simState === 'playing' && (
            <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-emerald-500/40 bg-[#0B0C0F]/90 px-3 py-1.5 text-xs font-medium text-emerald-300">
              Código desbloqueado: SIM15-VANGUARD-25 + Comida gratis en tienda
            </div>
          )}

          {/* Title / Briefing Overlay */}
          {simState === 'title' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0C0F]/88 p-6 text-center">
              <Crosshair className="h-10 w-10 text-amber-400" aria-hidden="true" />
              <h4 className="mt-3 font-display text-3xl font-bold text-zinc-50">
                Campo de Pruebas Táctico · 15 Minutos
              </h4>
              <p className="mt-2 max-w-md text-sm text-zinc-300">
                Alcanza 300 puntos para desbloquear tu código de descuento del 25% y menú gratis al probarlo en tienda física.
              </p>

              <div className="mt-4 flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#121419] p-1">
                <button
                  type="button"
                  onClick={() => setPlatform('PC')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    platform === 'PC'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  Modo PC (Precisión)
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('PS5')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    platform === 'PS5'
                      ? 'bg-amber-500 text-zinc-950'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  Modo PS5 (Asistencia Aim)
                </button>
              </div>

              <button
                type="button"
                data-start="true"
                onClick={startSimulation}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 hover:bg-amber-400 transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Iniciar Simulación
              </button>
              <p className="mt-4 text-xs text-zinc-500">
                Clic Disparar · R Recargar · Esc Pausa · M Sonido
              </p>
            </div>
          )}

          {/* Paused / Gameover Overlay */}
          {(simState === 'paused' || simState === 'gameover') && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0C0F]/90 p-6 text-center">
              <h4 className="font-display text-3xl font-bold text-zinc-50">
                {simState === 'paused' ? 'Simulación en Pausa' : 'Tiempo Completado'}
              </h4>
              <p className="mt-2 font-mono-tabular text-sm text-zinc-300">
                Puntuación: {hudStats.score} pts · Aciertos: {hudStats.hits}
              </p>
              <div className="mt-6 flex items-center gap-3">
                {simState === 'paused' && (
                  <button
                    type="button"
                    onClick={() => {
                      stateRef.current.simState = 'playing';
                      setSimState('playing');
                    }}
                    className="rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400 cursor-pointer"
                  >
                    Continuar
                  </button>
                )}
                <button
                  type="button"
                  onClick={startSimulation}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-100 hover:border-amber-500 cursor-pointer"
                >
                  Reiniciar 15:00
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-300 hover:text-zinc-100 cursor-pointer"
                >
                  Salir
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
