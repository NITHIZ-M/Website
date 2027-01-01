import React, { useEffect, useRef } from 'react';
import { drawRealisticKoi } from './koiRenderer';

interface JumpingKoi {
  active: boolean;
  startX: number;
  startY: number;
  dir: 1 | -1;
  t: number;
  duration: number;
  spanX: number;
  height: number;
  scale: number;
  splashedExit: boolean;
  splashedEntry: boolean;
}

interface Ripple {
  nx: number;
  ny: number;
  r: number;
  maxR: number;
  alpha: number;
  speed: number;
  white?: boolean;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface FallRibbon {
  nx: number;
  progress: number;
  speed: number;
  len: number;
  width: number;
  alpha: number;
}

interface MistPuff {
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface Firefly {
  bx: number;
  by: number;
  ax: number;
  ay: number;
  freqX: number;
  freqY: number;
  phase: number;
  blinkPhase: number;
  blinkSpeed: number;
  size: number;
}

interface Dragonfly {
  baseX: number;
  baseY: number;
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  wingPhase: number;
}

interface Petal {
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  tilt: number;
  vtilt: number;
  size: number;
  phase: number;
  landY: number;
}

interface KoiPondProps {
  theme: 'light' | 'dark';
}

/**
 * Frameless organic ink-splash Japanese pond supporting Bright Day & Moonlit Night themes:
 * - Zero always-swimming fish shadows — unobstructed calm water until tapped/pressed.
 * - Tap, click, or press Enter/Space to leap the upscaled realistic koi with a mirrored
 *   water reflection, splash droplets, and concentric ripples.
 * - Living atmospheric details: drifting sakura petals, waterfall plunge mist puffs,
 *   delicate lotus micro-ripples, sunlit day dragonflies, and soft night fireflies
 *   hovering gently near the glowing Yukimi-doro stone lantern.
 * - Pauses automatically when scrolled off-screen via IntersectionObserver.
 */
export const KoiPond: React.FC<KoiPondProps> = ({ theme }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<'light' | 'dark'>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 900;
    let H = 506;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let isVisible = false;
    let running = false;
    let lastTime = 0;
    let idleLotusTimer = 1.6;

    let ripples: Ripple[] = [];
    let drops: SplashDrop[] = [];

    const jumper: JumpingKoi = {
      active: false,
      startX: 0.52,
      startY: 0.79,
      dir: 1,
      t: 0,
      duration: 1.0,
      spanX: 0.14,
      height: 0.18,
      scale: 1.25,
      splashedExit: false,
      splashedEntry: false,
    };

    const fallRibbons: FallRibbon[] = Array.from({ length: 34 }, (_, i) => ({
      nx: 0.304 + (i / 33) * 0.074 + (Math.random() - 0.5) * 0.003,
      progress: Math.random(),
      speed: 0.85 + Math.random() * 0.65,
      len: 0.03 + Math.random() * 0.052,
      width: 0.65 + Math.random() * 1.65,
      alpha: 0.28 + Math.random() * 0.48,
    }));

    const spawnMist = (): MistPuff => ({
      nx: 0.31 + Math.random() * 0.068,
      ny: 0.585 + Math.random() * 0.02,
      vx: (Math.random() - 0.42) * 0.012,
      vy: -(0.008 + Math.random() * 0.011),
      r: 0.016 + Math.random() * 0.02,
      life: Math.random() * 2.2,
      maxLife: 2.2 + Math.random() * 1.8,
    });
    const mistPuffs: MistPuff[] = Array.from({ length: 7 }, () => spawnMist());

    const fireflies: Firefly[] = [
      { bx: 0.79, by: 0.56, ax: 0.028, ay: 0.024, freqX: 0.55, freqY: 0.72, phase: 0.2, blinkPhase: 0.0, blinkSpeed: 1.7, size: 2.1 },
      { bx: 0.88, by: 0.65, ax: 0.024, ay: 0.02, freqX: 0.48, freqY: 0.62, phase: 2.1, blinkPhase: 1.4, blinkSpeed: 1.4, size: 1.8 },
      { bx: 0.76, by: 0.69, ax: 0.034, ay: 0.022, freqX: 0.42, freqY: 0.54, phase: 4.0, blinkPhase: 2.8, blinkSpeed: 1.9, size: 1.9 },
      { bx: 0.85, by: 0.52, ax: 0.022, ay: 0.018, freqX: 0.6, freqY: 0.45, phase: 1.2, blinkPhase: 4.1, blinkSpeed: 1.5, size: 1.6 },
      { bx: 0.71, by: 0.63, ax: 0.028, ay: 0.026, freqX: 0.36, freqY: 0.58, phase: 3.3, blinkPhase: 5.0, blinkSpeed: 1.3, size: 1.7 },
    ];

    const dragonflies: Dragonfly[] = [
      { baseX: 0.54, baseY: 0.67, rx: 0.14, ry: 0.045, speed: 0.42, phase: 0.0, wingPhase: 0 },
      { baseX: 0.28, baseY: 0.76, rx: 0.08, ry: 0.032, speed: 0.52, phase: 2.6, wingPhase: 1.7 },
    ];

    const spawnPetal = (randomY = false): Petal => ({
      nx: Math.random() < 0.6 ? 0.06 + Math.random() * 0.36 : 0.54 + Math.random() * 0.24,
      ny: randomY ? 0.12 + Math.random() * 0.64 : 0.08 + Math.random() * 0.14,
      vx: 0.014 + Math.random() * 0.016,
      vy: 0.02 + Math.random() * 0.018,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 2.0,
      tilt: Math.random() * Math.PI * 2,
      vtilt: 1.6 + Math.random() * 2.0,
      size: 2.2 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
      landY: 0.66 + Math.random() * 0.24,
    });
    const petals: Petal[] = Array.from({ length: 13 }, () => spawnPetal(true));

    const spawnSplash = (nx: number, ny: number, strength = 1) => {
      const sc = W / 950;
      ripples.push({ nx, ny, r: 2, maxR: 60 * sc * strength, alpha: 0.52, speed: 36 * sc });
      ripples.push({ nx, ny, r: 0.5, maxR: 38 * sc * strength, alpha: 0.42, speed: 24 * sc, white: true });
      const count = Math.round(14 * strength);
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * (0.14 + Math.random() * 0.72);
        const spd = (62 + Math.random() * 112) * sc * strength;
        drops.push({
          x: nx * W + (Math.random() - 0.5) * 18 * sc,
          y: ny * H,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: (1.1 + Math.random() * 1.9) * sc,
          life: 0,
          maxLife: 0.38 + Math.random() * 0.3,
        });
      }
    };

