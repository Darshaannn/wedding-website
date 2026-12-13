import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { WEDDING_CONFIG } from '../config/wedding';
import './IntroLanding.css';

interface IntroLandingProps {
  onIntroComplete: () => void;
  onMusicToggle: (enabled: boolean) => void;
  musicEnabled: boolean;
}

/**
 * Intro assets (approved toy-scene WebPs).
 * Desktop: 1672x941, Mobile: 900x507
 * Shows miniature bride/groom/guests in Kasauli garden mandap.
 */
const INTRO_WIDE = '/assets/intro/hero-wide.webp';
const INTRO_WIDE_SM = '/assets/intro/hero-wide-sm.webp';

const isNarrowViewport = () =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

/** Preload an image, resolving on load OR error so the intro can never trap. */
function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

type IntroStage = 'invitation' | 'revealing' | 'settled';

export function IntroLanding({ onIntroComplete, onMusicToggle, musicEnabled }: IntroLandingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const invitationRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const titlesRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const wideRef = useRef<HTMLImageElement>(null);
  const petalsRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);
  const musicToggleRef = useRef<HTMLButtonElement>(null);
  const previewRef = useRef<HTMLImageElement>(null);

  const [imagesReady, setImagesReady] = useState(false);
  const [stage, setStage] = useState<IntroStage>('invitation');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [opening, setOpening] = useState(false);
  const [scrollUnlocked, setScrollUnlocked] = useState(false);
  const enteringRef = useRef(false);
  const mountedRef = useRef(true);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // ---- Mounted tracking (guards async tweens after Escape/unmount) ----
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ---- Reduced motion (live-updates if the OS setting changes) ----
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // ---- Preload wide image with a 2.5s safety timeout ----
  useEffect(() => {
    let cancelled = false;
    const narrow = isNarrowViewport();
    const wideSrc = narrow ? INTRO_WIDE_SM : INTRO_WIDE;

    const timeout = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 2500);
    });
    const ready = preloadImage(wideSrc);

    Promise.race([ready, timeout]).then(() => {
      if (!cancelled) setImagesReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // ---- Move focus into the invitation once it renders ----
  useEffect(() => {
    if (imagesReady) openBtnRef.current?.focus();
  }, [imagesReady]);

  // ---- Body scroll lock while invitation is closed (restored on unmount) ----
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const scrollY = window.scrollY;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, []);

  // ---- Escape key skips straight into the site (never trapped) ----
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !enteringRef.current) {
        enteringRef.current = true;
        onIntroComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onIntroComplete]);

  // ---- Skip Intro button handler ----
  const handleSkip = useCallback(() => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    tlRef.current?.kill();
    gsap.killTweensOf([
      wideRef.current,
      invitationRef.current,
      leftPanelRef.current,
      rightPanelRef.current,
      titlesRef.current,
      petalsRef.current,
      scrollIndicatorRef.current,
    ]);
    gsap.set(rootRef.current, { opacity: 0 });
    setScrollUnlocked(true);
    onIntroComplete();
  }, [onIntroComplete]);

  // ---- Open handler ----
  const handleOpen = useCallback(() => {
    if (stage !== 'invitation' || opening) return;
    setOpening(true);
    setStage('revealing');

    if (reducedMotion) {
      gsap.set(invitationRef.current, { display: 'none' });
      gsap.set(leftPanelRef.current, { xPercent: -100 });
      gsap.set(rightPanelRef.current, { xPercent: 100 });
      gsap.set(previewRef.current, { opacity: 0 });
      gsap.set(wideRef.current, { opacity: 1, scale: 1 });
      gsap.set(petalsRef.current, { opacity: 1 });
      gsap.set(scrollIndicatorRef.current, { opacity: 1, y: 0 });
      setStage('settled');
      setScrollUnlocked(true);
      return;
    }

    // Kill any existing timeline
    tlRef.current?.kill();

    // Timeline: invitation panel unfold (0.9s) + wide reveal + petal shower + camera push (1.8s)
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        if (mountedRef.current && !enteringRef.current) {
          setStage('settled');
          setScrollUnlocked(true);
        }
      },
    });

    tlRef.current = tl;

    // 1. Typography fade out (0.4s)
    tl.to(titlesRef.current, { opacity: 0, y: -20, duration: 0.4, ease: 'power2.in' }, 0);
    tl.to(openBtnRef.current, { opacity: 0, scale: 0.9, duration: 0.3, ease: 'power2.in' }, 0.1);

    // 2. Left/right panels open like invitation (0.9s)
    tl.to(leftPanelRef.current, { xPercent: -100, duration: 0.9, ease: 'power3.out' }, 0.15);
    tl.to(rightPanelRef.current, { xPercent: 100, duration: 0.9, ease: 'power3.out' }, 0.15);

    // 3. Preview blur fade out as panels open
    tl.to(previewRef.current, { opacity: 0, duration: 0.6, ease: 'power2.out' }, 0.3);

    // 4. Wide image reveal (starts as panels open)
    tl.fromTo(
      wideRef.current,
      { opacity: 0, scale: 1.04 },
      { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' },
      0.4,
    );

    // 5. Petal shower during wide reveal
    if (petalsRef.current) {
      tl.fromTo(
        petalsRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: 'power2.out' },
        0.5,
      );
    }

    // 6. Camera push-in toward couple (single image continuous zoom: 1.0 -> 1.18)
    tl.to(
      wideRef.current,
      { scale: 1.18, duration: 1.8, ease: 'power2.inOut' },
      1.2,
    );

    // 7. Subtle parallax: petals fall slightly faster
    if (petalsRef.current) {
      tl.to(
        petalsRef.current,
        { y: '2vh', duration: 1.8, ease: 'power2.inOut' },
        1.2,
      );
    }

    // 8. Scroll indicator appears as camera settles
    tl.fromTo(
      scrollIndicatorRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
      2.8,
    );
  }, [stage, opening, reducedMotion]);

  // Music toggle handler
  const handleMusicToggle = useCallback(() => {
    onMusicToggle(!musicEnabled);
  }, [musicEnabled, onMusicToggle]);

  const { couple, countdown } = WEDDING_CONFIG;
  const narrow = isNarrowViewport();
  const wideSrc = narrow ? INTRO_WIDE_SM : INTRO_WIDE;

  if (!imagesReady) {
    return (
      <div className="intro-loading" aria-hidden="true">
        <div className="intro-loading-spinner" />
      </div>
    );
  }

  const isSettled = stage === 'settled';

  return (
    <div
      ref={rootRef}
      id="intro-hero"
      className={`intro-hero${scrollUnlocked ? ' scroll-unlocked' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Wedding invitation intro"
    >
      {/* Preview image for invitation screen - softly blurred wide scene */}
      <img
        ref={previewRef}
        className="intro-preview"
        src={wideSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />

      {/* Wide establishing shot - full miniature wedding scene (single image for camera push) */}
      <img
        ref={wideRef}
        className="intro-image intro-image--wide"
        src={wideSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />

      {/* Subtle atmospheric petals */}
      <div ref={petalsRef} className="intro-petals" aria-hidden="true">
        <div className="petal" style={{ left: '12%', width: '10px', height: '10px', animationDelay: '0s', animationDuration: '9s' }} />
        <div className="petal" style={{ left: '28%', width: '8px', height: '8px', animationDelay: '1.5s', animationDuration: '10s' }} />
        <div className="petal" style={{ left: '42%', width: '12px', height: '12px', animationDelay: '3s', animationDuration: '8s' }} />
        <div className="petal" style={{ left: '58%', width: '9px', height: '9px', animationDelay: '4.5s', animationDuration: '9.5s' }} />
        <div className="petal" style={{ left: '72%', width: '11px', height: '11px', animationDelay: '6s', animationDuration: '8.5s' }} />
        <div className="petal" style={{ left: '85%', width: '7px', height: '7px', animationDelay: '7.5s', animationDuration: '10.5s' }} />
        <div className="petal" style={{ left: '92%', width: '10px', height: '10px', animationDelay: '2s', animationDuration: '9s' }} />
        <div className="petal" style={{ left: '5%', width: '8px', height: '8px', animationDelay: '5s', animationDuration: '11s' }} />
      </div>

      {/* Premium invitation cover (Screen 01) - unfolds into two panels */}
      <div ref={invitationRef} className="intro-invitation" role="document">
        {/* Left panel */}
        <div ref={leftPanelRef} className="invitation-panel invitation-panel--left" aria-hidden="true">
          <div className="panel-content">
            <div className="panel-floral" aria-hidden="true">
              <svg viewBox="0 0 120 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M60 170 C30 150, 10 120, 20 80 C30 40, 60 20, 60 20 C60 20, 90 40, 100 80 C110 120, 90 150, 60 170 Z" stroke="#B59B70" stroke-width="1.5" fill="none" opacity="0.6"/>
                <path d="M60 150 C45 135, 35 110, 40 80 C45 45, 60 25, 60 25 C60 25, 75 45, 80 80 C85 110, 75 135, 60 150 Z" stroke="#DCC0B6" stroke-width="1" fill="none" opacity="0.5"/>
                <circle cx="60" cy="75" r="8" fill="#B59B70" opacity="0.3"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div ref={rightPanelRef} className="invitation-panel invitation-panel--right" aria-hidden="true">
          <div className="panel-content">
            <div className="panel-floral" aria-hidden="true">
              <svg viewBox="0 0 120 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M60 170 C30 150, 10 120, 20 80 C30 40, 60 20, 60 20 C60 20, 90 40, 100 80 C110 120, 90 150, 60 170 Z" stroke="#B59B70" stroke-width="1.5" fill="none" opacity="0.6"/>
                <path d="M60 150 C45 135, 35 110, 40 80 C45 45, 60 25, 60 25 C60 25, 75 45, 80 80 C85 110, 75 135, 60 150 Z" stroke="#DCC0B6" stroke-width="1" fill="none" opacity="0.5"/>
                <circle cx="60" cy="75" r="8" fill="#B59B70" opacity="0.3"/>
              </svg>
            </div>
          </div>
        </div>

        {/* Central content */}
        <div ref={titlesRef} className="invitation-content">
          <p className="invitation-monogram">{couple.monogram}</p>
          <p className="invitation-tagline">A celebration of love</p>
          <h1 className="invitation-names">
            {couple.bride} <span className="invitation-amp">&amp;</span> {couple.groom}
          </h1>
          <p className="invitation-meta">
            {countdown.dateLabel} · {countdown.venueDisplay}
          </p>
        </div>

        {/* Bottom controls: CTA + Music toggle */}
        <div className="invitation-controls">
          <button
            ref={openBtnRef}
            type="button"
            className="invitation-cta"
            onClick={handleOpen}
            aria-label={`Open invitation for ${couple.bride} and ${couple.groom}`}
          >
            Click to Open
          </button>

          <button
            ref={musicToggleRef}
            type="button"
            className={`invitation-music-toggle${musicEnabled ? ' is-playing' : ''}`}
            onClick={handleMusicToggle}
            aria-label={musicEnabled ? 'Disable background music' : 'Enable background music'}
            aria-pressed={musicEnabled}
          >
            <span className="music-icon" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 5v14" />
                <path d="M19 5v14" />
                <path d="M3 17v-6a6 6 0 0 1 12 0v6" />
                <path d="M3 7v6a6 6 0 0 0 12 0v-6" />
              </svg>
            </span>
            <span className="music-text">
              {musicEnabled ? 'Music On' : 'Music Off'}
            </span>
          </button>
        </div>
      </div>

      {/* Skip Intro - accessible during reveal, fades after settled */}
      <button
        ref={skipBtnRef}
        type="button"
        className={`intro-skip${isSettled ? ' is-hidden' : ''}`}
        onClick={handleSkip}
        aria-label="Skip introduction and enter website"
      >
        Skip Intro
      </button>

      {/* Scroll indicator - appears after camera push settles */}
      <div ref={scrollIndicatorRef} className="scroll-indicator" aria-hidden="true">
        <p className="scroll-text">Scroll to discover our story</p>
        <div className="scroll-chevron" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </div>
      </div>
    </div>
  );
}