import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

export interface UsageAct {
  id: 'baking' | 'cleaning' | 'eco';
  num: string;
  label: string;
  headlineTop: string;
  headlineItalic: string;
  line: string;
  spec: string;
  recipeTitle: string;
  recipeText: string;
  image: string;
}

const USAGE_ACTS: UsageAct[] = [
  {
    id: 'baking',
    num: '01',
    label: 'Кулинария',
    headlineTop: 'ПЫШНОСТЬ',
    headlineItalic: 'по ГОСТу',
    line: 'Оладьи как у бабушки, золотистая корочка на брецелях и правильное гашение в тесте — без мыльного привкуса.',
    spec: '½ Ч.Л. НА 500 Г МУКИ · +45% ОБЪЁМА',
    recipeTitle: 'Секрет ажурного края',
    recipeText: 'Вводите соду в самом конце замеса на кефире — углекислый газ мгновенно поднимет тесто на сковороде.',
    image: '/images/use-baking.jpg',
  },
  {
    id: 'cleaning',
    num: '02',
    label: 'Уборка',
    headlineTop: 'МИНУС НАГАР.',
    headlineItalic: 'Плюс блеск.',
    line: 'Кристаллы мягкостью 2.5 Mohs снимают чайный налёт с фарфора и нагар со стали за 15 секунд — без едких хлорных испарений.',
    spec: 'ПАСТА 3:1 С ВОДОЙ · 0 ЦАРАПИН',
    recipeTitle: 'Фарфор и эмаль',
    recipeText: 'Щепотка на влажную губку возвращает белизну кружкам и кастрюлям без единой микроцарапины.',
    image: '/images/use-cleaning.jpg',
  },
  {
    id: 'eco',
    num: '03',
    label: 'Эко-быт',
    headlineTop: 'ЧИСТОТА',
    headlineItalic: 'без химии',
    line: 'Открытая пачка в холодильнике нейтрализует запахи 90 дней, освежает текстиль и безопасно смывает воск с фруктов.',
    spec: 'NaHCO₃ 99.5% · КАРТОН 21 PAP',
    recipeTitle: 'Мытьё фруктов',
    recipeText: '1 чайная ложка на литр прохладной воды мягко растворяет восковой налёт на яблоках за две минуты.',
    image: '/images/use-eco.jpg',
  },
];

