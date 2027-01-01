import React, { useEffect, useRef } from 'react';

interface ScrollInkPageProps {
  id: string;
  pageLabel: string;
  heading: React.ReactNode;
  ariaLabel: string;
  maxWidthClass?: string;
  sectionRef?: React.RefObject<HTMLElement>;
  children: React.ReactNode;
}

/**
 * Strict single-frame pinned scroll page (exact 100svh, zero overflow):
 * - Arrives as a clean blank sheet of paper (`p = 0`).
 * - First (`p: 0.02 -> 0.26`): heading writes across, divider sweeps, and every
 *   `[data-scroll-visual]` element (portrait / koi pond / torn card) arrives on screen.
 * - Next (`p: 0.22 -> 0.80`): every text line writes smoothly left-to-right one by one.
 * - Finally (`p: 0.80 -> 1.00`): frame holds calm & readable before moving to the next blank page.
 * - Uses `h-[100svh] overflow-hidden` so content NEVER spills below the frame on any ratio.
 */
export const ScrollInkPage: React.FC<ScrollInkPageProps> = ({
  id,
  pageLabel,
  heading,
  ariaLabel,
  maxWidthClass = 'max-w-[1160px]',
  sectionRef,
  children,
}) => {
  const internalRef = useRef<HTMLElement>(null);
  const elRef = sectionRef ?? internalRef;
  const headingMaskRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sec = elRef.current;
    if (!sec) return;

    // Visual elements (portraits, pond, torn cards) arrive right as the blank page begins scrolling
    const visuals: HTMLElement[] = bodyRef.current
      ? Array.from(bodyRef.current.querySelectorAll<HTMLElement>('[data-scroll-visual="true"]'))
      : [];

    // Readable text lines write strictly line-by-line right AFTER the visual arrives
    const textNodes: HTMLElement[] = bodyRef.current
      ? Array.from(
          bodyRef.current.querySelectorAll<HTMLElement>(
            'h3, p, li, dt, dd, form label, button[type="submit"], footer a, footer span',
          ),
        )
      : [];

    visuals.forEach((el) => {
      el.style.willChange = 'transform, opacity';
    });
    textNodes.forEach((el) => {
      el.style.willChange = 'clip-path, opacity, transform';
    });

    let rafId = 0;
    let running = false;
    let current = 0;
    let target = 0;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);
    const seg = (p: number, a: number, b: number) =>
      Math.max(0, Math.min(1, (p - a) / Math.max(0.0001, b - a)));

    // Strict pinned progress inside THIS exact frame: p=0 at top=0 (clean blank page!)
    const computeTarget = () => {
      const maxScroll = Math.max(1, sec.offsetHeight - window.innerHeight);
      const top = sec.getBoundingClientRect().top;
      return Math.max(0, Math.min(1, -top / maxScroll));
    };

    const paint = (p: number) => {
      // 1. Heading writes smoothly from blank page (0.03 -> 0.24)
      const hp = easeOutQuint(seg(p, 0.03, 0.24));
      if (headingMaskRef.current) {
        headingMaskRef.current.style.clipPath = `inset(-14% ${((1 - hp) * 100).toFixed(2)}% -14% 0%)`;
        headingMaskRef.current.style.opacity = Math.min(1, hp * 1.4).toFixed(3);
      }

      // 2. Wobbly ink divider + page counter arrive with heading (0.06 -> 0.26)
      const lp = easeOutQuint(seg(p, 0.06, 0.26));
      if (lineRef.current) {
        lineRef.current.style.transform = `scaleX(${lp.toFixed(4)})`;
      }
      if (labelRef.current) {
        labelRef.current.style.opacity = lp.toFixed(3);
        labelRef.current.style.transform = `translate3d(0, ${(10 * (1 - lp)).toFixed(1)}px, 0)`;
      }

      // 3. Body frame unlocks right after blank arrival (0.04 -> 0.14)
      const bp = easeOutCubic(seg(p, 0.04, 0.14));
      if (bodyRef.current) {
        bodyRef.current.style.opacity = bp.toFixed(3);
      }

      // 4. Images / Koi Pond smoothly glide in BEFORE text starts writing (0.05 -> 0.28)
      for (let i = 0; i < visuals.length; i++) {
        const vp = easeOutQuint(seg(p, 0.05 + i * 0.04, 0.28 + i * 0.04));
        const el = visuals[i];
        const yOff = 26 * (1 - vp);
        const sc = 0.94 + 0.06 * vp;
        el.style.opacity = vp.toFixed(3);
        el.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      }

      // 5. Text writes STRICTLY line-by-line EVENLY across p: 0.20 -> 0.80 (90svh)
      //    regardless of how few or many lines exist on the page, then holds 0.80 -> 1.00 (30svh)!
      const n = textNodes.length;
      if (n > 0) {
        const startAt = visuals.length > 0 ? 0.2 : 0.16;
        const endAt = 0.8;
        const total = endAt - startAt;
        const perSpan = n === 1 ? total : Math.max(0.12, Math.min(0.24, total * 0.4));
        const maxDelay = Math.max(0, total - perSpan);
        for (let i = 0; i < n; i++) {
          const d0 = startAt + (n === 1 ? 0 : (i / (n - 1)) * maxDelay);
          const local = easeOutQuint(seg(p, d0, d0 + perSpan));
          const el = textNodes[i];
          el.style.clipPath = `inset(-12% ${((1 - local) * 100).toFixed(2)}% -12% -2%)`;
          el.style.opacity = Math.min(1, local * 1.4).toFixed(3);
          el.style.transform = `translate3d(0, ${(8 * (1 - local)).toFixed(1)}px, 0)`;
        }
      }
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0006) {
        current = target;
        paint(current);
        running = false;
        return;
      }
      current += diff * 0.1;
      paint(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeTarget();
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      target = computeTarget();
      current = target;
      paint(current);
    };

    target = computeTarget();
    current = target;
    paint(current);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [elRef]);

  return (
    <section
      id={id}
      ref={elRef}
      className="relative z-10 w-full h-[250svh]"
      aria-label={ariaLabel}
    >
      <div className="sticky top-0 w-full h-[100svh] overflow-hidden flex flex-col justify-center pt-[60px] sm:pt-[72px] pb-4 sm:pb-6">
        <div className={`mx-auto w-full ${maxWidthClass} px-4 sm:px-8 lg:px-10`}>
          <div className={id === 'connect' ? 'mb-3 sm:mb-4' : 'mb-3.5 sm:mb-6'}>
            <div className="flex items-baseline justify-between gap-3">
              <div
                ref={headingMaskRef}
                className="will-change-[clip-path,opacity]"
                style={{ opacity: 0 }}
              >
                <h2 className="font-editorial text-[clamp(1.65rem,4.5vw,2.65rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-ink">
                  {heading}
                </h2>
              </div>
              <span className="torn-wrap-sm inline-block shrink-0">
                <span
                  ref={labelRef}
                  className="torn-note inline-block px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.18em] text-ink-muted uppercase will-change-transform rotate-[0.8deg]"
                  style={{ opacity: 0 }}
                >
                  {pageLabel}
                </span>
              </span>
            </div>
            <div
              ref={lineRef}
              aria-hidden="true"
              className="torn-divider mt-2 origin-left will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <div ref={bodyRef} className="will-change-[opacity]" style={{ opacity: 0 }}>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
};
