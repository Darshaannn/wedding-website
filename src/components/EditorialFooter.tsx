import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from '../config/wedding';
import './EditorialFooter.css';

gsap.registerPlugin(ScrollTrigger);

interface EditorialFooterProps {
  onNavigate?: (sectionId: string) => void;
  onBackToTop?: () => void;
}

export function EditorialFooter({
  onNavigate,
}: EditorialFooterProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const namesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    const footer = footerRef.current;
    const names = namesRef.current;
    if (!footer || !names) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        names,
        { yPercent: 100, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: footer,
            start: 'top 78%',
            once: true,
          },
        },
      );
    }, footer);

    return () => ctx.revert();
  }, []);

  const { couple, countdown } = WEDDING_CONFIG;

  const scrollTo = (id: string) => {
    if (onNavigate) {
      onNavigate(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer ref={footerRef} className="editorial-footer">
      <div className="footer-columns">
        {/* Left: Monogram Crest */}
        <div className="footer-crest">
          <svg
            width="84"
            height="84"
            viewBox="0 0 84 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label={couple.monogram}
          >
            <circle cx="42" cy="42" r="38" stroke="#5B534B" strokeWidth="1" strokeOpacity="0.7" />
            <circle cx="42" cy="42" r="33" stroke="#5B534B" strokeWidth="0.7" strokeDasharray="3 5" strokeOpacity="0.6" />
            <path d="M42 4L45 9L42 14L39 9L42 4Z" stroke="#5B534B" strokeWidth="0.9" />
            <path d="M42 70L45 75L42 80L39 75L42 70Z" stroke="#5B534B" strokeWidth="0.9" />
            <text
              x="42"
              y="47"
              textAnchor="middle"
              fill="#7C7066"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="18"
              letterSpacing="3"
            >
              {couple.monogram}
            </text>
          </svg>
        </div>

        {/* Middle: Active Section Navigation */}
        <nav className="footer-nav" aria-label="Footer navigation">
          <button
            type="button"
            className="footer-nav-link"
            onClick={() => scrollTo('where-it-all-started')}
          >
            Our Story
          </button>
          <button
            type="button"
            className="footer-nav-link"
            onClick={() => scrollTo('road-to-forever')}
          >
            The Wedding Journey
          </button>
          <button
            type="button"
            className="footer-nav-link"
            onClick={() => scrollTo('wedding-countdown')}
          >
            Wedding Countdown
          </button>
        </nav>

        {/* Right: Wedding Information */}
        <div className="footer-info">
          <div className="footer-info-row">
            <span>Sunday, February 14th</span>
            <span className="footer-info-line" aria-hidden="true" />
            <span>2027</span>
          </div>

          <div className="footer-venue-box">{countdown.venueDisplay}</div>

          <div className="footer-info-row">
            <span>{countdown.timeLabel}</span>
            <span className="footer-info-line" aria-hidden="true" />
            <span>{countdown.ceremonyLabel}</span>
          </div>
        </div>
      </div>

      {/* Bottom: Oversized Couple Names */}
      <div className="footer-names-mask">
        <div ref={namesRef} className="footer-names">
          {couple.bride} &amp; {couple.groom}
        </div>
      </div>
    </footer>
  );
}
