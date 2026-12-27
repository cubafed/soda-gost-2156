import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface PackOpeningPreloaderProps {
  onDone?: () => void;
}

/**
 * Genuine Blender 5.3.1 Cycles Metal GPU Macro Dive Preloader:
 * Camera pushes in on the real 3D «Сода пищевая» pack, snaps the cardboard lid
 * open 114°, 420 3D faceted NaHCO3 crystals + luminous white powder cloud erupt
 * straight into the lens as camera dives into the pack, dissolving seamlessly into Hero!
 */
export const PackOpeningPreloader: React.FC<PackOpeningPreloaderProps> = ({ onDone }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<'playing' | 'dissolving' | 'done'>('playing');
  const [progress, setProgress] = useState(0);
  const dismissedRef = useRef(false);

  const dismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase('dissolving');
    setTimeout(() => {
      setPhase('done');
      onDone?.();
    }, 520);
  };

  useEffect(() => {
    // Preload Hero Frame 1 right behind the preloader so dissolve lands on a razor-sharp frame
    const img = new Image();
    img.src = assetUrl('/seq/hero_96_hd/frame_0001.webp');

    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {
        // Autoplay fallback: dissolve cleanly after short hold
        setTimeout(dismiss, 1400);
      });
    }

    // Hard safety ceiling so user is never trapped on slow networks
    const safety = window.setTimeout(dismiss, 3400);
    return () => window.clearTimeout(safety);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const p = Math.min(1, v.currentTime / v.duration);
    setProgress(p);

    // Trigger real cardboard flap & powder foley if sound is enabled
    if (p > 0.16 && p < 0.24) {
      soundEngine.playFlapSnap();
    }
    // Begin seamless white-powder cross-dissolve right at the crystal cloud immersion peak
    if (p >= 0.84 && !dismissedRef.current) {
      soundEngine.playCrystalPour();
      dismiss();
    }
  };

  if (phase === 'done') return null;

  const isDissolving = phase === 'dissolving';

  return (
    <div
      aria-label="3D вскрытие упаковки Сода пищевая"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: '#090808',
        opacity: isDissolving ? 0 : 1,
        transform: isDissolving ? 'scale(1.06)' : 'scale(1)',
        transition: 'opacity 0.52s cubic-bezier(0.22, 1, 0.36, 1), transform 0.52s ease-out',
        pointerEvents: isDissolving ? 'none' : 'auto',
        overflow: 'hidden',
      }}
    >
      {/* Full-Bleed Real Blender Cycles Metal GPU Macro Dive Video */}
      <video
        ref={videoRef}
        src={assetUrl('/video/preloader-dive.mp4')}
        poster={assetUrl('/images/preloader_poster.jpg')}
        muted
        playsInline
        preload="auto"
        onTimeUpdate={handleTimeUpdate}
        onEnded={dismiss}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />

      {/* Luminous powder-white flash swell at final dive moment */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#F4EFE4',
          opacity: isDissolving ? 0.92 : Math.max(0, (progress - 0.72) * 2.4),
          pointerEvents: 'none',
          transition: 'opacity 0.28s ease',
        }}
      />

      {/* Minimal unobtrusive HUD bar at bottom */}
      <div
        style={{
          position: 'absolute',
          left: 36,
          right: 36,
          bottom: 28,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          zIndex: 4,
        }}
      >
        <div
          className="t-mono"
          style={{
            fontSize: 11,
            letterSpacing: '0.12em',
            color: '#181412',
            background: 'rgba(244,239,228,0.82)',
            backdropFilter: 'blur(8px)',
            padding: '6px 12px',
          }}
        >
          ГОСТ 2156-76 · ВСКРЫТИЕ ПАЧКИ · {Math.round(progress * 500)} Г
        </div>

        <button
          onClick={dismiss}
          className="t-mono"
          style={{
            background: 'rgba(24,20,18,0.84)',
            color: '#F4EFE4',
            border: 'none',
            padding: '7px 14px',
            fontSize: 10.5,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Пропустить →
        </button>
      </div>
    </div>
  );
};
