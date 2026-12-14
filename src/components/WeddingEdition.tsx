import { useState, useCallback } from 'react';
import { WEDDING_CONFIG } from '../config/wedding';
import './WeddingEdition.css';

const PERSONALITIES = [
  'The Dance Floor Legend',
  'The Wedding Foodie',
  'The Baraat Superstar',
  'The Memory Maker',
  'The Life of the Party',
] as const;

type Personality = (typeof PERSONALITIES)[number];

function sanitizeFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-')
    .slice(0, 40);
  return cleaned || 'Guest';
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.length ? lines : [text];
}

export function WeddingEdition() {
  const [guestName, setGuestName] = useState('');
  const [personality, setPersonality] = useState<Personality>('The Dance Floor Legend');
  const [isExporting, setIsExporting] = useState(false);

  const { couple, countdown } = WEDDING_CONFIG;
  const firstBride = couple.bride.split(' ')[0];
  const firstGroom = couple.groom.split(' ')[0];
  const displayGuest = guestName.trim() || 'Our Beloved Guest';
  const headlineText = `${displayGuest} is ready to celebrate!`;

  const renderNewspaperCanvas = useCallback(async (): Promise<HTMLCanvasElement> => {
    await document.fonts.ready;

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    // Ivory paper background
    ctx.fillStyle = '#F7EFDF';
    ctx.fillRect(0, 0, 1080, 1350);

    // Outer & inner editorial borders
    ctx.strokeStyle = '#142D25';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 1008, 1278);

    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 48, 984, 1254);

    // Top kicker
    ctx.fillStyle = '#681E2D';
    ctx.font = '600 18px "Jost", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPECIAL WEDDING EDITION', 540, 100);

    // Masthead
    ctx.fillStyle = '#142D25';
    ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('THE FOREVER TIMES', 540, 174);

    // Supporting edition line
    ctx.fillStyle = '#142D25';
    ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`The ${firstBride} & ${firstGroom} Wedding Edition`, 540, 214);

    // Issue bar
    ctx.strokeStyle = '#142D25';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(76, 240);
    ctx.lineTo(1004, 240);
    ctx.moveTo(76, 276);
    ctx.lineTo(1004, 276);
    ctx.stroke();

    ctx.fillStyle = '#142D25';
    ctx.font = '500 16px "Jost", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ISSUE NO. 01', 84, 264);
    ctx.textAlign = 'center';
    ctx.fillText(couple.monogram, 540, 264);
    ctx.textAlign = 'right';
    ctx.fillText(countdown.dateLabel, 996, 264);

    // Approved miniature wedding artwork
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load wedding artwork'));
      img.src = '/assets/intro/hero-close.webp';
    });

    const imgX = 84;
    const imgY = 304;
    const imgW = 912;
    const imgH = 470;
    ctx.save();
    ctx.beginPath();
    ctx.rect(imgX, imgY, imgW, imgH);
    ctx.clip();

    const scale = Math.max(imgW / img.width, imgH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = imgX + (imgW - drawW) / 2;
    const drawY = imgY + (imgH - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 2;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // Headline kicker
    ctx.textAlign = 'center';
    ctx.fillStyle = '#681E2D';
    ctx.font = '600 18px "Jost", sans-serif';
    ctx.fillText('THE CELEBRATION OF THE SEASON', 540, 822);

    // Personalized Guest Headline (auto-scaled & wrapped)
    ctx.fillStyle = '#142D25';
    let fontSize = 54;
    ctx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    if (ctx.measureText(headlineText).width > 900) {
      fontSize = 44;
      ctx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    }
    const lines = wrapTextLines(ctx, headlineText, 880, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 540, 882 + idx * (fontSize + 8));
    });

    // Divider
    const afterHeadlineY = 882 + lines.length * (fontSize + 8) + 12;
    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(320, afterHeadlineY);
    ctx.lineTo(760, afterHeadlineY);
    ctx.stroke();

    // Celebration Personality
    ctx.fillStyle = '#681E2D';
    ctx.font = '600 16px "Jost", sans-serif';
    ctx.fillText('CELEBRATION PERSONALITY', 540, afterHeadlineY + 42);

    ctx.fillStyle = '#142D25';
    ctx.font = 'italic 600 36px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(personality, 540, afterHeadlineY + 86);

    // Editorial body line
    ctx.fillStyle = 'rgba(20, 45, 37, 0.85)';
    ctx.font = '24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(
      'A weekend of love, laughter and unforgettable memories awaits.',
      540,
      afterHeadlineY + 136,
    );

    // Bottom venue & date footer
    ctx.strokeStyle = '#142D25';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(84, 1218);
    ctx.lineTo(996, 1218);
    ctx.stroke();

    ctx.fillStyle = '#142D25';
    ctx.font = '500 18px "Jost", sans-serif';
    ctx.fillText(`${countdown.dateLabel}  ·  ${countdown.venueDisplay}`, 540, 1254);

    return canvas;
  }, [countdown.dateLabel, countdown.venueDisplay, couple.monogram, firstBride, firstGroom, headlineText, personality]);

  const handleDownload = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const canvas = await renderNewspaperCanvas();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
      if (!blob) throw new Error('PNG export failed');

      const filename = `Forever-Times-${sanitizeFilename(displayGuest)}.png`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsExporting(false);
    }
  }, [displayGuest, isExporting, renderNewspaperCanvas]);

  const handleShare = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const canvas = await renderNewspaperCanvas();
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
      if (!blob) throw new Error('PNG export failed');

      const filename = `Forever-Times-${sanitizeFilename(displayGuest)}.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'The Forever Times',
          text: `${displayGuest} is ready to celebrate ${firstBride} & ${firstGroom}!`,
          files: [file],
        });
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      // User cancelled share or unsupported; no fake success message
    } finally {
      setIsExporting(false);
    }
  }, [displayGuest, firstBride, firstGroom, isExporting, renderNewspaperCanvas]);

  return (
    <section
      id="wedding-edition"
      className="we-section"
      aria-labelledby="we-heading"
    >
      <div className="we-inner">
        <header className="we-header">
          <p className="we-kicker">Keepsake Press · Guest Edition</p>
          <h2 id="we-heading" className="we-heading">
            You&apos;re Making Headlines.
          </h2>
          <p className="we-subline">
            Create your own commemorative front page for {firstBride} &amp; {firstGroom}&apos;s wedding weekend.
          </p>
        </header>

        <div className="we-grid">
          {/* Left: 4:5 Ivory Newspaper Preview */}
          <div className="we-preview-wrap">
            <article className="we-paper" aria-label="Personalized Wedding Newspaper Preview">
              <div className="we-paper-inner">
                <p className="we-paper-kicker">SPECIAL WEDDING EDITION</p>
                <h3 className="we-masthead">THE FOREVER TIMES</h3>
                <p className="we-edition-sub">
                  The {firstBride} &amp; {firstGroom} Wedding Edition
                </p>

                <div className="we-issue-bar">
                  <span>ISSUE NO. 01</span>
                  <span>{couple.monogram}</span>
                  <span>{countdown.dateLabel}</span>
                </div>

                <div className="we-photo-frame">
                  <img
                    src="/assets/intro/hero-close.webp"
                    alt={`${firstBride} and ${firstGroom} wedding mandap`}
                    className="we-photo"
                    loading="lazy"
                  />
                </div>

                <p className="we-story-kicker">THE CELEBRATION OF THE SEASON</p>
                <h4 className="we-guest-headline">{headlineText}</h4>

                <div className="we-paper-rule" aria-hidden="true" />

                <p className="we-personality-label">CELEBRATION PERSONALITY</p>
                <p className="we-personality-value">{personality}</p>
                <p className="we-paper-note">
                  A weekend of love, laughter and unforgettable memories awaits.
                </p>

                <div className="we-paper-footer">
                  <span>{countdown.dateLabel}</span>
                  <span>·</span>
                  <span>{countdown.venueDisplay}</span>
                </div>
              </div>
            </article>
          </div>

          {/* Right: Minimal Personalization Controls */}
          <div className="we-controls">
            <div className="we-field">
              <label htmlFor="we-guest-name" className="we-label">
                Your Name
              </label>
              <input
                id="we-guest-name"
                type="text"
                className="we-input"
                placeholder="Enter your name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                maxLength={60}
              />
            </div>

            <div className="we-field">
              <span className="we-label">Celebration Personality</span>
              <div className="we-pills" role="radiogroup" aria-label="Celebration Personality">
                {PERSONALITIES.map((item) => {
                  const selected = personality === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`we-pill${selected ? ' is-selected' : ''}`}
                      onClick={() => setPersonality(item)}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="we-actions">
              <button
                type="button"
                className="we-save-btn"
                onClick={handleDownload}
                disabled={isExporting}
              >
                {isExporting ? 'Preparing Edition…' : 'Save My Edition'}
              </button>
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  type="button"
                  className="we-share-btn"
                  onClick={handleShare}
                  disabled={isExporting}
                >
                  Share
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
