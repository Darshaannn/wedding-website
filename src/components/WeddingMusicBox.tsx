import { useState, useRef, useEffect, useCallback } from 'react';
import './WeddingMusicBox.css';

interface WeddingMusicBoxProps {
  monogram: string;
  bride: string;
  groom: string;
}

export function WeddingMusicBox({ monogram, bride, groom }: WeddingMusicBoxProps) {
  const [isRevealing, setIsRevealing] = useState(false);
  const [isAmbientPaused, setIsAmbientPaused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const playTimerRef = useRef<number | null>(null);

  const startSequence = useCallback(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    setIsRevealing(true);
    if (videoRef.current && !videoError) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }

    if (playTimerRef.current) window.clearTimeout(playTimerRef.current);
    playTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoError && !document.hidden) {
        videoRef.current.play().catch(() => {
          // Autoplay rejected — static hero-close.webp remains visible underneath
        });
      }
    }, 800);

    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
    revealTimerRef.current = window.setTimeout(() => {
      setIsRevealing(false);
    }, 3200);
  }, [videoError]);

  const triggerReveal = useCallback(() => {
    if (isRevealing) return;
    startSequence();
  }, [isRevealing, startSequence]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      startSequence();
    }

    const syncVisibility = (visible: boolean) => {
      setIsAmbientPaused(!visible);
      const vid = videoRef.current;
      if (!vid || videoError) return;
      if (!visible) {
        vid.pause();
      } else if (!vid.ended && vid.currentTime > 0 && !reducedMotion) {
        vid.play().catch(() => {});
      }
    };

    const handleVisibility = () => syncVisibility(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);

    let observer: IntersectionObserver | null = null;
    if (containerRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => syncVisibility(entry.isIntersecting && !document.hidden),
        { threshold: 0.1 },
      );
      observer.observe(containerRef.current);
    }

    return () => {
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
      if (playTimerRef.current) window.clearTimeout(playTimerRef.current);
      document.removeEventListener('visibilitychange', handleVisibility);
      observer?.disconnect();
    };
  }, [startSequence, videoError]);

  return (
    <div
      ref={containerRef}
      className={`wmb-container${isRevealing ? ' is-revealing' : ''}${isAmbientPaused ? ' is-paused' : ''}`}
    >
      <div className="wmb-lid" aria-hidden="true">
        <span className="wmb-lid-filigree" />
      </div>

      <div className="wmb-body">
        <div className="wmb-frame">
          <div className="wmb-gold-inlay" aria-hidden="true" />
          <div className="wmb-frame-sheen" aria-hidden="true" />
          <div className="wmb-stage">
            {/* Layer 1: Sharp static wedding poster (always visible fallback) */}
            <img
              src="/assets/intro/hero-close.webp"
              alt={`${bride} and ${groom} miniature wedding mandap`}
              className="wmb-img"
              fetchPriority="high"
            />

            {/* Layer 2: Actual 360-degree rotating couple video inside music-box window */}
            {!videoError && (
              <video
                ref={videoRef}
                src="/assets/intro/wedding-motion-360.mp4"
                poster="/assets/intro/hero-close.webp"
                muted
                loop
                playsInline
                preload="auto"
                onPlaying={() => setVideoReady(true)}
                onError={() => setVideoError(true)}
                className={`wmb-video${videoReady ? ' is-ready' : ''}`}
                aria-hidden="true"
              />
            )}

            {/* Layer 3: Subtle decorative lighting */}
            <div className="wmb-ambient-glow" aria-hidden="true" />
            <div className="wmb-candle-glow" aria-hidden="true" />

            {/* Layer 4: Ornamental theatre panels (mounted only during active reveal) */}
            {isRevealing && (
              <div className="wmb-curtains" aria-hidden="true">
                <div className="wmb-curtain wmb-curtain--left" />
                <div className="wmb-curtain wmb-curtain--right" />
              </div>
            )}
          </div>
        </div>

        {/* Interactive antique-gold winding key */}
        <button
          type="button"
          className="wmb-key-btn"
          onClick={triggerReveal}
          disabled={isRevealing}
          aria-label="Wind the Wedding Music Box"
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

      <div className="wmb-replay-wrap">
        <p className="wmb-magic-cue">Relive a little magic.</p>
        <button
          type="button"
          className="wmb-replay-btn"
          onClick={triggerReveal}
          disabled={isRevealing}
        >
          <span aria-hidden="true">↺</span>
          <span>REPLAY THE MOMENT</span>
        </button>
      </div>
    </div>
  );
}
