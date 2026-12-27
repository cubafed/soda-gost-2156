import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { calculateSodaLongevity, PassportResult } from '../../utils/passportCanvas';
import { soundEngine } from '../../utils/soundEngine';

interface TestamentCalculatorProps {
  onOpenModal: (res: PassportResult) => void;
}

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

  const timelineSpan = Math.min(100, Math.max(8, ((result.endYear - 2026) / (2099 - 2026)) * 100));

  // Direct interactive drag/click on the tactile pack silhouette to set remaining powder %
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
        background: '#171412',
        color: '#F4EEE2',
        padding: '74px 0 74px',
        position: 'relative',
        borderTop: '1px solid rgba(244,238,226,0.08)',
      }}
    >
      <div className="wrap">
        {/* Top Row: Kicker + Title */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 24,
            flexWrap: 'wrap',
            marginBottom: 32,
          }}
        >
          <div>
            <div className="t-mono" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.13em', color: '#F5C71A', marginBottom: 10 }}>
              ТАБЛО СРОКА ЖИЗНИ ПАЧКИ
            </div>
            <h2
              className="t-display"
              style={{
                fontSize: 'clamp(36px, 5.2vw, 72px)',
                fontWeight: 700,
                lineHeight: 0.92,
              }}
            >
              КОГДА ОНА{' '}
              <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                наконец закончится?
              </span>
            </h2>
          </div>

          <div
            className="t-serif-italic"
            style={{
              fontSize: 'clamp(22px, 2.5vw, 32px)',
              color: 'rgba(244,238,226,0.88)',
            }}
          >
            «{result.statusTitle}»
          </div>
        </div>

        {/* Centerpiece: Mechanical Split-Flap Departure Board (4 Flipping Tiles) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
            gap: 'clamp(10px, 1.5vw, 20px)',
            maxWidth: 720,
            margin: '0 auto 28px',
          }}
        >
          {yearDigits.map((digit, idx) => (
            <div
              key={`${idx}-${digit}`}
              className="split-flap-tile"
              style={{
                position: 'relative',
                aspectRatio: '0.82 / 1',
                background: 'linear-gradient(180deg, #24201C 0%, #1C1916 49.5%, #14110F 50.5%, #1E1A17 100%)',
                border: '1px solid rgba(244,238,226,0.14)',
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 22px 44px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.06)',
                overflow: 'hidden',
              }}
            >
              <span
                className="t-display"
                style={{
                  fontSize: 'clamp(64px, 10vw, 142px)',
                  fontWeight: 700,
                  lineHeight: 1,
                  color: idx >= 2 ? '#F5C71A' : '#F4EEE2',
                  letterSpacing: '-0.02em',
                }}
              >
                {digit}
              </span>
              {/* Physical Mechanical Hinge Split Line */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: '50%',
                  height: 3,
                  background: '#0D0B0A',
                  transform: 'translateY(-50%)',
                  boxShadow: '0 1px 0 rgba(255,255,255,0.06)',
                }}
              />
            </div>
          ))}
        </div>

        {/* Horizontal Era Survival Timeline + Ironic Counters */}
        <div style={{ maxWidth: 720, margin: '0 auto 36px' }}>
          <div style={{ position: 'relative', height: 2, background: 'rgba(244,238,226,0.16)', marginBottom: 16 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: `${timelineSpan}%`,
                background: 'linear-gradient(90deg, #D4261E 0%, #EB641D 55%, #F5C71A 100%)',
                transition: 'width 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: `${timelineSpan}%`,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#F5C71A',
                boxShadow: '0 0 0 4px rgba(245,199,26,0.2)',
                transition: 'left 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          </div>

          <div
            className="t-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: 11,
              color: 'rgba(244,238,226,0.62)',
            }}
          >
            <span>2026 · СЕГОДНЯ</span>
            <span style={{ color: '#F4EEE2' }}>
              ПЕРЕЖИВЁТ: <strong style={{ color: '#F5C71A' }}>{phonesSurvived}</strong> СМАРТФОНОВ ·{' '}
              <strong style={{ color: '#F5C71A' }}>{renovationsSurvived}</strong> РЕМОНТА ·{' '}
              <strong style={{ color: '#F5C71A' }}>{mortgagesSurvived}</strong> ИПОТЕКИ
            </span>
            <span>2099 · МАРС</span>
          </div>
        </div>

        {/* Bottom Tactile Instrument Console (No boring white form!) */}
        <div
          style={{
            borderTop: '1px solid rgba(244,238,226,0.14)',
            paddingTop: 28,
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 180px) minmax(0, 1fr) minmax(0, 260px)',
            gap: 36,
            alignItems: 'center',
          }}
          className="calc-console-grid"
        >
          {/* Left: Interactive Powder Level Pack Silhouette (Click to fill/empty!) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div
              onClick={handlePackGauge}
              title="Кликните по пачке, чтобы изменить остаток соды"
              style={{
                position: 'relative',
                width: 96,
                height: 146,
                border: '2px solid #D4261E',
                borderRadius: 8,
                padding: 4,
                cursor: 'ns-resize',
                background: '#1E1A17',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  border: '2px solid #F5C71A',
                  borderRadius: 5,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'flex-end',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: `${remaining}%`,
                    background: 'linear-gradient(180deg, #FAF6EE 0%, #E5DDD0 100%)',
                    transition: 'height 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
                <span
                  className="t-mono"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 12,
                    fontWeight: 700,
                    color: remaining > 48 ? '#171412' : '#F4EEE2',
                    pointerEvents: 'none',
                  }}
                >
                  {Math.round(remaining * 5)} Г
                </span>
              </div>
            </div>
            <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.56)', textAlign: 'center' }}>
              КЛИКНИТЕ ПО ПАЧКЕ ({remaining}%)
            </span>
          </div>

          {/* Middle: Clean Horizontal Selectors & Baking Frequency Slider */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <span className="t-mono" style={{ fontSize: 10.5, letterSpacing: '0.1em', color: 'rgba(244,238,226,0.54)' }}>
                ОТКУДА ПАЧКА
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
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
                      style={{
                        padding: '8px 14px',
                        fontSize: 13,
                        fontWeight: active ? 600 : 400,
                        background: active ? '#F4EEE2' : 'transparent',
                        color: active ? '#171412' : 'rgba(244,238,226,0.72)',
                        border: active ? '1px solid #F4EEE2' : '1px solid rgba(244,238,226,0.2)',
                        borderRadius: 999,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {o.l}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <span className="t-mono" style={{ fontSize: 10.5, letterSpacing: '0.1em', color: 'rgba(244,238,226,0.54)' }}>
                ХРАНЕНИЕ
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { id: 'buckwheat', l: 'За гречкой' },
                  { id: 'sink', l: 'Под мойкой' },
                  { id: 'fridge', l: 'В холодильнике' },
                ].map((o) => {
                  const active = storage === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => {
                        soundEngine.playToggleClick();
                        setStorage(o.id as typeof storage);
                      }}
                      style={{
                        padding: '8px 14px',
                        fontSize: 13,
                        fontWeight: active ? 600 : 400,
                        background: active ? '#F4EEE2' : 'transparent',
                        color: active ? '#171412' : 'rgba(244,238,226,0.72)',
                        border: active ? '1px solid #F4EEE2' : '1px solid rgba(244,238,226,0.2)',
                        borderRadius: 999,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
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
                <span className="t-mono" style={{ fontSize: 10.5, letterSpacing: '0.1em', color: 'rgba(244,238,226,0.54)' }}>
                  ВЫПЕЧКА В ГОД
                </span>
                <span className="t-mono" style={{ fontSize: 11.5, fontWeight: 600, color: '#F5C71A' }}>
                  {bakes === 0 ? 'Только доставка (0×)' : `${bakes} раз / год`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={45}
                value={bakes}
                onChange={(e) => setBakes(Number(e.target.value))}
                className="te-slider"
                style={{ background: 'rgba(244,238,226,0.26)' }}
              />
            </div>
          </div>

          {/* Right: Clean Single Action CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'stretch' }}>
            <button
              className="btn btn-red"
              style={{ padding: '18px 22px', width: '100%' }}
              onClick={() => {
                soundEngine.playRubberStamp();
                onOpenModal(result);
              }}
            >
              Паспорт ГОСТ (PNG)
              <ArrowUpRight size={14} />
            </button>
            <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.46)', textAlign: 'center' }}>
              ГОТОВАЯ КАРТОЧКА 1080×1920 ДЛЯ STORIES
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
