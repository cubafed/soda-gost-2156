import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface EraScene {
  year: number;
  eyebrow: string;
  titleTop: string;
  titleItalic: string;
  story: string;
  packNote: string;
  image: string;
}

const ERAS: EraScene[] = [
  {
    year: 1976,
    eyebrow: 'СССР · СТАРТ ГОСТ 2156-76',
    titleTop: 'ДЕСЯТЬ КОПЕЕК',
    titleItalic: 'и полная пачка.',
    story: 'Гранёный стакан в подстаканнике, эмалированный чайник в горошек и свежая картонная коробка из Стерлитамака.',
    packNote: '500 г · только с завода',
    image: '/images/era_1976_with_soda.jpg',
  },
  {
    year: 1996,
    eyebrow: 'РЕДИЗАЙН К. СУЗДАЛЬЦЕВА',
    titleTop: 'НАКЛОН 16°',
    titleItalic: 'и оранжевая линия.',
    story: 'Единственное обновление за полвека: надпись «Сода пищевая» ложится по диагонали, а внутри рамки появляется тёплый оранжевый штрих.',
    packNote: '360 г · пережила первый переезд',
    image: '/images/era_1996_with_soda.jpg',
  },
  {
    year: 2026,
    eyebrow: 'ПОЛВЕКА БЕЗ ИЗМЕНЕНИЙ',
    titleTop: 'МАКБУК, МАТЧА',
    titleItalic: 'и всё та же пачка.',
    story: 'Вокруг двенадцать раз упростили телефоны, логотипы и кухни — но тронуть эту картонную коробку так никто и не посмел.',
    packNote: '240 г · половина всё ещё на месте',
    image: '/images/era_2026_with_soda.jpg',
  },
];

export const TimeChronographSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgLayerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const yearRef = useRef<HTMLDivElement>(null);
  const lineFillRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      const w1 = Math.max(0, Math.min(1, (p - 0.22) / 0.24));
      const w2 = Math.max(0, Math.min(1, (p - 0.6) / 0.24));

      if (bgLayerRefs.current[1]) {
        bgLayerRefs.current[1].style.clipPath = `inset(0 ${(1 - w1) * 100}% 0 0)`;
      }
      if (bgLayerRefs.current[2]) {
        bgLayerRefs.current[2].style.clipPath = `inset(0 ${(1 - w2) * 100}% 0 0)`;
      }

      bgImgRefs.current.forEach((img, idx) => {
        if (!img) return;
        const local = idx === 0 ? p : idx === 1 ? w1 : w2;
        img.style.transform = `scale(${1.01 + local * 0.045})`;
      });

      if (yearRef.current) {
        yearRef.current.textContent = String(Math.round(1976 + p * 50));
      }
      if (lineFillRef.current) {
        lineFillRef.current.style.width = `${Math.round(p * 100)}%`;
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
        height: '240vh',
        background: '#171412',
        color: '#F4EEE2',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          minHeight: 650,
          overflow: 'hidden',
          background: '#171412',
        }}
      >
        {/* 3 Single-Image Physically Relit Era Scenes with Soda Directly Seated on the Table */}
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
              src={assetUrl(item.image)}
              alt={`Эпоха ${item.year} — Сода пищевая на столе`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                willChange: 'transform',
              }}
            />
          </div>
        ))}

        {/* Soft Film Gradient ONLY on top & bottom edges */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20,17,15,0.58) 0%, rgba(20,17,15,0.0) 26%, rgba(20,17,15,0.04) 58%, rgba(20,17,15,0.88) 100%)',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />

        {/* Editorial Cinema Overlay */}
        <div
          style={{
            position: 'relative',
            zIndex: 8,
            height: '100%',
            padding: '82px 44px 36px',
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
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <span className="t-mono" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.13em', color: '#F5C71A' }}>
              {era.eyebrow}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
              {ERAS.map((item, idx) => {
                const isCur = idx === activeIdx;
                return (
                  <button
                    key={item.year}
                    onClick={() => jumpToEra(idx)}
                    className="t-mono"
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: isCur ? '2px solid #F5C71A' : '2px solid transparent',
                      color: isCur ? '#F4EEE2' : 'rgba(244,238,226,0.58)',
                      padding: '4px 0',
                      fontSize: 12,
                      fontWeight: isCur ? 700 : 500,
                      letterSpacing: '0.09em',
                      cursor: 'pointer',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    {item.year}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                gap: 36,
                flexWrap: 'wrap',
                marginBottom: 22,
              }}
            >
              <div>
                <div
                  ref={yearRef}
                  className="t-display"
                  style={{
                    fontSize: 'clamp(64px, 10vw, 148px)',
                    fontWeight: 700,
                    lineHeight: 0.82,
                    letterSpacing: '-0.03em',
                    color: 'rgba(244,238,226,0.96)',
                    marginBottom: 12,
                  }}
                >
                  1976
                </div>
                <h2
                  key={era.year}
                  className="t-display fade-in-up"
                  style={{
                    fontSize: 'clamp(28px, 4vw, 56px)',
                    fontWeight: 700,
                    lineHeight: 0.94,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {era.titleTop}{' '}
                  <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                    {era.titleItalic}
                  </span>
                </h2>
              </div>

              <div key={`story-${era.year}`} className="fade-in-up" style={{ maxWidth: 400 }}>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'rgba(244,238,226,0.92)', marginBottom: 12 }}>
                  {era.story}
                </p>
                <div className="t-serif-italic" style={{ fontSize: 20, color: '#F5C71A' }}>
                  {era.packNote}
                </div>
              </div>
            </div>

            <div style={{ width: '100%', height: 1, background: 'rgba(244,238,226,0.22)', position: 'relative' }}>
              <div
                ref={lineFillRef}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: -1,
                  height: 3,
                  width: '0%',
                  background: '#F5C71A',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
