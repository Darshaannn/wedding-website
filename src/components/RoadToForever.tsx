import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG, type WeddingEvent } from '../config/wedding';
import { CeremonyIllustration } from './CeremonyIllustration';
import { BaraatProcession } from './BaraatProcession';
import {
  BrideSideGuests,
  HomeLandmark,
  MandapLandmark,
  NewlywedCouple,
} from './WeddingLandmarks';
import './RoadToForever.css';

gsap.registerPlugin(ScrollTrigger);

interface RoadToForeverProps {
  onModalOpenChange?: (isOpen: boolean) => void;
}

export function RoadToForever({ onModalOpenChange }: RoadToForeverProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const baraatRef = useRef<HTMLDivElement | null>(null);
  const coupleRef = useRef<HTMLDivElement | null>(null);
  const mandapModuleRef = useRef<HTMLElement | null>(null);
  const homeRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const visibleEvents = WEDDING_CONFIG.celebrations.events.filter((e) => e.visible);
  const [activeIndex, setActiveIndex] = useState(0);
  const [doorOpenProgress, setDoorOpenProgress] = useState(0);
  const [storyState, setStoryState] = useState<'pre-wedding' | 'at-mandap' | 'post-wedding'>('pre-wedding');
  const [selectedEvent, setSelectedEvent] = useState<WeddingEvent | null>(null);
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

  useEffect(() => {
    onModalOpenChange?.(selectedEvent !== null);
    if (!selectedEvent) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent, onModalOpenChange]);

  useEffect(() => {
    if (reducedMotion) return;

    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;

    if (!wrapper || !stage || !track) return;

    const ctx = gsap.context(() => {
      const getTravelDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth);

      const tween = gsap.to(track, {
        x: () => -getTravelDistance(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: () => `+=${Math.max(window.innerHeight * 2, getTravelDistance() * 1.15)}`,
          pin: stage,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const mandapLeft = mandapModuleRef.current?.offsetLeft ?? track.scrollWidth * 0.65;
            const homeLeft = homeRef.current?.offsetLeft ?? track.scrollWidth - 180;
            const baraatWidth = baraatRef.current?.offsetWidth ?? 340;

            // Physical stopping boundary: front edge of horse stops BEFORE mandap entrance
            const baraatStopX = Math.max(0, mandapLeft - baraatWidth - 16);
            const mandapProgress = 0.65;

            if (baraatRef.current) {
              const rawX = (p / mandapProgress) * baraatStopX;
              const clampedX = Math.min(baraatStopX, rawX);
              baraatRef.current.style.transform = `translate3d(${clampedX}px, 0, 0)`;
            }

            // Mutually exclusive 3-state story continuity
            if (p < 0.62) {
              setStoryState('pre-wedding');
            } else if (p < 0.70) {
              setStoryState('at-mandap');
            } else {
              setStoryState('post-wedding');
            }

            // Post-wedding: Only Navra + Patni walk from Mandap to Home doorway
            if (coupleRef.current) {
              if (p < 0.70) {
                coupleRef.current.style.opacity = '0';
              } else {
                const postP = (p - 0.70) / 0.30;
                const startX = mandapLeft + 48;
                const endX = homeLeft + 46;
                const coupleX = startX + postP * (endX - startX);
                const enterFade = p > 0.95 ? Math.max(0, 1 - (p - 0.95) / 0.05) : 1;
                coupleRef.current.style.opacity = String(enterFade);
                coupleRef.current.style.transform = `translate3d(${coupleX}px, 0, 0)`;
              }
            }

            const doorP = p > 0.88 ? Math.min(1, (p - 0.88) / 0.08) : 0;
            setDoorOpenProgress(doorP);

            const idx = Math.min(
              visibleEvents.length - 1,
              Math.max(0, Math.round(p * (visibleEvents.length - 1))),
            );
            setActiveIndex(idx);
          },
        },
      });

      scrollTriggerRef.current = tween.scrollTrigger ?? null;
    }, wrapper);

    return () => {
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [reducedMotion, visibleEvents.length]);

  const navigateToEvent = (targetIdx: number) => {
    const st = scrollTriggerRef.current;
    if (!st || visibleEvents.length <= 1) return;
    const clamped = Math.max(0, Math.min(visibleEvents.length - 1, targetIdx));
    const progress = clamped / (visibleEvents.length - 1);
    const targetScroll = st.start + progress * (st.end - st.start);
    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  const { heading, supportingHeading, introLine } = WEDDING_CONFIG.celebrations;

  return (
    <section
      id="road-to-forever"
      ref={wrapperRef}
      aria-label="The Road to Forever — Our Wedding Celebrations"
      className={`road-wrapper ${reducedMotion ? 'is-reduced-motion' : ''}`}
    >
      <div ref={stageRef} className="road-stage">
        <header className="road-header">
          <div className="road-heading-group">
            <p className="road-supporting">{supportingHeading}</p>
            <h2 className="road-heading">{heading}</h2>
          <div className="road-intro-row">
            <p className="road-intro">{introLine}</p>
          </div>
          </div>

          <div className="road-controls" aria-label="Celebration navigation">
            <button
              type="button"
              className="road-arrow-btn"
              onClick={() => navigateToEvent(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous celebration"
            >
              ←
            </button>
            <span className="road-progress-text" aria-live="polite">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(visibleEvents.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="road-arrow-btn"
              onClick={() => navigateToEvent(activeIndex + 1)}
              disabled={activeIndex === visibleEvents.length - 1}
              aria-label="Next celebration"
            >
              →
            </button>
          </div>
        </header>

        <div className="road-track-viewport">
          <div ref={trackRef} className="road-track">
            {/* Real Winding Illustrated Charcoal Road (#303530) */}
            <div className="wedding-road-rail" aria-hidden="true">
              <svg
                viewBox="0 0 1200 58"
                preserveAspectRatio="none"
                className="wedding-road-svg"
              >
                <path
                  d="M0 32 Q 150 14, 300 32 T 600 32 T 900 32 T 1200 32"
                  stroke="#C3A064"
                  strokeWidth="40"
                  fill="none"
                />
                <path
                  d="M0 32 Q 150 14, 300 32 T 600 32 T 900 32 T 1200 32"
                  stroke="#303530"
                  strokeWidth="36"
                  fill="none"
                />
                <path
                  d="M0 32 Q 150 14, 300 32 T 600 32 T 900 32 T 1200 32"
                  stroke="#F7EFDF"
                  strokeWidth="1.8"
                  strokeDasharray="14 12"
                  fill="none"
                />
              </svg>
            </div>

            <div ref={baraatRef} className="wedding-road-baraat">
              <BaraatProcession showGroom={storyState === 'pre-wedding'} />
            </div>

            <div ref={coupleRef} className="wedding-road-couple">
              <NewlywedCouple />
            </div>

            {visibleEvents.map((ev, idx) => {
              const isActive = idx === activeIndex;
              return (
                <article
                  key={ev.id}
                  ref={ev.isMainCeremony ? mandapModuleRef : undefined}
                  className={`event-module ${isActive ? 'is-active' : ''} ${
                    ev.isMainCeremony ? 'is-main-ceremony' : ''
                  }`}
                >
                  {ev.isMainCeremony && (
                    <div className="event-mandap-landmark">
                      <MandapLandmark
                        mandapState={
                          storyState === 'pre-wedding'
                            ? 'bride-only'
                            : storyState === 'at-mandap'
                              ? 'both'
                              : 'empty'
                        }
                      />
                      <BrideSideGuests />
                    </div>
                  )}
                  <span className="event-major-tick" aria-hidden="true" />
                  <span className="event-node" aria-hidden="true" />

                  <div className="event-meta-row">
                    <div className="event-date-group">
                      <span className="event-day">{ev.date}</span>
                      <span className="event-date">{ev.startTime}</span>
                    </div>
                    <CeremonyIllustration
                      type={ev.illustration}
                      accentColor={ev.accentColor}
                    />
                  </div>

                  <div className="event-titles">
                    <h3 className="event-title-en">{ev.englishTitle}</h3>
                    {ev.marathiTitle && (
                    <span className="event-title-mr" lang="mr">
                      {ev.marathiTitle}
                    </span>
                  )}
                  </div>

                  <p className="event-description">{ev.description}</p>

                  <button
                    type="button"
                    className="event-explore-btn"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    Explore Ceremony ↗
                  </button>

                  <button
                    type="button"
                    className="event-photo-btn"
                    onClick={() => setSelectedEvent(ev)}
                    aria-label={`Explore ${ev.englishTitle}`}
                  >
                    <img
                      src={ev.photoSrc}
                      alt={`${ev.englishTitle} (${ev.marathiTitle})`}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="event-photo-img"
                      style={{ objectPosition: ev.focalPoint }}
                    />
                  </button>
                </article>
              );
            })}
            {/* Home Landmark at the end of the wedding road */}
            <div ref={homeRef} className="road-home-landmark" aria-hidden="true">
              <HomeLandmark doorOpenProgress={doorOpenProgress} />
            </div>
          </div>
        </div>
      </div>

      {/* Stage E: Final Couple Photo Below Timeline */}
      <div className="road-finale-section">
        <p className="road-finale-label">And so, our forever begins.</p>
        <div className="road-finale-frame">
          <img
            src="/assets/demo/9.webp"
            alt="Shivya Pasricha and Pranav Luthra together"
            loading="lazy"
            decoding="async"
            className="road-finale-img"
          />
        </div>
      </div>

      {selectedEvent && (
        <div
          className="event-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="event-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="event-modal-close"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close event details"
              autoFocus
            >
              ×
            </button>
            <h3 id="event-modal-title" className="event-modal-title-en">
              {selectedEvent.englishTitle}
            </h3>
            <p className="event-modal-title-mr" lang="mr">
              {selectedEvent.marathiTitle || ''}
            </p>
            <div className="event-modal-details">
              <p className="event-modal-row">
                <strong>Date:</strong> {selectedEvent.day} · {selectedEvent.date}
              </p>
              <p className="event-modal-row">
                <strong>Time:</strong> {selectedEvent.startTime}
                {selectedEvent.endTime ? ` – ${selectedEvent.endTime}` : ''}
              </p>
              <p className="event-modal-row">
                <strong>Venue:</strong> {selectedEvent.venue}
              </p>
              {selectedEvent.dressCode && (
                <p className="event-modal-row">
                  <strong>Dress Code:</strong> {selectedEvent.dressCode}
                </p>
              )}
            </div>
            <p className="event-modal-desc">{selectedEvent.description}</p>
            {selectedEvent.mapUrl && (
              <p style={{ marginTop: '1rem' }}>
                <a
                  href={selectedEvent.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: '#681E2D',
                    textDecoration: 'underline',
                    fontSize: '0.88rem',
                  }}
                >
                  Get Directions →
                </a>
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
