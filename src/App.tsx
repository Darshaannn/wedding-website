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
            top: '1.25rem',
            left: '1.25rem',
            zIndex: 45,
            display: 'flex',
            gap: '0.5rem',
          }}
        >
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Toggle section navigation"
          style={{
            padding: '0.42rem 0.85rem',
            fontFamily: 'var(--font-ui)',
            fontSize: '0.68rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#F7EFDF',
            border: '1px solid rgba(195, 160, 100, 0.45)',
            backgroundColor: 'rgba(16, 11, 10, 0.55)',
          }}
        >
          Menu
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('rsvp')}
          aria-label="Jump to RSVP"
          style={{
            padding: '0.42rem 0.85rem',
            fontFamily: 'var(--font-ui)',
            fontSize: '0.68rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#F7EFDF',
            border: '1px solid rgba(195, 160, 100, 0.45)',
            backgroundColor: 'rgba(16, 11, 10, 0.55)',
          }}
        >
          RSVP
        </button>
        </div>
      )}
      {menuOpen && (
        <nav
          aria-label="Section navigation"
          style={{
            position: 'fixed',
            top: '3.6rem',
            left: '1.25rem',
            zIndex: 46,
            backgroundColor: 'rgba(20, 45, 37, 0.96)',
            border: '1px solid #C3A064',
            padding: '0.75rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
          }}
        >
          {[
            ['where-it-all-started', 'Where It All Started'],
            ['book-of-forever', 'The Book of Forever'],
            ['road-to-forever', 'The Road to Forever'],
            ['wedding-countdown', 'Countdown'],
            ['rsvp', 'RSVP & Venue'],
            ['wedding-edition', 'The Wedding Edition'],
            ['blessings-wall', 'Blessings Wall'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMenuOpen(false);
                scrollToSection(id);
              }}
              style={{
                textAlign: 'left',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.75rem',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#F7EFDF',
              }}
            >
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