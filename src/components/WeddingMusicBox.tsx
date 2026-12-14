import './WeddingMusicBox.css';

interface WeddingMusicBoxProps {
  monogram: string;
  bride: string;
  groom: string;
}

export function WeddingMusicBox({ monogram, bride, groom }: WeddingMusicBoxProps) {
  return (
    <div className="wmb-container">
      <div className="wmb-lid" aria-hidden="true" />
      <div className="wmb-frame">
        <div className="wmb-stage">
          <img
            src="/assets/intro/hero-close.webp"
            alt={`${bride} and ${groom} miniature wedding mandap`}
            className="wmb-img"
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="wmb-base" aria-hidden="true">
        <span className="wmb-monogram">{monogram}</span>
      </div>
    </div>
  );
}
