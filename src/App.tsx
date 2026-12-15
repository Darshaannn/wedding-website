import { useEffect, useRef, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from './config/wedding';
import { IntroLanding } from './components/IntroLanding';
import { WhereItAllStarted } from './components/WhereItAllStarted';
import { BookOfForever } from './components/BookOfForever';
import { RoadToForever } from './components/RoadToForever';
import { BloomingCountdown } from './components/BloomingCountdown';
import { BlessingsWall } from './components/BlessingsWall';
import { LagnapatrikaRsvp } from './components/LagnapatrikaRsvp';
import { WeddingEdition } from './components/WeddingEdition';
import { EditorialFooter } from './components/EditorialFooter';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { BackgroundAudio } from './components/BackgroundAudio';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [introOpened, setIntroOpened] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem('wedding_sound_muted');
      return stored === 'false';
    } catch {
      return false;
    }
  });

  // Initialize Lenis immediately in normal document flow
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroOpened(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  const handleMusicToggle = useCallback((enabled: boolean) => {
    setMusicEnabled(enabled);
    try {
      localStorage.setItem('wedding_sound_muted', enabled ? 'false' : 'true');
    } catch {
      // ignore
    }
  }, []);

  const handleModalOpenChange = useCallback((isOpen: boolean) => {
    if (!lenisRef.current) return;
    if (isOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleBackToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <main>
      <ScrollProgressBar />
      {introOpened && (
        <div
          style={{
            position: 'fixed',
            top: 'max(1rem, env(safe-area-inset-top))',
            left: 'max(1rem, env(safe-area-inset-left))',
            zIndex: 45,
            display: 'flex',
            gap: '0.55rem',
          }}
        >
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Toggle section navigation"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.5rem 1.05rem',
            borderRadius: '999px',
            fontFamily: 'var(--font-ui)',
            fontSize: '0.68rem',
            fontWeight: 500,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#F7EFDF',
            border: '1px solid rgba(195, 160, 100, 0.65)',
            backgroundColor: 'rgba(20, 45, 37, 0.88)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.25)',
            cursor: 'pointer',
          }}
        >
          <span aria-hidden="true" style={{ color: '#C3A064', fontSize: '0.8rem' }}>
            {menuOpen ? '✕' : '≡'}
          </span>
          Menu
        </button>
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            scrollToSection('rsvp');
          }}
          aria-label="Jump to RSVP"
          style={{
            padding: '0.5rem 1.05rem',
            borderRadius: '999px',
            fontFamily: 'var(--font-ui)',
            fontSize: '0.68rem',
            fontWeight: 500,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#142D25',
            border: '1px solid #C3A064',
            backgroundColor: '#F7EFDF',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.22)',
            cursor: 'pointer',
          }}
        >
          RSVP
        </button>
        </div>
      )}
      {menuOpen && (
        <nav
          aria-label="Section navigation"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setMenuOpen(false);
          }}
          style={{
            position: 'fixed',
            top: 'calc(max(1rem, env(safe-area-inset-top)) + 2.9rem)',
            left: 'max(1rem, env(safe-area-inset-left))',
            zIndex: 46,
            minWidth: '240px',
            backgroundColor: 'rgba(20, 45, 37, 0.96)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(195, 160, 100, 0.65)',
            borderRadius: '10px',
            padding: '1rem 1.2rem',
            boxShadow: '0 20px 48px rgba(0, 0, 0, 0.42)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.2rem',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-editorial-display, "Cormorant Garamond", serif)',
              fontSize: '0.72rem',
              letterSpacing: '0.28em',
              color: '#C3A064',
              paddingBottom: '0.55rem',
              marginBottom: '0.35rem',
              borderBottom: '1px solid rgba(195, 160, 100, 0.28)',
            }}
          >
            {WEDDING_CONFIG.couple.monogram} · CHAPTERS
          </div>
          {[
            ['where-it-all-started', 'Where It All Started'],
            ['book-of-forever', 'The Book of Forever'],
            ['road-to-forever', 'The Road to Forever'],
            ['wedding-countdown', 'Countdown'],
            ['rsvp', 'RSVP & Venue'],
            ['wedding-edition', 'The Forever Times'],
            ['blessings-wall', 'Tree of Blessings'],
          ].map(([id, label], idx) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                scrollToSection(id);
              }}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '0.65rem',
                textAlign: 'left',
                padding: '0.42rem 0.25rem',
                fontFamily: 'var(--font-editorial-display, "Cormorant Garamond", serif)',
                fontSize: '1.05rem',
                letterSpacing: '0.02em',
                color: '#F7EFDF',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.62rem',
                  letterSpacing: '0.12em',
                  color: '#C3A064',
                }}
              >
                0{idx + 1}
              </span>
              {label}
            </button>
          ))}
        </nav>
      )}

      {/* Hero section - intro stays visible as first section after reveal */}
      <IntroLanding
        onIntroComplete={handleIntroComplete}
        onMusicToggle={handleMusicToggle}
        musicEnabled={musicEnabled}
      />

      {/* Original website sections - rendered immediately, appear below hero */}
      <WhereItAllStarted />
      <BookOfForever />
      <RoadToForever onModalOpenChange={handleModalOpenChange} />
      <BloomingCountdown />
      <LagnapatrikaRsvp />
      <WeddingEdition />
      <BlessingsWall />
      <EditorialFooter onNavigate={scrollToSection} onBackToTop={handleBackToTop} />

      <BackgroundAudio src={WEDDING_CONFIG.media.backgroundAudioSrc} enabled={musicEnabled} />
    </main>
  );
}

export default App;