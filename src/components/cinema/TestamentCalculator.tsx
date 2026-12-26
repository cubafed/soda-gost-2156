import React, { useMemo, useState } from 'react';
import { Download, Stamp } from 'lucide-react';
import { calculateSodaLongevity, PassportResult } from '../../utils/passportCanvas';
import { soundEngine } from '../../utils/soundEngine';

interface PlacedStamp {
  id: number;
  x: number;
  y: number;
  rot: number;
}

interface TestamentCalculatorProps {
  onOpenModal: (res: PassportResult) => void;
}

export const TestamentCalculator: React.FC<TestamentCalculatorProps> = ({ onOpenModal }) => {
  const [origin, setOrigin] = useState<'bought' | 'prev_tenants' | 'grandma' | 'eternal'>('grandma');
  const [bakes, setBakes] = useState(6);
  const [storage, setStorage] = useState<'buckwheat' | 'sink' | 'fridge'>('buckwheat');
  const [remaining, setRemaining] = useState(65);
  const [stamps, setStamps] = useState<PlacedStamp[]>([]);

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

  // Compute funny survival counters & generation milestones
  const phonesSurvived = Math.max(2, Math.round(result.yearsLeft / 3.5));
  const renovationsSurvived = Math.max(1, Math.round(result.yearsLeft / 12));
  const mortgagesSurvived = Math.max(1, Math.round(result.yearsLeft / 20));

  const milestones = [
    { year: 2026, who: 'Вы', reached: true },
    { year: 2046, who: 'Дети', reached: result.endYear >= 2046 },
    { year: 2074, who: 'Внуки', reached: result.endYear >= 2074 },
    { year: 2099, who: 'Марс', reached: result.endYear >= 2099 },
  ];

  const handleSlamStamp = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    soundEngine.playRubberStamp();
    setStamps((prev) => [
      ...prev.slice(-3),
      { id: Date.now(), x, y, rot: -14 + Math.random() * 18 },
    ]);
  };

  const slamCenterStamp = () => {
    soundEngine.playRubberStamp();
    setStamps((prev) => [
      ...prev.slice(-3),
      { id: Date.now(), x: 40 + (Math.random() - 0.5) * 6, y: 24 + (Math.random() - 0.5) * 6, rot: -11 + Math.random() * 10 },
    ]);
  };

  return (
    <section
      id="calculator"
      className="paper-surface"
      style={{
        color: '#171412',
        padding: '84px 40px 84px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: '1px dashed rgba(23,20,18,0.22)',
      }}
    >
      {/* Unified Retro-Modern Archival Testament Sheet (Click Anywhere to Slam GOST Rubber Stamp!) */}
      <div
        onClick={handleSlamStamp}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 1280,
          background: '#FAF7F0',
          border: '1px solid rgba(17, 16, 15, 0.18)',
          overflow: 'hidden',
          cursor: 'crosshair',
        }}
      >
        {/* Signature Triple-Stripe Top Bar (Red -> Yellow -> Orange) */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 6, background: '#D92B24' }} />
          <div style={{ height: 6, background: '#F7C916' }} />
          <div style={{ height: 2, background: '#F06418' }} />
        </div>

        {/* User-Slammed Red Rubber Ink Stamps */}
        {stamps.map((st) => (
          <div
            key={st.id}
            className="stamp-pop"
            style={{
              position: 'absolute',
              left: `${st.x}%`,
              top: `${st.y}%`,
              transform: `translate(-50%, -50%) rotate(${st.rot}deg)`,
              border: '3px solid rgba(217, 43, 36, 0.85)',
              color: 'rgba(217, 43, 36, 0.88)',
              padding: '8px 16px',
              borderRadius: 6,
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              fontSize: 11,
              letterSpacing: '0.08em',
              textAlign: 'center',
              pointerEvents: 'none',
              zIndex: 12,
              background: 'rgba(250, 247, 240, 0.55)',
            }}
          >
            ГОСТ 2156-76 · ЗАВЕРЕНО
            <br />
            ПЕРЕДАТЬ ПО НАСЛЕДСТВУ
          </div>
        ))}

        <div style={{ padding: '36px 40px 40px' }}>
          {/* Header Row */}
          <div
            className="hairline-b"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              paddingBottom: 18,
              marginBottom: 34,
            }}
          >
            <span className="t-mono" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: '#D92B24' }}>
              НОТАРИАЛЬНЫЙ АКТ {result.serialCode} · ЗАВЕЩАНИЕ НА ПАЧКУ СОДЫ
            </span>
            <span className="t-mono" style={{ fontSize: 11, color: '#6B665F' }}>
              КЛИКНИТЕ В ЛЮБОЕ МЕСТО БЛАНКА, ЧТОБЫ ПОСТАВИТЬ ПЕЧАТЬ ГОСТ
            </span>
          </div>

          {/* Main Editorial Split: Left Monumental Year + Generations | Right Tactile Controls */}
          <div className="grid-swiss" style={{ alignItems: 'center' }}>
            <div className="span-mobile-12" style={{ gridColumn: '1 / span 6' }}>
              <div className="t-kicker" style={{ marginBottom: 8 }}>
                ОРИЕНТИРОВОЧНЫЙ ГОД ИСЧЕРПАНИЯ
              </div>
              <div
                className="t-display"
                style={{
                  fontSize: 'clamp(64px, 10vw, 138px)',
                  fontWeight: 900,
                  lineHeight: 0.9,
                  letterSpacing: '-0.05em',
                  color: '#D92B24',
                  marginBottom: 14,
                }}
              >
                {result.endYear}
              </div>

              <div
                className="t-display"
                style={{
                  fontSize: 'clamp(14px, 1.5vw, 19px)',
                  fontWeight: 800,
                  lineHeight: 1.28,
                  marginBottom: 24,
                  color: '#11100F',
                }}
              >
                «{result.statusTitle}»
              </div>

              {/* Generation Survival Timeline */}
              <div
                style={{
                  background: '#F2EDE2',
                  border: '1px solid rgba(17,16,15,0.12)',
                  padding: '18px 20px',
                  marginBottom: 18,
                }}
              >
                <div className="t-mono" style={{ fontSize: 10, letterSpacing: '0.1em', color: '#6B665F', marginBottom: 14 }}>
                  ЛИНИЯ ПОКОЛЕНИЙ НАСЛЕДНИКОВ
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, position: 'relative' }}>
                  {milestones.map((m) => (
                    <div key={m.year} style={{ opacity: m.reached ? 1 : 0.32 }}>
                      <div
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: m.reached ? '#D92B24' : '#B5AEA3',
                          marginBottom: 8,
                        }}
                      />
                      <div className="t-mono" style={{ fontSize: 12, fontWeight: 700 }}>
                        {m.year}
                      </div>
                      <div style={{ fontSize: 12, color: '#5A554E' }}>{m.who}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ironic Survival Index Strip */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 12,
                  borderTop: '1px solid rgba(17,16,15,0.12)',
                  paddingTop: 16,
                }}
              >
                <div>
                  <div className="t-display" style={{ fontSize: 22, fontWeight: 800 }}>
                    {phonesSurvived}×
                  </div>
                  <div className="t-mono" style={{ fontSize: 10, color: '#6B665F' }}>
                    СМАРТФОНОВ
                  </div>
                </div>
                <div>
                  <div className="t-display" style={{ fontSize: 22, fontWeight: 800 }}>
                    {renovationsSurvived}×
                  </div>
                  <div className="t-mono" style={{ fontSize: 10, color: '#6B665F' }}>
                    РЕМОНТА КУХНИ
                  </div>
                </div>
                <div>
                  <div className="t-display" style={{ fontSize: 22, fontWeight: 800 }}>
                    {mortgagesSurvived}×
                  </div>
                  <div className="t-mono" style={{ fontSize: 10, color: '#6B665F' }}>
                    ИПОТЕКИ
                  </div>
                </div>
              </div>
            </div>

            {/* Right Precision Control Panel */}
            <div
              className="span-mobile-12"
              style={{
                gridColumn: '7 / span 6',
                borderLeft: '1px solid rgba(17,16,15,0.12)',
                paddingLeft: 32,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              <div>
                <div className="t-kicker" style={{ marginBottom: 10 }}>
                  01 / Происхождение вашей пачки
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {[
                    { id: 'bought', l: 'Купил сам' },
                    { id: 'prev_tenants', l: 'От прошлых жильцов' },
                    { id: 'grandma', l: 'От бабушки' },
                    { id: 'eternal', l: 'Была здесь всегда' },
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
                          padding: '12px 14px',
                          textAlign: 'left',
                          fontSize: 13.5,
                          fontWeight: active ? 600 : 400,
                          background: active ? '#11100F' : '#F2EDE2',
                          color: active ? '#F7C916' : '#11100F',
                          border: active ? '1px solid #11100F' : '1px solid rgba(17,16,15,0.14)',
                          cursor: 'pointer',
                        }}
                      >
                        {o.l}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span className="t-kicker">02 / Сколько раз в год печёте</span>
                  <span className="t-mono" style={{ fontSize: 12, fontWeight: 700, color: '#D92B24' }}>
                    {bakes === 0 ? '0 (только доставка)' : `${bakes} раз / год`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={45}
                  value={bakes}
                  onChange={(e) => setBakes(Number(e.target.value))}
                  className="te-slider"
                />
              </div>

              <div>
                <div className="t-kicker" style={{ marginBottom: 10 }}>
                  03 / Где хранится пачка
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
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
                        style={{
                          padding: '11px 10px',
                          fontSize: 13,
                          fontWeight: active ? 600 : 400,
                          background: active ? '#11100F' : '#F2EDE2',
                          color: active ? '#F7C916' : '#11100F',
                          border: active ? '1px solid #11100F' : '1px solid rgba(17,16,15,0.14)',
                          cursor: 'pointer',
                        }}
                      >
                        {o.l}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span className="t-kicker">04 / Примерный остаток внутри</span>
                  <span className="t-mono" style={{ fontSize: 12, fontWeight: 700, color: '#D92B24' }}>
                    {remaining}% ({Math.round(remaining * 5)} г)
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={remaining}
                  onChange={(e) => setRemaining(Number(e.target.value))}
                  className="te-slider"
                />
              </div>

              {/* Action Buttons: Slam Stamp + Download / Preview Passport */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
                <button className="btn btn-outline" onClick={slamCenterStamp}>
                  <Stamp size={14} />
                  Поставить печать
                </button>
                <button
                  className="btn btn-dark"
                  style={{ flex: 1 }}
                  onClick={() => {
                    slamCenterStamp();
                    onOpenModal(result);
                  }}
                >
                  <Download size={14} />
                  Открыть паспорт ГОСТ (PNG)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
