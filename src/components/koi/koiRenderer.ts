/**
 * LOCKED REALISTIC KOI FISH RENDERER MODULE
 * Anatomically structured 3/4 side-perspective Japanese koi with:
 * - Complete fin set: forked caudal tail, arched dorsal, paired pectorals (near + far),
 *   pelvic (ventral), and anal fins — each with delicate branching ink rays.
 * - Head & sensory organs: double-layered gill operculum with recess shadow,
 *   snout nostril (nares), layered eye (iris sheen + pupil + dual catchlights),
 *   sub-terminal mouth contour, and two paired curved barbels (whiskers).
 * - Surface texture: curved overlapping carp scale mesh + continuous dotted lateral line.
 * - Delicate watercolor-ink tipped color accents (vermilion-orange/rose-amber tips
 *   over luminous pearl-white body & jet-black sumi markings).
 */

export interface KoiDrawOptions {
  x: number;
  y: number;
  size: number;
  rotation: number;
  facing: number;
  alpha: number;
  tailWag: number;
  finWave: number;
  /** True for crisp leaping hero koi; false for quiet submerged silhouette */
  detailed: boolean;
}

/** Draw branching ink rays inside translucent fin membranes */
function drawBranchingRays(
  ctx: CanvasRenderingContext2D,
  rays: [number, number, number, number][],
  color: string,
  width: number,
  fork = true,
) {
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of rays) {
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    if (fork) {
      const mx = x0 + (x1 - x0) * 0.65;
      const my = y0 + (y1 - y0) * 0.65;
      const dx = (x1 - x0) * 0.35;
      const dy = (y1 - y0) * 0.35;
      const px = -dy * 0.14;
      const py = dx * 0.14;
      ctx.moveTo(mx, my);
      ctx.lineTo(x1 + px, y1 + py);
      ctx.moveTo(mx, my);
      ctx.lineTo(x1 - px, y1 - py);
    }
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** Curvature-following staggered overlapping carp scale texture */
function drawCurvedScales(ctx: CanvasRenderingContext2D, sz: number) {
  ctx.save();
  const cols = 11;
  const rows = 5;
  for (let c = 0; c < cols; c++) {
    const t = c / (cols - 1); // 0 rear peduncle -> 1 behind gill
    const x = -sz * 0.48 + t * sz * 0.72;
    // Scale radius naturally swells slightly over the mid-flank & narrows near tail
    const sizeMod = 0.74 + Math.sin(t * Math.PI) * 0.38;
    const r = sz * 0.056 * sizeMod;
    const bodyHalfH = sz * (0.07 + Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.12);

    for (let row = 0; row < rows; row++) {
      const rn = (row / (rows - 1)) * 2 - 1; // -1 dorsal -> +1 belly
      const yOff = c % 2 === 0 ? 0 : r * 0.42;
      const y = rn * bodyHalfH + yOff * 0.4;
      if (Math.abs(y) > bodyHalfH * 1.05) continue;

      ctx.beginPath();
      ctx.arc(x, y, r, Math.PI * 0.56, Math.PI * 1.44);
      ctx.strokeStyle = row < 2 ? 'rgba(28, 26, 24, 0.14)' : 'rgba(28, 26, 24, 0.09)';
      ctx.lineWidth = Math.max(0.4, sz * 0.009);
      ctx.stroke();

      // Delicate sunlit rim gleam on select upper mid-flank scales
      if (row === 1 && c >= 2 && c <= 8) {
        ctx.beginPath();
        ctx.arc(x - r * 0.15, y - r * 0.15, r * 0.55, Math.PI * 0.85, Math.PI * 1.32);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        ctx.lineWidth = Math.max(0.35, sz * 0.007);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawRealisticKoi(ctx: CanvasRenderingContext2D, opts: KoiDrawOptions) {
  const { x, y, size: sz, rotation, facing, alpha, tailWag, finWave, detailed } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(facing, 1);
  ctx.globalAlpha = alpha;

  const lw = Math.max(0.55, sz * 0.0145);
  const bend = tailWag * 0.045;

  // ── 0. Far-side pectoral fin tip peeking quietly under the chest ─────
  ctx.save();
  ctx.translate(sz * 0.34, sz * 0.14);
  ctx.rotate(0.68 - finWave * 0.18);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-sz * 0.12, sz * 0.14, -sz * 0.2, sz * 0.1);
  ctx.quadraticCurveTo(-sz * 0.14, sz * 0.02, 0, 0);
  ctx.closePath();
  ctx.fillStyle = detailed ? 'rgba(220, 214, 204, 0.58)' : 'rgba(68, 74, 78, 0.42)';
  ctx.fill();
  ctx.strokeStyle = detailed ? 'rgba(26, 25, 23, 0.34)' : 'rgba(42, 46, 50, 0.28)';
  ctx.lineWidth = lw * 0.65;
  ctx.stroke();
  ctx.restore();

  // ── 1. Broad scalloped forked caudal tail fin (11 branching rays) ────
  ctx.save();
  ctx.translate(-sz * 0.62, bend * sz * 0.42);
  ctx.rotate(tailWag * 0.44);
  ctx.beginPath();
  ctx.moveTo(sz * 0.03, -sz * 0.04);
  ctx.bezierCurveTo(-sz * 0.16, -sz * 0.12, -sz * 0.36, -sz * 0.34, -sz * 0.52, -sz * 0.31);
  ctx.quadraticCurveTo(-sz * 0.42, -sz * 0.14, -sz * 0.33, 0);
  ctx.quadraticCurveTo(-sz * 0.42, sz * 0.14, -sz * 0.5, sz * 0.29);
  ctx.bezierCurveTo(-sz * 0.34, sz * 0.32, -sz * 0.16, sz * 0.12, sz * 0.03, sz * 0.045);
  ctx.closePath();

  const tailGrad = ctx.createLinearGradient(0, 0, -sz * 0.52, 0);
  if (detailed) {
    tailGrad.addColorStop(0, 'rgba(246, 242, 235, 0.94)');
    tailGrad.addColorStop(0.58, 'rgba(238, 233, 224, 0.78)');
    tailGrad.addColorStop(0.84, 'rgba(240, 178, 152, 0.58)'); // delicate warm ink-color tip!
    tailGrad.addColorStop(1, 'rgba(218, 98, 66, 0.46)');
  } else {
    tailGrad.addColorStop(0, 'rgba(54, 52, 48, 0.44)');
    tailGrad.addColorStop(1, 'rgba(54, 52, 48, 0.14)');
  }
  ctx.fillStyle = tailGrad;
  ctx.fill();

  drawBranchingRays(
    ctx,
    [
      [0, -sz * 0.03, -sz * 0.48, -sz * 0.27],
      [0, -sz * 0.022, -sz * 0.44, -sz * 0.2],
      [0, -sz * 0.015, -sz * 0.4, -sz * 0.13],
      [0, -sz * 0.006, -sz * 0.36, -sz * 0.06],
      [0, 0, -sz * 0.33, 0],
      [0, sz * 0.008, -sz * 0.35, sz * 0.07],
      [0, sz * 0.016, -sz * 0.39, sz * 0.14],
      [0, sz * 0.024, -sz * 0.43, sz * 0.2],
      [0, sz * 0.032, -sz * 0.47, sz * 0.26],
    ],
    detailed ? 'rgba(32, 30, 28, 0.28)' : 'rgba(36, 40, 44, 0.26)',
    Math.max(0.4, sz * 0.008),
    true,
  );
  ctx.strokeStyle = detailed ? 'rgba(24, 23, 21, 0.56)' : 'rgba(36, 40, 44, 0.38)';
  ctx.lineWidth = lw * 0.85;
  ctx.stroke();
  ctx.restore();

  // ── 2. Undulating dorsal fin + spine rays (rendered on BOTH hero & shadow!)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sz * 0.18, -sz * 0.19);
  ctx.bezierCurveTo(sz * 0.1, -sz * 0.39, -sz * 0.18, -sz * 0.42, -sz * 0.42, -sz * 0.28);
  ctx.quadraticCurveTo(-sz * 0.36, -sz * 0.18, -sz * 0.4, -sz * 0.11);
  ctx.quadraticCurveTo(-sz * 0.1, -sz * 0.14, sz * 0.18, -sz * 0.19);
  ctx.closePath();

  const dfGrad = ctx.createLinearGradient(0, -sz * 0.18, 0, -sz * 0.4);
  if (detailed) {
    dfGrad.addColorStop(0, 'rgba(244, 240, 233, 0.85)');
    dfGrad.addColorStop(0.72, 'rgba(240, 236, 228, 0.65)');
    dfGrad.addColorStop(1, 'rgba(218, 96, 62, 0.52)');
  } else {
    dfGrad.addColorStop(0, 'rgba(72, 76, 80, 0.55)');
    dfGrad.addColorStop(1, 'rgba(72, 76, 80, 0.2)');
  }
  ctx.fillStyle = dfGrad;
  ctx.fill();

  drawBranchingRays(
    ctx,
    [
      [sz * 0.12, -sz * 0.19, sz * 0.04, -sz * 0.34],
      [sz * 0.05, -sz * 0.19, -sz * 0.03, -sz * 0.36],
      [-sz * 0.02, -sz * 0.18, -sz * 0.11, -sz * 0.36],
      [-sz * 0.09, -sz * 0.17, -sz * 0.18, -sz * 0.36],
      [-sz * 0.16, -sz * 0.16, -sz * 0.26, -sz * 0.35],
      [-sz * 0.23, -sz * 0.15, -sz * 0.33, -sz * 0.33],
      [-sz * 0.3, -sz * 0.13, -sz * 0.39, -sz * 0.29],
    ],
    detailed ? 'rgba(30, 28, 26, 0.26)' : 'rgba(40, 44, 48, 0.24)',
    Math.max(0.38, sz * 0.008),
    false,
  );
  ctx.strokeStyle = detailed ? 'rgba(24, 23, 21, 0.52)' : 'rgba(38, 42, 46, 0.34)';
  ctx.lineWidth = lw * 0.78;
  ctx.stroke();
  ctx.restore();

  // Pelvic (ventral) & anal fins with fine rays (BOTH hero & submerged shadow!)
  const drawSmallFin = (pathFn: () => void, rays: [number, number, number, number][]) => {
    ctx.save();
    pathFn();
    ctx.fillStyle = detailed ? 'rgba(242, 236, 228, 0.72)' : 'rgba(72, 76, 80, 0.38)';
    ctx.fill();
    drawBranchingRays(
      ctx,
      rays,
      detailed ? 'rgba(32, 30, 28, 0.22)' : 'rgba(40, 44, 48, 0.22)',
      Math.max(0.35, sz * 0.007),
      false,
    );
    ctx.strokeStyle = detailed ? 'rgba(26, 25, 23, 0.44)' : 'rgba(40, 44, 48, 0.28)';
    ctx.lineWidth = lw * 0.7;
    ctx.stroke();
    ctx.restore();
  };

  drawSmallFin(
    () => {
      ctx.beginPath();
      ctx.moveTo(-sz * 0.02, sz * 0.17);
      ctx.quadraticCurveTo(-sz * 0.14, sz * 0.34, -sz * 0.28, sz * 0.25);
      ctx.quadraticCurveTo(-sz * 0.2, sz * 0.14, -sz * 0.02, sz * 0.17);
      ctx.closePath();
    },
    [
      [-sz * 0.08, sz * 0.18, -sz * 0.18, sz * 0.29],
      [-sz * 0.12, sz * 0.17, -sz * 0.24, sz * 0.26],
    ],
  );

  drawSmallFin(
    () => {
      ctx.beginPath();
      ctx.moveTo(-sz * 0.34, sz * 0.12);
      ctx.quadraticCurveTo(-sz * 0.45, sz * 0.27, -sz * 0.54, sz * 0.16);
      ctx.quadraticCurveTo(-sz * 0.46, sz * 0.09, -sz * 0.34, sz * 0.12);
      ctx.closePath();
    },
    [
      [-sz * 0.39, sz * 0.12, -sz * 0.48, sz * 0.21],
      [-sz * 0.43, sz * 0.11, -sz * 0.52, sz * 0.17],
    ],
  );

  // ── 3. Muscular streamlined 3/4 side koi fuselage ────────────────────
  const traceBody = () => {
    ctx.beginPath();
    ctx.moveTo(sz * 0.73, sz * 0.045);
    ctx.bezierCurveTo(sz * 0.65, -sz * 0.11, sz * 0.45, -sz * 0.2, sz * 0.19, -sz * 0.235);
    ctx.bezierCurveTo(-sz * 0.08, -sz * 0.25, -sz * 0.36, -sz * 0.14, -sz * 0.64, -sz * 0.035 + bend * sz * 0.42);
    ctx.lineTo(-sz * 0.64, sz * 0.052 + bend * sz * 0.42);
    ctx.bezierCurveTo(-sz * 0.38, sz * 0.155, -sz * 0.08, sz * 0.225, sz * 0.22, sz * 0.215);
    ctx.bezierCurveTo(sz * 0.49, sz * 0.2, sz * 0.67, sz * 0.135, sz * 0.73, sz * 0.045);
    ctx.closePath();
  };

  traceBody();
  const bodyGrad = ctx.createLinearGradient(0, -sz * 0.24, 0, sz * 0.22);
  if (detailed) {
    bodyGrad.addColorStop(0, '#dbd6cd');
    bodyGrad.addColorStop(0.24, '#fbf9f5');
    bodyGrad.addColorStop(0.7, '#f2eee6');
    bodyGrad.addColorStop(1, '#cbc6bc');
  } else {
    bodyGrad.addColorStop(0, '#2c2b28');
    bodyGrad.addColorStop(1, '#58544f');
  }
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Render full scales, markings, lateral line, operculum, nostril & mouth on BOTH hero and shadow!
  ctx.save();
  traceBody();
  ctx.clip();

  drawCurvedScales(ctx, sz);

  if (detailed) {
    // Classic Japanese Sanke sumi-e markings with restrained vermilion-tipped dorsal patches!
    const patches = [
      { px: 0.46, py: -0.1, rx: 0.18, ry: 0.125, rot: 0.12, color: '#d4512e', alpha: 0.9 },
      { px: 0.08, py: -0.09, rx: 0.27, ry: 0.15, rot: -0.07, color: '#cf4a29', alpha: 0.88 },
      { px: -0.34, py: -0.055, rx: 0.17, ry: 0.095, rot: -0.12, color: '#d95d32', alpha: 0.84 },
      { px: 0.22, py: -0.03, rx: 0.1, ry: 0.07, rot: 0.18, color: '#1b1a18', alpha: 0.95 },
      { px: -0.12, py: -0.04, rx: 0.13, ry: 0.085, rot: -0.1, color: '#1d1c1a', alpha: 0.92 },
      { px: -0.26, py: 0.03, rx: 0.07, ry: 0.048, rot: 0.2, color: '#242321', alpha: 0.88 },
    ];
    for (const pt of patches) {
      ctx.save();
      ctx.globalAlpha = alpha * pt.alpha;
      ctx.translate(pt.px * sz, pt.py * sz);
      ctx.rotate(pt.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.rx * sz, pt.ry * sz, 0, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Soft monochrome submerged shadow patches matching the exact hero koi markings
    const shadowPatches = [
      { px: 0.46, py: -0.1, rx: 0.18, ry: 0.12, rot: 0.12, color: 'rgba(34, 38, 42, 0.55)' },
      { px: 0.08, py: -0.09, rx: 0.27, ry: 0.15, rot: -0.07, color: 'rgba(30, 34, 38, 0.5)' },
      { px: -0.34, py: -0.055, rx: 0.17, ry: 0.095, rot: -0.12, color: 'rgba(38, 42, 46, 0.48)' },
    ];
    for (const pt of shadowPatches) {
      ctx.save();
      ctx.translate(pt.px * sz, pt.py * sz);
      ctx.rotate(pt.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.rx * sz, pt.ry * sz, 0, 0, Math.PI * 2);
      ctx.fillStyle = pt.color;
      ctx.fill();
      ctx.restore();
    }
  }

  // Continuous dotted sensory LATERAL LINE organ
  ctx.fillStyle = detailed ? 'rgba(28, 27, 25, 0.34)' : 'rgba(220, 224, 228, 0.26)';
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const lx = -sz * 0.56 + t * sz * 0.86;
    const ly = sz * (0.015 + Math.sin(t * Math.PI) * 0.032) + bend * (1 - t) * sz * 0.28;
    ctx.beginPath();
    ctx.arc(lx, ly, Math.max(0.5, sz * 0.0085), 0, Math.PI * 2);
    ctx.fill();
  }

  // Curved sunlit dorsal specular highlight
  ctx.beginPath();
  ctx.moveTo(sz * 0.46, -sz * 0.135);
  ctx.quadraticCurveTo(sz * 0.08, -sz * 0.195, -sz * 0.32, -sz * 0.1);
  ctx.strokeStyle = detailed ? 'rgba(255, 255, 255, 0.56)' : 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = Math.max(1.1, sz * 0.032);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Multi-layered HEAD & GILL OPERCULUM organ + recess shadow
  ctx.save();
  ctx.strokeStyle = detailed ? 'rgba(24, 22, 20, 0.22)' : 'rgba(30, 34, 38, 0.2)';
  ctx.lineWidth = Math.max(1.4, sz * 0.032);
  ctx.beginPath();
  ctx.arc(sz * 0.36, sz * 0.02, sz * 0.185, Math.PI * 0.68, Math.PI * 1.28);
  ctx.stroke();
  ctx.strokeStyle = detailed ? 'rgba(24, 22, 20, 0.48)' : 'rgba(26, 30, 34, 0.36)';
  ctx.lineWidth = Math.max(0.65, sz * 0.014);
  ctx.beginPath();
  ctx.arc(sz * 0.39, sz * 0.02, sz * 0.185, Math.PI * 0.64, Math.PI * 1.33);
  ctx.stroke();
  ctx.restore();

  // Visible snout nostril (nares pit) & sub-terminal mouth
  ctx.fillStyle = detailed ? 'rgba(28, 26, 24, 0.58)' : 'rgba(24, 28, 32, 0.42)';
  ctx.beginPath();
  ctx.ellipse(sz * 0.615, -sz * 0.04, Math.max(0.9, sz * 0.016), Math.max(0.6, sz * 0.01), -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = detailed ? 'rgba(22, 20, 18, 0.62)' : 'rgba(24, 28, 32, 0.42)';
  ctx.lineWidth = Math.max(0.65, sz * 0.014);
  ctx.beginPath();
  ctx.moveTo(sz * 0.725, sz * 0.045);
  ctx.quadraticCurveTo(sz * 0.655, sz * 0.088, sz * 0.59, sz * 0.08);
  ctx.stroke();

  ctx.restore();

  // Crisp outer contour ink stroke
  traceBody();
  ctx.strokeStyle = detailed ? 'rgba(32, 31, 29, 0.62)' : 'rgba(38, 42, 46, 0.32)';
  ctx.lineWidth = detailed ? lw * 0.95 : lw * 0.72;
  ctx.stroke();

  // ── 4. Near-side fan pectoral fin with branching rays (BOTH hero & shadow!)
  ctx.save();
  ctx.translate(sz * 0.28, sz * 0.085);
  ctx.rotate(0.4 + finWave * 0.28);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-sz * 0.06, sz * 0.19, -sz * 0.24, sz * 0.37, -sz * 0.39, sz * 0.26);
  ctx.quadraticCurveTo(-sz * 0.31, sz * 0.12, -sz * 0.24, sz * 0.04);
  ctx.quadraticCurveTo(-sz * 0.12, -sz * 0.01, 0, 0);
  ctx.closePath();

  const pfGrad = ctx.createLinearGradient(0, 0, -sz * 0.36, sz * 0.28);
  if (detailed) {
    pfGrad.addColorStop(0, 'rgba(248, 245, 239, 0.9)');
    pfGrad.addColorStop(0.75, 'rgba(242, 236, 228, 0.7)');
    pfGrad.addColorStop(1, 'rgba(222, 108, 74, 0.45)');
  } else {
    pfGrad.addColorStop(0, 'rgba(66, 72, 76, 0.5)');
    pfGrad.addColorStop(1, 'rgba(66, 72, 76, 0.18)');
  }
  ctx.fillStyle = pfGrad;
  ctx.fill();

  drawBranchingRays(
    ctx,
    [
      [-sz * 0.02, sz * 0.02, -sz * 0.35, sz * 0.24],
      [-sz * 0.03, sz * 0.04, -sz * 0.31, sz * 0.27],
      [-sz * 0.04, sz * 0.055, -sz * 0.26, sz * 0.28],
      [-sz * 0.06, sz * 0.055, -sz * 0.21, sz * 0.26],
      [-sz * 0.09, sz * 0.045, -sz * 0.18, sz * 0.2],
    ],
    detailed ? 'rgba(30, 28, 26, 0.27)' : 'rgba(36, 40, 44, 0.24)',
    Math.max(0.38, sz * 0.008),
    true,
  );
  ctx.strokeStyle = detailed ? 'rgba(30, 29, 27, 0.46)' : 'rgba(38, 42, 46, 0.3)';
  ctx.lineWidth = lw * 0.78;
  ctx.stroke();
  ctx.restore();

  // ── 5. Eye & paired curved barbels (BOTH hero & submerged shadow!)
  const ex = sz * 0.53;
  const ey = -sz * 0.022;
  const er = Math.max(2.0, sz * 0.044);
  if (detailed) {
    ctx.fillStyle = 'rgba(222, 216, 206, 0.92)';
    ctx.beginPath();
    ctx.arc(ex, ey, er * 1.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(24, 22, 20, 0.42)';
    ctx.lineWidth = Math.max(0.5, sz * 0.01);
    ctx.stroke();
    ctx.fillStyle = '#c89e64';
    ctx.beginPath();
    ctx.arc(ex, ey, er * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#181715';
    ctx.beginPath();
    ctx.arc(ex + er * 0.06, ey, er * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + er * 0.25, ey - er * 0.26, er * 0.24, 0, Math.PI * 2);
    ctx.arc(ex - er * 0.2, ey + er * 0.22, er * 0.11, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(24, 28, 32, 0.5)';
    ctx.beginPath();
    ctx.arc(ex, ey, er * 0.78, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = detailed ? 'rgba(30, 28, 26, 0.52)' : 'rgba(34, 38, 42, 0.32)';
  ctx.lineWidth = Math.max(0.55, sz * 0.011);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sz * 0.64, sz * 0.072);
  ctx.bezierCurveTo(sz * 0.7, sz * 0.125, sz * 0.69, sz * 0.175, sz * 0.64, sz * 0.205);
  ctx.moveTo(sz * 0.685, sz * 0.056);
  ctx.quadraticCurveTo(sz * 0.745, sz * 0.105, sz * 0.72, sz * 0.155);
  ctx.stroke();

  if (detailed) {

    // ── 7. Delicate stippled ink-color pigment dots along sharp tips & edges
    const edgeDots: [number, number, number, string][] = [
      // Vermilion-coral micro-dots along crown & dorsal ridge tips
      [0.54, -0.15, 0.018, '#dc4f2d'],
      [0.44, -0.19, 0.015, '#e8793e'],
      [0.2, -0.24, 0.017, '#dc4f2d'],
      [0.04, -0.26, 0.016, '#e89d3c'],
      [-0.14, -0.23, 0.014, '#d94828'],
      [-0.3, -0.17, 0.015, '#e88b3a'],
      // Dorsal fin sharp tip dots
      [0.02, -0.35, 0.015, '#dc4f2d'],
      [-0.15, -0.38, 0.016, '#e58e38'],
      [-0.34, -0.32, 0.014, '#dc4f2d'],
      // Caudal tail sharp fork tip dots (vermilion + amber gold)
      [-1.08, -0.28, 0.019, '#dc4f2d'],
      [-1.01, -0.19, 0.014, '#e69a3c'],
      [-1.06, 0.25, 0.019, '#dc4f2d'],
      [-0.98, 0.16, 0.014, '#e69a3c'],
      // Pectoral, pelvic & anal sharp tip dots (exact post-rotation coords)
      [-0.17, 0.18, 0.015, '#df6334'],
      [-0.25, 0.24, 0.014, '#e8a244'],
      [-0.51, 0.16, 0.013, '#dc5b32'],
      // Subtle sunlit water-cyan dew dots right along the upper flank & snout tip
      [0.68, 0.01, 0.014, '#6fb6da'],
      [0.14, -0.16, 0.012, '#78bddf'],
      [-0.44, -0.09, 0.013, '#6fb6da'],
    ];
    for (const [dx, dy, dr, col] of edgeDots) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(dx * sz, dy * sz, Math.max(0.85, dr * sz), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
