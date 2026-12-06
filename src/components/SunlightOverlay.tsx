import './SunlightOverlay.css';

interface SunlightOverlayProps {
  active: boolean;
  reducedMotion: boolean;
}

export function SunlightOverlay({ active, reducedMotion }: SunlightOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={`sunlight-overlay ${active && !reducedMotion ? 'is-animated' : ''}`}
    >
      <div className="sunlight-corner-glow" />
      <div className="sunlight-haze" />
    </div>
  );
}
