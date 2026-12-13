import { useEffect, useRef, useState } from 'react';

interface BackgroundAudioProps {
  src: string;
  /** Controlled by parent (intro music toggle) */
  enabled?: boolean;
  /** Callback when playback actually starts/stops */
  onPlaybackChange?: (playing: boolean) => void;
}

const AUDIO_PREF_KEY = 'wedding_sound_muted';
const TARGET_VOLUME = 0.35;
const FADE_DURATION_MS = 2000;

export function BackgroundAudio({ src, enabled = false, onPlaybackChange }: BackgroundAudioProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number>(0);
  const isPlayingRef = useRef(false);
  const mountedRef = useRef(true);
  const [showControl, setShowControl] = useState(false);

  const fadeTo = (audio: HTMLAudioElement, target: number, durationMs: number) => {
    cancelAnimationFrame(fadeRafRef.current);
    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now: number) => {
      if (!mountedRef.current) return;
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = startVol + (target - startVol) * t;
      if (t < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  };

  // Initialize audio element and attempt playback based on `enabled` prop
  useEffect(() => {
    if (!src) return;

    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0;
    audio.preload = 'auto';
    audioRef.current = audio;

    // Restore user preference from localStorage
    const isMutedPref = (() => {
      try {
        return localStorage.getItem(AUDIO_PREF_KEY) === 'true';
      } catch {
        return false;
      }
    })();

    // Respect user preference: if they previously muted, don't autoplay
    // unless `enabled` is explicitly true (user clicked music toggle on intro)
    const shouldPlay = enabled && !isMutedPref;

    const tryStart = async () => {
      if (!mountedRef.current) return;
      if (isPlayingRef.current || audio.paused === false) return;
      try {
        audio.volume = 0;
        await audio.play();
        isPlayingRef.current = true;
        onPlaybackChange?.(true);
        setShowControl(true);
        fadeTo(audio, TARGET_VOLUME, FADE_DURATION_MS);
      } catch {
        // Browser blocked autoplay - will retry on next user gesture
        isPlayingRef.current = false;
        onPlaybackChange?.(false);
      }
    };

    if (shouldPlay) {
      void tryStart();
    }

    // Listen for user gestures to retry blocked autoplay
    const handleGesture = () => {
      if (!mountedRef.current) return;
      if (enabled && !isPlayingRef.current && audio.paused) {
        void tryStart();
      }
    };

    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });
    window.addEventListener('touchstart', handleGesture, { passive: true });
    window.addEventListener('wheel', handleGesture, { passive: true });

    const handleVisibility = () => {
      if (!mountedRef.current) return;
      if (document.visibilityState === 'hidden' && !audio.paused) {
        audio.pause();
        isPlayingRef.current = false;
        onPlaybackChange?.(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      mountedRef.current = false;
      cancelAnimationFrame(fadeRafRef.current);
      audio.pause();
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
      window.removeEventListener('touchstart', handleGesture);
      window.removeEventListener('wheel', handleGesture);
      document.removeEventListener('visibilitychange', handleVisibility);
      audioRef.current = null;
    };
  }, [src, enabled, onPlaybackChange]);

  // React to `enabled` prop changes (parent toggles music on/off)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !mountedRef.current) return;

    if (enabled && !isPlayingRef.current) {
      // Try to start playback
      (async () => {
        try {
          audio.volume = 0;
          await audio.play();
          isPlayingRef.current = true;
          onPlaybackChange?.(true);
          setShowControl(true);
          fadeTo(audio, TARGET_VOLUME, 800);
          try { localStorage.setItem(AUDIO_PREF_KEY, 'false'); } catch {}
        } catch {
          isPlayingRef.current = false;
          onPlaybackChange?.(false);
        }
      })();
    } else if (!enabled && isPlayingRef.current) {
      // Pause playback
      audio.pause();
      isPlayingRef.current = false;
      onPlaybackChange?.(false);
      setShowControl(false);
      try { localStorage.setItem(AUDIO_PREF_KEY, 'true'); } catch {}
    }
  }, [enabled, onPlaybackChange]);

  // Floating music control (appears when music is playing or user interacts)
  const handleControlClick = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlayingRef.current) {
      audio.pause();
      isPlayingRef.current = false;
      onPlaybackChange?.(false);
      setShowControl(false);
      try { localStorage.setItem(AUDIO_PREF_KEY, 'true'); } catch {}
    } else {
      (async () => {
        try {
          audio.volume = 0;
          await audio.play();
          isPlayingRef.current = true;
          onPlaybackChange?.(true);
          setShowControl(true);
          fadeTo(audio, TARGET_VOLUME, 800);
          try { localStorage.setItem(AUDIO_PREF_KEY, 'false'); } catch {}
        } catch {
          isPlayingRef.current = false;
          onPlaybackChange?.(false);
        }
      })();
    }
  };

  if (!src) return null;

  return (
    <button
      type="button"
      onClick={handleControlClick}
      aria-label={isPlayingRef.current ? 'Mute background music' : 'Play background music'}
      aria-pressed={isPlayingRef.current}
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
        opacity: showControl || isPlayingRef.current ? 1 : 0,
        visibility: showControl || isPlayingRef.current ? 'visible' : 'hidden',
        pointerEvents: showControl || isPlayingRef.current ? 'auto' : 'none',
        transition: 'opacity 0.3s ease, visibility 0.3s ease',
      }}
    >
      <span
        style={{
          width: '2px',
          height: isPlayingRef.current ? '14px' : '6px',
          backgroundColor: '#C3A064',
          transition: 'height 0.25s ease',
        }}
      />
      <span
        style={{
          width: '2px',
          height: isPlayingRef.current ? '18px' : '6px',
          backgroundColor: '#C3A064',
          transition: 'height 0.25s ease',
        }}
      />
      <span
        style={{
          width: '2px',
          height: isPlayingRef.current ? '12px' : '6px',
          backgroundColor: '#C3A064',
          transition: 'height 0.25s ease',
        }}
      />
    </button>
  );
}