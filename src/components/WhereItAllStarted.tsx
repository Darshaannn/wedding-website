import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from '../config/wedding';
import './WhereItAllStarted.css';

gsap.registerPlugin(ScrollTrigger);

export function WhereItAllStarted() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const photoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const heroOuterRef = useRef<HTMLDivElement | null>(null);
  const heroInnerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(1);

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
    if (reducedMotion) return;

    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    const heading = headingRef.current;
    const heroOuter = heroOuterRef.current;
    const heroInner = heroInnerRef.current;

    if (!wrapper || !stage || !heading || !heroOuter || !heroInner) return;

    const ctx = gsap.context(() => {
      const movingEls = photoRefs.current.filter(Boolean) as HTMLDivElement[];

      // Calculate full-bleed cover scale dynamically for the 6th hero photo
      const getCoverScale = () => {
        const w = heroOuter.offsetWidth || 1;
        const h = heroOuter.offsetHeight || 1;
        const scaleX = window.innerWidth / w;
        const scaleY = window.innerHeight / h;
        return Math.max(scaleX, scaleY) * 1.04;
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          pin: stage,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = Math.min(6, Math.max(1, Math.floor(p * 6) + 1));
            setActiveIndex(idx);
          },
        },
      });

      // Set initial centered origin for travelling photos 1-5 only
      gsap.set(movingEls, {
        xPercent: -50,
        yPercent: -50,
        left: '145vw',
        top: '150vh',
        rotation: 0,
      });

      // 5 travelling photos: start after ~5% scroll, travel BOTTOM-RIGHT -> TOP-LEFT completely offscreen
      movingEls.forEach((el, idx) => {
        const startAt = 0.05 + idx * 0.11; // ~30% overlap, exits before 0.72
        tl.fromTo(
          el,
          {
            left: '145vw',
            top: '150vh',
          },
          {
            left: '-45vw',
            top: '-45vh',
            duration: 0.2,
            ease: 'none',
          },
          startAt,
        );
      });

      // Dedicated 6th Hero Photo: Outer wrapper handles ONLY position (x, y)
      gsap.set(heroOuter, {
        xPercent: -50,
        yPercent: -50,
        x: '95vw',
        y: '95vh',
        rotation: 0,
      });
      gsap.set(heroInner, {
        scale: 1,
        transformOrigin: '50% 50%',
      });

      // Phase A — Entry (72–82%): outer wrapper travels from bottom-right to exact center (x: 0, y: 0)
      tl.to(
        heroOuter,
        {
          x: 0,
          y: 0,
          duration: 0.1,
          ease: 'power2.out',
        },
        0.72,
      );

      // Phase B — Center hold (82–86%): outer wrapper stays at x: 0, y: 0; inner stays at scale: 1
      // Phase C — Cinematic expansion (86–97%): ONLY inner wrapper scales from 50% 50%
      tl.to(
        heroInner,
        {
          scale: () => getCoverScale(),
          duration: 0.11,
          ease: 'power1.inOut',
        },
        0.86,
      );

      // Phase D — Final reveal (90–97%): heading fades out gracefully
      tl.to(
        heading,
        {
          opacity: 0,
          duration: 0.07,
          ease: 'power1.out',
        },
        0.9,
      );
    }, wrapper);

    return () => ctx.revert();
  }, [reducedMotion]);

  const { photos } = WEDDING_CONFIG.whereItAllStarted;
  const sequencePhotos = photos.slice(0, 5);
  const heroPhoto = photos[5];

  return (
    <section
      id="where-it-all-started"
      ref={wrapperRef}
      aria-label="Where It All Started"
      className={`started-wrapper ${reducedMotion ? 'is-reduced-motion' : ''}`}
      style={{ height: reducedMotion ? 'auto' : '560vh' }}
    >
      <div ref={stageRef} className="started-stage">
        {/* Layer 2: Moving Photographs (Behind Heading) */}
        <div className="started-photos-layer">
          {sequencePhotos.map((photo, idx) => (
            <div
              key={photo.id}
              ref={(el) => {
                photoRefs.current[idx] = el;
              }}
              className={`memory-photo memory-photo--${photo.sizeType}`}
              style={{ aspectRatio: photo.aspectRatio }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="memory-photo-img"
                style={{ objectPosition: photo.focalPoint }}
              />
            </div>
          ))}

        {/* Dedicated 6th Hero Photo Container (Separate from travelling photos 1-5) */}
        {heroPhoto && (
          <div ref={heroOuterRef} className="memory-hero-outer">
            <div
              ref={heroInnerRef}
              className="memory-hero-inner"
              style={{ aspectRatio: heroPhoto.aspectRatio }}
            >
              <img
                src={heroPhoto.src}
                alt={heroPhoto.alt}
                loading="lazy"
                decoding="async"
                className="memory-photo-img"
                style={{ objectPosition: heroPhoto.focalPoint }}
              />
            </div>
          </div>
        )}
        </div>

        {/* Layer 3: Oversized Stationary Heading (In Front of Photos) */}
        <div ref={headingRef} className="started-heading-block">
          <h2 className="started-heading">
            <span className="started-heading-line">Where It</span>
            <span className="started-heading-line">All Started</span>
          </h2>
        </div>

        {/* Layer 4: Minimal Editorial Progress Indicator */}
        <div className="started-progress" aria-hidden="true">
          <span>{String(activeIndex).padStart(2, '0')}</span>
          <span className="started-progress-line" />
          <span>06</span>
        </div>
      </div>
    </section>
  );
}
