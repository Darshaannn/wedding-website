import { useState, useRef, useCallback, useEffect } from 'react';
import { WEDDING_CONFIG } from '../config/wedding';
import './BookOfForever.css';

type BookState = 'closed' | 'spread-1' | 'spread-2' | 'spread-3' | 'spread-4';
type OpenSpread = Exclude<BookState, 'closed'>;

const SPREAD_ORDER: BookState[] = [
  'closed',
  'spread-1',
  'spread-2',
  'spread-3',
  'spread-4',
];

interface TurnState {
  from: OpenSpread;
  to: OpenSpread;
  direction: 'forward' | 'backward';
}

export function BookOfForever() {
  const [bookState, setBookState] = useState<BookState>('closed');
  const [isOpening, setIsOpening] = useState(false);
  const [turnState, setTurnState] = useState<TurnState | null>(null);
  const timerRef = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const { couple, families, countdown } = WEDDING_CONFIG;
  const firstBride = couple.bride.split(' ')[0];
  const firstGroom = couple.groom.split(' ')[0];
  const isBusy = isOpening || turnState !== null;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const currentIndex = SPREAD_ORDER.indexOf(bookState);

  const handleOpen = useCallback(() => {
    if (isBusy || bookState !== 'closed') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setBookState('spread-1');
      return;
    }
    setIsOpening(true);
    setBookState('spread-1');
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsOpening(false);
    }, 1250);
  }, [bookState, isBusy]);

  const handleNext = useCallback(() => {
    if (isBusy) return;
    if (bookState === 'closed') {
      handleOpen();
      return;
    }
    if (currentIndex < SPREAD_ORDER.length - 1) {
      const nextSpread = SPREAD_ORDER[currentIndex + 1] as OpenSpread;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setBookState(nextSpread);
        return;
      }
      setTurnState({ from: bookState as OpenSpread, to: nextSpread, direction: 'forward' });
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setBookState(nextSpread);
        setTurnState(null);
      }, 850);
    }
  }, [bookState, currentIndex, handleOpen, isBusy]);

  const handlePrev = useCallback(() => {
    if (isBusy || bookState === 'closed') return;
    if (bookState === 'spread-1') {
      setBookState('closed');
      return;
    }
    const prevSpread = SPREAD_ORDER[currentIndex - 1] as OpenSpread;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setBookState(prevSpread);
      return;
    }
    setTurnState({ from: bookState as OpenSpread, to: prevSpread, direction: 'backward' });
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setBookState(prevSpread);
      setTurnState(null);
    }, 850);
  }, [bookState, currentIndex, isBusy]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const renderLeftPage = (spread: OpenSpread) => {
    if (spread === 'spread-1') {
      return (
        <div className="bof-page-content bof-s1-left">
          <div className="bof-arch-stage">
            <img
              src="/assets/book/floral-arch.webp"
              alt="Ornamental Indian floral arch"
              className="bof-arch-art bof-multiply"
            />
            <div className="bof-arch-caption">
              <p className="bof-marathi-title" lang="mr">शुभ विवाह</p>
              <div className="bof-mini-rule" aria-hidden="true" />
              <p className="bof-page-italic">A beautiful beginning.</p>
            </div>
          </div>
        </div>
      );
    }

    if (spread === 'spread-2') {
      return (
        <div className="bof-page-content bof-s2-page">
          <img
            src="/assets/book/pasricha-blossom-tree.webp"
            alt="Blush flowering tree for the Pasricha family"
            className="bof-family-tree bof-multiply"
          />
          <p className="bof-page-kicker">The {families.brideFamily.surname}</p>
          <h3 className="bof-page-name">{couple.bride}</h3>
          <p className="bof-page-relation">Daughter of</p>
          <p className="bof-page-parents">
            {families.brideFamily.motherName}
            <br />
            and {families.brideFamily.fatherName}
          </p>
        </div>
      );
    }

    if (spread === 'spread-3') {
      return (
        <div className="bof-page-content bof-s3-left">
          <div className="bof-itinerary-row">
            <img
              src="/assets/book/haldi-garden.webp"
              alt="Haldi ceremony garden with marigolds and brass bowls"
              className="bof-itinerary-art bof-multiply"
            />
            <div className="bof-itinerary-text">
              <h3 className="bof-event-title">HALDI CEREMONY</h3>
              <p className="bof-event-meta">27 February 2027 · 11 AM onwards</p>
              <p className="bof-event-detail">Followed by Lunch</p>
              <p className="bof-event-detail">Location: Garden</p>
            </div>
          </div>

          <div className="bof-event-divider" aria-hidden="true" />

          <div className="bof-itinerary-row">
            <img
              src="/assets/book/engagement-terrace.webp"
              alt="Engagement night terrace with decorative lights and ring box"
              className="bof-itinerary-art bof-multiply"
            />
            <div className="bof-itinerary-text">
              <h3 className="bof-event-title">ENGAGEMENT NIGHT</h3>
              <p className="bof-event-meta">27 February 2027</p>
              <p className="bof-event-detail">Location: Terrace &amp; Hall</p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="bof-page-content bof-s4-left">
        <div className="bof-arch-popup">
          <div className="bof-popup-support bof-popup-support--left" aria-hidden="true" />
          <div className="bof-popup-support bof-popup-support--right" aria-hidden="true" />
          <div className="bof-arch-frame">
            <img
              src="/assets/intro/hero-close.webp"
              alt={`${couple.bride} and ${couple.groom} wedding mandap illustration`}
              className="bof-arch-img"
            />
          </div>
        </div>
      </div>
    );
  };

  const renderRightPage = (spread: OpenSpread) => {
    if (spread === 'spread-1') {
      return (
        <div className="bof-page-content bof-s1-right">
          <div className="bof-right-frame">
            <p className="bof-marathi-kicker" lang="mr">सादर आमंत्रण</p>
            <p className="bof-invite-copy">
              Together with our families, we invite you to celebrate the beginning
              of our forever.
            </p>
            <div className="bof-mini-rule" aria-hidden="true" />
            <h3 className="bof-page-couple">
              {firstBride} &amp; {firstGroom}
            </h3>
            <p className="bof-page-date">{countdown.dateLabel}</p>
          </div>
        </div>
      );
    }

    if (spread === 'spread-2') {
      return (
        <div className="bof-page-content bof-s2-page">
          <img
            src="/assets/book/luthra-magnolia-tree.webp"
            alt="Ivory magnolia tree for the Luthra family"
            className="bof-family-tree bof-multiply"
          />
          <p className="bof-page-kicker">The {families.groomFamily.surname}</p>
          <h3 className="bof-page-name">{couple.groom}</h3>
          <p className="bof-page-relation">Son of</p>
          <p className="bof-page-parents">
            {families.groomFamily.motherName}
            <br />
            and {families.groomFamily.fatherName}
          </p>
          <p className="bof-inline-subcaption">Two families. One beautiful beginning.</p>
        </div>
      );
    }

    if (spread === 'spread-3') {
      return (
        <div className="bof-page-content bof-s3-right">
          <img
            src="/assets/book/wedding-mandap.webp"
            alt="Floral wedding mandap in the mountains"
            className="bof-mandap-art bof-multiply"
          />
          <h3 className="bof-event-title">THE WEDDING</h3>
          <p className="bof-event-meta">{countdown.dateLabel}</p>
          <p className="bof-event-detail">Location: Open Garden</p>
          <div className="bof-event-divider" aria-hidden="true" />
          <p className="bof-venue-kicker">Venue</p>
          <p className="bof-venue-name">{countdown.venueDisplay}</p>
        </div>
      );
    }

    return (
      <div className="bof-page-content bof-s4-right">
        <span className="bof-finale-monogram">{couple.monogram}</span>
        <h3 className="bof-finale-title">One Forever</h3>
        <p className="bof-finale-couple">
          {firstBride} &amp; {firstGroom}
        </p>
        <div className="bof-finale-rule" aria-hidden="true" />
        <p className="bof-finale-date">{countdown.dateLabel}</p>
        <p className="bof-finale-invite">
          And now, we invite you to be part of our next chapter.
        </p>
        <a href="#road-to-forever" className="bof-continue-cue">
          Continue to Celebrations ↓
        </a>
      </div>
    );
  };

  const leftSpread: OpenSpread =
    turnState && turnState.direction === 'backward'
      ? turnState.to
      : ((bookState === 'closed' ? 'spread-1' : bookState) as OpenSpread);

  const rightSpread: OpenSpread =
    turnState && turnState.direction === 'forward'
      ? turnState.to
      : ((bookState === 'closed' ? 'spread-1' : bookState) as OpenSpread);

  const pageLabel =
    bookState === 'closed' ? 'Cover' : `0${currentIndex} / 04`;

  return (
    <section
      id="book-of-forever"
      className="bof-section"
      aria-labelledby="bof-heading"
    >
      <div className="bof-inner">
        <header className="bof-header">
          <p className="bof-kicker">Chapter II · The Forever Patrika</p>
          <h2 id="bof-heading" className="bof-heading">
            The Book of Forever
          </h2>
          <p className="bof-subline">Some stories are written in forever.</p>
        </header>

        <div
          className={`bof-stage bof-stage--${bookState}`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {bookState === 'closed' && (
            <div className="bof-closed-layout">
              <button
                type="button"
                className="bof-cover"
                onClick={handleOpen}
                aria-label="Open The Book of Forever"
              >
                <span className="bof-cover-spine" aria-hidden="true">
                  <span className="bof-spine-band" />
                  <span className="bof-spine-band" />
                  <span className="bof-spine-band" />
                  <span className="bof-spine-band" />
                </span>
                <span className="bof-cover-pages" aria-hidden="true" />

                <span className="bof-cover-face">
                  <span className="bof-cover-border" aria-hidden="true" />
                  <span className="bof-cover-monogram">{couple.monogram}</span>
                  <span className="bof-cover-title">
                    The Book
                    <br />
                    <em>of</em> Forever
                  </span>
                  <span className="bof-cover-divider" aria-hidden="true" />
                  <span className="bof-cover-couple">
                    {firstBride} &amp; {firstGroom}
                  </span>
                  <span className="bof-cover-date">{countdown.dateLabel}</span>
                  <span className="bof-cover-tagline">Some stories are written in forever.</span>
                </span>
              </button>

              <div className="bof-closed-aside">
                <p className="bof-aside-note">
                  Bound in deep forest leather and gilded with antique gold, this
                  patrika holds our invitation, our families, and the celebrations ahead.
                </p>
                <button
                  type="button"
                  className="bof-primary-btn"
                  onClick={handleOpen}
                  disabled={isBusy}
                >
                  Open Our Story
                </button>
              </div>
            </div>
          )}

          {bookState !== 'closed' && (
            <div
              className={`bof-open-book${isOpening ? ' is-opening' : ''}`}
              role="region"
              aria-label={`Patrika ${pageLabel}`}
            >
              <div className="bof-book-binding" aria-hidden="true" />
              <div className="bof-ribbon" aria-hidden="true" />

              <div className="bof-page bof-page--left">
                {renderLeftPage(leftSpread)}
              </div>

              <div className="bof-page bof-page--right">
                {renderRightPage(rightSpread)}
              </div>

              {turnState && (
                <div
                  className={`bof-turning-leaf bof-turning-leaf--${turnState.direction}`}
                  aria-hidden="true"
                >
                  <div className="bof-leaf-face bof-leaf-face--front">
                    {turnState.direction === 'forward'
                      ? renderRightPage(turnState.from)
                      : renderLeftPage(turnState.from)}
                  </div>
                  <div className="bof-leaf-face bof-leaf-face--back">
                    {turnState.direction === 'forward'
                      ? renderLeftPage(turnState.to)
                      : renderRightPage(turnState.to)}
                  </div>
                </div>
              )}

              {bookState !== 'spread-4' && !turnState && (
                <button
                  type="button"
                  className="bof-page-curl"
                  onClick={handleNext}
                  aria-label="Turn to next page"
                  disabled={isBusy}
                />
              )}
            </div>
          )}
        </div>

        <div
          className="bof-controls"
          role="group"
          aria-label="Patrika page navigation"
          onKeyDown={handleKeyDown}
        >
          <button
            type="button"
            className="bof-nav-btn"
            onClick={handlePrev}
            disabled={bookState === 'closed' || isBusy}
          >
            Previous
          </button>
          <span className="bof-page-indicator" aria-live="polite">
            {pageLabel}
          </span>
          <button
            type="button"
            className="bof-nav-btn"
            onClick={handleNext}
            disabled={bookState === 'spread-4' || isBusy}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
