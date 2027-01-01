import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { PROFILE } from './data/profile';
import {
  HANDWRITING_STROKES,
  SIGNATURE_BASELINE_Y,
  SIGNATURE_GLYPHS,
  SIGNATURE_VIEWBOX,
} from './data/signatureData';
import { PersonalSections } from './components/sections/PersonalSections';
import { ConnectSection } from './components/sections/ConnectSection';

function norm(v: number, a: number, b: number): number {
  if (v <= a) return 0;
  if (v >= b) return 1;
  return (v - a) / (b - a);
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function App() {
  const stageRef = useRef<HTMLElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const sigWrapRef = useRef<HTMLDivElement>(null);
  const sigBoxRef = useRef<HTMLDivElement>(null);
  const leftAnchorRef = useRef<HTMLDivElement>(null);
  const greetingWrapRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLButtonElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const detailsRefs = useRef<(HTMLElement | null)[]>([]);
  const strokePathRefs = useRef<(SVGPathElement | null)[]>([]);
  const strokeLenRefs = useRef<number[]>([]);
  const brushNibRef = useRef<SVGGElement>(null);
  const pageNumRef = useRef<HTMLSpanElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  const writeBarRef = useRef<HTMLDivElement>(null);
  const writeBarWrapRef = useRef<HTMLDivElement>(null);
  const baselineRef = useRef<HTMLDivElement>(null);

  // Exact target slot for the Page 02 torn-paper portrait (flies IN on scroll, leaves with Frame 02):
  const page2SlotRef = useRef<HTMLDivElement>(null);
  const flyingActorRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  const [replayKey, setReplayKey] = useState(0);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('portfolio-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Deter casual right-click / drag-save strictly on portraits & pond canvas
  useEffect(() => {
    const isMediaTarget = (target: EventTarget | null) =>
      target instanceof HTMLElement && (target.tagName === 'IMG' || target.tagName === 'CANVAS');
    const blockContext = (e: MouseEvent) => {
      if (isMediaTarget(e.target)) e.preventDefault();
    };
    const blockDrag = (e: DragEvent) => {
      if (isMediaTarget(e.target)) e.preventDefault();
    };
    document.addEventListener('contextmenu', blockContext);
    document.addEventListener('dragstart', blockDrag);
    return () => {
      document.removeEventListener('contextmenu', blockContext);
      document.removeEventListener('dragstart', blockDrag);
    };
  }, []);

  const isDark = theme === 'dark';
  const inkColor = isDark ? '#ffffff' : '#000000';
  const inkGradStart = isDark ? '#ffffff' : '#000000';
  const inkGradMid = isDark ? '#ffffff' : '#000000';
  const nibSpec = isDark ? '#26292d' : '#ffffff';

  const anchorRef = useRef({ dx: -260, dy: -160, scale: 0.56, isDesktop: true });

  const strokesByGlyph = useMemo(() => {
    const map = new Map<number, { idx: number; w: number; d: string }[]>();
    HANDWRITING_STROKES.forEach((s, idx) => {
      const list = map.get(s.glyph) ?? [];
      list.push({ idx, w: s.w, d: s.d });
      map.set(s.glyph, list);
    });
    return map;
  }, []);

  const measureAnchor = useCallback(() => {
    const stickyEl = stickyStageRef.current;
    const sr = stickyEl ? stickyEl.getBoundingClientRect() : null;
    const vw = sr ? sr.width : window.innerWidth;
    const vh = sr ? sr.height : window.innerHeight;
    const centerX = sr ? sr.left + vw / 2 : vw / 2;
    const centerY = sr ? sr.top + vh / 2 : vh / 2;
    const isDesktop = window.innerWidth >= 1024;
    const sigEl = sigBoxRef.current;
    const anchorEl = leftAnchorRef.current;
    if (!sigEl || !anchorEl) return;

    const sigW = sigEl.offsetWidth || 680;
    const sigH = sigEl.offsetHeight || 160;
    const r = anchorEl.getBoundingClientRect();

    // Scale signature cleanly to fit EXACTLY inside the Page 02 title slot on EVERY ratio!
    const fitW = r.width / Math.max(sigW, 1);
    const fitH = r.height / Math.max(sigH, 1);
    const targetScale = Math.min(isDesktop ? 0.68 : 0.72, Math.max(0.28, Math.min(fitW, fitH) * 0.96));
    const scaledW = sigW * targetScale;
    const anchorCenterX = isDesktop ? r.left + scaledW / 2 : r.left + r.width / 2;
    const anchorCenterY = r.top + r.height / 2;

    anchorRef.current = {
      dx: anchorCenterX - centerX,
      dy: anchorCenterY - centerY,
      scale: targetScale,
      isDesktop,
    };
  }, []);

  // Single 120fps direct-DOM rAF loop driving:
  // 1) Japanese shodo brush writing "M.Nithish" + live traveling brush nib
  // 2) Name Center -> Left glide + Page 02 details writing
  // 3) Single torn-paper portrait flying IN to Page 02 Right, then smoothly
  //    gliding diagonally & transparently flipping into portrait-two.webp at Page 03 Center-Left!
  useEffect(() => {
    let rafId = 0;
    let current = 0;
    let target = 0;
    let active = false;
    let lastPage = '01';

    // Measure SVG stroke lengths once on mount for exact live brush-nib tracking
    strokeLenRefs.current = HANDWRITING_STROKES.map((_, i) => {
      const el = strokePathRefs.current[i];
      if (!el) return 1;
      try {
        return Math.max(1, el.getTotalLength());
      } catch {
        return 1;
      }
    });

    const readTarget = () => {
      const stage = stageRef.current;
      if (!stage) return 0;
      const maxScroll = Math.max(1, stage.offsetHeight - window.innerHeight);
      const top = stage.getBoundingClientRect().top;
      return Math.max(0, Math.min(1, -top / maxScroll));
    };

    const applyFrame = (p: number) => {
      const a = anchorRef.current;

      // ── EQUAL 6-PAGE SPLIT: Page 01 = p [0.00 -> 0.50] (150svh) · Page 02 = p [0.50 -> 1.00] (150svh) ──
      // 1. Japanese shodo brush-ink writing fills Page 01 evenly (0.01 -> 0.40), calm hold (0.40 -> 0.50)
      const wp = norm(p, 0.01, 0.4);
      let nibVisible = false;
      let nibX = 0;
      let nibY = 0;

      for (let i = 0; i < HANDWRITING_STROKES.length; i++) {
        const el = strokePathRefs.current[i];
        if (!el) continue;
        const s = HANDWRITING_STROKES[i];
        const local = norm(wp, s.t0, s.t1);
        if (local <= 0.001) {
          el.setAttribute('stroke-opacity', '0');
          el.setAttribute('stroke-dashoffset', '1');
        } else {
          el.setAttribute('stroke-opacity', '1');
          el.setAttribute('stroke-dashoffset', (1 - local).toFixed(4));
          if (local < 0.996 && wp > 0.003 && wp < 0.996) {
            const len = strokeLenRefs.current[i] || el.getTotalLength();
            try {
              const pt = el.getPointAtLength(Math.max(0, Math.min(len, local * len)));
              nibX = pt.x;
              nibY = pt.y;
              nibVisible = true;
            } catch {
              // ignore unmounted path edge case
            }
          }
        }
      }

      if (brushNibRef.current) {
        if (nibVisible) {
          brushNibRef.current.setAttribute('transform', `translate(${nibX.toFixed(1)}, ${nibY.toFixed(1)})`);
          brushNibRef.current.style.opacity = '1';
        } else {
          brushNibRef.current.style.opacity = '0';
        }
      }

      if (writeBarWrapRef.current && writeBarRef.current) {
        const wVis = norm(p, 0.01, 0.05) * (1 - norm(p, 0.4, 0.46));
        writeBarWrapRef.current.style.opacity = wVis.toFixed(3);
        writeBarRef.current.style.transform = `scaleX(${wp.toFixed(4)})`;
      }

      // 2. Greeting "Hello... I am"
      if (greetingWrapRef.current) {
        const lift = easeOutCubic(norm(p, 0, 0.1));
        const exit = easeInOutCubic(norm(p, 0.46, 0.54));
        const gyBase = a.isDesktop ? -108 : -64;
        const gy = gyBase * lift - exit * 48;
        greetingWrapRef.current.style.transform = `translate3d(0, ${gy.toFixed(1)}px, 0)`;
        greetingWrapRef.current.style.opacity = (1 - exit).toFixed(3);
      }

      if (baselineRef.current) {
        baselineRef.current.style.opacity = (1 - norm(p, 0.46, 0.54)).toFixed(3);
      }

      if (scrollHintRef.current) {
        const sOut = norm(p, 0, 0.07);
        scrollHintRef.current.style.opacity = (1 - sOut).toFixed(3);
        scrollHintRef.current.style.transform = `translate3d(-50%, ${(sOut * 12).toFixed(1)}px, 0)`;
        scrollHintRef.current.style.pointerEvents = sOut > 0.7 ? 'none' : 'auto';
      }

      // 3. Name glides smoothly into Page 02 title slot (0.50 -> 0.60 = 30svh, matching Frames 03–06!)
      const glide = easeInOutCubic(norm(p, 0.5, 0.6));
      if (sigWrapRef.current) {
        const x = a.dx * glide;
        const y = a.dy * glide;
        const sc = 1 + (a.scale - 1) * glide;
        sigWrapRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      }

      if (ruleRef.current) {
        const rIn = easeOutCubic(norm(p, 0.54, 0.64));
        ruleRef.current.style.transform = `scaleX(${rIn.toFixed(4)})`;
      }

      // 4. Page 02 details write evenly line-by-line (0.60 -> 0.90 = 90svh), calm hold (0.90 -> 1.00 = 30svh)
      const starts = [0.6, 0.67, 0.74, 0.81];
      for (let i = 0; i < starts.length; i++) {
        const el = detailsRefs.current[i];
        if (!el) continue;
        const dIn = easeOutCubic(norm(p, starts[i], starts[i] + 0.09));
        el.style.opacity = Math.min(1, dIn * 1.35).toFixed(3);
        el.style.clipPath = `inset(-12% ${((1 - dIn) * 100).toFixed(2)}% -12% -2%)`;
        el.style.transform = `translate3d(0, ${(12 * (1 - dIn)).toFixed(1)}px, 0)`;
      }

      // 5. Torn-paper portrait flies smoothly IN onto Page 02 and exits cleanly with Frame 02
      //    so Frame 03 always begins as a crisp blank page!
      const actor = flyingActorRef.current;
      const slot2 = page2SlotRef.current;
      if (actor && slot2) {
        const r2 = slot2.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        const flyIn = easeOutCubic(norm(p, 0.5, 0.62));
        const inWave = Math.sin(flyIn * Math.PI);

        const flightOffsetX = 72 * (1 - flyIn) + inWave * 16;
        const flightOffsetY = -88 * (1 - flyIn) - inWave * 14;
        const rotY = -18 * (1 - flyIn);
        const rotX = 10 * (1 - flyIn);
        const rotZ = 6 * (1 - flyIn) - 1.2 * flyIn;
        const sc = 1.08 - 0.08 * flyIn;

        const onScreen = r2.bottom > -20 && r2.top < vh + 20;
        const visIn = Math.min(1, norm(p, 0.5, 0.56));
        actor.style.opacity = (onScreen ? visIn : 0).toFixed(3);
        actor.style.width = `${r2.width.toFixed(1)}px`;
        actor.style.height = `${r2.height.toFixed(1)}px`;
        actor.style.transform =
          `translate3d(${(r2.left + flightOffsetX).toFixed(1)}px, ${(r2.top + flightOffsetY).toFixed(1)}px, 0) ` +
          `perspective(1200px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      }

      // 6. Right-edge minimal ink rail & live 01..06 page index
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const docProgress = Math.max(0, Math.min(1, window.scrollY / docMax));
      if (railRef.current) {
        railRef.current.style.transform = `scaleY(${docProgress.toFixed(4)})`;
      }
      let nextPage = p >= 0.5 ? '02' : '01';
      if (contactRef.current && contactRef.current.getBoundingClientRect().top <= window.innerHeight * 0.55) {
        nextPage = '06';
      } else {
        const journeyEl = document.getElementById('journey');
        const creationsEl = document.getElementById('creations');
        const interestsEl = document.getElementById('interests');
        if (journeyEl && journeyEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          nextPage = '05';
        } else if (creationsEl && creationsEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          nextPage = '04';
        } else if (interestsEl && interestsEl.getBoundingClientRect().top <= window.innerHeight * 0.45) {
          nextPage = '03';
        }
      }
      if (nextPage !== lastPage && pageNumRef.current) {
        lastPage = nextPage;
        pageNumRef.current.textContent = nextPage;
      }

      // 7. Scroll-aware top header veil + active nav/dot state (direct DOM, 0 React renders!)
      if (headerRef.current) {
        headerRef.current.dataset.scrolled = window.scrollY > 36 ? 'true' : 'false';
      }
      const pageMap: Record<string, string> = {
        '03': 'interests',
        '04': 'creations',
        '05': 'journey',
        '06': 'connect',
      };
      const activeId = pageMap[nextPage] ?? '';
      Object.entries(navLinkRefs.current).forEach(([key, el]) => {
        if (el) el.dataset.active = key === activeId ? 'true' : 'false';
      });
      const activeIdx = Math.max(0, Math.min(5, parseInt(nextPage, 10) - 1));
      dotRefs.current.forEach((dot, idx) => {
        if (dot) dot.dataset.active = idx === activeIdx ? 'true' : 'false';
      });
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0008) {
        current = target;
        applyFrame(current);
        active = false;
        return;
      }
      current += diff * 0.095;
      applyFrame(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      target = readTarget();
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      measureAnchor();
      applyFrame(current);
    };

    measureAnchor();
    current = readTarget();
    target = current;
    applyFrame(current);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureAnchor();
        applyFrame(current);
      });
    }

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [measureAnchor, replayKey]);

  const handleReplay = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => setReplayKey((n) => n + 1), 350);
  };

  const handleScrollDown = () => {
    const stage = stageRef.current;
    if (!stage) return;
    window.scrollTo({
      top: stage.offsetTop + (stage.offsetHeight - window.innerHeight) * 0.41,
      behavior: 'smooth',
    });
  };

  const jumpToPage = (idx: number) => {
    const stage = stageRef.current;
    if (idx === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (idx === 1 && stage) {
      window.scrollTo({
        top: stage.offsetTop + Math.max(0, stage.offsetHeight - window.innerHeight) * 0.91,
        behavior: 'smooth',
      });
      return;
    }
    const ids = ['', '', 'interests', 'creations', 'journey', 'connect'];
    const target = document.getElementById(ids[idx]);
    if (target) {
      const vh = window.innerHeight || 900;
      const maxScroll = Math.max(0, target.offsetHeight - vh);
      window.scrollTo({
        top: target.offsetTop + maxScroll * 0.84,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div className="relative min-h-screen w-full text-ink">
      {/* Zero-size reusable organic hand-torn paper clip-paths (infinite Retina crispness, 0 image cost!) */}
      <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
        <defs>
          <clipPath id="torn-sheet" clipPathUnits="objectBoundingBox">
            <path d="M0.018,0.014 L0.08,0.004 L0.15,0.018 L0.24,0.006 L0.33,0.017 L0.42,0.003 L0.51,0.016 L0.61,0.005 L0.7,0.019 L0.79,0.007 L0.88,0.016 L0.96,0.005 L0.992,0.018 L0.986,0.09 L0.998,0.17 L0.984,0.26 L0.996,0.36 L0.983,0.46 L0.997,0.56 L0.985,0.66 L0.995,0.77 L0.982,0.87 L0.994,0.96 L0.98,0.992 L0.9,0.982 L0.81,0.996 L0.72,0.984 L0.62,0.995 L0.53,0.982 L0.43,0.997 L0.34,0.983 L0.24,0.996 L0.15,0.984 L0.06,0.994 L0.01,0.982 L0.016,0.9 L0.004,0.81 L0.017,0.72 L0.005,0.62 L0.018,0.52 L0.004,0.42 L0.016,0.32 L0.006,0.21 L0.019,0.11 Z" />
          </clipPath>
          <clipPath id="torn-note" clipPathUnits="objectBoundingBox">
            <path d="M0.012,0.032 L0.09,0.01 L0.19,0.036 L0.31,0.008 L0.44,0.034 L0.57,0.012 L0.69,0.038 L0.82,0.009 L0.93,0.034 L0.99,0.018 L0.982,0.18 L0.997,0.36 L0.98,0.55 L0.996,0.74 L0.982,0.91 L0.992,0.984 L0.88,0.968 L0.76,0.994 L0.64,0.97 L0.51,0.992 L0.38,0.966 L0.25,0.995 L0.12,0.97 L0.014,0.988 L0.02,0.84 L0.004,0.66 L0.018,0.48 L0.005,0.29 L0.019,0.13 Z" />
          </clipPath>
          <clipPath id="torn-field" clipPathUnits="objectBoundingBox">
            <path d="M0.008,0.06 L0.07,0.02 L0.16,0.07 L0.27,0.015 L0.38,0.065 L0.5,0.02 L0.62,0.07 L0.74,0.018 L0.85,0.065 L0.95,0.022 L0.994,0.07 L0.986,0.32 L0.998,0.58 L0.986,0.84 L0.994,0.95 L0.91,0.98 L0.8,0.93 L0.68,0.985 L0.56,0.935 L0.44,0.982 L0.32,0.93 L0.2,0.984 L0.09,0.935 L0.01,0.975 L0.015,0.72 L0.003,0.46 L0.016,0.22 Z" />
          </clipPath>
          <clipPath id="torn-btn" clipPathUnits="objectBoundingBox">
            <path d="M0.025,0.09 L0.12,0.02 L0.24,0.1 L0.38,0.025 L0.52,0.095 L0.66,0.02 L0.8,0.1 L0.92,0.025 L0.985,0.12 L0.972,0.42 L0.995,0.72 L0.975,0.93 L0.86,0.98 L0.72,0.91 L0.58,0.985 L0.44,0.915 L0.3,0.985 L0.16,0.91 L0.03,0.96 L0.018,0.68 L0.004,0.38 Z" />
          </clipPath>
          <clipPath id="torn-btn-alt" clipPathUnits="objectBoundingBox">
            <path d="M0.02,0.12 L0.15,0.03 L0.29,0.11 L0.43,0.02 L0.57,0.105 L0.71,0.025 L0.85,0.11 L0.97,0.04 L0.99,0.32 L0.972,0.62 L0.992,0.9 L0.88,0.97 L0.74,0.905 L0.6,0.98 L0.45,0.91 L0.31,0.985 L0.17,0.915 L0.04,0.97 L0.006,0.66 L0.022,0.36 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Bold, crisp, readable top navigation bar with subtle scroll veil */}
      <header
        ref={headerRef}
        data-scrolled="false"
        className="site-header fixed top-0 inset-x-0 z-40 flex items-center justify-between py-3.5 sm:py-5 pointer-events-none"
      >
        <a
          href="#top"
          className="font-mono text-[10.5px] sm:text-[11px] font-bold tracking-[0.18em] sm:tracking-[0.2em] text-ink uppercase pointer-events-auto transition-opacity hover:opacity-70 shrink-0"
        >
          Nithish M
        </a>

        <nav className="flex items-center gap-2.5 sm:gap-5 lg:gap-6 pointer-events-auto">
          <a
            ref={(el) => {
              navLinkRefs.current.interests = el;
            }}
            href="#interests"
            className="nav-link hidden md:inline font-mono text-[10.5px] font-bold tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink"
          >
            Interests
          </a>
          <a
            ref={(el) => {
              navLinkRefs.current.creations = el;
            }}
            href="#creations"
            className="nav-link hidden md:inline font-mono text-[10.5px] font-bold tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink"
          >
            Creations
          </a>
          <a
            ref={(el) => {
              navLinkRefs.current.journey = el;
            }}
            href="#journey"
            className="nav-link hidden md:inline font-mono text-[10.5px] font-bold tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink"
          >
            Journey
          </a>
          <a
            ref={(el) => {
              navLinkRefs.current.connect = el;
            }}
            href="#connect"
            className="nav-link hidden sm:inline font-mono text-[10.5px] font-bold tracking-[0.16em] text-ink-muted uppercase transition-colors hover:text-ink"
          >
            Connect
          </a>
          <span className="font-mono text-[11px] font-bold tracking-[0.2em] text-ink-muted tabular-nums">
            <span ref={pageNumRef} className="text-ink">
              01
            </span>
            <span className="mx-1.5 text-ink/65">/</span>
            <span>06</span>
          </span>
          <span className="torn-wrap-sm inline-block">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={isDark ? 'Switch to bright theme' : 'Switch to dark theme'}
              title={isDark ? 'Bright theme' : 'Dark theme'}
              className="torn-tag-alt inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-[10px] font-bold tracking-[0.16em] uppercase rotate-[0.7deg] hover:rotate-0"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </span>
          <span className="torn-wrap-sm inline-block">
            <button
              type="button"
              onClick={handleReplay}
              className="torn-tag px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.18em] uppercase -rotate-[0.6deg] hover:rotate-0"
            >
              Replay
            </button>
          </span>
        </nav>
      </header>

      {/* Sleek right-edge interactive 6-dot page navigator & progress hairline */}
      <aside
        aria-label="Page navigation"
        className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-40 hidden sm:flex flex-col items-center gap-3"
      >
        {['Intro', 'Profile', 'Interests', 'Creations', 'Journey', 'Connect'].map((label, idx) => (
          <button
            key={label}
            ref={(el) => {
              dotRefs.current[idx] = el;
            }}
            type="button"
            data-active={idx === 0 ? 'true' : 'false'}
            onClick={() => jumpToPage(idx)}
            aria-label={`Jump to ${label}`}
            title={label}
            className="page-dot focus:outline-none"
          />
        ))}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-1 h-14 w-[1px] bg-ink/25"
        >
          <div
            ref={railRef}
            className="h-full w-full origin-top bg-ink will-change-transform"
            style={{ transform: 'scaleY(0)' }}
          />
        </div>
      </aside>

      {/* PAGE 02 TORN-EDGE PORTRAIT ACTOR:
          Flies smoothly IN onto Frame 02 and leaves cleanly with Frame 02 so Frame 03 starts blank! */}
      <div
        ref={flyingActorRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-20 will-change-transform"
        style={{ opacity: 0, width: 360, height: 520 }}
      >
        <img
          src="./assets/portrait-one-torn.webp"
          alt={PROFILE.name}
          width={750}
          height={1086}
          decoding="async"
          draggable={false}
          className="pointer-events-none h-full w-full object-contain object-bottom select-none"
        />
      </div>

      {/* Combined Frame 01 (150svh) + Frame 02 (150svh) + 100svh viewport = EXACT 400svh */}
      <section id="top" ref={stageRef} className="relative h-[400svh] w-full" aria-label="Introduction">
        <div ref={stickyStageRef} className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
          {/* Quiet baseline paper rule */}
          <div
            ref={baselineRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 translate-y-[48px] sm:translate-y-[66px] lg:translate-y-[78px] mx-auto w-[78%] max-w-[780px] border-t border-ink/20"
          />

          {/* Greeting: "Hello... I am" */}
          <div
            ref={greetingWrapRef}
            className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center will-change-transform"
          >
            <p
              key={`g-${replayKey}`}
              className="greeting-enter font-editorial italic text-[1.6rem] sm:text-[2.1rem] lg:text-[2.45rem] font-medium tracking-[0.03em] text-ink-soft"
            >
              Hello... I am
            </p>
          </div>

          {/* Scroll-written Japanese shodo brush-ink cursive signature */}
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <div
              ref={sigWrapRef}
              className="will-change-transform"
              style={{ transformOrigin: 'center center' }}
            >
              <div ref={sigBoxRef} className="w-[84vw] max-w-[740px] px-1">
                <svg
                  viewBox={SIGNATURE_VIEWBOX}
                  role="img"
                  aria-label={PROFILE.name}
                  className="block w-full h-auto overflow-visible"
                  fill="none"
                >
                  <defs>
                    {/* Rich dipped Japanese sumi ink gradient (ivory ink on dark night paper) */}
                    <linearGradient id="shodo-ink" x1="0%" y1="0%" x2="100%" y2="16%">
                      <stop offset="0%" stopColor={inkGradStart} />
                      <stop offset="48%" stopColor={inkGradMid} />
                      <stop offset="100%" stopColor={inkColor} />
                    </linearGradient>

                    {/* Delicate static organic brush-bristle edge texture (zero animation cost!) */}
                    <filter id="shodo-brush" x="-4%" y="-10%" width="108%" height="120%">
                      <feTurbulence
                        type="fractalNoise"
                        baseFrequency="0.04 0.14"
                        numOctaves="2"
                        seed="7"
                        result="noise"
                      />
                      <feDisplacementMap
                        in="SourceGraphic"
                        in2="noise"
                        scale="11"
                        xChannelSelector="R"
                        yChannelSelector="G"
                      />
                    </filter>

                    {SIGNATURE_GLYPHS.map((glyph) => {
                      const list = strokesByGlyph.get(glyph.index) ?? [];
                      return (
                        <mask
                          key={`m-${glyph.index}`}
                          id={`m-${glyph.index}`}
                          maskUnits="userSpaceOnUse"
                          x="-50"
                          y="0"
                          width="4050"
                          height="1000"
                        >
                          <rect x="-50" y="0" width="4050" height="1000" fill="black" />
                          {list.map((st) => (
                            <path
                              key={`s-${st.idx}`}
                              ref={(el) => {
                                strokePathRefs.current[st.idx] = el;
                              }}
                              d={st.d}
                              pathLength={1}
                              fill="none"
                              stroke="white"
                              strokeWidth={st.w + 22}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeDasharray="1"
                              strokeDashoffset="1"
                              strokeOpacity="0"
                            />
                          ))}
                        </mask>
                      );
                    })}
                  </defs>

                  {/* Ultra-faint paper pencil guide */}
                  <g opacity={isDark ? 0.045 : 0.025} fill={inkColor}>
                    {SIGNATURE_GLYPHS.map((glyph) => (
                      <path
                        key={`gd-${glyph.index}`}
                        d={glyph.d}
                        transform={`translate(${glyph.x}, ${SIGNATURE_BASELINE_Y}) scale(1, -1)`}
                      />
                    ))}
                  </g>

                  {/* Japanese shodo brush-ink cursive lettering */}
                  <g
                    fill="url(#shodo-ink)"
                    stroke={inkColor}
                    strokeWidth="12"
                    strokeLinejoin="round"
                    paintOrder="stroke fill"
                    filter="url(#shodo-brush)"
                  >
                    {SIGNATURE_GLYPHS.map((glyph) => (
                      <g key={`ik-${glyph.index}`} mask={`url(#m-${glyph.index})`}>
                        <path
                          d={glyph.d}
                          transform={`translate(${glyph.x}, ${SIGNATURE_BASELINE_Y}) scale(1, -1)`}
                        />
                      </g>
                    ))}
                  </g>

                  {/* Live traveling Japanese fude brush-tip bead */}
                  <g ref={brushNibRef} style={{ opacity: 0 }}>
                    <circle r="52" fill={inkColor} opacity={isDark ? 0.14 : 0.1} />
                    <ellipse rx="24" ry="30" transform="rotate(-24)" fill={inkColor} opacity="0.92" />
                    <ellipse rx="9" ry="12" transform="translate(-6,-7) rotate(-24)" fill={nibSpec} opacity="0.24" />
                  </g>
                </svg>
              </div>
            </div>
          </div>

          {/* Minimal writing progress hairline during scroll write */}
          <div
            ref={writeBarWrapRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2"
            style={{ opacity: 0 }}
          >
            <div className="h-[1px] w-28 overflow-hidden bg-ink/25">
              <div
                ref={writeBarRef}
                className="h-full w-full origin-left bg-ink will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>

          {/* Quiet landing scroll cue */}
          <button
            ref={scrollHintRef}
            type="button"
            onClick={handleScrollDown}
            className="group absolute bottom-8 sm:bottom-10 left-1/2 z-30 flex flex-col items-center gap-2.5 focus:outline-none"
            style={{ transform: 'translate3d(-50%, 0, 0)' }}
            aria-label="Scroll down to write signature"
          >
            <span className="font-mono text-[10px] font-bold tracking-[0.24em] text-ink-muted uppercase transition-colors group-hover:text-ink">
              Scroll to write
            </span>
            <span className="relative block h-9 w-[1px] overflow-hidden bg-ink/25">
              <span className="scroll-tick block h-4 w-[1px] bg-ink" />
            </span>
          </button>

          {/* Page 02 Asymmetric Editorial Grid — adaptive across EVERY mobile/tablet/desktop aspect ratio */}
          <div className="page2-grid relative z-10 mx-auto flex h-full w-full max-w-[1260px] flex-col justify-center lg:justify-between gap-2.5 sm:gap-4 px-5 sm:px-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-14 pt-14 sm:pt-20 pb-5 sm:pb-8 lg:py-0">
            {/* LEFT / BOTTOM: Settled "M.Nithish" title slot + divider + bold readable personal details */}
            <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col justify-center lg:pr-8">
              {/* Exact target slot where scroll-written "M.Nithish" lands as Page 02's title on ALL screens */}
              <div
                ref={leftAnchorRef}
                aria-hidden="true"
                className="page2-title-slot mx-auto lg:mx-0"
              />

              <div
                ref={ruleRef}
                aria-hidden="true"
                className="torn-divider mx-auto lg:mx-0 max-w-[260px] sm:max-w-[340px] lg:max-w-[420px] origin-center lg:origin-left mt-0.5 mb-2.5 sm:mb-4 lg:mb-5 will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />

              <h2
                ref={(el) => {
                  detailsRefs.current[0] = el;
                }}
                className="font-editorial text-[clamp(1.22rem,4.6vw,2.3rem)] italic font-semibold leading-[1.15] text-ink text-center lg:text-left will-change-transform"
                style={{ opacity: 0 }}
              >
                {PROFILE.tagline}
              </h2>

              <p
                ref={(el) => {
                  detailsRefs.current[1] = el;
                }}
                className="mt-1.5 sm:mt-2.5 lg:mt-4 mx-auto lg:mx-0 max-w-[465px] text-[clamp(0.8rem,2.4vw,1rem)] leading-[1.52] sm:leading-[1.68] text-ink-soft font-normal text-center lg:text-left will-change-transform"
                style={{ opacity: 0 }}
              >
                {PROFILE.bio}
              </p>

              <dl
                ref={(el) => {
                  detailsRefs.current[2] = el;
                }}
                className="mt-2.5 sm:mt-4 lg:mt-6 mx-auto lg:mx-0 w-full grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-2 sm:gap-y-3.5 border-t border-ink/25 pt-2.5 sm:pt-4 max-w-[465px] will-change-transform"
                style={{ opacity: 0 }}
              >
                {PROFILE.details.map((item) => (
                  <div key={item.label}>
                    <dt className="font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.15em] sm:tracking-[0.18em] text-ink-muted uppercase">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-[clamp(0.76rem,2.3vw,0.98rem)] font-semibold text-ink leading-[1.24]">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div
                ref={(el) => {
                  detailsRefs.current[3] = el;
                }}
                className="mt-3 sm:mt-5 lg:mt-7 mx-auto lg:mx-0 flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-3 max-w-[465px] will-change-transform"
                style={{ opacity: 0 }}
              >
                <span className="torn-wrap-sm inline-block">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="torn-tag inline-block px-3 sm:px-4 py-1.5 sm:py-2 font-mono text-[9.5px] sm:text-[11px] font-bold tracking-[0.04em] sm:tracking-[0.06em] -rotate-[0.6deg] hover:rotate-0"
                  >
                    {PROFILE.email}
                  </a>
                </span>
                {PROFILE.socials.map((s, idx) => (
                  <span key={s.label} className="torn-wrap-sm inline-block">
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className={`${idx % 2 === 0 ? 'torn-tag-alt rotate-[0.7deg]' : 'torn-tag -rotate-[0.7deg]'} inline-block px-2.5 sm:px-3.5 py-1.5 sm:py-2 font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.13em] sm:tracking-[0.16em] uppercase hover:rotate-0`}
                    >
                      {s.label}
                    </a>
                  </span>
                ))}
              </div>
            </div>

            {/* RIGHT / TOP: Dual-constraint fluid slot tracked by the torn-edge portrait */}
            <div className="order-1 lg:order-2 lg:col-span-6 flex items-end justify-center lg:justify-end pt-1 sm:pt-2 lg:pt-0">
              <div
                ref={page2SlotRef}
                aria-hidden="true"
                className="page2-portrait-slot aspect-[750/1086]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Frames 03–05: Things I Enjoy, My Creations, My Journey */}
      <PersonalSections />

      {/* Page 06: Let's Connect — Pond anchored Left · Email & Query on Right */}
      <ConnectSection sectionRef={contactRef} theme={theme} />
    </div>
  );
}