    const launchJump = (atX: number, atY: number) => {
      if (jumper.active) return;
      const sx = Math.max(0.4, Math.min(0.68, atX));
      const sy = Math.max(0.7, Math.min(0.88, atY));
      const dir: 1 | -1 = sx > 0.56 ? -1 : sx < 0.46 ? 1 : Math.random() < 0.5 ? 1 : -1;
      const depth = (sy - 0.64) / 0.3;

      jumper.active = true;
      jumper.startX = sx;
      jumper.startY = sy;
      jumper.dir = dir;
      jumper.t = 0;
      jumper.duration = 0.98;
      jumper.spanX = 0.14;
      jumper.height = 0.15 + depth * 0.045;
      jumper.scale = 1.0 + depth * 0.44;
      jumper.splashedExit = false;
      jumper.splashedEntry = false;
    };

    const drawWaterfall = (dt: number, time: number, isDark: boolean) => {
      const topY = 0.388 * H;
      const botY = 0.592 * H;
      const spanH = botY - topY;
      const sc = W / 1100;

      ctx.save();
      ctx.lineCap = 'round';
      for (const r of fallRibbons) {
        r.progress = (r.progress + r.speed * dt) % 1;
        const p0 = r.progress;
        const p1 = Math.min(1, p0 + r.len / Math.max(0.1, spanH / H));
        const spread = (r.nx - 0.341) * 0.18;
        ctx.beginPath();
        ctx.moveTo((r.nx + spread * p0 * p0) * W, topY + p0 * spanH);
        ctx.lineTo((r.nx + spread * p1 * p1) * W, topY + p1 * spanH);
        ctx.strokeStyle = isDark
          ? `rgba(226, 206, 146, ${(r.alpha * 0.42 * Math.sin(p0 * Math.PI)).toFixed(3)})`
          : `rgba(244, 251, 255, ${(r.alpha * Math.sin(p0 * Math.PI)).toFixed(3)})`;
        ctx.lineWidth = r.width * sc;
        ctx.stroke();
      }

      const wt = (time * 0.52) % 1;
      for (let k = 0; k < 2; k++) {
        const p = (wt + k * 0.5) % 1;
        const rx = (0.02 + p * 0.072) * W;
        ctx.beginPath();
        ctx.ellipse(0.342 * W, 0.598 * H, rx, rx * 0.16, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(232, 212, 152, ${(0.24 * (1 - p)).toFixed(3)})`
          : `rgba(255, 255, 255, ${(0.5 * (1 - p)).toFixed(3)})`;
        ctx.lineWidth = (1.2 - p * 0.4) * sc;
        ctx.stroke();
      }

      // Soft rising atmospheric mist puffs from the waterfall plunge base
      for (let i = 0; i < mistPuffs.length; i++) {
        const m = mistPuffs[i];
        m.life += dt;
        m.nx += m.vx * dt;
        m.ny += m.vy * dt;
        if (m.life >= m.maxLife) {
          mistPuffs[i] = spawnMist();
          mistPuffs[i].life = 0;
          continue;
        }
        const env = Math.sin((m.life / m.maxLife) * Math.PI);
        const rad = m.r * W * (0.9 + (m.life / m.maxLife) * 0.55);
        const mg = ctx.createRadialGradient(m.nx * W, m.ny * H, 1, m.nx * W, m.ny * H, rad);
        if (isDark) {
          mg.addColorStop(0, `rgba(228, 210, 152, ${(0.065 * env).toFixed(3)})`);
          mg.addColorStop(1, 'rgba(228, 210, 152, 0)');
        } else {
          mg.addColorStop(0, `rgba(244, 250, 255, ${(0.16 * env).toFixed(3)})`);
          mg.addColorStop(1, 'rgba(244, 250, 255, 0)');
        }
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(m.nx * W, m.ny * H, rad * 1.3, rad * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawGlows = (time: number, isDark: boolean) => {
      const flicker = 0.85 + 0.1 * Math.sin(time * 2.5) + 0.05 * Math.sin(time * 5.8);
      const sc = W / 1050;

      // Yukimi-doro stone lantern firebox glow (ONLY strong glowing area in dark mode!)
      const lRad = (isDark ? 36 : 28) * sc;
      const g = ctx.createRadialGradient(0.84 * W, 0.598 * H, 1, 0.84 * W, 0.598 * H, lRad);
      g.addColorStop(0, `rgba(255, 224, 146, ${((isDark ? 0.62 : 0.85) * flicker).toFixed(2)})`);
      g.addColorStop(0.4, `rgba(246, 178, 76, ${((isDark ? 0.28 : 0.36) * flicker).toFixed(2)})`);
      g.addColorStop(1, 'rgba(246, 178, 76, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0.84 * W, 0.598 * H, lRad, 0, Math.PI * 2);
      ctx.fill();

      // Subtle warm reflection strictly beneath the stone lantern on the water
      const rRad = (isDark ? 34 : 26) * sc;
      const rg = ctx.createRadialGradient(0.84 * W, 0.785 * H, 1, 0.84 * W, 0.785 * H, rRad);
      rg.addColorStop(0, `rgba(255, 206, 114, ${((isDark ? 0.36 : 0.42) * flicker).toFixed(2)})`);
      rg.addColorStop(1, 'rgba(255, 206, 114, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(0.84 * W, 0.785 * H, rRad * 1.05, rRad * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();

      if (!isDark) {
        const waterPulse = 0.5 + 0.5 * Math.sin(time * 1.15);
        const wg = ctx.createRadialGradient(0.342 * W, 0.6 * H, 4, 0.342 * W, 0.6 * H, 70 * sc);
        wg.addColorStop(0, `rgba(220, 244, 255, ${(0.28 + waterPulse * 0.14).toFixed(2)})`);
        wg.addColorStop(1, 'rgba(200, 232, 255, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.ellipse(0.342 * W, 0.6 * H, 82 * sc, 25 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          const ny = 0.65 + (i / 14) * 0.28;
          const sway = Math.sin(time * (0.65 + (i % 3) * 0.18) + i * 1.9) * 0.016;
          const nx = 0.38 + ((i * 0.29) % 0.42) + sway;
          const span = (0.02 + (ny - 0.64) * 0.08) * W;
          ctx.beginPath();
          ctx.moveTo(nx * W - span * 0.5, ny * H);
          ctx.lineTo(nx * W + span * 0.5, ny * H);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(0.22 + 0.14 * Math.sin(time * 1.6 + i)).toFixed(2)})`;
          ctx.lineWidth = (0.8 + (ny - 0.64) * 1.6) * sc;
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Very dim warm pale-yellow moonlight gently breathing on the waterfall & plunge
        const moonPulse = 0.78 + 0.22 * Math.sin(time * 0.9);
        const mf = ctx.createRadialGradient(0.342 * W, 0.505 * H, 2, 0.342 * W, 0.505 * H, 58 * sc);
        mf.addColorStop(0, `rgba(240, 220, 152, ${(0.14 * moonPulse).toFixed(3)})`);
        mf.addColorStop(1, 'rgba(240, 220, 152, 0)');
        ctx.fillStyle = mf;
        ctx.beginPath();
        ctx.ellipse(0.342 * W, 0.505 * H, 52 * sc, 72 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        const mp = ctx.createRadialGradient(0.344 * W, 0.605 * H, 2, 0.344 * W, 0.605 * H, 54 * sc);
        mp.addColorStop(0, `rgba(238, 218, 148, ${(0.13 * moonPulse).toFixed(3)})`);
        mp.addColorStop(1, 'rgba(238, 218, 148, 0)');
        ctx.fillStyle = mp;
        ctx.beginPath();
        ctx.ellipse(0.344 * W, 0.605 * H, 62 * sc, 20 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tiny warm-amber ripples strictly inside the stone lantern reflection zone
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const ny = 0.725 + i * 0.036;
          const sway = Math.sin(time * 1.4 + i * 1.7) * 0.005;
          const span = (0.026 - i * 0.002) * W;
          ctx.beginPath();
          ctx.moveTo((0.84 + sway) * W - span * 0.5, ny * H);
          ctx.lineTo((0.84 + sway) * W + span * 0.5, ny * H);
          ctx.strokeStyle = `rgba(255, 210, 122, ${((0.2 + 0.08 * Math.sin(time * 2.1 + i)) * flicker).toFixed(2)})`;
          ctx.lineWidth = 0.9 * sc;
          ctx.stroke();
        }
        ctx.restore();

        // Soft drifting warm golden fireflies near the stone lantern & mossy reeds
        for (const f of fireflies) {
          const fx = (f.bx + Math.sin(time * f.freqX + f.phase) * f.ax) * W;
          const fy = (f.by + Math.cos(time * f.freqY + f.phase * 1.3) * f.ay) * H;
          const glow = Math.pow(0.5 + 0.5 * Math.sin(time * f.blinkSpeed + f.blinkPhase), 2.2);
          if (glow < 0.08) continue;
          const rad = f.size * 5.2 * sc;
          const fg = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, rad);
          fg.addColorStop(0, `rgba(255, 232, 148, ${(0.78 * glow).toFixed(3)})`);
          fg.addColorStop(0.45, `rgba(248, 198, 92, ${(0.28 * glow).toFixed(3)})`);
          fg.addColorStop(1, 'rgba(248, 198, 92, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(fx, fy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawDragonflies = (time: number, sc: number) => {
      for (const d of dragonflies) {
        const ang = time * d.speed + d.phase;
        const x = (d.baseX + Math.cos(ang) * d.rx) * W;
        const y = (d.baseY + Math.sin(ang * 2) * d.ry * 0.55) * H;
        const vx = -Math.sin(ang) * d.rx;
        const vy = Math.cos(ang * 2) * d.ry * 1.1;
        const rot = Math.atan2(vy, vx);
        const flap = Math.sin(time * 36 + d.wingPhase);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.72;

        // Translucent shimmering wings
        ctx.fillStyle = 'rgba(235, 246, 255, 0.62)';
        ctx.strokeStyle = 'rgba(38, 42, 46, 0.35)';
        ctx.lineWidth = 0.45;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(-1 * sc, side * (4.4 + flap * 1.1) * sc, 2.2 * sc, 4.8 * sc, side * 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(-3.6 * sc, side * (3.5 - flap * 0.8) * sc, 1.8 * sc, 3.8 * sc, side * 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Slender ink-and-jade abdomen
        ctx.strokeStyle = '#2e585a';
        ctx.lineWidth = 1.45 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-10 * sc, 0);
        ctx.lineTo(2.2 * sc, 0);
        ctx.stroke();

        // Delicate head dot
        ctx.fillStyle = '#1f2326';
        ctx.beginPath();
        ctx.arc(2.6 * sc, 0, 1.2 * sc, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    };

    const loop = (now: number) => {
      if (!isVisible) {
        running = false;
        return;
      }
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      const time = now / 1000;
      const sc = W / 950;
      const isDark = themeRef.current === 'dark';

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      drawWaterfall(dt, time, isDark);
      drawGlows(time, isDark);

      // Periodic calm micro-ripples around the foreground & right lotus pads
      idleLotusTimer -= dt;
      if (idleLotusTimer <= 0 && ripples.length < 22) {
        idleLotusTimer = 2.6 + Math.random() * 2.4;
        const pick = Math.random() < 0.52 ? { nx: 0.25, ny: 0.86 } : { nx: 0.7, ny: 0.73 };
        ripples.push({
          nx: pick.nx + (Math.random() - 0.5) * 0.04,
          ny: pick.ny + (Math.random() - 0.5) * 0.02,
          r: 3 * sc,
          maxR: (22 + Math.random() * 14) * sc,
          alpha: isDark ? 0.14 : 0.22,
          speed: 9 * sc,
        });
      }

      // Tap-triggered ONLY realistic leaping koi arcing gracefully out of the pond
      if (jumper.active) {
        jumper.t += dt / jumper.duration;
        if (!jumper.splashedExit && jumper.t >= 0.03) {
          jumper.splashedExit = true;
          spawnSplash(jumper.startX, jumper.startY, 0.95);
        }
        if (jumper.t >= 1) {
          if (!jumper.splashedEntry) {
            jumper.splashedEntry = true;
            spawnSplash(jumper.startX + jumper.dir * jumper.spanX, jumper.startY, 1.2);
          }
          jumper.active = false;
        } else {
          const p = jumper.t;
          const jx = jumper.startX + jumper.dir * jumper.spanX * p;
          const arc = 4 * p * (1 - p);
          const jy = jumper.startY - jumper.height * arc;
          const vx = jumper.dir * jumper.spanX * W;
          const vy = -(4 - 8 * p) * jumper.height * H;
          const pitch = Math.atan2(vy, Math.abs(vx)) * 0.78 * jumper.dir;
          const apexFlex = Math.sin(p * Math.PI) * 0.24;
          const vis = Math.min(1, Math.min(p * 6.5, (1 - p) * 6.5));

          // Grounded soft shadow/reflection directly on the water surface below the jump arc!
          ctx.save();
          const shadowScale = 1.0 - arc * 0.35;
          const shadowAlpha = (isDark ? 0.32 : 0.24) * vis * (1.0 - arc * 0.42);
          ctx.fillStyle = isDark
            ? `rgba(12, 13, 16, ${shadowAlpha.toFixed(3)})`
            : `rgba(22, 34, 42, ${shadowAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(
            jx * W,
            jumper.startY * H + 4 * sc,
            40 * jumper.scale * sc * shadowScale,
            7.5 * jumper.scale * sc * shadowScale,
            0,
            0,
            Math.PI * 2,
          );
          ctx.fill();
          ctx.restore();

          drawRealisticKoi(ctx, {
            x: jx * W,
            y: jy * H,
            size: 56 * jumper.scale * sc,
            rotation: pitch,
            facing: jumper.dir,
            alpha: 0.98 * vis,
            tailWag: Math.sin(p * Math.PI * 5) * 0.28 + apexFlex,
            finWave: Math.sin(p * Math.PI * 4) * 0.45,
            detailed: true,
          });
        }
      }

      // Perspective expanding ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += rp.speed * dt;
        const life = rp.r / rp.maxR;
        if (life >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.ellipse(rp.nx * W, rp.ny * H, rp.r, rp.r * 0.24, 0, 0, Math.PI * 2);
        ctx.strokeStyle =
          isDark || rp.white
            ? `rgba(228, 224, 212, ${(rp.alpha * (1 - life)).toFixed(3)})`
            : `rgba(28, 27, 25, ${(rp.alpha * (1 - life)).toFixed(3)})`;
        ctx.lineWidth = 0.85 * sc;
        ctx.stroke();
      }

      // Splash droplets from leaping koi
      for (let i = drops.length - 1; i >= 0; i--) {
        const dr = drops[i];
        dr.life += dt;
        if (dr.life >= dr.maxLife) {
          drops.splice(i, 1);
          continue;
        }
        dr.vy += 300 * sc * dt;
        dr.x += dr.vx * dt;
        dr.y += dr.vy * dt;
        const a = 1 - dr.life / dr.maxLife;
        ctx.beginPath();
        ctx.arc(dr.x, dr.y, dr.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(232, 228, 216, ${(0.88 * a).toFixed(2)})`
          : `rgba(255, 255, 255, ${(0.9 * a).toFixed(2)})`;
        ctx.fill();
        ctx.strokeStyle = isDark
          ? `rgba(120, 118, 112, ${(0.45 * a).toFixed(2)})`
          : `rgba(30, 29, 27, ${(0.42 * a).toFixed(2)})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Drifting sakura-pink-tipped petals
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.nx += (p.vx + Math.sin(time * 1.1 + p.phase) * 0.009) * dt;
        p.ny += p.vy * dt;
        p.rot += p.vrot * dt;
        p.tilt += p.vtilt * dt;
        if (p.ny >= p.landY) {
          if (ripples.length < 24) {
            ripples.push({ nx: p.nx, ny: p.ny, r: 1.5, maxR: 18 * sc, alpha: 0.24, speed: 12 * sc });
          }
          petals[i] = spawnPetal(false);
          continue;
        }
        const sz = p.size * sc;
        ctx.save();
        ctx.translate(p.nx * W, p.ny * H);
        ctx.rotate(p.rot);
        ctx.scale(Math.max(0.22, Math.abs(Math.cos(p.tilt))), 1);
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 1.4, sz * 0.76, 0, 0, Math.PI * 2);
        const pg = ctx.createLinearGradient(-sz * 1.3, 0, sz * 1.3, 0);
        if (isDark) {
          pg.addColorStop(0, 'rgba(130, 132, 136, 0.52)');
          pg.addColorStop(1, 'rgba(156, 122, 134, 0.48)');
        } else {
          pg.addColorStop(0, 'rgba(255, 253, 252, 0.94)');
          pg.addColorStop(0.62, 'rgba(254, 244, 247, 0.9)');
          pg.addColorStop(1, 'rgba(235, 148, 178, 0.9)');
        }
        ctx.fillStyle = pg;
        ctx.fill();
        ctx.strokeStyle = isDark ? 'rgba(180, 196, 224, 0.28)' : 'rgba(42, 34, 36, 0.32)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
        ctx.restore();
      }

      // Delicate sunlit dragonflies swooping gently in Day mode only
      if (!isDark) {
        drawDragonflies(time, sc);
      }

      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (running || !isVisible) return;
      running = true;
      lastTime = 0;
      rafId = window.requestAnimationFrame(loop);
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width));
      H = Math.max(180, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
    };

    const handlePointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      if (ny >= 0.6 && ny <= 0.96) {
        spawnSplash(nx, ny, 0.85);
        launchJump(nx, ny);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const rx = 0.45 + Math.random() * 0.18;
        const ry = 0.74 + Math.random() * 0.12;
        spawnSplash(rx, ry, 0.9);
        launchJump(rx, ry);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('keydown', handleKeyDown);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
      },
      { threshold: 0.05 },
    );
    observer.observe(wrap);

    return () => {
      isVisible = false;
      running = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('keydown', handleKeyDown);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="pond-splash-mask relative w-full aspect-[16/9] select-none">
      {/* Bright Day Ink Pond */}
      <img
        src="./assets/ink-pond-scene.webp"
        alt="Bright Japanese ink garden pond with sakura trees, lotus, waterfall, and Yukimi-doro lantern"
        width={2240}
        height={1260}
        decoding="async"
        draggable={false}
        className={`absolute inset-0 block w-full h-full object-fill transition-opacity duration-500 ${
          theme === 'dark' ? 'opacity-0' : 'opacity-100'
        }`}
      />
      {/* Dusk Charcoal Night Pond with dim pale-yellow moonlight & Yukimi-doro stone lantern glow */}
      <img
        src="./assets/ink-pond-night.webp"
        alt="Night view of the Japanese garden pond with dim yellow moonlight on the waterfall and trees and a warm glowing stone lantern"
        width={2240}
        height={1260}
        decoding="async"
        draggable={false}
        className={`absolute inset-0 block w-full h-full object-fill transition-opacity duration-500 ${
          theme === 'dark' ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="button"
        className="absolute inset-0 block w-full h-full cursor-pointer focus:outline-none"
        aria-label="Interactive Japanese ink pond. Tap the water or press Enter to make a koi leap out."
      />
    </div>
  );
};
