import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { calculateSodaLongevity, PassportResult } from '../../utils/passportCanvas';
import { soundEngine } from '../../utils/soundEngine';

interface TestamentCalculatorProps {
  onOpenModal: (res: PassportResult) => void;
}

const ORIGIN_OPTIONS = [
  { id: 'bought', label: 'Купил сам' },
  { id: 'prev_tenants', label: 'От жильцов' },
  { id: 'grandma', label: 'От бабушки' },
  { id: 'eternal', label: 'Была всегда' },
] as const;

const STORAGE_OPTIONS = [
  { id: 'buckwheat', label: 'За гречкой' },
  { id: 'sink', label: 'Под мойкой' },
  { id: 'fridge', label: 'Холодильник' },
] as const;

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

  const phonesSurvived = Math.max(2, Math.round(result.yearsLeft / 3.5));
  const renovationsSurvived = Math.max(1, Math.round(result.yearsLeft / 12));
  const mortgagesSurvived = Math.max(1, Math.round(result.yearsLeft / 20));
  const timelineSpan = Math.min(100, Math.max(2, ((result.endYear - 2026) / (2099 - 2026)) * 100));
  const remainingGrams = Math.round(remaining * 5);

  return (
    <section
      id="calculator"
      data-surface="dark"
      className="otk-section"
      style={{
        background: '#050504',
        color: '#F4EFE4',
        padding: '92px 0 96px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Real Blender Cycles 1920x1080 Dark-Studio Photograph of the Authentic «Сода пищевая» Pack
          Anchored cleanly to bottom-left so pure black studio void sits above the pack for the headline */}
      <div
        aria-hidden="true"
        className="otk-backdrop-bg"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#050504',
          backgroundImage: `url(${assetUrl('/images/otk_backdrop.webp')})`,
          backgroundSize: 'min(100%, 1520px) auto',
          backgroundPosition: 'left bottom',
          backgroundRepeat: 'no-repeat',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle top & bottom edge feathering so section melts seamlessly into neighbors */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(5,5,4,0.92) 0%, rgba(5,5,4,0.0) 20%, rgba(5,5,4,0.0) 86%, rgba(5,5,4,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      <div className="wrap" style={{ position: 'relative', zIndex: 2 }}>
        {/* Clean Top Header Row sitting strictly in pure obsidian void ABOVE the 3D pack */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 24,
            flexWrap: 'wrap',
            marginBottom: 34,
          }}
        >
          <div>
            <div
              className="t-mono"
              style={{
                fontSize: 11,
                letterSpacing: '0.13em',
                color: 'rgba(244, 239, 228, 0.54)',
                marginBottom: 10,
              }}
            >
              ПРОГНОЗ ОТК · ГОСТ 2156-76
            </div>

            <h2
              className="t-display"
              style={{
                fontSize: 'clamp(32px, 4vw, 52px)',
                lineHeight: 0.98,
                color: '#F4EFE4',
              }}
            >
              Когда закончится ваша пачка?
            </h2>
          </div>

          <div className="otk-header-meta" style={{ textAlign: 'right' }}>
            <div
              className="t-mono"
              style={{
                fontSize: 10.5,
                letterSpacing: '0.1em',
                color: '#F5C518',
                marginBottom: 4,
              }}
            >
              АКТ {result.serialCode}
            </div>
            <div
              style={{
                fontSize: 14.5,
                fontWeight: 600,
                color: 'rgba(244, 239, 228, 0.86)',
              }}
            >
              {result.statusTitle}
            </div>
          </div>
        </div>

        <div
          className="otk-editorial-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 0.92fr) minmax(0, 1.08fr)',
            gap: 'clamp(32px, 5vw, 72px)',
            alignItems: 'center',
            minHeight: 'min(64vh, 580px)',
          }}
        >
          {/* LEFT COLUMN: 100% Clean Unobstructed Studio Window for the Real 3D «Сода пищевая» Pack */}
          <div aria-hidden="true" className="otk-pack-spacer" style={{ minHeight: 360 }} />

          {/* RIGHT COLUMN: ONE SINGLE CLEAN APPLE iOS 26 LIQUID GLASS PANEL (ZERO nested glass boxes!) */}
          <div
            className="liquid-glass-panel"
            style={{
              borderRadius: 28,
              background:
                'linear-gradient(155deg, rgba(22, 20, 19, 0.56) 0%, rgba(14, 13, 12, 0.44) 55%, rgba(20, 18, 17, 0.52) 100%)',
              padding: 'clamp(26px, 3vw, 40px)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 28,
            }}
          >
            {/* 1. Architectural Year Readout + Hairline Scale */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                  <span
                    className="t-wide"
                    style={{
                      fontSize: 'clamp(56px, 6vw, 90px)',
                      fontWeight: 700,
                      lineHeight: 0.95,
                      letterSpacing: '-0.035em',
                      color: '#F4EFE4',
                    }}
                  >
                    {result.endYear}
                  </span>
                  <span
                    className="t-mono"
                    style={{
                      fontSize: 12,
                      color: 'rgba(244, 239, 228, 0.48)',
                      letterSpacing: '0.08em',
                    }}
                  >
                    ГОД
                  </span>
                </div>

                <div
                  className="t-mono"
                  style={{
                    fontSize: 12,
                    color: '#F5C518',
                    letterSpacing: '0.06em',
                  }}
                >
                  ЕЩЁ ~{result.yearsLeft} ЛЕТ
                </div>
              </div>

              {/* Single Hairline Timeline Bar */}
              <div style={{ marginTop: 20 }}>
                <div
                  style={{
                    position: 'relative',
                    height: 2,
                    background: 'rgba(255, 255, 255, 0.14)',
                    borderRadius: 2,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${timelineSpan}%`,
                      background: 'linear-gradient(90deg, rgba(244,239,228,0.45) 0%, #F5C518 100%)',
                      borderRadius: 2,
                      transition: 'width 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: `${timelineSpan}%`,
                      top: '50%',
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: '#F5C518',
                      boxShadow: '0 0 12px rgba(245, 197, 24, 0.65)',
                      transform: 'translate(-50%, -50%)',
                      transition: 'left 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                  />
                </div>
                <div
                  className="t-mono"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 10,
                    color: 'rgba(244, 239, 228, 0.42)',
                    marginTop: 8,
                  }}
                >
                  <span>2026</span>
                  <span>2050</span>
                  <span>2075</span>
                  <span>2099</span>
                </div>
              </div>

              {/* Flat 3-Metric Strip (NO extra box — just clean typography separated by hairline rule) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 16,
                  marginTop: 22,
                  paddingTop: 18,
                  borderTop: '1px solid rgba(255, 255, 255, 0.10)',
                }}
              >
                {[
                  [`${phonesSurvived}×`, 'смартфонов переживёт'],
                  [`${renovationsSurvived}×`, 'ремонта кухни'],
                  [`${mortgagesSurvived}×`, 'ипотеки закроет'],
                ].map(([val, label]) => (
                  <div key={label}>
                    <div
                      className="t-wide"
                      style={{
                        fontSize: 21,
                        fontWeight: 700,
                        color: '#F4EFE4',
                        lineHeight: 1.15,
                      }}
                    >
                      {val}
                    </div>
                    <div style={{ fontSize: 12, color: 'rgba(244, 239, 228, 0.52)', marginTop: 4 }}>
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Clean Minimal Controls (Inside the SAME single glass panel!) */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                paddingTop: 22,
                borderTop: '1px solid rgba(255, 255, 255, 0.10)',
              }}
            >
              {/* Remaining Grams — sleek minimal slider replacing ugly 2D Paint rectangle */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: 10,
                  }}
                >
                  <span className="t-mono" style={{ fontSize: 10.5, color: 'rgba(244,239,228,0.56)', letterSpacing: '0.08em' }}>
                    ОСТАТОК В ПАЧКЕ
                  </span>
                  <span className="t-mono" style={{ fontSize: 12, color: '#F4EFE4' }}>
                    {remainingGrams} г <span style={{ color: 'rgba(244,239,228,0.45)' }}>/ 500 г ({remaining}%)</span>
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={remaining}
                  onChange={(e) => {
                    soundEngine.playCrystalPour();
                    setRemaining(Number(e.target.value));
                  }}
                  className="otk-clean-range"
                  aria-label="Остаток соды в пачке"
                />
              </div>

              {/* Origin — clean Apple-style flat segmented track */}
              <div>
                <div
                  className="t-mono"
                  style={{ fontSize: 10.5, color: 'rgba(244,239,228,0.56)', letterSpacing: '0.08em', marginBottom: 8 }}
                >
                  ПРОИСХОЖДЕНИЕ
                </div>
                <div
                  className="otk-origin-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    gap: 4,
                    padding: 4,
                    borderRadius: 12,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  {ORIGIN_OPTIONS.map((opt) => {
                    const active = origin === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          soundEngine.playToggleClick();
                          setOrigin(opt.id);
                        }}
                        style={{
                          padding: '9px 6px',
                          borderRadius: 8,
                          border: 'none',
                          background: active ? '#F4EFE4' : 'transparent',
                          color: active ? '#121110' : 'rgba(244, 239, 228, 0.72)',
                          fontSize: 12.5,
                          fontWeight: active ? 700 : 500,
                          fontFamily: 'var(--font-sans)',
                          cursor: 'pointer',
                          transition: 'background 0.18s ease, color 0.18s ease',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage — matching flat segmented track */}
              <div>
                <div
                  className="t-mono"
                  style={{ fontSize: 10.5, color: 'rgba(244,239,228,0.56)', letterSpacing: '0.08em', marginBottom: 8 }}
                >
                  МЕСТО ХРАНЕНИЯ
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                    gap: 4,
                    padding: 4,
                    borderRadius: 12,
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  {STORAGE_OPTIONS.map((opt) => {
                    const active = storage === opt.id;
                    return (
                      <button
                        key={opt.id}
                        onClick={() => {
                          soundEngine.playToggleClick();
                          setStorage(opt.id);
                        }}
                        style={{
                          padding: '9px 8px',
                          borderRadius: 8,
                          border: 'none',
                          background: active ? '#F4EFE4' : 'transparent',
                          color: active ? '#121110' : 'rgba(244, 239, 228, 0.72)',
                          fontSize: 12.5,
                          fontWeight: active ? 700 : 500,
                          fontFamily: 'var(--font-sans)',
                          cursor: 'pointer',
                          transition: 'background 0.18s ease, color 0.18s ease',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Baking frequency — sleek minimal slider */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: 10,
                  }}
                >
                  <span className="t-mono" style={{ fontSize: 10.5, color: 'rgba(244,239,228,0.56)', letterSpacing: '0.08em' }}>
                    ВЫПЕЧКА И УБОРКА
                  </span>
                  <span className="t-mono" style={{ fontSize: 12, color: '#F4EFE4' }}>
                    {bakes} раз / год
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={52}
                  value={bakes}
                  onChange={(e) => {
                    soundEngine.playToggleClick();
                    setBakes(Number(e.target.value));
                  }}
                  className="otk-clean-range"
                  aria-label="Интенсивность использования в год"
                />
              </div>
            </div>

            {/* 3. Single Clean Action Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                flexWrap: 'wrap',
                paddingTop: 20,
                borderTop: '1px solid rgba(255, 255, 255, 0.10)',
              }}
            >
              <div style={{ fontSize: 13, color: 'rgba(244, 239, 228, 0.56)', lineHeight: 1.45 }}>
                Именной паспорт пачки
                <span style={{ display: 'block', fontSize: 11.5, color: 'rgba(244, 239, 228, 0.38)' }}>
                  PNG 1080×1920 для Stories
                </span>
              </div>

              <button
                className="btn btn-red"
                style={{
                  borderRadius: 10,
                  padding: '14px 22px',
                  fontSize: 12,
                }}
                onClick={() => {
                  soundEngine.playBarcodeBeep();
                  onOpenModal(result);
                }}
              >
                <span>Выдать паспорт</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
