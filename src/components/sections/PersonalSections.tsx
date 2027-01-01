import { useState } from 'react';
import { PROFILE } from '../../data/profile';
import { ScrollInkPage } from '../layout/ScrollInkPage';

/**
 * Bold, crisp personal sections (Frames 03, 04, 05).
 * Every single frame is sized strictly to fit INSIDE one 100svh viewport on
 * BOTH desktop and mobile with zero vertical overflow below the frame:
 * - Arrives as a blank page.
 * - `[data-scroll-visual="true"]` portrait arrives first.
 * - Every text line writes smoothly left-to-right line-by-line while scrolling.
 */
export function PersonalSections() {
  const [openCreation, setOpenCreation] = useState<string>('01');

  return (
    <>
      {/* ── Frame 03: Things I Enjoy ──────────────────────────────────── */}
      <ScrollInkPage
        id="interests"
        pageLabel="03 / 06"
        ariaLabel="Interests and hobbies"
        maxWidthClass="max-w-[1260px]"
        heading={
          <>
            Things I <span className="italic font-medium">enjoy</span>
          </>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-10 items-center">
          {/* LEFT / TOP: Torn-paper portrait arrives first on scroll */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-start">
            <img
              data-scroll-visual="true"
              src="./assets/portrait-two-torn.webp"
              alt={PROFILE.name}
              width={839}
              height={971}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="frame3-img h-auto object-contain select-none rotate-[1deg]"
              style={{ opacity: 0 }}
            />
          </div>

          {/* RIGHT / BOTTOM: Intro + compact 2-column interests grid */}
          <div className="lg:col-span-7">
            <p className="text-[clamp(0.76rem,2.1vw,1rem)] leading-[1.46] sm:leading-[1.65] text-ink-soft font-normal mb-2.5 sm:mb-5">
              {PROFILE.aboutLong}
            </p>

            <div className="grid grid-cols-2 gap-x-3.5 sm:gap-x-8 gap-y-2 sm:gap-y-4 border-t border-ink/25 pt-2.5 sm:pt-4">
              {PROFILE.interests.map((item) => (
                <article key={item.title} className="flex flex-col gap-0.5">
                  <h3 className="font-editorial text-[clamp(1.02rem,3vw,1.42rem)] font-semibold leading-[1.12] text-ink">
                    {item.title}
                  </h3>
                  <p className="text-[clamp(0.68rem,1.8vw,0.88rem)] leading-[1.36] sm:leading-[1.52] text-ink-soft font-normal">
                    {item.note}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </ScrollInkPage>

      {/* ── Frame 04: My Creations ────────────────────────────────────── */}
      <ScrollInkPage
        id="creations"
        pageLabel="04 / 06"
        ariaLabel="My creative work"
        maxWidthClass="max-w-[1160px]"
        heading={
          <>
            My <span className="italic font-medium">creations</span>
          </>
        }
      >
        <div className="divide-y divide-ink/25 border-b border-ink/25">
          {PROFILE.creations.map((item) => {
            const isOpen = openCreation === item.index;
            return (
              <article key={item.index} className="py-2 sm:py-3 first:pt-0.5">
                <button
                  type="button"
                  onClick={() => setOpenCreation(isOpen ? '' : item.index)}
                  aria-expanded={isOpen}
                  className="group w-full text-left grid grid-cols-1 lg:grid-cols-12 gap-0.5 lg:gap-6 items-baseline focus:outline-none"
                >
                  <div className="lg:col-span-4 flex items-baseline justify-between lg:justify-start gap-2.5 sm:gap-3.5">
                    <div className="flex items-baseline gap-2.5 sm:gap-3.5">
                      <span className="font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.16em] text-ink-muted tabular-nums">
                        {item.index}
                      </span>
                      <h3 className="font-editorial text-[clamp(1.18rem,3.4vw,1.68rem)] font-semibold leading-[1.1] text-ink transition-transform duration-200 group-hover:translate-x-1">
                        {item.title}
                      </h3>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`lg:hidden inline-block font-mono text-[14px] font-bold text-ink shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </div>

                  <p className="lg:col-span-4 text-[clamp(0.74rem,2vw,0.9rem)] text-ink-soft font-medium pl-6 lg:pl-0 leading-[1.3]">
                    {item.summary}
                  </p>

                  <div className="hidden lg:flex lg:col-span-4 items-baseline justify-end gap-4">
                    <span className="font-mono text-[10px] tracking-[0.06em] text-ink-muted break-words text-right">
                      {item.tools}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-block font-mono text-[15px] font-bold text-ink shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : 'rotate-0'
                      }`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="note-unfold mt-1.5 sm:mt-2.5 pl-4 lg:pl-0 lg:grid lg:grid-cols-12 lg:gap-6">
                    <div className="lg:col-start-2 lg:col-span-10 torn-wrap-sm">
                      <div className="torn-note space-y-1 px-3.5 sm:px-5 py-2 sm:py-3 text-[clamp(0.72rem,1.9vw,0.88rem)] leading-[1.42] sm:leading-[1.56] text-ink-soft font-normal -rotate-[0.2deg]">
                        {item.details.map((line, i) => (
                          <p key={i}>{line}</p>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </ScrollInkPage>

      {/* ── Frame 05: My Journey ──────────────────────────────────────── */}
      <ScrollInkPage
        id="journey"
        pageLabel="05 / 06"
        ariaLabel="My journey and values"
        maxWidthClass="max-w-[1360px]"
        heading={
          <>
            My <span className="italic font-medium">journey</span>
          </>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-5 lg:gap-8 items-center">
          {/* LEFT / TOP: Torn-paper portrait arrives first on scroll */}
          <div className="lg:col-span-4 flex items-center justify-center lg:justify-start">
            <img
              data-scroll-visual="true"
              src="./assets/portrait-three-torn.webp?v=4"
              alt={PROFILE.name}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="frame5-img h-auto object-contain select-none -rotate-[1.2deg]"
              style={{ opacity: 0 }}
            />
          </div>

          {/* RIGHT / BOTTOM: Compact crisp journey timeline */}
          <div className="lg:col-span-8 divide-y divide-ink/22">
            {PROFILE.journey.map((step) => (
              <div key={step.title} className="grid grid-cols-12 gap-2 sm:gap-3 py-1.5 sm:py-2 first:pt-0 items-baseline">
                <span className="col-span-3 sm:col-span-2 font-mono text-[8.5px] sm:text-[10px] font-bold tracking-[0.12em] text-ink-muted uppercase">
                  {step.label}
                </span>
                <div className="col-span-9 sm:col-span-10">
                  <h3 className="font-editorial text-[clamp(1.04rem,3vw,1.32rem)] font-semibold leading-[1.1] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-0.5 text-[clamp(0.68rem,1.75vw,0.86rem)] leading-[1.34] sm:leading-[1.48] text-ink-soft font-normal">
                    {step.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row: Outlook · Exploring · Memories · Journal — strictly fitted inside 100svh */}
        <div className="mt-2.5 sm:mt-5 grid grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5 border-t border-ink/25 pt-2.5 sm:pt-4 items-stretch">
          <div className="lg:col-span-3">
            <p className="font-mono text-[8.5px] sm:text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase mb-1">
              Outlook
            </p>
            <ul className="space-y-0.5 sm:space-y-1">
              {PROFILE.values.slice(0, 4).map((v) => (
                <li key={v.title} className="leading-[1.2]">
                  <span className="font-editorial text-[clamp(0.9rem,2.2vw,1.06rem)] font-semibold text-ink">
                    {v.title}
                  </span>
                  <span className="hidden sm:block text-[0.76rem] text-ink-soft font-normal">
                    {v.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[8.5px] sm:text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase mb-1">
              Exploring
            </p>
            <ul className="space-y-0.5 sm:space-y-1.5 text-[clamp(0.68rem,1.7vw,0.82rem)] leading-[1.32] sm:leading-[1.44] text-ink-soft font-normal">
              {PROFILE.exploring.slice(0, 4).map((line) => (
                <li key={line} className="flex gap-1.5 sm:gap-2">
                  <span className="mt-[0.58em] h-[1.5px] w-1.5 sm:w-2 shrink-0 bg-ink" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div data-scroll-visual="true" className="lg:col-span-3 torn-wrap flex" style={{ opacity: 0 }}>
            <div className="torn-sheet w-full px-3 sm:px-4 py-2 sm:py-3.5 -rotate-[0.4deg] flex flex-col justify-center">
              <p className="font-mono text-[8.5px] sm:text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase mb-0.5 sm:mb-1">
                Memories
              </p>
              <p className="hidden sm:block font-editorial italic text-[1.12rem] leading-[1.2] font-medium text-ink mb-1">
                Personal photographs &amp; moments.
              </p>
              <p className="text-[clamp(0.66rem,1.6vw,0.78rem)] leading-[1.35] text-ink-soft font-normal">
                {PROFILE.memoryCollections.slice(0, 4).join(' · ')}
              </p>
            </div>
          </div>

          <div data-scroll-visual="true" className="lg:col-span-3 torn-wrap flex" style={{ opacity: 0 }}>
            <div className="torn-sheet w-full px-3 sm:px-4 py-2 sm:py-3.5 rotate-[0.4deg] flex flex-col justify-center">
              <p className="font-mono text-[8.5px] sm:text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase mb-0.5 sm:mb-1">
                Journal
              </p>
              <p className="hidden sm:block font-editorial italic text-[1.12rem] leading-[1.2] font-medium text-ink mb-1">
                Short notes &amp; reflections.
              </p>
              <p className="text-[clamp(0.66rem,1.6vw,0.78rem)] leading-[1.35] text-ink-soft font-normal">
                {PROFILE.journalPrompts.slice(0, 3).join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </ScrollInkPage>
    </>
  );
}
