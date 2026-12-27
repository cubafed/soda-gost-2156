import React, { useEffect, useState } from 'react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface PackOpeningPreloaderProps {
  onDone?: () => void;
}

// 22 deterministic white NaHCO3 crystal bursts erupting when cardboard flap tears open
const CRYSTALS = Array.from({ length: 22 }, (_, i) => {
  const ang = (i / 22) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 120 + ((i * 47) % 210);
  return {
    id: i,
    tx: `${Math.round(Math.cos(ang) * dist)}px`,
    ty: `${Math.round(Math.sin(ang) * dist * 0.72)}px`,
    rot: `${(i * 53) % 360}deg`,
    size: 5 + (i % 4) * 3,
    delay: `${(i % 6) * 28}ms`,
  };
});

export const PackOpeningPreloader: React.FC<PackOpeningPreloaderProps> = ({ onDone }) => {
  const [grams, setGrams] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'tearing' | 'opening' | 'done'>('loading');

  useEffect(() => {
    // Preload initial Hero frame immediately while grams tick 0 -> 500 г
    const img = new Image();
    img.src = assetUrl('/seq/hero_120/frame_0001.webp');

    const start = performance.now();
    const fillDuration = 950;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.max(0, Math.min(1, (now - start) / fillDuration));
      // Fast tactile ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setGrams(Math.max(0, Math.min(500, Math.round(eased * 500))));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        triggerOpenSequence();
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerOpenSequence = () => {
    setPhase((prev) => {
      if (prev !== 'loading') return prev;
      soundEngine.playFlapSnap();
      setTimeout(() => {
        setPhase('opening');
        soundEngine.playCrystalPour();
      }, 220);
      setTimeout(() => {
        setPhase('done');
        onDone?.();
      }, 920);
      return 'tearing';
    });
  };

  if (phase === 'done') return null;

  const isOpen = phase === 'opening';
  const isTearing = phase === 'tearing' || isOpen;

  return (
    <div
      onClick={triggerOpenSequence}
      aria-label="Открытие упаковки Сода пищевая"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        perspective: '1400px',
        pointerEvents: isOpen ? 'none' : 'auto',
        cursor: 'pointer',
        overflow: 'hidden',
      }}
    >
      {/* TOP CARDBOARD FLAP HALF (swings upward 98deg in 3D!) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '50%',
          background: '#EDE4D4',
          borderTop: '14px solid #D6281E',
          borderLeft: '14px solid #D6281E',
          borderRight: '14px solid #D6281E',
          transformOrigin: 'top center',
          transform: isOpen ? 'rotateX(102deg) translateY(-18px)' : 'rotateX(0deg)',
          opacity: isOpen ? 0 : 1,
          transition: 'transform 0.68s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.55s ease 0.16s',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '26px 36px 24px',
          boxShadow: 'inset 0 -1px 0 rgba(24,20,18,0.2)',
        }}
      >
        {/* Inner Yellow Pack Border */}
        <div
          style={{
            position: 'absolute',
            inset: '8px 8px 0 8px',
            borderTop: '7px solid #F5C518',
            borderLeft: '7px solid #F5C518',
            borderRight: '7px solid #F5C518',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '17px 17px 0 17px',
            borderTop: '2px solid #E86F1F',
            borderLeft: '2px solid #E86F1F',
            borderRight: '2px solid #E86F1F',
            pointerEvents: 'none',
          }}
        />

        <div
          className="t-mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: '#5C554C',
            padding: '10px 12px 0',
          }}
        >
          <span>НАТРИЙ ДВУУГЛЕКИСЛЫЙ · БСК СТЕРЛИТАМАК</span>
          <span>ГОСТ 2156-76 · 21 PAP</span>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div
            className="t-soda-italic"
            style={{
              fontSize: 'clamp(56px, 9vw, 118px)',
              lineHeight: 0.88,
              color: '#181412',
              transform: 'rotate(-5deg)',
              display: 'inline-block',
            }}
          >
            Сода
          </div>
          <div
            className="t-soda-italic"
            style={{
              fontSize: 'clamp(20px, 3vw, 38px)',
              color: '#D6281E',
              transform: 'rotate(-5deg)',
              marginTop: 4,
            }}
          >
            пищевая
          </div>
        </div>
      </div>

      {/* BOTTOM CARDBOARD FLAP HALF (swings downward -98deg in 3D!) */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '50%',
          background: '#EAE0CE',
          borderBottom: '14px solid #D6281E',
          borderLeft: '14px solid #D6281E',
          borderRight: '14px solid #D6281E',
          transformOrigin: 'bottom center',
          transform: isOpen ? 'rotateX(-102deg) translateY(18px)' : 'rotateX(0deg)',
          opacity: isOpen ? 0 : 1,
          transition: 'transform 0.68s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.55s ease 0.16s',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '28px 36px 26px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '0 8px 8px 8px',
            borderBottom: '7px solid #F5C518',
            borderLeft: '7px solid #F5C518',
            borderRight: '7px solid #F5C518',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '0 17px 17px 17px',
            borderBottom: '2px solid #E86F1F',
            borderLeft: '2px solid #E86F1F',
            borderRight: '2px solid #E86F1F',
            pointerEvents: 'none',
          }}
        />

        {/* Tuck-in Tab Thumb Notch + Live Gram Counter */}
        <div style={{ textAlign: 'center', marginTop: 10 }}>
          <div
            className="t-tech"
            style={{
              fontSize: 'clamp(40px, 6vw, 72px)',
              fontWeight: 700,
              color: '#181412',
              lineHeight: 1,
            }}
          >
            {String(grams).padStart(3, '0')}{' '}
            <span style={{ color: '#D6281E', fontSize: '0.55em' }}>Г</span>
          </div>
          <div
            className="t-mono"
            style={{
              fontSize: 11,
              color: '#5C554C',
              marginTop: 8,
              letterSpacing: '0.08em',
            }}
          >
            {isTearing ? 'ОТКРЫВАЕМ КЛАПАН...' : 'МАССА НЕТТО 500 Г · НАЖМИТЕ ДЛЯ ВСКРЫТИЯ'}
          </div>
        </div>

        <div
          className="t-mono"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 10.5,
            color: '#6E665C',
            padding: '0 12px 10px',
          }}
        >
          <span>СРОК ГОДНОСТИ НЕ ОГРАНИЧЕН</span>
          <span>4 607001 890031</span>
        </div>
      </div>

      {/* CENTER DIE-CUT PERFORATION TEAR LINE + THUMB TAB */}
      {!isOpen && (
        <div
          style={{
            position: 'absolute',
            left: 14,
            right: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          {/* Perforated cardboard tear seam */}
          <div
            style={{
              width: '100%',
              height: 2,
              backgroundImage:
                'repeating-linear-gradient(90deg, #181412 0 12px, transparent 12px 20px)',
              opacity: isTearing ? 0.15 : 0.45,
            }}
          />
          {/* Red tear progress zip sweeping across perforation */}
          <div
            style={{
              position: 'absolute',
              top: -1,
              left: 0,
              height: 4,
              width: isTearing ? '100%' : `${(grams / 500) * 100}%`,
              background: '#D6281E',
              transition: isTearing ? 'width 0.2s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
            }}
          />
          {/* Central semicircular cardboard thumb-tab */}
          <div
            className="t-mono"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              background: '#F5C518',
              color: '#181412',
              border: '1.5px solid #181412',
              padding: '5px 14px',
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: '0.1em',
            }}
          >
            {isTearing ? 'ВСКРЫТО' : 'ОТКРЫТЬ ЗДЕСЬ'}
          </div>
        </div>
      )}

      {/* WHITE CRYSTALLINE NaHCO3 BURST PARTICLES ON FLAP OPENING */}
      {isOpen && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 12 }}>
          {CRYSTALS.map((c) => (
            <span
              key={c.id}
              style={
                {
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  width: c.size,
                  height: c.size,
                  background: '#FAF7F0',
                  border: '1px solid rgba(24,20,18,0.14)',
                  borderRadius: '1px',
                  '--tx': c.tx,
                  '--ty': c.ty,
                  '--rot': c.rot,
                  animation: `crystalPop 0.62s cubic-bezier(0.16, 1, 0.3, 1) ${c.delay} forwards`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};
