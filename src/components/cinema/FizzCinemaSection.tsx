import React, { useEffect, useRef } from 'react';
import { Droplets } from 'lucide-react';
import { CrispScrollCanvas } from './CrispScrollCanvas';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface FizzCinemaSectionProps {
  onEnsureSound: () => void;
}

export const FizzCinemaSection: React.FC<FizzCinemaSectionProps> = ({ onEnsureSound }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const pctRef = useRef<HTMLElement>(null);
  const phaseRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const autoAnimRef = useRef<number | null>(null);

  const syncTelemetry = (p: number) => {
    const pct = Math.round(p * 100);
    if (pctRef.current) pctRef.current.textContent = `${pct}%`;
    if (barRef.current) barRef.current.style.width = `${pct}%`;
    if (phaseRef.current) {
      phaseRef.current.textContent =
        pct < 18
          ? 'ФАЗА 01 · КОНТАКТ КРИСТАЛЛОВ С КИСЛОТОЙ'
          : pct < 58
            ? 'ФАЗА 02 · БУРНОЕ ВЫДЕЛЕНИЕ ПУЗЫРЬКОВ CO₂'
            : pct < 92
              ? 'ФАЗА 03 · ПИК ПЕНООБРАЗОВАНИЯ В ЛОЖКЕ'
              : 'ФАЗА 04 · ГАШЕНИЕ ЗАВЕРШЕНО';
    }
  };

  // Direct 1:1 native scroll driving 120 crisp Mantaflow frames (ZERO slow-mo, ZERO ghosting!)
  useEffect(() => {
    const onScroll = () => {
      if (autoAnimRef.current !== null) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));
      progressRef.current = p;
      syncTelemetry(p);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (autoAnimRef.current !== null) cancelAnimationFrame(autoAnimRef.current);
    };
  }, []);

  // Clicking "Капнуть кислоту" plays a crisp 1.8s burst + fizz sound regardless of scroll position
  const triggerAcidDrop = () => {
    onEnsureSound();
    soundEngine.playFizzBurst(2.0);
    if (autoAnimRef.current !== null) cancelAnimationFrame(autoAnimRef.current);

    const start = performance.now();
    const duration = 1800;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      progressRef.current = p;
      syncTelemetry(p);
      if (p < 1) {
        autoAnimRef.current = requestAnimationFrame(step);
      } else {
        autoAnimRef.current = null;
      }
    };
    autoAnimRef.current = requestAnimationFrame(step);
  };

  return (
    <section
      id="fizz"
      ref={sectionRef}
      data-surface="dark"
      style={{
        position: 'relative',
        width: '100%',
        height: '165vh',
        background: '#060605',
        color: '#F4F1EA',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          minHeight: 640,
          overflow: 'hidden',
          background: '#060605',
        }}
      >
        {/* Crisp 120-Frame Scroll-Driven Mantaflow Cycles Sequence */}
        <CrispScrollCanvas
          basePath={assetUrl('/seq/fizz_120/frame_')}
          frameCount={120}
          progressRef={progressRef}
          fallbackImage={assetUrl('/seq/fizz_120/frame_0060.webp')}
          responsiveness={0.4}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(6,6,5,0.72) 0%, rgba(6,6,5,0.06) 34%, rgba(6,6,5,0.06) 64%, rgba(6,6,5,0.88) 100%)',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 6,
            height: '100%',
            padding: '76px 40px 38px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.13em', color: '#F06418' }}>
                03 / СКРОЛЛ-СИМУЛЯЦИЯ MANTAFLOW · NaHCO₃ + CH₃COOH → CO₂ ↑
              </div>
              <div className="t-mono" style={{ fontSize: 11, color: 'rgba(244,241,234,0.74)', marginTop: 6 }}>
                ВЫДЕЛЕНИЕ CO₂: <strong ref={pctRef} style={{ color: '#F7C916' }}>0%</strong> ·{' '}
                <span ref={phaseRef}>ФАЗА 01 · КОНТАКТ КРИСТАЛЛОВ С КИСЛОТОЙ</span>
              </div>
            </div>

            <button
              className="btn btn-light"
              style={{
                background: '#F7C916',
                borderColor: '#F7C916',
                color: '#11100F',
                fontWeight: 700,
              }}
              onClick={triggerAcidDrop}
            >
              <Droplets size={14} />
              Капнуть кислоту
            </button>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 24,
                flexWrap: 'wrap',
                marginBottom: 20,
              }}
            >
              <h2
                className="t-display"
                style={{
                  fontSize: 'clamp(42px, 6.8vw, 96px)',
                  fontWeight: 700,
                  lineHeight: 0.9,
                  letterSpacing: '-0.02em',
                }}
              >
                САМЫЙ УЗНАВАЕМЫЙ
                <br />
                <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                  звук на кухне.
                </span>
              </h2>
              <p style={{ fontSize: 14.5, lineHeight: 1.6, maxWidth: 380, color: 'rgba(244,241,234,0.8)' }}>
                Крутите скролл — пузырьки углекислого газа и янтарная пена из Blender Mantaflow
                реагируют на каждое движение в реальном времени.
              </p>
            </div>

            <div style={{ width: '100%', height: 2, background: 'rgba(244,241,234,0.16)', overflow: 'hidden' }}>
              <div
                ref={barRef}
                style={{
                  width: '0%',
                  height: '100%',
                  background: 'linear-gradient(90deg, #D92B24 0%, #F06418 50%, #F7C916 100%)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
