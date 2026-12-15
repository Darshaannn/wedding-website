import { useState, useRef, useEffect, useCallback } from 'react';
import './WeddingMusicBox.css';

interface WeddingMusicBoxProps {
  monogram: string;
  bride: string;
  groom: string;
}

export function WeddingMusicBox({ monogram, bride, groom }: WeddingMusicBoxProps) {
  const [isWinding, setIsWinding] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const windTimerRef = useRef<number | null>(null);
  const canParallaxRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canParallaxRef.current = finePointer && !reducedMotion;

    return () => {
      if (windTimerRef.current) window.clearTimeout(windTimerRef.current);
    };
  }, []);

  const handleWind = useCallback(() => {
    if (isWinding) return;
    setIsWinding(true);
    if (windTimerRef.current) window.clearTimeout(windTimerRef.current);
    windTimerRef.current = window.setTimeout(() => {
      setIsWinding(false);
    }, 2600);
  }, [isWinding]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!canParallaxRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({
      x: Math.max(-5, Math.min(5, -nx * 5)),
      y: Math.max(-4, Math.min(4, -ny * 4)),
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  return (
    <div
      className={`wmb-container${isWinding ? ' is-winding' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="wmb-lid" aria-hidden="true">
        <span className="wmb-lid-filigree" />
      </div>

      <div className="wmb-body">
        <div className="wmb-frame">
          <div className="wmb-gold-inlay" aria-hidden="true" />
          <div className="wmb-frame-sheen" aria-hidden="true" />
          <div className="wmb-stage">
            <img
              src="/assets/intro/hero-close.webp"
              alt={`${bride} and ${groom} miniature wedding mandap`}
              className="wmb-img"
              style={{
                transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.03)`,
              }}
              fetchPriority="high"
            />
            <div className="wmb-ambient-glow" aria-hidden="true" />
          </div>
        </div>

        {/* Interactive antique-gold winding key (44x44+ accessible hit target) */}
        <button
          type="button"
          className="wmb-key-btn"
          onClick={handleWind}
          aria-label="Wind the Wedding Music Box"
          aria-pressed={isWinding}
        >
          <span className="wmb-key-assembly" aria-hidden="true">
            <span className="wmb-key-shaft" />
            <svg
              className="wmb-key-bow"
              viewBox="0 0 36 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 24C12 16 17 10 23 10C29 10 33 14.5 33 20C33 23.5 30.5 26 27 26C24.5 26 23 24.5 23 22.5M12 24C12 32 17 38 23 38C29 38 33 33.5 33 28C33 24.5 30.5 22 27 22M12 24H2"
                stroke="url(#wmbGoldKey)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24" cy="18" r="2.2" fill="#d9be8b" />
              <circle cx="24" cy="30" r="2.2" fill="#d9be8b" />
              <defs>
                <linearGradient id="wmbGoldKey" x1="2" y1="10" x2="33" y2="38" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#e5cd9f" />
                  <stop offset="0.5" stopColor="#c3a064" />
                  <stop offset="1" stopColor="#8c6d38" />
                </linearGradient>
              </defs>
            </svg>
          </span>
        </button>
      </div>

      <div className="wmb-base" aria-hidden="true">
        <div className="wmb-base-bevel" />
        <div className="wmb-plate">
          <span className="wmb-plate-rivet" />
          <span className="wmb-monogram">{monogram}</span>
          <span className="wmb-plate-rivet" />
        </div>
      </div>
      <div className="wmb-shadow" aria-hidden="true" />
      <p className="wmb-magic-cue">A little twist of magic.</p>
    </div>
  );
}
