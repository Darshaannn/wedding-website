import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from '../config/wedding';
import './BloomingCountdown.css';

gsap.registerPlugin(ScrollTrigger);

const DIYA_STORAGE_KEY = 'wedding_blessing_diya_lit';

interface TimeLeft {
  status: 'counting' | 'today' | 'past';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetIso: string): TimeLeft {
  const now = Date.now();
  const target = new Date(targetIso).getTime();
  const diff = target - now;

  if (diff <= 0) {
    // Same calendar day (within 24h after start) -> today, otherwise past
    if (Math.abs(diff) < 24 * 60 * 60 * 1000) {
      return { status: 'today', days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return { status: 'past', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { status: 'counting', days, hours, minutes, seconds };
}

export function BloomingCountdown() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const ringsRef = useRef<SVGGElement | null>(null);
  const foliageRef = useRef<SVGGElement | null>(null);
  const bloomsRef = useRef<SVGGElement | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);

  const { weddingIso, dateLabel, venueDisplay, countdownWindowDays, demoNotice } =
    WEDDING_CONFIG.countdown;

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    computeTimeLeft(weddingIso),
  );
  const [diyaLit, setDiyaLit] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DIYA_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Live 1-second timestamp-based countdown
  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(weddingIso));
    }, 1000);
    return () => window.clearInterval(id);
  }, [weddingIso]);

  // Date-based floral progression (0..1 over countdownWindowDays)
  const bloomRatio = useMemo(() => {
    if (timeLeft.status !== 'counting') return 1;
    const elapsed = Math.max(0, countdownWindowDays - timeLeft.days);
    return Math.min(1, Math.max(0.25, elapsed / countdownWindowDays));
  }, [timeLeft.status, timeLeft.days, countdownWindowDays]);

  // Scroll-controlled blooming entrance
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          end: 'center 45%',
          scrub: 0.6,
        },
      });

      if (ringsRef.current) {
        tl.fromTo(
          ringsRef.current,
          { scale: 0.88, opacity: 0, transformOrigin: '320px 320px' },
          { scale: 1, opacity: 1, duration: 0.4 },
          0,
        );
      }
      if (foliageRef.current) {
        tl.fromTo(
          foliageRef.current,
          { scale: 0.8, rotate: -10, opacity: 0, transformOrigin: '320px 320px' },
          { scale: 1, rotate: 0, opacity: 1, duration: 0.5 },
          0.15,
        );
      }
      if (bloomsRef.current) {
        tl.fromTo(
          bloomsRef.current,
          { scale: 0.74, opacity: 0, transformOrigin: '320px 320px' },
          { scale: 1, opacity: 1, duration: 0.55 },
          0.3,
        );
      }
      if (centerRef.current) {
        tl.fromTo(
          centerRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.4 },
          0.45,
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  const handleLightDiya = () => {
    setDiyaLit(true);
    try {
      localStorage.setItem(DIYA_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  };

  const handleAddToCalendar = () => {
    const { bride, groom } = WEDDING_CONFIG.couple;
    const ceremonyLabel = WEDDING_CONFIG.countdown.ceremonyLabel;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Shivya & Pranav Wedding//EN',
      'BEGIN:VEVENT',
      'UID:shivya-pranav-wedding-20270228@wedding-website',
      `SUMMARY:${bride} & ${groom} — ${ceremonyLabel}`,
      'DTSTART;VALUE=DATE:20270228',
      'DTEND;VALUE=DATE:20270301',
      `LOCATION:${venueDisplay}`,
      `DESCRIPTION:Join us in celebrating the wedding of ${bride} & ${groom} at ${venueDisplay}.`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-shubh-vivah-demo.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  const angles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <section
      id="wedding-countdown"
      ref={sectionRef}
      aria-label="Counting Down to Forever"
      className="countdown-section"
    >
      <p className="countdown-supporting">The Wait Is Almost Over</p>
      <h2 className="countdown-heading">Counting Down to Forever</h2>
      <p className="countdown-subline">Every passing moment brings us closer.</p>

      {/* 4-Layer Luxury Floral Rangoli & Ornamental Mandala */}
      <div className="rangoli-stage">
        <svg
          viewBox="0 0 640 640"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="rangoli-svg"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="rangoliGlow" cx="50%" cy="50%" r="50%">
              <stop offset="55%" stopColor="#142D25" stopOpacity="0" />
              <stop offset="85%" stopColor="#0E211B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#142D25" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="320" cy="320" r="300" fill="url(#rangoliGlow)" />

          {/* Layer 1 & 3 & 4: Outer Ornamental Mandala, Inner Fine Ring & Radial Details */}
          <g ref={ringsRef}>
            <circle cx="320" cy="320" r="296" stroke="#C3A064" strokeWidth="0.9" strokeOpacity="0.45" />
            <circle cx="320" cy="320" r="286" stroke="#C3A064" strokeWidth="0.7" strokeDasharray="3 7" strokeOpacity="0.6" />
            <circle cx="320" cy="320" r="218" stroke="#C3A064" strokeWidth="0.8" strokeOpacity="0.32" />
            <circle cx="320" cy="320" r="192" stroke="#C3A064" strokeWidth="1" strokeOpacity="0.52" />
            <circle cx="320" cy="320" r="184" stroke="#C3A064" strokeWidth="0.6" strokeDasharray="2 6" strokeOpacity="0.45" />

            {/* Cardinal Paithani-inspired filigree accents */}
            {[0, 90, 180, 270].map((deg) => (
              <g key={`cardinal-${deg}`} transform={`rotate(${deg} 320 320)`}>
                <path d="M320 12L325 22L320 32L315 22L320 12Z" fill="#C3A064" fillOpacity="0.75" />
                <path d="M294 26Q320 16 346 26" stroke="#C3A064" strokeWidth="0.9" strokeOpacity="0.6" />
              </g>
            ))}

            {/* Subtle radial dots */}
            {angles.map((deg) => (
              <circle
                key={`dot-${deg}`}
                cx="320"
                cy="205"
                r="1.6"
                fill="#C3A064"
                fillOpacity="0.65"
                transform={`rotate(${deg + 15} 320 320)`}
              />
            ))}
          </g>

          {/* Revolving Outer Floral Wreath (36s linear infinite clockwise) */}
          <g className="rangoli-orbit">
          {/* Layer 2A: Layered Deep-Green & Antique-Gold Foliage */}
          <g ref={foliageRef}>
            {angles.map((deg, idx) => {
              const scale = idx % 2 === 0 ? 1.08 : 0.92;
              return (
                <g key={`leaf-${deg}`} transform={`rotate(${deg} 320 320)`}>
                  <g transform={`translate(320, 62) scale(${scale})`}>
                    <path d="M0 -24C10 -10 10 10 0 22C-10 10 -10 -10 0 -24Z" fill="#1E3D31" stroke="#C3A064" strokeWidth="0.75" />
                    <path d="M18 -14C26 -2 24 14 12 22C8 8 10 -6 18 -14Z" fill="#2A5241" />
                    <path d="M-18 -14C-26 -2 -24 14 -12 22C-8 8 -10 -6 -18 -14Z" fill="#2A5241" />
                    <path d="M0 -18V16" stroke="#C3A064" strokeWidth="0.6" strokeOpacity="0.5" />
                  </g>
                </g>
              );
            })}
          </g>

          {/* Layer 2B: Rich Varied-Scale Floral Clusters (Mogra, Lotus, Blush Rose) */}
          <g ref={bloomsRef} opacity={0.78 + bloomRatio * 0.22}>
            {angles.map((deg, idx) => {
              const isLotus = idx % 3 === 0;
              const isRose = idx % 3 === 1;
              const clusterScale = idx % 2 === 0 ? 1.15 : 0.92;
              return (
                <g key={`bloom-${deg}`} transform={`rotate(${deg} 320 320)`}>
                  <g transform={`translate(320, 62) scale(${clusterScale})`}>
                    {isLotus && (
                      <g>
                        <path d="M0 -18C7 -8 7 8 0 16C-7 8 -7 -8 0 -18Z" fill="#ECC0C4" stroke="#681E2D" strokeWidth="0.65" />
                        <path d="M-13 -8C-4 -5 1 5 0 16C-9 10 -14 0 -13 -8Z" fill="#DDA1A7" />
                        <path d="M13 -8C4 -5 -1 5 0 16C9 10 14 0 13 -8Z" fill="#DDA1A7" />
                        <circle cx="0" cy="3" r="2.6" fill="#C3A064" />
                      </g>
                    )}
                    {isRose && (
                      <g>
                        <circle cx="0" cy="0" r="13" fill="#B86B77" />
                        <circle cx="-3" cy="-3" r="8.5" fill="#CC8691" />
                        <circle cx="2" cy="2" r="5" fill="#9E4E5B" />
                        <circle cx="0" cy="0" r="2.4" fill="#681E2D" />
                        {/* Accent mogra buds */}
                        <circle cx="-14" cy="6" r="3.2" fill="#F7EFDF" />
                        <circle cx="14" cy="6" r="3.2" fill="#F7EFDF" />
                      </g>
                    )}
                    {!isLotus && !isRose && (
                      <g>
                        <circle cx="0" cy="-8" r="4.5" fill="#F7EFDF" />
                        <circle cx="8" cy="-2" r="4.5" fill="#F7EFDF" />
                        <circle cx="5" cy="7" r="4.5" fill="#F7EFDF" />
                        <circle cx="-5" cy="7" r="4.5" fill="#F7EFDF" />
                        <circle cx="-8" cy="-2" r="4.5" fill="#F7EFDF" />
                        <circle cx="0" cy="0" r="3" fill="#C3A064" />
                      </g>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
          </g>
        </svg>

        {/* Center Live Countdown */}
        <div ref={centerRef} className="countdown-center">
          <p className="countdown-date-label">{dateLabel}</p>

          {timeLeft.status === 'counting' && (
            <>
              <div className="countdown-days-value">{timeLeft.days}</div>
              <div className="countdown-days-label">Days</div>
              <div className="countdown-hms">
                <div className="countdown-unit">
                  <span className="countdown-unit-val">
                    {String(timeLeft.hours).padStart(2, '0')}
                  </span>
                  <span className="countdown-unit-lbl">Hours</span>
                </div>
                <div className="countdown-unit">
                  <span className="countdown-unit-val">
                    {String(timeLeft.minutes).padStart(2, '0')}
                  </span>
                  <span className="countdown-unit-lbl">Mins</span>
                </div>
                <div className="countdown-unit">
                  <span className="countdown-unit-val">
                    {String(timeLeft.seconds).padStart(2, '0')}
                  </span>
                  <span className="countdown-unit-lbl">Secs</span>
                </div>
              </div>
            </>
          )}

          {timeLeft.status === 'today' && (
            <p className="countdown-milestone-msg">OUR FOREVER BEGINS TODAY</p>
          )}

          {timeLeft.status === 'past' && (
            <p className="countdown-milestone-msg">OUR FOREVER HAS BEGUN</p>
          )}
        </div>
      </div>

      {/* Interactive Blessing Diya */}
      <div className="diya-block">
        <button
          type="button"
          className="diya-btn"
          onClick={handleLightDiya}
          aria-pressed={diyaLit}
          aria-label="Light a diya for our new beginning"
        >
          <svg
            width="96"
            height="68"
            viewBox="0 0 96 68"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {diyaLit && (
              <>
                <circle cx="48" cy="24" r="22" fill="rgba(212, 155, 39, 0.22)" />
                <g className="diya-flame">
                  <path
                    d="M48 10C53 18 54 26 48 32C42 26 43 18 48 10Z"
                    fill="#D49B27"
                  />
                  <path
                    d="M48 16C50.5 21 51 26 48 30C45 26 45.5 21 48 16Z"
                    fill="#F7EFDF"
                  />
                </g>
              </>
            )}
            {/* Wick */}
            <path d="M48 32V38" stroke="#F7EFDF" strokeWidth="2" strokeLinecap="round" />
            {/* Traditional Brass Diya Bowl */}
            <path
              d="M20 38H76C72 52 61 58 48 58C35 58 24 52 20 38Z"
              fill="#C3A064"
              stroke="#F7EFDF"
              strokeWidth="0.9"
            />
            <ellipse cx="48" cy="38" rx="28" ry="4" fill="#A68246" />
            <rect x="38" y="58" width="20" height="4" rx="1" fill="#A68246" />
          </svg>
          {!diyaLit && (
            <span className="diya-prompt">Light a diya for our new beginning.</span>
          )}
        </button>

          {diyaLit && (
            <div className="diya-blessing" role="status">
              <p className="diya-blessing-en">
                Your blessings make our beginning even more beautiful.
              </p>
              <p className="diya-blessing-mr" lang="mr">
                आपके स्नेह एवं आशीर्वाद के साथ
              </p>
            </div>
          )}
      </div>

      {/* Discreet Add to Calendar */}
      <div className="calendar-wrap">
        <button type="button" className="calendar-btn" onClick={handleAddToCalendar}>
          Add to Calendar
        </button>
        <p className="calendar-demo-note">{demoNotice}</p>
      </div>
    </section>
  );
}
