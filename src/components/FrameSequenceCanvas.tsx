import { useEffect, useRef } from 'react';
import { WEDDING_CONFIG } from '../config/wedding';

interface FrameManifest {
  frameCount: number;
  fps: number;
  desktop: { width: number; height: number; paths: string[] };
  mobile: { width: number; height: number; paths: string[] };
}

interface FrameSequenceCanvasProps {
  /** Normalized scroll progress 0..1 */
  progressRef: React.MutableRefObject<number>;
  active: boolean;
  reducedMotion: boolean;
  onFirstFrameReady?: () => void;
}

const MAX_CACHE_SIZE = 96;
const MAX_CONCURRENT_LOADS = 6;

export function FrameSequenceCanvas({
  progressRef,
  active,
  reducedMotion,
  onFirstFrameReady,
}: FrameSequenceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let manifest: FrameManifest | null = null;
    let paths: string[] = [];
    const cache = new Map<number, HTMLImageElement>();
    const loading = new Set<number>();
    let lastDrawnFrame = -1;
    let lastProgress = -1;
    let rafId = 0;
    let lastWaterTick = 0;
    let firstFrameNotified = false;

    const isMobileViewport = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.5 : 2);
    let viewW = window.innerWidth;
    let viewH = window.innerHeight;

    const resize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      canvas.width = Math.floor(viewW * dpr);
      canvas.height = Math.floor(viewH * dpr);
      canvas.style.width = `${viewW}px`;
      canvas.style.height = `${viewH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnFrame = -1;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const evictIfNeeded = (currentIdx: number) => {
      if (cache.size <= MAX_CACHE_SIZE) return;
      // Evict frames furthest from currentIdx
      let furthestKey = -1;
      let maxDist = -1;
      for (const key of cache.keys()) {
        if (key === 0) continue; // Keep frame 0 as permanent fallback
        const dist = Math.abs(key - currentIdx);
        if (dist > maxDist) {
          maxDist = dist;
          furthestKey = key;
        }
      }
      if (furthestKey !== -1) {
        cache.delete(furthestKey);
      }
    };

    const loadFrame = (idx: number) => {
      if (
        cancelled ||
        idx < 0 ||
        idx >= paths.length ||
        cache.has(idx) ||
        loading.has(idx) ||
        loading.size >= MAX_CONCURRENT_LOADS
      ) {
        return;
      }

      loading.add(idx);
      const img = new Image();
      img.decoding = 'async';
      img.src = paths[idx];
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode();
          }
        } catch {
          // Ignore decode errors on aborted/evicted images
        }
        loading.delete(idx);
        if (cancelled) return;
        cache.set(idx, img);
        evictIfNeeded(idx);
        if (idx === 0 && !firstFrameNotified) {
          firstFrameNotified = true;
          onFirstFrameReady?.();
        }
      };
      img.onerror = () => {
        loading.delete(idx);
      };
    };

    const findNearestCached = (target: number): HTMLImageElement | null => {
      if (cache.has(target)) return cache.get(target)!;
      for (let offset = 1; offset < paths.length; offset++) {
        if (target - offset >= 0 && cache.has(target - offset)) {
          return cache.get(target - offset)!;
        }
        if (target + offset < paths.length && cache.has(target + offset)) {
          return cache.get(target + offset)!;
        }
      }
      return null;
    };

    const drawCoverImage = (img: HTMLImageElement, focalStr: string) => {
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const viewRatio = viewW / viewH;

      let drawW = viewW;
      let drawH = viewH;
      if (viewRatio > imgRatio) {
        drawW = viewW;
        drawH = viewW / imgRatio;
      } else {
        drawH = viewH;
        drawW = viewH * imgRatio;
      }

      const [fxStr, fyStr] = focalStr.split(' ');
      const fx = (parseFloat(fxStr) || 50) / 100;
      const fy = (parseFloat(fyStr) || 50) / 100;

      const offsetX = (viewW - drawW) * fx;
      const offsetY = (viewH - drawH) * fy;

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      return { offsetX, offsetY, drawW, drawH };
    };

    const drawRiverRipples = (
      img: HTMLImageElement,
      rect: { offsetX: number; offsetY: number; drawW: number; drawH: number },
      progress: number,
      timeSec: number,
    ) => {
      // River is visible in Stage A & B (progress 0 -> 0.58), fading out smoothly
      if (progress >= 0.58) return;
      const waterStrength = 1 - Math.max(0, (progress - 0.38) / 0.2);
      if (waterStrength <= 0.02) return;

      // Masked river region in lower-left / center-bottom of viewport
      const waterTop = viewH * 0.64;
      const waterBottom = viewH;
      const waterHeight = waterBottom - waterTop;
      const stripH = 4;

      ctx.save();
      ctx.beginPath();
      // Feathered river polygon (avoids steps, buildings, and right bank)
      ctx.moveTo(0, waterTop + waterHeight * 0.15);
      ctx.quadraticCurveTo(viewW * 0.35, waterTop, viewW * 0.62, waterTop + waterHeight * 0.25);
      ctx.lineTo(viewW * 0.72, waterBottom);
      ctx.lineTo(0, waterBottom);
      ctx.closePath();
      ctx.clip();

      const scaleY = img.naturalHeight / rect.drawH;

      for (let y = waterTop; y < waterBottom; y += stripH) {
        const depthNorm = (y - waterTop) / waterHeight; // 0 (distant) -> 1 (foreground)
        const amp = (0.5 + depthNorm * 1.8) * waterStrength;
        const freq = 0.045 - depthNorm * 0.018;
        const speed = 1.6 + depthNorm * 0.9;
        const shiftX = Math.sin(y * freq + timeSec * speed) * amp;

        const srcY = (y - rect.offsetY) * scaleY;
        const srcH = stripH * scaleY;
        if (srcY < 0 || srcY + srcH > img.naturalHeight) continue;

        ctx.drawImage(
          img,
          0,
          srcY,
          img.naturalWidth,
          srcH,
          rect.offsetX + shiftX,
          y,
          rect.drawW,
          stripH + 0.5,
        );
      }
      ctx.restore();
    };

    const renderLoop = (now: number) => {
      if (cancelled) return;

      if (!active || document.visibilityState === 'hidden') {
        rafId = requestAnimationFrame(renderLoop);
        return;
      }

      if (manifest && paths.length > 0) {
        const p = reducedMotion ? 0.98 : progressRef.current;
        const targetIdx = Math.min(
          paths.length - 1,
          Math.max(0, Math.round(p * (paths.length - 1))),
        );

        // Prefetch nearby frames around targetIdx
        loadFrame(targetIdx);
        for (let i = 1; i <= 10; i++) {
          loadFrame(targetIdx + i);
          loadFrame(targetIdx - i);
        }

        const frameChanged = targetIdx !== lastDrawnFrame || Math.abs(p - lastProgress) > 0.001;
        const waterActive = !reducedMotion && p < 0.58 && now - lastWaterTick > 33; // ~30fps water

        if (frameChanged || waterActive) {
          const img = findNearestCached(targetIdx);
          if (img) {
            const activeScene =
              WEDDING_CONFIG.media.scenes.find(
                (s) => p >= s.progressRange[0] && p <= s.progressRange[1],
              ) || WEDDING_CONFIG.media.scenes[0];

            const rect = drawCoverImage(img, activeScene.mobileFocalPoint);
            if (!reducedMotion && p < 0.58) {
              drawRiverRipples(img, rect, p, now * 0.001);
              lastWaterTick = now;
            }
            lastDrawnFrame = targetIdx;
            lastProgress = p;
          }
        }
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    fetch('/assets/frames/manifest.json')
      .then((res) => res.json())
      .then((data: FrameManifest) => {
        if (cancelled) return;
        manifest = data;
        const isMobile = window.innerWidth < 768;
        paths = isMobile ? data.mobile.paths : data.desktop.paths;
        // Priority load frame 0..24 and evenly spaced keyframes across the timeline
        loadFrame(0);
        for (let i = 1; i <= 24; i++) loadFrame(i);
        for (let i = 28; i < paths.length; i += 8) loadFrame(i);
        rafId = requestAnimationFrame(renderLoop);
      })
      .catch(() => {
        // Fallback handled by poster image underneath
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      cache.clear();
    };
  }, [active, reducedMotion, progressRef, onFirstFrameReady]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="cinematic-video is-ready"
      style={{ display: 'block' }}
    />
  );
}
