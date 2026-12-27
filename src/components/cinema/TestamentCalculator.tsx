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
        background: '#151311',
        color: '#F4EEE2',
        padding: '76px 0 80px',
        position: 'relative',
        borderTop: '1px solid rgba(244,238,226,0.12)',
      }}
    >
      <div className="wrap">
        {/* Asymmetric Header: Chunky Soda Rubik 900 + Hard OTK Metal Badge (Zero AI-slop eyebrow/serif!) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 0.65fr)',
            gap: 28,
            alignItems: 'end',
            marginBottom: 34,
          }}
          className="showcase-chapter-grid"
        >
          <h2
            className="t-display"
            style={{
              fontSize: 'clamp(36px, 4.8vw, 66px)',
              lineHeight: 0.94,
            }}
          >
            Когда она{' '}
            <span className="t-soda-italic" style={{ color: '#F5C518' }}>
              вообще закончится?
            </span>
          </h2>

          <div
            style={{
              border: '1px solid rgba(244,238,226,0.22)',
              background: '#1C1916',
              padding: '12px 16px',
            }}
          >
            <div className="t-mono" style={{ fontSize: 10, color: '#F5C518', letterSpacing: '0.1em', marginBottom: 4 }}>
              ЗАКЛЮЧЕНИЕ ОТК · БСК-76
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#F4EEE2', lineHeight: 1.3 }}>
              {result.statusTitle}
            </div>
            <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.48)', marginTop: 4 }}>
              ГОСТ 2156-76 · АКТ {result.serialCode}
            </div>
          </div>
        </div>

        {/* Centerpiece: Metallic Instrument Casing with 4 Corner Screws + Tektur Split-Flap Digits */}
        <div
          style={{
            position: 'relative',
            maxWidth: 780,
            margin: '0 auto 28px',
            padding: '22px 24px 18px',
            background: '#110F0E',
            border: '1.5px solid rgba(244,238,226,0.2)',
            boxShadow: 'inset 0 2px 16px rgba(0,0,0,0.65)',
          }}
        >
          {/* 4 Tiny Instrument Panel Screws */}
          {[
            { top: 8, left: 8 },
            { top: 8, right: 8 },
            { bottom: 8, left: 8 },
            { bottom: 8, right: 8 },
          ].map((pos, i) => (
            <span
              key={i}
              aria-hidden="true"
              style={{
                position: 'absolute',
                ...pos,
                width: 7,
                height: 7,
                borderRadius: '50%',
                border: '1px solid rgba(244,238,226,0.34)',
                background: 'linear-gradient(135deg, rgba(244,238,226,0.24) 0%, rgba(0,0,0,0.8) 100%)',
              }}
            />
          ))}

          <div
            className="t-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 10,
              color: 'rgba(244,238,226,0.46)',
              marginBottom: 14,
              padding: '0 6px',
            }}
          >
            <span>ПРИБОР ПРОГНОЗА ИСЧЕРПАНИЯ · ГОД</span>
            <span>ШКАЛА 2026—2099</span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 'clamp(8px, 1.4vw, 18px)',
            }}
          >
            {yearDigits.map((digit, idx) => (
              <div
                key={`${idx}-${digit}`}
                className="split-flap-tile"
                style={{
                  position: 'relative',
                  aspectRatio: '0.84 / 1',
                  background: 'linear-gradient(180deg, #24201C 0%, #1B1815 49.5%, #12100E 50.5%, #1E1A17 100%)',
                  border: '1px solid rgba(244,238,226,0.16)',
                  borderRadius: 4,
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                }}
              >
                <span
                  className="t-tech"
                  style={{
                    fontSize: 'clamp(58px, 9.2vw, 128px)',
                    fontWeight: 700,
                    lineHeight: 1,
                    color: idx >= 2 ? '#F5C518' : '#F4EEE2',
                  }}
                >
                  {digit}
                </span>
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: '50%',
                    height: 3,
                    background: '#0A0908',
                    transform: 'translateY(-50%)',
                  }}
                />
              </div>
            ))}
          </div>

          {/* VEF Radio-Style Measuring Ruler Scale with Sharp Needle Pointer */}
          <div style={{ marginTop: 22, padding: '0 4px' }}>
            <div
              style={{
                position: 'relative',
                height: 22,
                borderBottom: '1px solid rgba(244,238,226,0.28)',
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
                    background: i % 4 === 0 ? 'rgba(244,238,226,0.55)' : 'rgba(244,238,226,0.2)',
                  }}
                />
              ))}
              {/* Sharp Vertical Needle Indicator */}
              <div
                style={{
                  position: 'absolute',
                  left: `${timelineSpan}%`,
                  bottom: -2,
                  width: 3,
                  height: 24,
                  background: '#F5C518',
                  boxShadow: '0 0 10px rgba(245,197,24,0.6)',
                  transform: 'translateX(-50%)',
                  transition: 'left 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              />
            </div>
            <div
              className="t-mono"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 9.5,
                color: 'rgba(244,238,226,0.46)',
                marginTop: 6,
              }}
            >
              {SCALE_MARKS.map((yr) => (
                <span key={yr}>{yr}</span>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Equal-Width Spec Table Cells (Replaces loose text dot line) */}
        <div
          style={{
            maxWidth: 780,
            margin: '0 auto 30px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            borderTop: '1px solid rgba(244,238,226,0.16)',
            borderBottom: '1px solid rgba(244,238,226,0.16)',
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
                padding: '12px 16px',
                borderRight: idx < 2 ? '1px solid rgba(244,238,226,0.14)' : 'none',
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <span className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.52)' }}>
                {label}
              </span>
              <span className="t-tech" style={{ fontSize: 22, fontWeight: 700, color: '#F5C518' }}>
                {num}×
              </span>
            </div>
          ))}
        </div>

        {/* Unified OTK Instrument Console Frame (1px dividers, segmented switches, rheostat fader, tear-off coupon!) */}
        <div className="otk-console-grid">
          {/* Col 1: Physical Pack Silhouette with 500g..0g Measuring Scale */}
          <div
            style={{
              padding: '22px 18px',
              borderRight: '1px solid rgba(244,238,226,0.16)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'stretch', gap: 10 }}>
              {/* Gram Measuring Ticks */}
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

              {/* Interactive Pack Silhouette */}
              <div
                onClick={handlePackGauge}
                title="Кликните, чтобы отсыпать соду"
                style={{
                  position: 'relative',
                  width: 92,
                  height: 142,
                  border: '2px solid #D6281E',
                  padding: 3,
                  cursor: 'ns-resize',
                  background: '#12100E',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    border: '2px solid #F5C518',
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

          {/* Col 2: Soviet Tape-Deck Segmented Keys + Rheostat Fader (ZERO rounded-full pills!) */}
          <div style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 18, justifyContent: 'center' }}>
            <div>
              <div className="t-mono" style={{ fontSize: 10, color: 'rgba(244,238,226,0.52)', marginBottom: 8 }}>
                ПРОИСХОЖДЕНИЕ ПАЧКИ
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                  border: '1px solid rgba(244,238,226,0.26)',
                }}
              >
                {[
                  { id: 'bought', l: 'Купил сам' },
                  { id: 'prev_tenants', l: 'От жильцов' },
                  { id: 'grandma', l: 'От бабушки' },
                  { id: 'eternal', l: 'Была всегда' },
                ].map((o, idx) => {
                  const active = origin === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => {
                        soundEngine.playToggleClick();
                        setOrigin(o.id as typeof origin);
                      }}
                      style={{
                        position: 'relative',
                        padding: '10px 8px',
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 500,
                        background: active ? '#F5C518' : 'transparent',
                        color: active ? '#181412' : 'rgba(244,238,226,0.78)',
                        border: 'none',
                        borderRight: idx < 3 ? '1px solid rgba(244,238,226,0.22)' : 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            width: 5,
                            height: 5,
                            background: '#D6281E',
                          }}
                        />
                      )}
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
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  border: '1px solid rgba(244,238,226,0.26)',
                }}
              >
                {[
                  { id: 'buckwheat', l: 'За гречкой' },
                  { id: 'sink', l: 'Под мойкой' },
                  { id: 'fridge', l: 'Холодильник' },
                ].map((o, idx) => {
                  const active = storage === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => {
                        soundEngine.playToggleClick();
                        setStorage(o.id as typeof storage);
                      }}
                      style={{
                        position: 'relative',
                        padding: '10px 8px',
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 500,
                        background: active ? '#F5C518' : 'transparent',
                        color: active ? '#181412' : 'rgba(244,238,226,0.78)',
                        border: 'none',
                        borderRight: idx < 2 ? '1px solid rgba(244,238,226,0.22)' : 'none',
                        cursor: 'pointer',
                      }}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            width: 5,
                            height: 5,
                            background: '#D6281E',
                          }}
                        />
                      )}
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

          {/* Col 3: Perforated Tear-Off Passport Issue Ticket */}
          <div
            style={{
              borderLeft: '1px dashed rgba(244,238,226,0.34)',
              padding: '22px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16,
              background: '#161311',
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 9.5, color: '#F5C518', letterSpacing: '0.09em' }}>
                ТАЛОН ВЫДАЧИ · СЕРИЯ 76
              </div>
              <div style={{ fontSize: 13.5, color: 'rgba(244,238,226,0.82)', marginTop: 6, lineHeight: 1.45 }}>
                Именной паспорт вашей пачки в формате 1080×1920 для Stories.
              </div>
            </div>

            <button
              className="btn btn-red"
              style={{ width: '100%', padding: '16px 14px', borderRadius: 0 }}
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
