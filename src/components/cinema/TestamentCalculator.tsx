import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { calculateSodaLongevity, PassportResult } from '../../utils/passportCanvas';
import { soundEngine } from '../../utils/soundEngine';

interface TestamentCalculatorProps {
  onOpenModal: (res: PassportResult) => void;
}

const SCALE_MARKS = [2026, 2035, 2045, 2055, 2065, 2075, 2085, 2099];
const GRAM_TICKS = [500, 400, 300, 200, 100, 0];

export const TestamentCalculator: React.FC<TestamentCalculatorProps> = ({ onOpenModal }) => {
  const [origin, setOrigin] = useState<'bought' | 'prev_tenants' | 'grandma' | 'eternal'>('grandma');
  const [bakes, setBakes] = useState(6);
  const [storage, setStorage] = useState<'buckwheat' | 'sink' | 'fridge'>('buckwheat');
  const [remaining, setRemaining] = useState(65);

  const result = useMemo(
    () =>
      calculateSodaLongevity({
        origin,
        bakesPerYear: bakes,
        storage,
        remainingPercent: remaining,
      }),
    [origin, bakes, storage, remaining]
  );

  const yearDigits = String(result.endYear).split('');
  const phonesSurvived = Math.max(2, Math.round(result.yearsLeft / 3.5));
  const renovationsSurvived = Math.max(1, Math.round(result.yearsLeft / 12));
  const mortgagesSurvived = Math.max(1, Math.round(result.yearsLeft / 20));

  const timelineSpan = Math.min(100, Math.max(2, ((result.endYear - 2026) / (2099 - 2026)) * 100));

  const handlePackGauge = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = 1 - (e.clientY - rect.top) / rect.height;
    const pct = Math.max(10, Math.min(100, Math.round((relY * 100) / 5) * 5));
    soundEngine.playCrystalPour();
    setRemaining(pct);
  };

  return (
    <section
      id="calculator"
      data-surface="dark"
      style={{
        background: 'linear-gradient(180deg, #1E1A17 0%, #171412 52%, #1D1815 100%)',
        color: '#F4EEE2',
        padding: '104px 0 96px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Vivid Warm Ambient Refraction Backdrop + Subtle Diagonal GOST Light Bands
          (so the curved Snell's-Law Liquid Glass panel edges visibly bend & shimmer light!) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'repeating-linear-gradient(-24deg, rgba(245,197,24,0.045) 0 2px, transparent 2px 58px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 740,
          height: 740,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(214,40,30,0.58) 0%, transparent 66%)',
          top: '2%',
          left: '2%',
          filter: 'blur(72px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(245,197,24,0.42) 0%, transparent 66%)',
          bottom: '-6%',
          right: '0%',
          filter: 'blur(80px)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,111,31,0.34) 0%, transparent 68%)',
          top: '38%',
          left: '44%',
          filter: 'blur(70px)',
          pointerEvents: 'none',
        }}
      />

      <div className="wrap" style={{ position: 'relative', zIndex: 2 }}>
        {/* Header + Floating Liquid Glass OTK Conclusion Badge */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 0.65fr)',
            gap: 28,
            alignItems: 'end',
            marginBottom: 38,
          }}
          className="showcase-chapter-grid"
        >
          <h2
            className="t-display"
            style={{
              fontSize: 'clamp(36px, 4.8vw, 64px)',
              lineHeight: 0.96,
            }}
          >
            Когда она{' '}
            <span className="t-soda-italic" style={{ color: '#F5C518' }}>
              вообще закончится?
            </span>
          </h2>

          <div className="liquid-glass-panel" style={{ borderRadius: 20, padding: '14px 18px' }}>
            <div className="t-mono" style={{ fontSize: 10, color: '#F5C518', letterSpacing: '0.1em', marginBottom: 4 }}>
              ЗАКЛЮЧЕНИЕ ОТК · БСК-76
            </div>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: '#F4EEE2', lineHeight: 1.3 }}>
              {result.statusTitle}
            </div>
            <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.52)', marginTop: 4 }}>
              ГОСТ 2156-76 · АКТ {result.serialCode}
            </div>
          </div>
        </div>

        {/* Centerpiece: Crystal Apple Liquid Glass Split-Flap Instrument Casing */}
        <div
          className="liquid-glass-panel"
          style={{
            maxWidth: 800,
            margin: '0 auto 24px',
            padding: '24px 26px 20px',
          }}
        >
          <div
            className="t-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 10,
              color: 'rgba(244,238,226,0.52)',
              marginBottom: 16,
              padding: '0 4px',
            }}
          >
            <span>ПРИБОР ПРОГНОЗА ИСЧЕРПАНИЯ · ГОД</span>
            <span>ШКАЛА 2026—2099</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 'clamp(10px, 1.5vw, 18px)',
            }}
          >
            {yearDigits.map((digit, idx) => (
              <div
                key={`${idx}-${digit}`}
                className="split-flap-tile"
                style={{
                  position: 'relative',
                  aspectRatio: '0.84 / 1',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 49.5%, rgba(0,0,0,0.32) 50.5%, rgba(255,255,255,0.05) 100%)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 18,
                  boxShadow:
                    'inset 0 1.5px 1px rgba(255,255,255,0.36), inset 0 -1px 1px rgba(255,255,255,0.08)',
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                }}
              >
                <span
                  className="t-tech"
                  style={{
                    fontSize: 'clamp(58px, 9.2vw, 124px)',
                    fontWeight: 700,
                    lineHeight: 1,
                    color: idx >= 2 ? '#F5C518' : '#F4EEE2',
                    textShadow: idx >= 2 ? '0 0 28px rgba(245,197,24,0.28)' : 'none',
                  }}
                >
                  {digit}
                </span>
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 8,
                    right: 8,
                    top: '50%',
                    height: 1.5,
                    background: 'rgba(255,255,255,0.16)',
                    transform: 'translateY(-50%)',
                  }}
                />
              </div>
            ))}
          </div>

          {/* Luminous Liquid Glass Timeline Scale */}
          <div style={{ marginTop: 22, padding: '0 4px' }}>
            <div
              style={{
                position: 'relative',
                height: 22,
                borderBottom: '1px solid rgba(255,255,255,0.22)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
              }}
            >
              {Array.from({ length: 29 }).map((_, i) => (
                <span
                  key={i}
                  style={{
                    width: 1,
                    height: i % 4 === 0 ? 12 : 6,
                    background: i % 4 === 0 ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.18)',
                  }}
                />
              ))}
              <div
                style={{
                  position: 'absolute',
                  left: `${timelineSpan}%`,
                  bottom: -3,
                  width: 4,
                  height: 24,
                  borderRadius: 99,
                  background: '#F5C518',
                  boxShadow: '0 0 14px rgba(245,197,24,0.85)',
                  transform: 'translateX(-50%)',
                  transition: 'left 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>
            <div
              className="t-mono"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 9.5,
                color: 'rgba(244,238,226,0.48)',
                marginTop: 6,
              }}
            >
              {SCALE_MARKS.map((yr) => (
                <span key={yr}>{yr}</span>
              ))}
            </div>
          </div>
        </div>

        {/* 3-Cell Floating Liquid Glass Survival Bar */}
        <div
          className="liquid-glass-panel"
          style={{
            maxWidth: 800,
            margin: '0 auto 24px',
            borderRadius: 20,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
          }}
        >
          {[
            [phonesSurvived, 'СМАРТФОНОВ ПЕРЕЖИВЁТ'],
            [renovationsSurvived, 'РЕМОНТА КУХНИ'],
            [mortgagesSurvived, 'ИПОТЕКИ ЗАКРОЕТ'],
          ].map(([num, label], idx) => (
            <div
              key={String(label)}
              style={{
                padding: '14px 18px',
                borderRight: idx < 2 ? '1px solid rgba(255,255,255,0.12)' : 'none',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.58)' }}>
                {label}
              </span>
              <span className="t-tech" style={{ fontSize: 22, fontWeight: 700, color: '#F5C518' }}>
                {num}×
              </span>
            </div>
          ))}
        </div>

        {/* Unified Crystal Apple Liquid Glass Control Console */}
        <div
          className="otk-console-grid liquid-glass-panel"
          style={{
            background:
              'linear-gradient(155deg, rgba(255,255,255,0.075) 0%, rgba(255,255,255,0.025) 60%, rgba(255,255,255,0.055) 100%)',
          }}
        >
          {/* Col 1: Physical Pack Silhouette with 500g..0g Scale */}
          <div
            style={{
              padding: '24px 18px',
              borderRight: '1px solid rgba(255,255,255,0.12)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'stretch', gap: 10 }}>
              <div
                className="t-mono"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  fontSize: 9,
                  color: 'rgba(244,238,226,0.48)',
                  textAlign: 'right',
                  padding: '2px 0',
                }}
              >
                {GRAM_TICKS.map((g) => (
                  <span key={g}>{g}г—</span>
                ))}
              </div>

              <div
                onClick={handlePackGauge}
                title="Кликните, чтобы отсыпать соду"
                style={{
                  position: 'relative',
                  width: 92,
                  height: 142,
                  borderRadius: 12,
                  border: '2px solid rgba(214,40,30,0.9)',
                  padding: 3,
                  cursor: 'ns-resize',
                  background: 'rgba(0,0,0,0.38)',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    borderRadius: 8,
                    border: '1.5px solid rgba(245,197,24,0.9)',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'flex-end',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      height: `${remaining}%`,
                      background: 'linear-gradient(180deg, #F7F2E8 0%, #DFD5C3 100%)',
                      transition: 'height 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                  <span
                    className="t-tech"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 14,
                      fontWeight: 700,
                      color: remaining > 48 ? '#181412' : '#F4EEE2',
                      pointerEvents: 'none',
                    }}
                  >
                    {Math.round(remaining * 5)}г
                  </span>
                </div>
              </div>
            </div>
            <span className="t-mono" style={{ fontSize: 9.5, color: 'rgba(244,238,226,0.52)' }}>
              ОСТАТОК {remaining}% · КЛИК ПО ПАЧКЕ
            </span>
          </div>

          {/* Col 2: Apple Liquid Glass Segmented Pill Switches + Fader */}
          <div style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'center' }}>
            <div>
              <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.52)', marginBottom: 8 }}>
                ПРОИСХОЖДЕНИЕ ПАЧКИ
              </div>
              <div
                className="liquid-glass-pill"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  padding: 4,
                  gap: 4,
                }}
              >
                {[
                  { id: 'bought', l: 'Купил сам' },
                  { id: 'prev_tenants', l: 'От жильцов' },
                  { id: 'grandma', l: 'От бабушки' },
                  { id: 'eternal', l: 'Была всегда' },
                ].map((o) => {
                  const active = origin === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => {
                        soundEngine.playToggleClick();
                        setOrigin(o.id as typeof origin);
                      }}
                      className={`liquid-chip ${active ? 'is-active' : ''}`}
                      style={{
                        justifyContent: 'center',
                        padding: '9px 6px',
                        fontFamily: 'var(--font-sans)',
                        textTransform: 'none',
                        letterSpacing: 0,
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 500,
                      }}
                    >
                      {o.l}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.52)', marginBottom: 8 }}>
                МЕСТО ХРАНЕНИЯ
              </div>
              <div
                className="liquid-glass-pill"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  padding: 4,
                  gap: 4,
                }}
              >
                {[
                  { id: 'buckwheat', l: 'За гречкой' },
                  { id: 'sink', l: 'Под мойкой' },
                  { id: 'fridge', l: 'Холодильник' },
                ].map((o) => {
                  const active = storage === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => {
                        soundEngine.playToggleClick();
                        setStorage(o.id as typeof storage);
                      }}
                      className={`liquid-chip ${active ? 'is-active' : ''}`}
                      style={{
                        justifyContent: 'center',
                        padding: '9px 6px',
                        fontFamily: 'var(--font-sans)',
                        textTransform: 'none',
                        letterSpacing: 0,
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 500,
                      }}
                    >
                      {o.l}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.52)' }}>
                  ИНТЕНСИВНОСТЬ ВЫПЕЧКИ
                </span>
                <span className="t-tech" style={{ fontSize: 13, fontWeight: 700, color: '#F5C518' }}>
                  {bakes === 0 ? '0× (ТОЛЬКО ДОСТАВКА)' : `${bakes} РАЗ / ГОД`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                value={bakes}
                onChange={(e) => {
                  setBakes(Number(e.target.value));
                  soundEngine.playToggleClick();
                }}
                className="otk-fader"
              />
            </div>
          </div>

          {/* Col 3: Liquid Glass Passport Issue Coupon */}
          <div
            style={{
              borderLeft: '1px solid rgba(255,255,255,0.12)',
              padding: '24px 22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 9.5, color: '#F5C518', letterSpacing: '0.09em' }}>
                ТАЛОН ВЫДАЧИ · СЕРИЯ 76
              </div>
              <div style={{ fontSize: 13.5, color: 'rgba(244,238,226,0.82)', marginTop: 6, lineHeight: 1.48 }}>
                Именной паспорт вашей пачки в формате 1080×1920 для Stories.
              </div>
            </div>

            <button
              className="btn btn-red"
              style={{
                width: '100%',
                padding: '15px 14px',
                borderRadius: 9999,
                boxShadow:
                  '0 8px 26px rgba(214,40,30,0.42), inset 0 1.5px 1px rgba(255,255,255,0.45)',
              }}
              onClick={() => {
                soundEngine.playRubberStamp();
                onOpenModal(result);
              }}
            >
              Выдать паспорт
              <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
