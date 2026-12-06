import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from '../config/wedding';
import './TwoFamilies.css';

gsap.registerPlugin(ScrollTrigger);

export function TwoFamilies() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);
  const leftShuttersRef = useRef<(HTMLDivElement | null)[]>([]);
  const rightShuttersRef = useRef<(HTMLDivElement | null)[]>([]);
  const infoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const finaleRef = useRef<HTMLParagraphElement | null>(null);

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
    if (!wrapper || !stage) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          pin: stage,
          scrub: 0.6,
          anticipatePin: 1,
        },
      });

      // Phase 2 (20–45%): Shutters swing open outward around their hinges
      const allLeft = [leftShuttersRef.current[0], rightShuttersRef.current[0]].filter(Boolean);
      const allRight = [leftShuttersRef.current[1], rightShuttersRef.current[1]].filter(Boolean);

      tl.to(
        allLeft,
        { rotateY: -108, duration: 0.25, ease: 'power2.inOut' },
        0.2,
      );
      tl.to(
        allRight,
        { rotateY: 108, duration: 0.25, ease: 'power2.inOut' },
        0.2,
      );

      // Phase 3 (45–70%): Family titles & parents' names appear
      tl.to(
        infoRefs.current.filter(Boolean),
        { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' },
        0.48,
      );

      // Phase 4 (70–100%): Gentle togetherness + आशीर्वाद seal + final message
      if (window.innerWidth > 820 && leftColRef.current && rightColRef.current) {
        tl.to(leftColRef.current, { x: 14, duration: 0.22, ease: 'power1.inOut' }, 0.72);
        tl.to(rightColRef.current, { x: -14, duration: 0.22, ease: 'power1.inOut' }, 0.72);
      }

      if (sealRef.current) {
        tl.fromTo(
          sealRef.current,
          { scale: 0.85, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.2, ease: 'power2.out' },
          0.74,
        );
      }

      if (finaleRef.current) {
        tl.fromTo(
          finaleRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.18, ease: 'power2.out' },
          0.8,
        );
      }
    }, wrapper);

    return () => ctx.revert();
  }, [reducedMotion]);

  const { brideFamily, groomFamily } = WEDDING_CONFIG.families;

  return (
    <section
      id="two-families"
      ref={wrapperRef}
      aria-label="Two Families, One Forever"
      className={`families-wrapper ${reducedMotion ? 'is-reduced-motion' : ''}`}
      style={{ height: reducedMotion ? 'auto' : '250vh' }}
    >
      <div ref={stageRef} className="families-stage">
        <header className="families-header">
          <p className="families-label">Together With Our Families</p>
          <h2 className="families-heading">
            Two Families.
            <br />
            One Forever.
          </h2>
          <p className="families-subheading">Two homes, one beautiful beginning.</p>
        </header>

        <div className="families-grid">
          {/* Left Window: Bride's Family */}
          <div ref={leftColRef} className="family-column">
            <div className="wada-window">
              <svg viewBox="0 0 300 24" className="wada-toran" aria-hidden="true">
                <path d="M0 6Q75 20 150 6Q225 20 300 6" stroke="#234637" strokeWidth="3" fill="none" />
                <circle cx="75" cy="13" r="3" fill="#C98536" />
                <circle cx="150" cy="7" r="3.5" fill="#F7EFDF" />
                <circle cx="225" cy="13" r="3" fill="#C98536" />
              </svg>
              <div className="wada-photo-inner">
                <img
                  src={brideFamily.photoSrc}
                  alt={brideFamily.titleEn}
                  loading="lazy"
                  decoding="async"
                  className="wada-family-img"
                />
                <div
                  ref={(el) => {
                    leftShuttersRef.current[0] = el;
                  }}
                  className="wada-shutter wada-shutter--left"
                />
                <div
                  ref={(el) => {
                    leftShuttersRef.current[1] = el;
                  }}
                  className="wada-shutter wada-shutter--right"
                />
              </div>
            </div>

            <div
              ref={(el) => {
                infoRefs.current[0] = el;
              }}
              className="family-info"
            >
              <h3 className="family-title-en">{brideFamily.titleEn}</h3>
              <p className="family-title-mr" lang="mr">
                {brideFamily.titleMr}
              </p>
              <p className="family-parents">
                {brideFamily.motherName} &amp; {brideFamily.fatherName}
              </p>
            </div>
          </div>

          {/* Center Seal: आशीर्वाद */}
          <div ref={sealRef} className="families-seal">
            <div className="seal-circle">
              <span className="seal-marathi" lang="mr">
                आशीर्वाद
              </span>
            </div>
            <p className="seal-caption">
              With the love and blessings of our families.
            </p>
          </div>

          {/* Right Window: Groom's Family */}
          <div ref={rightColRef} className="family-column">
            <div className="wada-window">
              <svg viewBox="0 0 300 24" className="wada-toran" aria-hidden="true">
                <path d="M0 6Q75 20 150 6Q225 20 300 6" stroke="#234637" strokeWidth="3" fill="none" />
                <circle cx="75" cy="13" r="3" fill="#C98536" />
                <circle cx="150" cy="7" r="3.5" fill="#F7EFDF" />
                <circle cx="225" cy="13" r="3" fill="#C98536" />
              </svg>
              <div className="wada-photo-inner">
                <img
                  src={groomFamily.photoSrc}
                  alt={groomFamily.titleEn}
                  loading="lazy"
                  decoding="async"
                  className="wada-family-img"
                />
                <div
                  ref={(el) => {
                    rightShuttersRef.current[0] = el;
                  }}
                  className="wada-shutter wada-shutter--left"
                />
                <div
                  ref={(el) => {
                    rightShuttersRef.current[1] = el;
                  }}
                  className="wada-shutter wada-shutter--right"
                />
              </div>
            </div>

            <div
              ref={(el) => {
                infoRefs.current[1] = el;
              }}
              className="family-info"
            >
              <h3 className="family-title-en">{groomFamily.titleEn}</h3>
              <p className="family-title-mr" lang="mr">
                {groomFamily.titleMr}
              </p>
              <p className="family-parents">
                {groomFamily.motherName} &amp; {groomFamily.fatherName}
              </p>
            </div>
          </div>
        </div>

        <p ref={finaleRef} className="families-finale-msg">
          Two families. One celebration. A lifetime of togetherness.
        </p>
      </div>
    </section>
  );
}
