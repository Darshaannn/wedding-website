import { useState, useCallback } from 'react';
import { WEDDING_CONFIG } from '../config/wedding';
import { getInitialGuestName } from '../utils/guestName';
import './WeddingEdition.css';

interface PersonalityConfig {
  id: string;
  label: string;
  symbol: string;
  headlineSuffix: string;
  story: string;
}

const PERSONALITIES: readonly PersonalityConfig[] = [
  {
    id: 'dance-floor-legend',
    label: 'Dance Floor Legend',
    symbol: '✦',
    headlineSuffix: 'Set to Take Over the Dance Floor!',
    story:
      'Sources predict unforgettable dance moves and a celebration that will last well into the night.',
  },
  {
    id: 'wedding-foodie',
    label: 'Wedding Foodie',
    symbol: '❖',
    headlineSuffix: 'On a Mission to Taste It All!',
    story:
      'From the first appetizer to the final dessert, no delicious detail will go unnoticed.',
  },
  {
    id: 'baraat-superstar',
    label: 'Baraat Superstar',
    symbol: '✺',
    headlineSuffix: 'Ready to Lead the Grand Celebration!',
    story:
      'Expect extraordinary energy, legendary moves and an unforgettable baraat.',
  },
  {
    id: 'memory-maker',
    label: 'Memory Maker',
    symbol: '◈',
    headlineSuffix: 'Ready to Capture Every Magical Moment!',
    story:
      'Beautiful moments, candid smiles and priceless memories are in excellent hands.',
  },
  {
    id: 'life-of-the-party',
    label: 'Life of the Party',
    symbol: '✧',
    headlineSuffix: 'Set to Bring the Celebration to Life!',
    story:
      'Insiders predict endless laughter, infectious energy and unforgettable memories.',
  },
] as const;

function sanitizeFilename(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-')
    .slice(0, 40);
  return cleaned || 'Guest';
}

/**
 * Wraps text to fit within maxWidth without silently dropping words.
 * Breaks long unbroken tokens (e.g. long single-word names) by character if needed.
 */
function fitTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const rawWords = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  const pushToken = (token: string) => {
    const test = current ? `${current} ${token}` : token;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
      return;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (ctx.measureText(token).width <= maxWidth) {
      current = token;
    } else {
      // Break long unbroken token safely
      let chunk = '';
      for (const ch of Array.from(token)) {
        if (ctx.measureText(chunk + ch).width <= maxWidth) {
          chunk += ch;
        } else {
          if (chunk) lines.push(chunk);
          chunk = ch;
        }
      }
      current = chunk;
    }
  };

  for (const word of rawWords) {
    pushToken(word);
  }
  if (current) lines.push(current);
  return lines.length ? lines : [text];
}

