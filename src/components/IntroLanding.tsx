import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { WEDDING_CONFIG } from '../config/wedding';
import { getInitialGuestName } from '../utils/guestName';
import { WeddingMusicBox } from './WeddingMusicBox';
import './IntroLanding.css';

interface IntroLandingProps {
  onIntroComplete: () => void;
  onMusicToggle: (enabled: boolean) => void;
  musicEnabled: boolean;
}

type IntroLifecycle = 'closed' | 'opening' | 'opened';

export function IntroLanding({
  onIntroComplete,
  onMusicToggle,
  musicEnabled,
}: IntroLandingProps) {
  const heroRef = useRef<HTMLElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const mountedRef = useRef(true);

  const [lifecycle, setLifecycle] = useState<IntroLifecycle>('closed');
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    mountedRef.current = true;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => {
      mountedRef.current = false;
      mq.removeEventListener('change', onChange);
      tlRef.current?.kill();
    };
  }, []);

  useEffect(() => {
    if (lifecycle !== 'opened' || reducedMotion) return;
    const video = videoRef.current;
    if (!video) return;

    const startPlayback = async () => {
      try {
        await video.play();
      } catch {
        // Static poster fallback remains visible
      }
    };

    if (video.readyState >= 2) {
      void startPlayback();
    } else {
      video.addEventListener('canplay', startPlayback, { once: true });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && document.visibilityState === 'visible') {
          void video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.1 },
    );
    if (heroRef.current) observer.observe(heroRef.current);

    const onVis = () => {
      if (document.visibilityState === 'hidden') video.pause();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      video.removeEventListener('canplay', startPlayback);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [lifecycle, reducedMotion]);

  const finishOpening = useCallback(() => {
    if (!mountedRef.current) return;
    setLifecycle('opened');
    onIntroComplete();
  }, [onIntroComplete]);

  const handleOpen = useCallback(() => {
    if (lifecycle !== 'closed') return;
    if (reducedMotion) {
      finishOpening();
      return;
    }

    setLifecycle('opening');
    const failsafe = window.setTimeout(finishOpening, 1800);

    const tl = gsap.timeline({
      onComplete: () => {
        window.clearTimeout(failsafe);
        finishOpening();
      },
    });
    tlRef.current = tl;

    if (lidRef.current) {
      tl.to(lidRef.current, {
        yPercent: -18,
        opacity: 0,
        duration: 1.05,
        ease: 'power2.inOut',
      });
    }
  }, [lifecycle, reducedMotion, finishOpening]);

  const handleSkip = useCallback(() => {
    tlRef.current?.kill();
    finishOpening();
  }, [finishOpening]);

  const { couple, countdown } = WEDDING_CONFIG;
  const firstBride = couple.bride.split(' ')[0];
  const firstGroom = couple.groom.split(' ')[0];

  return (
    <section
      id="intro-hero"
      ref={heroRef}
      aria-label="Wedding Music Box Introduction"
      className={`musicbox-hero ${lifecycle === 'opened' ? 'is-opened' : ''}`}
    >
      {lifecycle !== 'opened' ? (
        <div className="musicbox-closed-wrap">
          <div ref={lidRef} className="musicbox-lid">
            <div className="musicbox-lid-inner">
              <p className="musicbox-monogram">{couple.monogram}</p>
              <p className="musicbox-kicker" lang="hi">
                सादर आमंत्रण
              </p>
              {getInitialGuestName() && (
                <div className="musicbox-guest-greeting">
                  <p className="musicbox-guest-dear">Dear {getInitialGuestName()},</p>
                  <p className="musicbox-guest-invite">
                    With hearts full of happiness, we invite you to celebrate our forever.
                  </p>
                </div>
              )}
              <h1 className="musicbox-names">
                {couple.bride}
                <span className="musicbox-amp">&amp;</span>
                {couple.groom}
              </h1>
              <p className="musicbox-meta">
                {countdown.dateLabel} · {countdown.venueDisplay}
              </p>

              <div className="musicbox-actions">
                <button
                  type="button"
                  className="musicbox-open-btn"
                  onClick={handleOpen}
                  disabled={lifecycle === 'opening'}
                >
                  Open Invitation
                </button>
                <button
                  type="button"
                  className="musicbox-music-btn"
                  onClick={() => onMusicToggle(!musicEnabled)}
                >
                  {musicEnabled ? 'Music: On' : 'Music: Off'}
                </button>
              </div>
            </div>
          </div>

          <button type="button" className="musicbox-skip-btn" onClick={handleSkip}>
            Skip Intro
          </button>
        </div>
      ) : (
        <div className="musicbox-opened-layout">
          {/* Subtle tonal botanical corner arrangements */}
          <img
            src="/assets/book/luthra-magnolia-tree.webp"
            alt=""
            aria-hidden="true"
            className="intro-botanical-img intro-botanical-img--tr"
          />
          <img
            src="/assets/book/pasricha-blossom-tree.webp"
            alt=""
            aria-hidden="true"
            className="intro-botanical-img intro-botanical-img--bl"
          />

          <div className="musicbox-stage-wrap">
            <div className="musicbox-spotlight" aria-hidden="true" />
            <WeddingMusicBox
              monogram={couple.monogram}
              bride={couple.bride}
              groom={couple.groom}
            />
          </div>

          {/* Clean Supporting Editorial Typography */}
          <div className="musicbox-editorial">
            <p className="musicbox-ed-kicker">Together with their families</p>
            <h2 className="musicbox-ed-names">
              {firstBride} <span className="musicbox-ed-amp">&amp;</span> {firstGroom}
            </h2>
            <p className="musicbox-ed-invite">Invite you to celebrate their forever.</p>
            <div className="musicbox-ed-divider" aria-hidden="true" />
            <p className="musicbox-ed-date">{countdown.dateLabel}</p>
            <p className="musicbox-ed-venue">{countdown.venueDisplay}</p>
            <p className="musicbox-scroll-cue" aria-hidden="true">
              <span>Discover our story</span>
              <span className="musicbox-scroll-chevron">⌄</span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
