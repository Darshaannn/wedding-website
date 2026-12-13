import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WEDDING_CONFIG } from '../config/wedding';
import './IntroLanding.css';

interface IntroLandingProps {
  onIntroComplete: () => void;
}

/**
 * Intro assets (approved toy-scene WebPs).
 * Desktop: 1672x941, Mobile: 900x507
 * Must show miniature bride/groom/guests in Kasauli garden mandap.
 */
const INTRO_WIDE = '/assets/intro/hero-wide.webp';
const INTRO_WIDE_SM = '/assets/intro/hero-wide-sm.webp';
const INTRO_CLOSE = '/assets/intro/hero-close.webp';
const INTRO_CLOSE_SM = '/assets/intro/hero-close-sm.webp';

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

type IntroStage = 'invitation' | 'wide' | 'zoom' | 'ready';

export function IntroLanding({ onIntroComplete }: IntroLandingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const invitationRef = useRef<HTMLDivElement>(null);
  const titlesRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const enterBtnRef = useRef<HTMLButtonElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const wideRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLImageElement>(null);
  const petalsRef = useRef<HTMLDivElement>(null);

  const [imagesReady, setImagesReady] = useState(false);
  const [stage, setStage] = useState<IntroStage>('invitation');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [opening, setOpening] = useState(false);
  const enteringRef = useRef(false);
  const mountedRef = useRef(true);
  const previewRef = useRef<HTMLImageElement>(null);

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

  // ---- Preload both hero images with a 2.5s safety timeout ----
  useEffect(() => {
    let cancelled = false;
    const narrow = isNarrowViewport();
    const wideSrc = narrow ? INTRO_WIDE_SM : INTRO_WIDE;
    const closeSrc = narrow ? INTRO_CLOSE_SM : INTRO_CLOSE;

    const timeout = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 2500);
    });
    const ready = Promise.all([preloadImage(wideSrc), preloadImage(closeSrc)]);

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

  // ---- Body scroll lock while intro is mounted (restored on unmount) ----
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
  const handleSkip = () => {
    if (enteringRef.current) return;
    enteringRef.current = true;
    gsap.killTweensOf([wideRef.current, closeRef.current, invitationRef.current, titlesRef.current, enterBtnRef.current, petalsRef.current]);
    gsap.set(rootRef.current, { opacity: 0 });
    onIntroComplete();
  };

  const handleOpen = () => {
    if (stage !== 'invitation' || opening) return;
    setOpening(true);

    if (reducedMotion) {
      gsap.set(invitationRef.current, { display: 'none' });
      gsap.set(wideRef.current, { opacity: 0 });
      gsap.set(closeRef.current, { opacity: 1, scale: 1 });
      gsap.set(previewRef.current, { opacity: 0 });
      setStage('ready');
      return;
    }

    // Timeline 1: invitation exit (~0.65s) + wide establishing reveal (~0.7s)
    // Hold wide for ~0.6s before starting push-in
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        if (mountedRef.current && !enteringRef.current) setStage('wide');
      },
    });

    // Invitation panel fade out
    tl.to(invitationRef.current, { opacity: 0, duration: 0.65, ease: 'power2.in' }, 0);
    tl.to(titlesRef.current, { y: -30, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0);
    tl.set(invitationRef.current, { display: 'none' }, 0.65);

    // Wide shot: fade in preview, then reveal full wide image
    tl.to(previewRef.current, { opacity: 0, duration: 0.4, ease: 'power2.out' }, 0.2);
    tl.fromTo(
      wideRef.current,
      { opacity: 0, scale: 1.02 },
      { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' },
      0.3,
    );

    // Subtle ambient scale drift on wide (1.0 -> 1.03) during hold
    tl.to(
      wideRef.current,
      { scale: 1.03, duration: 0.8, ease: 'none' },
      1.0,
    );
  };

  // Timeline 2: wide -> close cinematic push-in (2.0s)
  useEffect(() => {
    if (stage !== 'wide' || reducedMotion) return;

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => {
        if (mountedRef.current && !enteringRef.current) setStage('ready');
      },
    });

    // Crossfade with aligned couple: wide fades out while scaling slightly further
    // Close fades in from 1.05 -> 1.0, positioned so couple aligns
    tl.to(wideRef.current, { opacity: 0, scale: 1.08, duration: 2.0 }, 0);
    tl.fromTo(
      closeRef.current,
      { opacity: 0, scale: 1.05 },
      { opacity: 1, scale: 1, duration: 2.0 },
      0,
    );

    // Subtle petal animation during transition
    if (petalsRef.current) {
      tl.fromTo(
        petalsRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.8, ease: 'power2.out' },
        0.3,
      );
    }

    return () => {
      tl.kill();
    };
  }, [stage, reducedMotion]);

  // Reveal "Enter Celebration" once the close composition settles
  useEffect(() => {
    if (stage !== 'ready') return;

    if (reducedMotion) {
      enterBtnRef.current?.focus();
      skipBtnRef.current?.focus();
      return;
    }

    const tween = gsap.fromTo(
      enterBtnRef.current,
      { opacity: 0, y: 16 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: 'power3.out',
        onComplete: () => {
          if (mountedRef.current && !enteringRef.current) {
            enterBtnRef.current?.focus();
          }
        },
      },
    );

    // Skip button appears slightly after
    gsap.fromTo(
      skipBtnRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', delay: 0.2 },
    );

    return () => {
      tween.kill();
    };
  }, [stage, reducedMotion]);

  const handleEnter = () => {
    if (enteringRef.current) return;
    enteringRef.current = true;

    if (reducedMotion) {
      onIntroComplete();
      return;
    }

    gsap.to(rootRef.current, {
      opacity: 0,
      duration: 0.55,
      ease: 'power3.inOut',
      onComplete: () => {
        onIntroComplete();
      },
    });
    gsap.to(closeRef.current, {
      scale: 1.04,
      duration: 0.55,
      ease: 'power3.inOut',
    });
    gsap.to(petalsRef.current, { opacity: 0, duration: 0.3, ease: 'power2.in' });
  };

  const { couple, countdown } = WEDDING_CONFIG;
  const narrow = isNarrowViewport();
  const wideSrc = narrow ? INTRO_WIDE_SM : INTRO_WIDE;
  const closeSrc = narrow ? INTRO_CLOSE_SM : INTRO_CLOSE;

  if (!imagesReady) {
    return (
      <div className="intro-loading" aria-hidden="true">
        <div className="intro-loading-spinner" />
      </div>
    );
  }

  const isReady = stage === 'ready';

  return (
    <div
      ref={rootRef}
      className="intro-landing"
      role="dialog"
      aria-modal="true"
      aria-label="Wedding invitation intro"
    >
      {/* Preview image for invitation screen - blurred wide scene */}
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

      {/* Wide establishing shot - full miniature wedding scene */}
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

      {/* Close hero - intimate couple composition */}
      <img
        ref={closeRef}
        className="intro-image intro-image--close"
        src={closeSrc}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        fetchPriority="high"
      />

      {/* Subtle atmospheric petals */}
      <div ref={petalsRef} className="intro-petals" aria-hidden="true">
        <div className="petal" style={{ left: '15%', animationDelay: '0s', animationDuration: '8s' }} />
        <div className="petal" style={{ left: '35%', animationDelay: '1.2s', animationDuration: '9s' }} />
        <div className="petal" style={{ left: '55%', animationDelay: '2.4s', animationDuration: '7s' }} />
        <div className="petal" style={{ left: '75%', animationDelay: '3.6s', animationDuration: '8.5s' }} />
        <div className="petal" style={{ left: '85%', animationDelay: '4.8s', animationDuration: '9.5s' }} />
      </div>

      {/* Premium invitation cover (Screen 01) */}
      <div ref={invitationRef} className="intro-invitation">
        <div ref={titlesRef} className="invitation-content">
          <p className="invitation-monogram">{couple.monogram}</p>
          <h1 className="invitation-names">
            {couple.bride} <span className="invitation-amp">&amp;</span> {couple.groom}
          </h1>
          <p className="invitation-subtitle">{WEDDING_CONFIG.identity.theme}</p>
          <p className="invitation-meta">
            {countdown.dateLabel} · {countdown.venueDisplay}
          </p>
        </div>
        <button
          ref={openBtnRef}
          type="button"
          className="invitation-cta"
          onClick={handleOpen}
          aria-label={`Open invitation for ${couple.bride} and ${couple.groom}`}
        >
          Click to Open
        </button>
      </div>

      {/* Skip Intro - always accessible */}
      <button
        ref={skipBtnRef}
        type="button"
        className="intro-skip"
        onClick={handleSkip}
        aria-label="Skip introduction and enter website"
      >
        Skip Intro
      </button>

      {/* Enter Celebration CTA - appears after close settles */}
      <button
        ref={enterBtnRef}
        type="button"
        className={`intro-enter-cta${isReady ? ' is-ready' : ''}`}
        onClick={handleEnter}
        aria-label="Enter the celebration and view the website"
        aria-hidden={!isReady}
        tabIndex={isReady ? 0 : -1}
      >
        Enter Celebration
      </button>
    </div>
  );
}