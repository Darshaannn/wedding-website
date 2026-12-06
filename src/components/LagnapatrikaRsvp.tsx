import { useState } from 'react';
import { WEDDING_CONFIG } from '../config/wedding';
import { submitRsvp, type RsvpResult } from '../services/rsvpService';
import { CeremonyIllustration } from './CeremonyIllustration';
import './LagnapatrikaRsvp.css';

export function LagnapatrikaRsvp() {
  const { couple, countdown, celebrations, rsvp } = WEDDING_CONFIG;
  const visibleEvents = celebrations.events.filter((e) => e.visible);

  const [isOpened, setIsOpened] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [stage, setStage] = useState<1 | 2 | 3>(1);

  const [guestName, setGuestName] = useState('');
  const [side, setSide] = useState<'bride' | 'groom'>('bride');
  const [attending, setAttending] = useState<boolean>(true);
  const [selectedCeremonies, setSelectedCeremonies] = useState<string[]>(() =>
    visibleEvents.map((e) => e.id),
  );
  const [guestCount, setGuestCount] = useState(1);
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [blessingMessage, setBlessingMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<RsvpResult | null>(null);

  const handleOpenEnvelope = () => {
    if (isOpened || isOpening) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setIsOpened(true);
      return;
    }
    setIsOpening(true);
    window.setTimeout(() => {
      setIsOpened(true);
    }, 650);
  };

  const toggleCeremony = (id: string) => {
    setSelectedCeremonies((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await submitRsvp(
        {
          submissionId: `rsvp-${Date.now()}`,
          guestName: guestName.trim(),
          side,
          attending,
          guestCount: attending ? guestCount : 0,
          additionalGuests: '',
          selectedCeremonies: attending ? selectedCeremonies : [],
          dietaryNotes: attending ? dietaryNotes.trim() : '',
          blessingMessage: blessingMessage.trim(),
          submittedAt: new Date().toISOString(),
        },
        rsvp.endpointUrl,
      );
      if (!res.ok) {
        setErrorMsg(res.message);
      } else {
        setResult(res);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit RSVP. Please retry.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadKeepsake = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F7EFDF';
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 984, 1254);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, 952, 1222);

    ctx.fillStyle = '#681E2D';
    ctx.font = '500 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(couple.monogram, 540, 160);

    ctx.fillStyle = '#142D25';
    ctx.font = '500 64px Georgia, serif';
    ctx.fillText(`${couple.bride} & ${couple.groom}`, 540, 290);

    ctx.fillStyle = '#681E2D';
    ctx.font = 'italic 32px Georgia, serif';
    ctx.fillText(`Dearest ${guestName || 'Guest'},`, 540, 420);

    ctx.fillStyle = '#142D25';
    ctx.font = '400 28px Georgia, serif';
    ctx.fillText('We saved a place in our forever for you.', 540, 490);
    ctx.fillText(`${countdown.dateLabel} · ${countdown.timeLabel}`, 540, 620);
    ctx.fillText(countdown.venueDisplay, 540, 675);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lagnapatrika-${(guestName || 'Guest').replace(/\s+/g, '-')}.png`;
    a.click();
  };

  return (
    <section id="rsvp" aria-label="Be Our Guest — Lagnapatrika & RSVP" className="rsvp-section">
      <header className="rsvp-header">
        <p className="rsvp-marathi" lang="mr">
          आग्रहाचे निमंत्रण
        </p>
        <h2 className="rsvp-heading">Be Our Guest.</h2>
        <p className="rsvp-subheading">Your presence completes our celebration.</p>
      </header>

      <div className="rsvp-grid">
        {/* Left: Envelope -> Lagnapatrika RSVP */}
        <div>
          {!isOpened ? (
            <div className="envelope-stage">
              <button
                type="button"
                className={`envelope-btn ${isOpening ? 'is-opening' : ''}`}
                onClick={handleOpenEnvelope}
                aria-label="Tap to open your Lagnapatrika"
              >
                <div className="envelope-zari-border" aria-hidden="true" />
                <div className="envelope-flap" aria-hidden="true" />
                <div className="wax-seal" aria-hidden="true">
                  {couple.monogram}
                </div>
                <span className="envelope-prompt">Tap to open your Lagnapatrika</span>
              </button>
            </div>
          ) : (
            <div className="lagnapatrika-card">
              <div className="lagnapatrika-inner-border">
                <div className="lagnapatrika-top">
                  <p className="lagnapatrika-monogram">{couple.monogram}</p>
                  <p className="lagnapatrika-vivah" lang="mr">
                    शुभविवाह
                  </p>
                  <p className="lagnapatrika-copy">
                    Together with our families, we invite you to celebrate the beginning of our forever.
                  </p>
                  {guestName.trim() && (
                    <p className="lagnapatrika-guest-preview">
                      For {guestName.trim()}
                    </p>
                  )}
                </div>

                {result ? (
                  <div className="keepsake-box">
                    <div className="keepsake-seal" lang="mr">
                      शुभम्
                    </div>
                    {attending ? (
                      <>
                        <h3 className="rsvp-stage-title">
                          We saved a place in our forever for you.
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#4a3f3b' }}>
                          {result.message}
                        </p>
                        <div className="keepsake-actions">
                          <button
                            type="button"
                            className="rsvp-primary-btn"
                            onClick={handleDownloadKeepsake}
                          >
                            Download My Invitation
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="rsvp-stage-title">
                          Your love and blessings will be with us.
                        </h3>
                        <p style={{ fontSize: '0.88rem', color: '#4a3f3b' }}>
                          {result.message}
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    {stage === 1 && (
                      <div>
                        <h3 className="rsvp-stage-title">Who are we celebrating with?</h3>
                        <div className="rsvp-field">
                          <label htmlFor="rsvp-name" className="rsvp-label">
                            Guest Full Name
                          </label>
                          <input
                            id="rsvp-name"
                            type="text"
                            className="rsvp-input"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            placeholder="Enter your full name"
                          />
                        </div>

                        <div className="rsvp-field">
                          <span className="rsvp-label">Family Side</span>
                          <div className="rsvp-choice-row">
                            <button
                              type="button"
                              className={`rsvp-choice-btn ${side === 'bride' ? 'is-selected' : ''}`}
                              onClick={() => setSide('bride')}
                            >
                              <span className="rsvp-choice-en">Bride&apos;s Side</span>
                              <span className="rsvp-choice-mr" lang="mr">वधू पक्ष</span>
                            </button>
                            <button
                              type="button"
                              className={`rsvp-choice-btn ${side === 'groom' ? 'is-selected' : ''}`}
                              onClick={() => setSide('groom')}
                            >
                              <span className="rsvp-choice-en">Groom&apos;s Side</span>
                              <span className="rsvp-choice-mr" lang="mr">वर पक्ष</span>
                            </button>
                          </div>
                        </div>

                        <div className="rsvp-field">
                          <span className="rsvp-label">Your Presence</span>
                          <div className="rsvp-choice-row">
                            <button
                              type="button"
                              className={`rsvp-choice-btn ${attending ? 'is-selected' : ''}`}
                              onClick={() => setAttending(true)}
                            >
                              <span className="rsvp-choice-en">Joyfully, I&apos;ll be there!</span>
                              <span className="rsvp-choice-mr" lang="mr">आनंदाने उपस्थित राहीन</span>
                            </button>
                            <button
                              type="button"
                              className={`rsvp-choice-btn ${!attending ? 'is-selected' : ''}`}
                              onClick={() => setAttending(false)}
                            >
                              <span className="rsvp-choice-en">Celebrating in spirit.</span>
                              <span className="rsvp-choice-mr" lang="mr">मनाने तुमच्यासोबत</span>
                            </button>
                          </div>
                        </div>

                        {errorMsg && <p className="rsvp-error">{errorMsg}</p>}

                        <div className="rsvp-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="rsvp-primary-btn"
                            onClick={() => {
                              if (!guestName.trim()) {
                                setErrorMsg('Please enter your full name.');
                                return;
                              }
                              setErrorMsg('');
                              setStage(attending ? 2 : 3);
                            }}
                          >
                            Continue →
                          </button>
                        </div>
                      </div>
                    )}

                    {stage === 2 && (
                      <div>
                        <h3 className="rsvp-stage-title">Choose your celebrations</h3>
                        <div className="ceremony-grid">
                          {visibleEvents.map((ev) => {
                            const selected = selectedCeremonies.includes(ev.id);
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                className={`ceremony-option ${selected ? 'is-selected' : ''}`}
                                onClick={() => toggleCeremony(ev.id)}
                                aria-pressed={selected}
                              >
                                <CeremonyIllustration type={ev.illustration} accentColor={ev.accentColor} />
                                <div>
                                  <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{ev.englishTitle}</div>
                                  <div style={{ fontSize: '0.75rem', color: '#681E2D' }} lang="mr">{ev.marathiTitle}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="rsvp-field">
                          <label htmlFor="rsvp-count" className="rsvp-label">
                            Number of Guests (including you)
                          </label>
                          <input
                            id="rsvp-count"
                            type="number"
                            min={1}
                            max={10}
                            className="rsvp-input"
                            value={guestCount}
                            onChange={(e) => setGuestCount(Math.max(1, Number(e.target.value) || 1))}
                          />
                        </div>

                        <div className="rsvp-field">
                          <label htmlFor="rsvp-dietary" className="rsvp-label">
                            Dietary Preferences (Optional)
                          </label>
                          <input
                            id="rsvp-dietary"
                            type="text"
                            className="rsvp-input"
                            value={dietaryNotes}
                            onChange={(e) => setDietaryNotes(e.target.value)}
                            placeholder="e.g. Pure Veg, Jain, Allergies"
                          />
                        </div>

                        <div className="rsvp-actions">
                          <button type="button" className="rsvp-secondary-btn" onClick={() => setStage(1)}>
                            ← Back
                          </button>
                          <button type="button" className="rsvp-primary-btn" onClick={() => setStage(3)}>
                            Continue →
                          </button>
                        </div>
                      </div>
                    )}

                    {stage === 3 && (
                      <div>
                        <h3 className="rsvp-stage-title">A little love for our new beginning.</h3>
                        <p className="rsvp-marathi" lang="mr" style={{ fontSize: '1.05rem', color: '#681E2D' }}>
                          शुभाशीर्वाद
                        </p>
                        <div className="rsvp-field">
                          <label htmlFor="rsvp-blessing" className="rsvp-label">
                            Blessing Message (Optional)
                          </label>
                          <textarea
                            id="rsvp-blessing"
                            rows={3}
                            className="rsvp-textarea"
                            value={blessingMessage}
                            onChange={(e) => setBlessingMessage(e.target.value)}
                            placeholder="Write your blessings for Aarohi & Siddharth..."
                          />
                        </div>

                        {errorMsg && <p className="rsvp-error">{errorMsg}</p>}

                        <div className="rsvp-actions">
                          <button
                            type="button"
                            className="rsvp-secondary-btn"
                            onClick={() => setStage(attending ? 2 : 1)}
                          >
                            ← Back
                          </button>
                          <button
                            type="button"
                            className="rsvp-primary-btn"
                            onClick={handleSubmit}
                            disabled={submitting}
                          >
                            {submitting ? 'Sending...' : 'Send My RSVP'}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: Compact Venue Panel */}
        <aside id="venue" className="venue-panel" aria-label="Wedding Venue Details">
          <div className="venue-img-wrap">
            <img
              src={rsvp.venuePhotoSrc}
              alt="Menavali Wada wedding venue"
              loading="lazy"
              decoding="async"
              className="venue-img"
            />
          </div>
          <p className="venue-label">Venue &amp; Directions</p>
          <h3 className="venue-title">{countdown.venueDisplay}</h3>
          <p className="venue-meta">
            {rsvp.venueAddress}
            <br />
            {countdown.dateLabel} · {countdown.timeLabel}
          </p>
          {rsvp.mapUrl ? (
            <a
              href={rsvp.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="rsvp-secondary-btn"
              style={{
                color: '#F7EFDF',
                width: '100%',
                display: 'block',
                textAlign: 'center',
                textDecoration: 'none',
              }}
            >
              Get Directions →
            </a>
          ) : (
            <button
              type="button"
              className="rsvp-secondary-btn"
              style={{ color: '#F7EFDF', width: '100%' }}
              disabled
            >
              Directions Available Soon
            </button>
          )}
        </aside>
      </div>
    </section>
  );
}
