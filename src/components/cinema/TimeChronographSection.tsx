import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface EraChapter {
  year: number;
  tag: string;
  titleTop: string;
  titleItalic: string;
  fact: string;
  gramsLeft: number;
  gramsNote: string;
  priceStamp: string;
  bgImage: string;
  filter: string;
}

const ERAS: EraChapter[] = [
  {
    year: 1976,
    tag: 'СТАРТ СТАНДАРТА · СССР',
    titleTop: 'РОЖДЕНИЕ',
    titleItalic: 'ГОСТ 2156-76',
    fact: 'Гранёный стакан в подстаканнике, эмалированный чайник в горошек и свежая пачка соды из Стерлитамака за десять копеек.',
    gramsLeft: 500,
    gramsNote: '100% · ТОЛЬКО С ЗАВОДА',
    priceStamp: 'ЦЕНА 10 КОП.',
    bgImage: '/images/era-1976.jpg',
    filter: 'brightness(0.56) sepia(0.18) contrast(1.06)',
  },
  {
    year: 1996,
    tag: 'ЕДИНСТВЕННЫЙ РЕДИЗАЙН · 16°',
    titleTop: 'ХУДОЖНИК',
    titleItalic: 'наклоняет знак',
    fact: 'Константин Суздальцев поворачивает надпись «Сода пищевая» под углом 16° и добавляет тонкую оранжевую линию внутрь рамки.',
    gramsLeft: 360,
    gramsNote: '72% · ПЕРЕЖИЛА ОДИН ПЕРЕЕЗД',
    priceStamp: 'НАКЛОН 16° · 21 PAP',
    bgImage: '/images/manifesto-macro.jpg',
    filter: 'brightness(0.46) contrast(1.08)',
  },
  {
    year: 2026,
    tag: 'ПОЛВЕКА НА ПОЛКЕ · СЕГОДНЯ',
    titleTop: 'МАКБУК, МАТЧА',
    titleItalic: 'и вечный ГОСТ',
    fact: 'Дизайнеры двенадцать раз упростили смартфоны, логотипы и кухни вокруг — но тронуть эту картонную пачку так никто и не посмел.',
    gramsLeft: 240,
    gramsNote: '48% · ПОЛОВИНА ВСЁ ЕЩЁ ВНУТРИ',
    priceStamp: '50 ЛЕТ БЕЗ РЕДИЗАЙНА',
    bgImage: '/images/era-2026.jpg',
    filter: 'brightness(0.54) contrast(1.04)',
  },
];

