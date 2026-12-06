import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WEDDING_CONFIG } from './config/wedding';
import { CinematicOpening } from './components/CinematicOpening';
import { WhereItAllStarted } from './components/WhereItAllStarted';
import { RoadToForever } from './components/RoadToForever';
import { BloomingCountdown } from './components/BloomingCountdown';
import { TwoFamilies } from './components/TwoFamilies';
import { LagnapatrikaRsvp } from './components/LagnapatrikaRsvp';
import { EditorialFooter } from './components/EditorialFooter';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { BackgroundAudio } from './components/BackgroundAudio';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const lenisRef = useRef<Lenis | null>(null);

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

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleSkipIntro = () => {
    const target = document.getElementById('where-it-all-started');
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleModalOpenChange = (isOpen: boolean) => {
    if (!lenisRef.current) return;
    if (isOpen) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  };

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBackToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <main>
      <ScrollProgressBar />
      <CinematicOpening onSkipIntro={handleSkipIntro} />
      <WhereItAllStarted />
      <RoadToForever onModalOpenChange={handleModalOpenChange} />
      <BloomingCountdown />
      <TwoFamilies />
      <LagnapatrikaRsvp />
      <EditorialFooter onNavigate={scrollToSection} onBackToTop={handleBackToTop} />

      <BackgroundAudio src={WEDDING_CONFIG.media.backgroundAudioSrc} />
    </main>
  );
}

export default App;