export function WeddingEdition() {
  const [guestName, setGuestName] = useState(() => getInitialGuestName());
  const [selectedId, setSelectedId] = useState<string>(PERSONALITIES[0].id);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const { couple, countdown } = WEDDING_CONFIG;
  const firstBride = couple.bride.split(' ')[0];
  const firstGroom = couple.groom.split(' ')[0];
  const displayGuest = guestName.trim() || 'Our Beloved Guest';
  const activePersonality =
    PERSONALITIES.find((p) => p.id === selectedId) ?? PERSONALITIES[0];
  const headlineText = `${displayGuest} ${activePersonality.headlineSuffix}`;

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

    // Subtle paper fold crease
    const foldGrad = ctx.createLinearGradient(0, 665, 0, 685);
    foldGrad.addColorStop(0, 'rgba(20, 45, 37, 0)');
    foldGrad.addColorStop(0.5, 'rgba(20, 45, 37, 0.05)');
    foldGrad.addColorStop(1, 'rgba(20, 45, 37, 0)');
    ctx.fillStyle = foldGrad;
    ctx.fillRect(0, 665, 1080, 20);

    // Outer & inner editorial borders
    ctx.strokeStyle = '#142D25';
    ctx.lineWidth = 3;
    ctx.strokeRect(40, 40, 1000, 1270);
    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(50, 50, 980, 1250);

    // Breaking Wedding News pill
    ctx.fillStyle = '#681E2D';
    ctx.font = '600 16px "Jost", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BREAKING WEDDING NEWS', 540, 94);

    // Masthead
    ctx.fillStyle = '#142D25';
    ctx.font = '600 70px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('THE FOREVER TIMES', 540, 162);

    // Sub-edition
    ctx.font = 'italic 25px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(`The ${firstBride} & ${firstGroom} Wedding Edition`, 540, 200);

    // Issue bar
    ctx.strokeStyle = '#142D25';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(80, 224);
    ctx.lineTo(1000, 224);
    ctx.moveTo(80, 260);
    ctx.lineTo(1000, 260);
    ctx.stroke();

    ctx.font = '500 15px "Jost", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ISSUE NO. 01', 88, 247);
    ctx.textAlign = 'center';
    ctx.fillText(couple.monogram, 540, 247);
    ctx.textAlign = 'right';
    ctx.fillText(countdown.dateLabel, 992, 247);

    // Primary editorial photograph
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to load wedding artwork'));
      img.src = '/assets/intro/hero-close.webp';
    });

    const imgX = 80;
    const imgY = 282;
    const imgW = 920;
    const imgH = 440;
    ctx.save();
    ctx.beginPath();
    ctx.rect(imgX, imgY, imgW, imgH);
    ctx.clip();
    const scale = Math.max(imgW / img.width, imgH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, imgX + (imgW - drawW) / 2, imgY + (imgH - drawH) / 2, drawW, drawH);
    ctx.restore();

    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // Auto-fitted Personalized Headline (never drops words)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#142D25';
    let fontSize = 50;
    let lines: string[] = [];
    while (fontSize >= 28) {
      ctx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
      lines = fitTextLines(ctx, headlineText, 900);
      if (lines.length <= 2) break;
      fontSize -= 4;
    }
    const startY = 780;
    lines.forEach((line, idx) => {
      ctx.fillText(line, 540, startY + idx * (fontSize + 8));
    });

    // Rule below headline
    const colTop = startY + lines.length * (fontSize + 8) + 18;
    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(80, colTop);
    ctx.lineTo(1000, colTop);
    ctx.stroke();

    // Two editorial columns: Left = Exclusive Guest Report, Right = Personality Seal
    const colY = colTop + 36;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#681E2D';
    ctx.font = '600 14px "Jost", sans-serif';
    ctx.fillText('EXCLUSIVE GUEST REPORT', 88, colY);

    ctx.fillStyle = '#142D25';
    ctx.font = '25px "Cormorant Garamond", Georgia, serif';
    const storyLines = fitTextLines(ctx, activePersonality.story, 510);
    storyLines.forEach((line, idx) => {
      ctx.fillText(line, 88, colY + 36 + idx * 32);
    });

    // Vertical column divider
    ctx.strokeStyle = 'rgba(20, 45, 37, 0.22)';
    ctx.beginPath();
    ctx.moveTo(640, colTop + 16);
    ctx.lineTo(640, 1185);
    ctx.stroke();

    // Right Column: Celebration Personality Seal
    const sealCx = 820;
    const sealCy = colTop + 125;
    ctx.strokeStyle = '#C3A064';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sealCx, sealCy, 86, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#681E2D';
    ctx.font = '600 13px "Jost", sans-serif';
    ctx.fillText('PERSONALITY SEAL', sealCx, sealCy - 34);

    ctx.fillStyle = '#142D25';
    ctx.font = 'italic 600 24px "Cormorant Garamond", Georgia, serif';
    const roleLines = fitTextLines(ctx, activePersonality.label, 145);
    roleLines.forEach((line, idx) => {
      ctx.fillText(line, sealCx, sealCy + idx * 26);
    });

    ctx.fillStyle = '#C3A064';
    ctx.font = '500 15px "Jost", sans-serif';
    ctx.fillText(couple.monogram, sealCx, sealCy + 56);

    // Bottom venue & date footer
    ctx.strokeStyle = '#142D25';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(80, 1222);
    ctx.lineTo(1000, 1222);
    ctx.stroke();

    ctx.fillStyle = '#142D25';
    ctx.font = '500 17px "Jost", sans-serif';
    ctx.fillText(`${countdown.dateLabel}  ·  ${countdown.venueDisplay}`, 540, 1258);

    return canvas;
  }, [activePersonality, countdown.dateLabel, countdown.venueDisplay, couple.monogram, firstBride, firstGroom, headlineText]);

  const handleDownload = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportError(null);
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
    } catch {
      setExportError('Unable to generate your PNG edition. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [displayGuest, isExporting, renderNewspaperCanvas]);

  const handleShare = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportError(null);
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
          text: headlineText,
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
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      setExportError('Unable to share your edition right now. Please use Save My Edition.');
    } finally {
      setIsExporting(false);
    }
  }, [displayGuest, headlineText, isExporting, renderNewspaperCanvas]);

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
            Choose your wedding alter ego and make the headlines.
          </p>
        </header>

        <div className="we-grid">
          {/* Left: 4:5 Collector's Newspaper Preview */}
          <div className="we-preview-wrap">
            <article className="we-paper" aria-label="Personalized Wedding Newspaper Preview">
              <div className="we-paper-inner">
                <p className="we-paper-kicker">BREAKING WEDDING NEWS</p>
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

                <h4 key={selectedId} className="we-guest-headline">
                  {headlineText}
                </h4>

                <div className="we-columns">
                  <div className="we-col-story">
                    <p className="we-col-kicker">EXCLUSIVE GUEST REPORT</p>
                    <p className="we-story-text">{activePersonality.story}</p>
                  </div>

                  <div key={`seal-${selectedId}`} className="we-col-seal">
                    <span className="we-seal-kicker">PERSONALITY SEAL</span>
                    <span className="we-seal-role">{activePersonality.label}</span>
                    <span className="we-seal-mono">{couple.monogram}</span>
                  </div>
                </div>

                <div className="we-paper-footer">
                  <span>{countdown.dateLabel}</span>
                  <span>·</span>
                  <span>{countdown.venueDisplay}</span>
                </div>
              </div>
            </article>
          </div>

          {/* Right: Editorial Personalization Controls */}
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
              <span className="we-label">Choose Your Wedding Alter Ego</span>
              <div className="we-pills" role="radiogroup" aria-label="Celebration Personality">
                {PERSONALITIES.map((item) => {
                  const selected = selectedId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`we-pill${selected ? ' is-selected' : ''}`}
                      onClick={() => setSelectedId(item.id)}
                    >
                      <span className="we-pill-symbol" aria-hidden="true">{item.symbol}</span>
                      <span className="we-pill-label">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {exportError && (
              <p className="we-error" role="alert">
                {exportError}
              </p>
            )}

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
                  Share My Edition
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
