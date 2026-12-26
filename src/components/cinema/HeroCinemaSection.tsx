import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, PackageOpen, RotateCcw } from 'lucide-react';
import { CrispScrollCanvas } from './CrispScrollCanvas';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface HeroCinemaSectionProps {
  onJumpToAnatomy: () => void;
}

export const HeroCinemaSection: React.FC<HeroCinemaSectionProps> = ({ onJumpToAnatomy }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const flapVideoRef = useRef<HTMLVideoElement>(null);

  const act1OverlayRef = useRef<HTMLDivElement>(null);
  const act2OverlayRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const badgeTextRef = useRef<HTMLSpanElement>(null);

  const [burstMode, setBurstMode] = useState(false);

  // Instant 1:1 native scroll progress tracking (ZERO Lenis slow-mo!)
  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      progressRef.current = p;

      // Crossfade crisp editorial acts smoothly without React re-renders
      if (act1OverlayRef.current) {
        const o1 = Math.max(0, 1 - p * 2.5);
        act1OverlayRef.current.style.opacity = String(o1);
        act1OverlayRef.current.style.transform = `translateY(${-p * 32}px)`;
        act1OverlayRef.current.style.pointerEvents = o1 > 0.15 ? 'auto' : 'none';
      }
      if (act2OverlayRef.current) {
        const o2 = Math.max(0, Math.min(1, (p - 0.56) * 2.8));
        act2OverlayRef.current.style.opacity = String(o2);
        act2OverlayRef.current.style.transform = `translateY(${(1 - o2) * 22}px)`;
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.width = `${Math.round(p * 100)}%`;
      }
      if (badgeTextRef.current) {
        badgeTextRef.current.textContent =
          p < 0.35
            ? 'СКРОЛЛ УПРАВЛЯЕТ КАМЕРОЙ · CYCLES 120 КАДРОВ'
            : p < 0.72
              ? 'МАКРО-ПРОЛЁТ · КАРТОН 21 PAP'
              : 'ОТКРЫТИЕ КЛАПАНА · ГОСТ 2156-76';
      }
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const triggerCrystalBurst = () => {
    soundEngine.playFlapSnap();
    setTimeout(() => soundEngine.playCrystalPour(), 160);
    setBurstMode(true);
    const v = flapVideoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  };

  const closeCrystalBurst = () => {
    soundEngine.playCardboardThump();
    setBurstMode(false);
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      data-surface="dark"
      style={{
        position: 'relative',
        width: '100%',
        height: '185vh',
        background: '#0C0C0B',
        color: '#F4F1EA',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          minHeight: 660,
          overflow: 'hidden',
          background: '#161513',
        }}
      >
        {/* Crisp 120-Frame Scroll-Driven Cycles Sequence (ZERO ghosting!) */}
        <CrispScrollCanvas
          basePath={assetUrl('/seq/hero_120/frame_')}
          frameCount={120}
          progressRef={progressRef}
          fallbackImage={assetUrl('/seq/hero_120/frame_0001.webp')}
          responsiveness={0.38}
        />

        {/* On-Demand 60-Frame Real Cycles Flap Crystal Burst Overlay */}
        <video
          ref={flapVideoRef}
          src={assetUrl('/video/hero-flap.mp4')}
          poster={assetUrl('/seq/hero_120/frame_0001.webp')}
          muted
          playsInline
          preload="auto"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: burstMode ? 1 : 0,
            pointerEvents: 'none',
            transition: 'opacity 0.28s ease',
            zIndex: 3,
          }}
        />

        {/* Soft edge readability vignette — leaves center pack 100% clean */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(12,12,11,0.52) 0%, rgba(12,12,11,0) 24%, rgba(12,12,11,0) 56%, rgba(12,12,11,0.88) 100%)',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />

        {/* Top Telemetry Bar */}
        <div
          style={{
            position: 'absolute',
            top: 74,
            left: 40,
            right: 40,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          <span
            className="t-mono"
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.13em',
              color: 'rgba(244,241,234,0.9)',
              textShadow: '0 1px 10px rgba(0,0,0,0.65)',
            }}
          >
            ГОСТ 2156-76 · СТЕРЛИТАМАК · МАССА НЕТТО 500 Г
          </span>

          <span
            ref={badgeTextRef}
            className="t-mono"
            style={{
              fontSize: 10.5,
              letterSpacing: '0.1em',
              color: '#F7C916',
              background: 'rgba(12,12,11,0.68)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(247,201,22,0.36)',
              padding: '6px 12px',
            }}
          >
            СКРОЛЛ УПРАВЛЯЕТ КАМЕРОЙ · CYCLES 120 КАДРОВ
          </span>
        </div>

        {/* ACT 1 Overlay (0% -> 40% scroll) */}
        <div
          ref={act1OverlayRef}
          style={{
            position: 'absolute',
            left: 40,
            right: 40,
            bottom: 36,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 28,
            flexWrap: 'wrap',
            zIndex: 10,
            willChange: 'opacity, transform',
          }}
        >
          <div style={{ maxWidth: 600 }}>
            <h1
              className="t-display"
              style={{
                fontSize: 'clamp(42px, 6.8vw, 96px)',
                fontWeight: 700,
                lineHeight: 0.9,
                letterSpacing: '-0.02em',
                color: '#F2EBE0',
                textShadow: '0 4px 28px rgba(0,0,0,0.55)',
              }}
            >
              СРОК ГОДНОСТИ
              <br />
              <span className="t-serif-italic" style={{ color: '#F5C71A', fontWeight: 600 }}>
                не ограничен.
              </span>
            </h1>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 14,
            }}
          >
            <div
              className="t-display"
              style={{
                fontSize: 'clamp(22px, 2.8vw, 38px)',
                fontWeight: 600,
                letterSpacing: '0.01em',
                color: '#F2EBE0',
                textShadow: '0 2px 16px rgba(0,0,0,0.65)',
              }}
            >
              ДИЗАЙН —{' '}
              <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                тоже.
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {!burstMode ? (
                <button
                  className="btn btn-light"
                  style={{
                    background: '#D92B24',
                    borderColor: '#D92B24',
                    color: '#FFFFFF',
                    fontWeight: 700,
                  }}
                  onClick={triggerCrystalBurst}
                >
                  <PackageOpen size={14} />
                  Открыть клапан
                </button>
              ) : (
                <button
                  className="btn btn-light"
                  style={{
                    background: '#F7C916',
                    borderColor: '#F7C916',
                    color: '#11100F',
                    fontWeight: 700,
                  }}
                  onClick={closeCrystalBurst}
                >
                  <RotateCcw size={14} />
                  Вернуть скролл-кино
                </button>
              )}

              <button
                className="btn btn-outline-light"
                style={{
                  background: 'rgba(12,12,11,0.58)',
                  backdropFilter: 'blur(8px)',
                }}
                onClick={() => {
                  soundEngine.playToggleClick();
                  onJumpToAnatomy();
                }}
              >
                Скроллить дальше
                <ArrowDown size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* ACT 2 Overlay (56% -> 100% scroll — dark open lid match-cut into Anatomy 360°) */}
        <div
          ref={act2OverlayRef}
          style={{
            position: 'absolute',
            left: 40,
            right: 40,
            bottom: 36,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 28,
            flexWrap: 'wrap',
            opacity: 0,
            pointerEvents: 'none',
            zIndex: 9,
            willChange: 'opacity, transform',
          }}
        >
          <div style={{ maxWidth: 620 }}>
            <div className="t-mono" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.13em', color: '#F06418', marginBottom: 10 }}>
              ВЫРУБНОЙ КЛАПАН БЕЗ ЕДИНОЙ КАПЛИ КЛЕЯ
            </div>
            <h2
              className="t-display"
              style={{
                fontSize: 'clamp(36px, 5.6vw, 80px)',
                fontWeight: 700,
                lineHeight: 0.92,
                letterSpacing: '-0.02em',
                color: '#F2EBE0',
              }}
            >
              МОДА ПРОХОДИТ.
              <br />
              <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                Тройная рамка
              </span>{' '}
              ОСТАЁТСЯ.
            </h2>
          </div>
          <div className="t-mono" style={{ fontSize: 12, color: 'rgba(244,241,234,0.78)', maxWidth: 340, lineHeight: 1.6 }}>
            Переживает четыре смартфона, два ремонта кухни и один переезд — оставаясь полной на две трети.
          </div>
        </div>

        {/* Bottom 2px scroll-cinema progress bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 2,
            background: 'rgba(244,241,234,0.14)',
            zIndex: 12,
          }}
        >
          <div
            ref={progressBarRef}
            style={{
              width: '0%',
              height: '100%',
              background: 'linear-gradient(90deg, #D92B24 0%, #F06418 50%, #F7C916 100%)',
            }}
          />
        </div>
      </div>
    </section>
  );
};