export const ScrollUsesCinema: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const railFillRef = useRef<HTMLDivElement>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);

  // Smooth scroll-driven clip-path wipe & parallax zoom across all 3 studio scenes!
  useEffect(() => {
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      // Continuous transition windows:
      // Scene 0 (Baking): base layer always visible underneath
      // Scene 1 (Cleaning): wipes up smoothly across p = 0.24 -> 0.46
      // Scene 2 (Eco):      wipes up smoothly across p = 0.62 -> 0.84
      const w1 = Math.max(0, Math.min(1, (p - 0.24) / 0.22));
      const w2 = Math.max(0, Math.min(1, (p - 0.62) / 0.22));

      if (layerRefs.current[1]) {
        layerRefs.current[1].style.clipPath = `inset(${(1 - w1) * 100}% 0 0 0)`;
      }
      if (layerRefs.current[2]) {
        layerRefs.current[2].style.clipPath = `inset(${(1 - w2) * 100}% 0 0 0)`;
      }

      // Subtle cinematic parallax drift on each photo
      if (imgRefs.current[0]) {
        imgRefs.current[0].style.transform = `scale(${1.02 + p * 0.08})`;
      }
      if (imgRefs.current[1]) {
        imgRefs.current[1].style.transform = `scale(${1.09 - w1 * 0.06 + Math.max(0, p - 0.46) * 0.06})`;
      }
      if (imgRefs.current[2]) {
        imgRefs.current[2].style.transform = `scale(${1.09 - w2 * 0.07})`;
      }

      if (railFillRef.current) {
        railFillRef.current.style.height = `${Math.round(p * 100)}%`;
      }

      const nextIdx = p < 0.34 ? 0 : p < 0.72 ? 1 : 2;
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const jumpToScene = (idx: number) => {
    soundEngine.playCrystalPour();
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targets = [0.02, 0.52, 0.96];
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: docTop + scrollable * targets[idx],
      behavior: 'smooth',
    });
  };

  const active = USAGE_ACTS[activeIdx];

  return (
    <section
      id="uses"
      ref={sectionRef}
      data-surface="dark"
      style={{
        position: 'relative',
        width: '100%',
        height: '260vh',
        background: '#161412',
        color: '#F3ECE0',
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
          background: '#161412',
        }}
      >
        {/* 3 Full-Bleed Layered Photography Plates — wiped cleanly on scroll */}
        {USAGE_ACTS.map((act, idx) => (
          <div
            key={act.id}
            ref={(el) => {
              layerRefs.current[idx] = el;
            }}
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: idx + 1,
              clipPath: idx === 0 ? 'none' : 'inset(100% 0 0 0)',
              willChange: 'clip-path',
            }}
          >
            <img
              ref={(el) => {
                imgRefs.current[idx] = el;
              }}
              src={assetUrl(act.image)}
              alt={`${act.headlineTop} ${act.headlineItalic}`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: 'brightness(0.76) contrast(1.05) saturate(0.95)',
                willChange: 'transform',
              }}
            />
          </div>
        ))}

        {/* Warm Editorial Print Vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20,18,16,0.62) 0%, rgba(20,18,16,0.08) 38%, rgba(20,18,16,0.16) 58%, rgba(20,18,16,0.92) 100%)',
            pointerEvents: 'none',
            zIndex: 5,
          }}
        />

        {/* Right-edge Vertical Filmstrip Scroll Progress Rail */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            right: 20,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 2,
            height: 150,
            background: 'rgba(243,236,224,0.2)',
            zIndex: 10,
          }}
        >
          <div
            ref={railFillRef}
            style={{
              width: '100%',
              height: '0%',
              background: '#F5C71A',
            }}
          />
        </div>

        {/* Viewport-Safe Editorial Overlay */}
        <div
          style={{
            position: 'relative',
            zIndex: 8,
            height: '100%',
            padding: '80px 44px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Top Bar: Spec + Clickable Scroll Tabs */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                className="t-mono"
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: '#161412',
                  background: '#F5C71A',
                  padding: '4px 9px',
                }}
              >
                {active.num} / 03
              </span>
              <span
                className="t-mono"
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.13em',
                  color: 'rgba(243,236,224,0.9)',
                }}
              >
                1000 И 1 ПРИМЕНЕНИЕ · {active.spec}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 24 }}>
              {USAGE_ACTS.map((u, idx) => {
                const isCur = idx === activeIdx;
                return (
                  <button
                    key={u.id}
                    onClick={() => jumpToScene(idx)}
                    className="t-mono"
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: isCur ? '2px solid #F5C71A' : '2px solid transparent',
                      color: isCur ? '#F3ECE0' : 'rgba(243,236,224,0.58)',
                      padding: '6px 0',
                      fontSize: 11.5,
                      fontWeight: isCur ? 700 : 500,
                      letterSpacing: '0.09em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      transition: 'color 0.2s ease, border-color 0.2s ease',
                    }}
                  >
                    {u.num} {u.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Lockup: Monumental Oswald + Cormorant Italic Headline & Recipe Card */}
          <div
            key={active.id}
            className="fade-in-up"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 32,
            }}
          >
            <div>
              <h2
                className="t-display"
                style={{
                  fontSize: 'clamp(44px, 7.6vw, 114px)',
                  fontWeight: 700,
                  lineHeight: 0.88,
                  letterSpacing: '-0.02em',
                  textTransform: 'uppercase',
                }}
              >
                {active.headlineTop}{' '}
                <span
                  className="t-serif-italic"
                  style={{
                    color: '#F5C71A',
                    textTransform: 'none',
                    fontWeight: 600,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {active.headlineItalic}
                </span>
              </h2>
            </div>

            <div
              style={{
                maxWidth: 400,
                borderLeft: '2px solid #D4261E',
                paddingLeft: 18,
              }}
            >
              <p style={{ fontSize: 15, lineHeight: 1.58, color: 'rgba(243,236,224,0.9)', marginBottom: 12 }}>
                {active.line}
              </p>
              <div className="t-mono" style={{ fontSize: 10.5, color: '#F5C71A', letterSpacing: '0.08em', marginBottom: 4 }}>
                ПРИЁМ · {active.recipeTitle.toUpperCase()}
              </div>
              <div style={{ fontSize: 13, color: 'rgba(243,236,224,0.7)', lineHeight: 1.48 }}>
                {active.recipeText}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
