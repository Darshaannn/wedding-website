import { useEffect, useRef, useState } from 'react';

interface BackgroundAudioProps {
  src: string;
}

const AUDIO_PREF_KEY = 'wedding_sound_muted';
const TARGET_VOLUME = 0.35;
const FADE_DURATION_MS = 2000;

export function BackgroundAudio({ src }: BackgroundAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const fadeTo = (audio: HTMLAudioElement, target: number, durationMs: number) => {
    cancelAnimationFrame(fadeRafRef.current);
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = startVol + (target - startVol) * t;
      if (t < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    if (!src) return;

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;
    audio.preload = 'auto';
    audioRef.current = audio;

    const isMutedPref = (() => {
      try {
        return localStorage.getItem(AUDIO_PREF_KEY) === 'true';
      } catch {
        return false;
      }
    })();

    const tryStart = async () => {
      if (isMutedPref || !audio.paused) return;
      try {
        audio.volume = 0;
        await audio.play();
        setIsPlaying(true);
        fadeTo(audio, TARGET_VOLUME, FADE_DURATION_MS);
        window.removeEventListener('pointerdown', tryStart);
        window.removeEventListener('keydown', tryStart);
        window.removeEventListener('touchstart', tryStart);
        window.removeEventListener('wheel', tryStart);
      } catch {
        // Browser blocked unmuted autoplay until first gesture
      }
    };

    // Attempt immediate autoplay on page load
    void tryStart();

    window.addEventListener('pointerdown', tryStart, { passive: true });
    window.addEventListener('keydown', tryStart, { passive: true });
    window.addEventListener('touchstart', tryStart, { passive: true });
    window.addEventListener('wheel', tryStart, { passive: true });

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden' && !audio.paused) {
        audio.pause();
        setIsPlaying(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelAnimationFrame(fadeRafRef.current);
      audio.pause();
      window.removeEventListener('pointerdown', tryStart);
      window.removeEventListener('keydown', tryStart);
      window.removeEventListener('touchstart', tryStart);
      window.removeEventListener('wheel', tryStart);
      document.removeEventListener('visibilitychange', handleVisibility);
      audioRef.current = null;
    };
  }, [src]);

  const toggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      try {
        localStorage.setItem(AUDIO_PREF_KEY, 'true');
      } catch {
        // ignore
      }
    } else {
      try {
        audio.volume = 0;
        await audio.play();
        setIsPlaying(true);
        fadeTo(audio, TARGET_VOLUME, 800);
        try {
          localStorage.setItem(AUDIO_PREF_KEY, 'false');
        } catch {
          // ignore
        }
      } catch {
        setIsPlaying(false);
      }
    }
  };

  if (!src) return null;

  return (
    <button
      type="button"
      onClick={toggleAudio}
      aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
      aria-pressed={isPlaying}
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        zIndex: 55,
        width: '44px',
        height: '44px',
        borderRadius: '50%',
        border: '1px solid #C3A064',
        backgroundColor: 'rgba(20, 45, 37, 0.9)',
        color: '#F7EFDF',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '3px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
      }}
    >
      <span
        style={{
          width: '2px',
          height: isPlaying ? '14px' : '6px',
          backgroundColor: '#C3A064',
          transition: 'height 0.25s ease',
        }}
      />
      <span
        style={{
          width: '2px',
          height: isPlaying ? '18px' : '6px',
          backgroundColor: '#C3A064',
          transition: 'height 0.25s ease',
        }}
      />
      <span
        style={{
          width: '2px',
          height: isPlaying ? '12px' : '6px',
          backgroundColor: '#C3A064',
          transition: 'height 0.25s ease',
        }}
      />
    </button>
  );
}
