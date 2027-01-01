import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { KoiPond } from '../koi/KoiPond';
import { ScrollInkPage } from '../layout/ScrollInkPage';

/**
 * Frame 06 — Let's Connect.
 * Fits completely inside ONE 100svh viewport frame on both desktop & mobile:
 * - Arrives blank, then Koi Pond + torn mail sheet glide in (`data-scroll-visual`).
 * - Text writes smoothly line-by-line right after.
 */
export function ConnectSection({
  sectionRef,
  theme,
}: {
  sectionRef: React.RefObject<HTMLElement>;
  theme: 'light' | 'dark';
}) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sentNote, setSentNote] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      name.trim() ? `Hello Nithish — from ${name.trim()}` : 'Hello Nithish',
    );
    const body = encodeURIComponent(
      `${message.trim()}\n\n— ${name.trim() || 'Visitor'}${senderEmail.trim() ? ` (${senderEmail.trim()})` : ''}`,
    );
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setSentNote(true);
    window.setTimeout(() => setSentNote(false), 5000);
  };

  return (
    <ScrollInkPage
      id="connect"
      pageLabel="06 / 06"
      ariaLabel="Let's connect"
      maxWidthClass="max-w-[1440px]"
      sectionRef={sectionRef}
      heading={
        <>
          Let&rsquo;s <span className="italic font-medium">connect</span>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-10 items-center">
        {/* LEFT / TOP: Interactive Koi Pond arrives first on scroll */}
        <div
          data-scroll-visual="true"
          className="lg:col-span-7 lg:-ml-3"
          style={{ opacity: 0 }}
        >
          <div className="frame6-pond mx-auto lg:mx-0">
            <KoiPond theme={theme} />
          </div>
          <p className="mt-1 pl-1 sm:pl-2 font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase text-center lg:text-left">
            Tap the water to make a koi leap
          </p>
        </div>

        {/* RIGHT / BOTTOM: Compact roomy torn-paper mail & query slip */}
        <div
          data-scroll-visual="true"
          className="lg:col-span-5 torn-wrap"
          style={{ opacity: 0 }}
        >
          <div className="torn-sheet px-4 py-3.5 sm:px-7 sm:py-6 -rotate-[0.4deg] flex flex-col gap-2.5 sm:gap-3.5">
            <div>
              <p className="font-editorial italic text-[clamp(1.02rem,2.6vw,1.42rem)] font-medium leading-[1.24] text-ink-soft">
                Always glad to connect, share ideas, or talk about projects and life.
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="torn-wrap-sm inline-block">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="torn-tag inline-block px-3 sm:px-4 py-1 sm:py-1.5 font-mono text-[9.5px] sm:text-[11px] font-bold tracking-[0.04em] -rotate-[0.5deg]"
                  >
                    {PROFILE.email}
                  </a>
                </span>
                <span className="torn-wrap-sm inline-block">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="torn-tag-alt px-2.5 sm:px-3.5 py-1 sm:py-1.5 font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.14em] uppercase rotate-[0.7deg]"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </span>
              </div>
            </div>

            <div className="torn-divider hidden sm:block" aria-hidden="true" />

            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-2 sm:gap-3"
              aria-label="Send a message"
            >
              <p className="font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.18em] text-ink-muted uppercase">
                Send a query
              </p>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
                <label className="flex flex-col gap-0.5 sm:gap-1">
                  <span className="font-mono text-[9px] sm:text-[9.5px] font-bold tracking-[0.14em] text-ink-muted uppercase pl-1">
                    Name
                  </span>
                  <div className="torn-field px-3 py-1.5 sm:py-2 -rotate-[0.2deg]">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-transparent text-[0.82rem] sm:text-[0.94rem] text-ink placeholder:text-ink placeholder:opacity-70 focus:outline-none"
                    />
                  </div>
                </label>

                <label className="flex flex-col gap-0.5 sm:gap-1">
                  <span className="font-mono text-[9px] sm:text-[9.5px] font-bold tracking-[0.14em] text-ink-muted uppercase pl-1">
                    Email
                  </span>
                  <div className="torn-field px-3 py-1.5 sm:py-2 rotate-[0.2deg]">
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent text-[0.82rem] sm:text-[0.94rem] text-ink placeholder:text-ink placeholder:opacity-70 focus:outline-none"
                    />
                  </div>
                </label>
              </div>

              <label className="flex flex-col gap-0.5 sm:gap-1">
                <span className="font-mono text-[9px] sm:text-[9.5px] font-bold tracking-[0.14em] text-ink-muted uppercase pl-1">
                  Message
                </span>
                <div className="torn-field px-3 py-1.5 sm:py-2.5 -rotate-[0.15deg]">
                  <textarea
                    required
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write a quick note, idea, or question..."
                    className="w-full resize-none bg-transparent text-[0.82rem] sm:text-[0.94rem] leading-[1.45] sm:leading-[1.55] text-ink placeholder:text-ink placeholder:opacity-70 focus:outline-none"
                  />
                </div>
              </label>

              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <span className="torn-wrap-sm inline-block">
                  <button
                    type="submit"
                    className="torn-btn-ink px-5 sm:px-7 py-2 sm:py-2.5 font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.18em] uppercase -rotate-[0.45deg]"
                  >
                    Send message
                  </button>
                </span>
                {sentNote && (
                  <span className="text-[0.82rem] font-medium text-ink-soft">
                    Opening mail app&hellip;
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Organic hand-drawn ink line + torn pasted social & profile tags below the pond */}
      <footer className="mt-3 sm:mt-4 pb-0">
        <div className="torn-divider mb-2.5 sm:mb-3" aria-hidden="true" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4">
          <nav
            aria-label="Social and web profiles"
            className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3"
          >
            {PROFILE.socials.map((s, idx) => (
              <span key={s.label} className="torn-wrap-sm inline-block">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`${idx % 2 === 0 ? 'torn-tag -rotate-[0.7deg]' : 'torn-tag-alt rotate-[0.7deg]'} inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.12em] uppercase hover:rotate-0`}
                >
                  <span>{s.label}</span>
                  <span className="hidden sm:inline font-medium">/ {s.handle}</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </span>
            ))}

            <span className="torn-wrap-sm inline-block">
              <a
                href={`mailto:${PROFILE.email}`}
                className="torn-tag inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.12em] uppercase -rotate-[0.45deg] hover:rotate-0"
              >
                <span>Email</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </span>
          </nav>

          <div className="flex items-center gap-2.5 font-mono text-[9px] sm:text-[10px] font-bold tracking-[0.16em] text-ink-muted uppercase">
            <span>{PROFILE.fullName} &copy; 2026</span>
            <span className="opacity-80">&middot;</span>
            <span>{PROFILE.location}</span>
          </div>
        </div>
      </footer>
    </ScrollInkPage>
  );
}
