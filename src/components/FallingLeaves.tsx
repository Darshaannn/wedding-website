import { useEffect, useRef } from 'react';

interface FallingLeavesProps {
  active: boolean;
  reducedMotion: boolean;
}

interface LeafParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftX: number;
  rotation: number;
  rotationSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmp: number;
  opacity: number;
  spriteIndex: number;
}

interface LeafSpecies {
  fill: string;
  edge: string;
  vein: string;
  widthRatio: number;
  tipCurvature: number;
  asymmetry: number;
}

const LEAF_SPECIES: LeafSpecies[] = [
  // Mango leaves (long, narrow, olive-green)
  { fill: '#4E652B', edge: '#33431B', vein: '#677E3D', widthRatio: 0.34, tipCurvature: 0.15, asymmetry: 0.04 },
  { fill: '#5B7235', edge: '#3C4B22', vein: '#738B49', widthRatio: 0.36, tipCurvature: -0.1, asymmetry: -0.05 },
  // Peepal leaves (heart-like tapered tip, muted green)
  { fill: '#5F7441', edge: '#3E4D29', vein: '#788E58', widthRatio: 0.56, tipCurvature: 0.22, asymmetry: 0.03 },
  { fill: '#4A5E36', edge: '#2F3D22', vein: '#62784B', widthRatio: 0.52, tipCurvature: -0.18, asymmetry: -0.04 },
  // Oval & curled leaves
  { fill: '#657845', edge: '#43502D', vein: '#7E925B', widthRatio: 0.48, tipCurvature: 0.08, asymmetry: 0.07 },
  { fill: '#53643B', edge: '#374326', vein: '#6B7D50', widthRatio: 0.42, tipCurvature: 0.25, asymmetry: -0.06 },
  // Narrow & slightly weathered leaves
  { fill: '#6B7242', edge: '#484D2B', vein: '#828A56', widthRatio: 0.3, tipCurvature: -0.14, asymmetry: 0.05 },
  { fill: '#746A41', edge: '#4E472B', vein: '#8C8153', widthRatio: 0.4, tipCurvature: 0.12, asymmetry: -0.03 },
  // Occasional dry brown leaves
  { fill: '#7B6542', edge: '#52422A', vein: '#947B53', widthRatio: 0.44, tipCurvature: 0.18, asymmetry: 0.06 },
  { fill: '#6D5738', edge: '#473823', vein: '#856C48', widthRatio: 0.38, tipCurvature: -0.2, asymmetry: -0.05 },
];

function createLeafSprite(species: LeafSpecies, blurPx: number): HTMLCanvasElement {
  const size = 96;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  if (blurPx > 0) {
    ctx.filter = `blur(${blurPx}px)`;
  }

  const cx = size / 2;
  const cy = size / 2;
  const h = size * 0.72;
  const w = h * species.widthRatio;

  ctx.save();
  ctx.translate(cx, cy);

  // Outer silhouette with natural asymmetry
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5);
  ctx.bezierCurveTo(
    w * (0.95 + species.asymmetry),
    -h * 0.22,
    w * (0.85 - species.asymmetry),
    h * 0.24,
    species.tipCurvature * w,
    h * 0.5,
  );
  ctx.bezierCurveTo(
    -w * (0.82 + species.asymmetry),
    h * 0.22,
    -w * (0.92 - species.asymmetry),
    -h * 0.2,
    0,
    -h * 0.5,
  );
  ctx.closePath();

  // Subtle natural shading
  const grad = ctx.createLinearGradient(-w, -h * 0.4, w, h * 0.4);
  grad.addColorStop(0, species.fill);
  grad.addColorStop(1, species.edge);
  ctx.fillStyle = grad;
  ctx.fill();

  // Defined subtle darker edge
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = species.edge;
  ctx.stroke();

  // Central vein
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.44);
  ctx.quadraticCurveTo(species.tipCurvature * w * 0.4, 0, species.tipCurvature * w * 0.85, h * 0.44);
  ctx.strokeStyle = species.vein;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // Fine secondary veins
  ctx.lineWidth = 0.65;
  for (let i = -2; i <= 2; i++) {
    const vy = i * h * 0.12;
    const vw = w * (0.48 - Math.abs(i) * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, vy);
    ctx.lineTo(vw, vy - h * 0.06);
    ctx.moveTo(0, vy);
    ctx.lineTo(-vw, vy - h * 0.06);
    ctx.stroke();
  }

  ctx.restore();
  return off;
}

function pickEdgeX(width: number): number {
  const onLeft = Math.random() < 0.5;
  return onLeft ? Math.random() * width * 0.24 : width * (0.76 + Math.random() * 0.24);
}

function createParticle(width: number, height: number, isMobile: boolean, spriteCount: number, randomY: boolean): LeafParticle {
  const minSize = isMobile ? 10 : 14;
  const maxSize = isMobile ? 26 : 42;
  const size = minSize + Math.random() * (maxSize - minSize);

  return {
    x: pickEdgeX(width),
    y: randomY ? Math.random() * height : -size - Math.random() * 80,
    size,
    speedY: 0.22 + Math.random() * 0.34,
    driftX: (Math.random() - 0.35) * 0.18,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.008,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.005 + Math.random() * 0.007,
    swayAmp: 0.18 + Math.random() * 0.3,
    opacity: 0.42 + Math.random() * 0.35,
    spriteIndex: Math.floor(Math.random() * spriteCount),
  };
}

export function FallingLeaves({ active, reducedMotion }: FallingLeavesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-render all 10 leaf sprites once (plus 2 pre-blurred foreground variants)
    const sprites: HTMLCanvasElement[] = [
      ...LEAF_SPECIES.map((s) => createLeafSprite(s, 0)),
      createLeafSprite(LEAF_SPECIES[0], 1.5),
      createLeafSprite(LEAF_SPECIES[8], 1.5),
    ];

    let animationId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const isMobile = width < 768;
    const count = isMobile ? 4 : 6;
    const leaves: LeafParticle[] = Array.from({ length: count }, () =>
      createParticle(width, height, isMobile, sprites.length, true),
    );

    const tick = () => {
      if (document.visibilityState === 'hidden') {
        animationId = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < leaves.length; i++) {
        const leaf = leaves[i];
        leaf.swayPhase += leaf.swaySpeed;
        leaf.x += leaf.driftX + Math.sin(leaf.swayPhase) * leaf.swayAmp;
        leaf.y += leaf.speedY;
        leaf.rotation += leaf.rotationSpeed;

        if (leaf.y > height + leaf.size || leaf.x < -leaf.size * 2 || leaf.x > width + leaf.size * 2) {
          leaves[i] = createParticle(width, height, isMobile, sprites.length, false);
        }

        const sprite = sprites[leaf.spriteIndex];
        ctx.save();
        ctx.translate(leaf.x, leaf.y);
        ctx.rotate(leaf.rotation);
        ctx.globalAlpha = leaf.opacity;
        ctx.drawImage(sprite, -leaf.size / 2, -leaf.size / 2, leaf.size, leaf.size);
        ctx.restore();
      }

      animationId = requestAnimationFrame(tick);
    };

    animationId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [active, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 'var(--z-leaves)',
      }}
    />
  );
}