export const TimeChronographSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const yearNumRef = useRef<HTMLDivElement>(null);
  const meterBarRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      // Horizontal film-curtain wipe between eras (left-to-right sweep like a chronograph shutter)
      const w1 = Math.max(0, Math.min(1, (p - 0.22) / 0.24));
      const w2 = Math.max(0, Math.min(1, (p - 0.6) / 0.24));

      if (bgLayerRefs.current[1]) {
        bgLayerRefs.current[1].style.clipPath = `inset(0 ${(1 - w1) * 100}% 0 0)`;
      }
      if (bgLayerRefs.current[2]) {
        bgLayerRefs.current[2].style.clipPath = `inset(0 ${(1 - w2) * 100}% 0 0)`;
      }

      // Gentle atmospheric zoom
      bgImgRefs.current.forEach((img, idx) => {
        if (!img) return;
        const local = idx === 0 ? p : idx === 1 ? w1 : w2;
        img.style.transform = `scale(${1.03 + local * 0.06})`;
      });

      // Continuous live ticking year 1976 -> 2026!
      const liveYear = Math.round(1976 + p * 50);
      if (yearNumRef.current) {
        yearNumRef.current.textContent = String(liveYear);
      }

      // Continuous live soda remaining level 100% -> 48%
      const levelPct = Math.round(100 - p * 52);
      if (meterBarRef.current) {
        meterBarRef.current.style.height = `${levelPct}%`;
      }

      const nextIdx = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const jumpToEra = (idx: number) => {
    soundEngine.playToggleClick();
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const stops = [0.02, 0.5, 0.98];
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + scrollable * stops[idx], behavior: 'smooth' });
  };

  const era = ERAS[activeIdx];

  return (
    <section
      id="chronograph"
      ref={sectionRef}
      data-surface="dark"
      style={{
        position: 'relative',
        width: '100%',
        height: '250vh',
        background: '#151311',
        color: '#F2EBE0',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          minHeight: 680,
          overflow: 'hidden',
          background: '#151311',
        }}
      >
        {/* Background Era Plates — clean horizontal curtain wipes, ZERO pasted-on giant collage */}
        {ERAS.map((item, idx) => (
          <div
            key={item.year}
            ref={(el) => {
              bgLayerRefs.current[idx] = el;
            }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: idx + 1,
              clipPath: idx === 0 ? 'none' : 'inset(0 100% 0 0)',
              willChange: 'clip-path',
            }}
          >
            <img
              ref={(el) => {
                bgImgRefs.current[idx] = el;
              }}
              src={assetUrl(item.bgImage)}
              alt={`Эпоха ${item.year}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: item.filter,
                willChange: 'transform',
              }}
            />
          </div>
        ))}

        {/* Editorial Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 75% 75% at 50% 50%, rgba(21,19,17,0.18) 0%, rgba(21,19,17,0.78) 100%)',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />

        {/* Viewport-Safe Architectural Chronograph Grid */}
        <div
          style={{
            position: 'relative',
            zIndex: 8,
            height: '100%',
            padding: '78px 44px 32px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Bar: Header + Ticking Live Year Odometer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 24,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.13em', color: '#F5C71A', marginBottom: 8 }}>
                ХРОНОГРАФ · 1976 → 2026 · {era.tag}
              </div>
              <h2
                key={era.year}
                className="t-display fade-in-up"
                style={{
                  fontSize: 'clamp(36px, 5.2vw, 74px)',
                  fontWeight: 700,
                  lineHeight: 0.92,
                  letterSpacing: '-0.02em',
                }}
              >
                {era.titleTop}{' '}
                <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                  {era.titleItalic}
                </span>
              </h2>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div
                ref={yearNumRef}
                className="t-display"
                style={{
                  fontSize: 'clamp(52px, 6.8vw, 96px)',
                  fontWeight: 700,
                  lineHeight: 0.85,
                  color: '#F2EBE0',
                  letterSpacing: '-0.02em',
                }}
              >
                1976
              </div>
              <div
                className="t-mono"
                style={{
                  fontSize: 10.5,
                  letterSpacing: '0.12em',
                  color: '#F5C71A',
                  marginTop: 8,
                }}
              >
                {era.priceStamp}
              </div>
            </div>
          </div>

          {/* Center Museum Specimen Capsule — True 75x125mm Scale Box Framed Deliberately as an Archival Artifact */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 36,
              flex: 1,
              minHeight: 0,
              padding: '12px 0',
            }}
          >
            {/* Left Registration Scale (fixed width so center capsule stays pixel-locked) */}
            <div
              className="t-mono"
              style={{
                width: 240,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: 6,
                fontSize: 10,
                color: 'rgba(242,235,224,0.62)',
                letterSpacing: '0.1em',
                textAlign: 'right',
              }}
            >
              <span>75 × 45 × 125 ММ</span>
              <span style={{ color: '#F2EBE0' }}>ЭКСПОНАТ НЕПОДВИЖЕН</span>
              <span>ЭПОХА МЕНЯЕТСЯ ВОКРУГ</span>
            </div>

            {/* Museum Glass Vitrine Frame holding the authentic Cycles cutout cleanly */}
            <div
              style={{
                position: 'relative',
                width: 'min(260px, 31vh)',
                height: 'min(370px, 47vh)',
                border: '1px solid rgba(242,235,224,0.28)',
                background: 'radial-gradient(circle at 50% 52%, rgba(34,29,25,0.82) 0%, rgba(18,16,14,0.94) 100%)',
                backdropFilter: 'blur(10px)',
                padding: '16px 14px 14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(0,0,0,0.48)',
              }}
            >
              {/* Corner Registration Crosshairs */}
              <span className="reg-mark" style={{ position: 'absolute', top: 4, left: 6, color: '#F5C71A', zIndex: 3 }}>+</span>
              <span className="reg-mark" style={{ position: 'absolute', top: 4, right: 6, color: '#F5C71A', zIndex: 3 }}>+</span>
              <span className="reg-mark" style={{ position: 'absolute', bottom: 4, left: 6, color: '#F5C71A', zIndex: 3 }}>+</span>
              <span className="reg-mark" style={{ position: 'absolute', bottom: 4, right: 6, color: '#F5C71A', zIndex: 3 }}>+</span>

              <div
                style={{
                  width: '100%',
                  flex: 1,
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={assetUrl('/images/pack_locked_cutout.png')}
                  alt="Пачка Соды пищевой ГОСТ 2156-76"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    transform: 'scale(1.92)',
                    filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.55))',
                  }}
                />
              </div>
              <div
                className="t-mono"
                style={{
                  fontSize: 9.5,
                  letterSpacing: '0.12em',
                  color: 'rgba(242,235,224,0.72)',
                  marginTop: 6,
                  zIndex: 2,
                }}
              >
                ГОСТ 2156-76 · ОРИГИНАЛ
              </div>
            </div>

            {/* Right Live Soda Weight Gauge (fixed width so center capsule stays pixel-locked) */}
            <div style={{ width: 240, display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 8,
                  height: 150,
                  border: '1px solid rgba(242,235,224,0.34)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 1,
                }}
              >
                <div
                  ref={meterBarRef}
                  style={{
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(180deg, #F5C71A 0%, #D4261E 100%)',
                    transition: 'height 0.1s linear',
                  }}
                />
              </div>
              <div className="t-mono" style={{ fontSize: 10.5, lineHeight: 1.55 }}>
                <div style={{ color: 'rgba(242,235,224,0.52)', fontSize: 9.5 }}>ОСТАТОК В ПАЧКЕ</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#F5C71A' }}>{era.gramsLeft} Г</div>
                <div style={{ color: 'rgba(242,235,224,0.75)', fontSize: 9.5 }}>{era.gramsNote}</div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Era Story + 3 Interactive Era Tabs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 24,
                flexWrap: 'wrap',
              }}
            >
              <p
                key={`fact-${era.year}`}
                className="fade-in-up"
                style={{
                  fontSize: 15,
                  lineHeight: 1.58,
                  maxWidth: 560,
                  color: 'rgba(242,235,224,0.88)',
                }}
              >
                {era.fact}
              </p>
              <span className="t-mono" style={{ fontSize: 10.5, letterSpacing: '0.1em', color: 'rgba(242,235,224,0.58)' }}>
                СКРОЛЛЬТЕ ДЛЯ ПРОЛЁТА ВО ВРЕМЕНИ ↓
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                borderTop: '1px solid rgba(242,235,224,0.2)',
              }}
            >
              {ERAS.map((item, idx) => {
                const isCur = idx === activeIdx;
                return (
                  <button
                    key={item.year}
                    onClick={() => jumpToEra(idx)}
                    style={{
                      background: isCur ? 'rgba(245,199,26,0.12)' : 'transparent',
                      border: 'none',
                      borderTop: isCur ? '2px solid #F5C71A' : '2px solid transparent',
                      color: isCur ? '#F2EBE0' : 'rgba(242,235,224,0.52)',
                      padding: '14px 16px 8px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 12,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span className="t-display" style={{ fontSize: 22, fontWeight: 700, color: isCur ? '#F5C71A' : 'inherit' }}>
                      {item.year}
                    </span>
                    <span className="t-mono" style={{ fontSize: 10, letterSpacing: '0.09em' }}>
                      {item.gramsLeft} Г · {idx === 0 ? 'СССР' : idx === 1 ? 'РЕДИЗАЙН 16°' : '50 ЛЕТ'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
