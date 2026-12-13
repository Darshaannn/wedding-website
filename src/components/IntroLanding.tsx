import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { WEDDING_CONFIG } from '../config/wedding';
import './IntroLanding.css';

interface IntroLandingProps {
  onIntroComplete: () => void;
}

/**
 * Intro assets (optimized WebPs derived from the approved scene renders).
 * 1920w desktop + 900w mobile variants; PNG originals remain in
 * /assets/images for the legacy CinematicOpening path.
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

type IntroStage = 'closed' | 'wide' | 'ready';

export function IntroLanding({ onIntroComplete }: IntroLandingProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const titlesRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const enterBtnRef = useRef<HTMLButtonElement>(null);
  const wideRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLImageElement>(null);

  const [imagesReady, setImagesReady] = useState(false);
  const [stage, setStage] = useState<IntroStage>('closed');
  const [reducedMotion, setReducedMotion] = useState(false);
  const enteringRef = useRef(false);
  const mountedRef = useRef(true);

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

  // ---- Move focus into the intro once it renders ----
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

  const handleOpen = () => {
    if (stage !== 'closed') return;

    if (reducedMotion) {
      gsap.set(overlayRef.current, { display: 'none' });
      gsap.set(wideRef.current, { opacity: 0 });
      gsap.set(closeRef.current, { opacity: 1, scale: 1 });
      setStage('ready');
      return;
    }

    // Timeline 1: panel exit (~0.5s) + wide establishing reveal (~1.9s).
    // Plain timeline (no gsap.context) so cleanup never reverts styles.
    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        if (mountedRef.current && !enteringRef.current) setStage('wide');
      },
    });

    tl.to(overlayRef.current, { opacity: 0, duration: 0.5, ease: 'power2.in' }, 0);
    tl.to(titlesRef.current, { y: -24, duration: 0.5, ease: 'power2.in' }, 0);
    tl.set(overlayRef.current, { display: 'none' }, 0.5);

    // Wide shot: fade in while gently pushing 1.00 -> 1.06
    tl.fromTo(
      wideRef.current,
      { opacity: 0, scale: 1 },
      { opacity: 1, scale: 1.06, duration: 1.9, ease: 'power2.out' },
      0.15,
    );
  };

  // Timeline 2: wide -> close crossfade + settle (2.5s), then reveal CTA stage.
  useEffect(() => {
    if (stage !== 'wide' || reducedMotion) return;

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: () => {
        if (mountedRef.current && !enteringRef.current) setStage('ready');
      },
    });

    tl.to(wideRef.current, { opacity: 0, duration: 2.5 }, 0);
    tl.fromTo(
      closeRef.current,
      { opacity: 0, scale: 1.08 },
      { opacity: 1, scale: 1, duration: 2.5 },
      0,
    );

    return () => {
      tl.kill();
    };
  }, [stage, reducedMotion]);

  // Reveal "Enter Celebration" once the zoom has settled, then focus it.
  useEffect(() => {
    if (stage !== 'ready') return;

    if (reducedMotion) {
      enterBtnRef.current?.focus();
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

      <div className="intro-scrim" aria-hidden="true" />

      <div ref={overlayRef} className="intro-overlay">
        <div ref={titlesRef} className="intro-titles">
          <p className="intro-monogram">{couple.monogram}</p>
          <h1 className="intro-names">
            {couple.bride} <span className="intro-amp">&amp;</span> {couple.groom}
          </h1>
          <p className="intro-subtitle">{WEDDING_CONFIG.identity.theme}</p>
          <p className="intro-meta">
            {countdown.dateLabel} · {countdown.venueDisplay}
          </p>
        </div>
        <button
          ref={openBtnRef}
          type="button"
          className="intro-cta"
          onClick={handleOpen}
          aria-label={`Open invitation for ${couple.bride} and ${couple.groom}`}
        >
          Click to Open
        </button>
      </div>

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
