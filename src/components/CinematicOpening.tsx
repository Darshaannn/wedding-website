import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from '../config/wedding';
import { FallingLeaves } from './FallingLeaves';
import { FrameSequenceCanvas } from './FrameSequenceCanvas';
import { SunlightOverlay } from './SunlightOverlay';
import './CinematicOpening.css';

gsap.registerPlugin(ScrollTrigger);

interface CinematicOpeningProps {
  onSkipIntro: () => void;
}

export function CinematicOpening({ onSkipIntro }: CinematicOpeningProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<number>(0);
  const arrivalRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);

  const [posterError, setPosterError] = useState(false);
  const [isOpeningActive, setIsOpeningActive] = useState(true);
  const [showSkip, setShowSkip] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause environmental overlays when opening is offscreen
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOpeningActive(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // GSAP ScrollTrigger for pinned cinematic timeline & video scrubbing
  useEffect(() => {
    if (reducedMotion) return;

    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const arrival = arrivalRef.current;
    const reveal = revealRef.current;

    if (!wrapper || !stage || !arrival || !reveal) return;

    const ctx = gsap.context(() => {
      const revealItems = reveal.querySelectorAll('.reveal-item');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          pin: stage,
          scrub: 0.4,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            progressRef.current = p;
            setShowSkip(p < 0.88);
          },
        },
      });

      // Stage A -> Stage B: Fade out arrival typography
      tl.to(
        arrival,
        {
          opacity: 0,
          y: -24,
          duration: 0.18,
          ease: 'power2.out',
        },
        0.08,
      );

      // Stage C -> Stage D: Reveal grand courtyard typography
      tl.to(
        reveal,
        {
          opacity: 1,
          duration: 0.05,
        },
        0.72,
      );

      tl.fromTo(
        revealItems,
        { opacity: 0, y: 18, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          stagger: 0.05,
          duration: 0.15,
          ease: 'power2.out',
        },
        0.74,
      );
    }, wrapper);

    return () => ctx.revert();
  }, [reducedMotion]);

  const { couple, identity, media, scroll } = WEDDING_CONFIG;

  return (
    <section
      ref={wrapperRef}
      aria-label="Cinematic Wedding Opening"
      className={`cinematic-opening-wrapper ${reducedMotion ? 'is-reduced-motion' : ''}`}
      style={{
        height: reducedMotion ? '100dvh' : `${scroll.openingHeightVh}vh`,
      }}
    >
      <div ref={stageRef} className="cinematic-stage">
        {/* Media Layer: Immediate Poster + Scroll-Controlled Video */}
        <div className="cinematic-media-layer">
          {!posterError && (
            <img
              src={media.posterSrc}
              alt="Sahyadri mountains and riverside Maharashtrian Wada"
              className="cinematic-poster"
              fetchPriority="high"
              onError={() => setPosterError(true)}
            />
          )}

          {!reducedMotion && (
            <FrameSequenceCanvas
              progressRef={progressRef}
              active={isOpeningActive}
              reducedMotion={reducedMotion}
            />
          )}
        </div>

        <div className="cinematic-scrim" aria-hidden="true" />

        {/* Environmental Overlays */}
        <SunlightOverlay active={isOpeningActive} reducedMotion={reducedMotion} />
        <FallingLeaves active={isOpeningActive} reducedMotion={reducedMotion} />

        {/* Stage A: Arrival */}
        <div ref={arrivalRef} className="stage-arrival">
          <div className="arrival-monogram">{couple.monogram}</div>
          <div className="arrival-quote-zone">
            <p className="arrival-intro">{identity.introLine}</p>
          </div>
          <div className="scroll-indicator" aria-hidden="true">
            <span className="scroll-indicator-label">Scroll</span>
            <span className="scroll-indicator-line" />
          </div>
        </div>

        {/* Stage D: Grand Reveal */}
        <div ref={revealRef} className="stage-reveal">
          <div className="reveal-backdrop">
            <p className="reveal-families reveal-item">{identity.familiesLine}</p>
            <h1 className="reveal-names reveal-item">
              {couple.bride}
              <span className="reveal-ampersand">&amp;</span>
              {couple.groom}
            </h1>
            <div className="reveal-flourish reveal-item" aria-hidden="true">
              <span className="reveal-flourish-line" />
              <span className="reveal-flourish-diamond" />
              <span className="reveal-flourish-line" />
            </div>
            <p className="reveal-theme reveal-item">{identity.theme}</p>
            <p className="reveal-marathi reveal-item" lang="mr">
              {identity.marathiTitle}
            </p>
          </div>
          <p className="reveal-continue reveal-item">{identity.continuePrompt}</p>
        </div>
      </div>

      {/* Discreet Skip Intro */}
      <button
        type="button"
        onClick={onSkipIntro}
        className={`skip-intro-btn ${!showSkip || reducedMotion ? 'is-hidden' : ''}`}
      >
        Skip Intro
      </button>
    </section>
  );
}
