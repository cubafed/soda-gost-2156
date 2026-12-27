import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

type MerchId = 'hoodie' | 'mug' | 'tin' | 'tote';

interface ProductFrame {
  image: string;
  label: string;
  caption: string;
}

interface MerchChapter {
  id: MerchId;
  num: string;
  titleMain: string;
  titleAccent: string;
  fullTitle: string;
  price: number;
  edition: string;
  material: string;
  description: string;
  sizes?: ('S' | 'M' | 'L' | 'XL')[];
  frames: [ProductFrame, ProductFrame, ProductFrame];
}

const CHAPTERS: MerchChapter[] = [
  {
    id: 'hoodie',
    num: '01',
    titleMain: 'Худи',
    titleAccent: 'ГОСТ 2156-76',
    fullTitle: 'Худи «ГОСТ 2156-76»',
    price: 7900,
    edition: 'Тираж 500 экз.',
    material: 'Хлопковый футер 480 г/м² · плотная вышивка',
    description:
      'Тяжёлый оверсайз оттенка немелованного картона 21 PAP — без кричащих принтов, только вышитая тройная рамка на груди и жёлтая бирка на манжете.',
    sizes: ['S', 'M', 'L', 'XL'],
    frames: [
      {
        image: '/images/showcase/hoodie_1_full.jpg',
        label: 'Общий силуэт',
        caption: 'Свободная посадка оверсайз, спущенное плечо, оттенок картона 21 PAP.',
      },
      {
        image: '/images/showcase/hoodie_2_patch.jpg',
        label: 'Вышитая рамка',
        caption: 'Тройной контур 1996 года — красная, жёлтая и оранжевая нить высокой плотности.',
      },
      {
        image: '/images/showcase/hoodie_3_cuff.jpg',
        label: 'Фактура и бирка',
        caption: 'Футер-трёхнитка 480 г/м² и фирменная жёлтая бирка на левом манжете.',
      },
    ],
  },
  {
    id: 'mug',
    num: '02',
    titleMain: 'Кружка-мерник',
    titleAccent: '«1 ч.л. без горки»',
    fullTitle: 'Кружка-мерник «1 ч.л. без горки»',
    price: 1650,
    edition: 'Тираж 1 976 экз.',
    material: 'Матовый твёрдый фарфор 350 мл · деколь',
    description:
      'Спокойный цилиндр для утреннего чая и точной выпечки: тонкая тройная полоса опоясывает ободок снаружи, а внутри спрятана мерная шкала.',
    frames: [
      {
        image: '/images/showcase/mug_1_full.jpg',
        label: 'Утренний натюрморт',
        caption: 'Матовый фарфор в тёплом оттенке кремовой бумаги — для кухни без визуального шума.',
      },
      {
        image: '/images/showcase/mug_2_stripe.jpg',
        label: 'Тройная полоса',
        caption: 'Точное повторение цветовой пропорции пачки: красный, жёлтый и оранжевый.',
      },
      {
        image: '/images/showcase/mug_3_spoon.jpg',
        label: 'Мерная ложка',
        caption: 'Точная порция 1 ч.л. соды — ровно столько, сколько нужно на пышные оладьи.',
      },
    ],
  },
  {
    id: 'tin',
    num: '03',
    titleMain: 'Жестяной кейс',
    titleAccent: '«Вечный саркофаг»',
    fullTitle: 'Жестяной кейс «Вечный саркофаг»',
    price: 1976,
    edition: 'Тираж 1 976 экз.',
    material: 'Шлифованная сталь, эмаль, штамповка',
    description:
      'Металлический футляр, выверенный до миллиметра под габарит пачки 75×45×125 мм — чтобы ваш картон гарантированно дожил до XXII века.',
    frames: [
      {
        image: '/images/showcase/tin_1_full.jpg',
        label: 'Закрытый корпус',
        caption: 'Матовая кремовая эмаль и плотная крышка из шлифованной нержавеющей стали.',
      },
      {
        image: '/images/showcase/tin_2_open.jpg',
        label: 'Пачка внутри',
        caption: 'Снимаете стальную крышку — стандартная пачка соды 500 г садится внутрь без зазора.',
      },
      {
        image: '/images/showcase/tin_3_angle.jpg',
        label: 'Рельеф эмали',
        caption: 'Объёмная тиснёная тройная рамка, которая чувствуется подушечками пальцев.',
      },
    ],
  },
  {
    id: 'tote',
    num: '04',
    titleMain: 'Шоппер',
    titleAccent: '«По наследству»',
    fullTitle: 'Шоппер «По наследству»',
    price: 2400,
    edition: 'Тираж 1 000 экз.',
    material: 'Небелёный канвас 420 г/м² · репсовые стропы',
    description:
      'Прямоугольная архитектурная форма пачки перенесена в тяжёлый хлопок: светлый фасад, жёлтая боковая грань и крепкие красные стропы.',
    frames: [
      {
        image: '/images/showcase/tote_1_full.jpg',
        label: 'Форма пачки',
        caption: 'Держит жёсткую геометрию даже пустым — плотный канвас 420 г/м².',
      },
      {
        image: '/images/showcase/tote_2_handles.jpg',
        label: 'Красные стропы',
        caption: 'Прошитые крест-накрест плотные хлопковые ручки выдерживают до 20 кг.',
      },
      {
        image: '/images/showcase/tote_3_badge.jpg',
        label: 'Жёлтый бок и бирка',
        caption: 'Тройной тканевый ярлык в углу и узнаваемая жёлтая боковина.',
      },
    ],
  },
];

interface ChapterProps {
  chapter: MerchChapter;
  selectedSize: 'S' | 'M' | 'L' | 'XL';
  onSelectSize: (sz: 'S' | 'M' | 'L' | 'XL') => void;
  onAdd: () => void;
}

const ScrollProductChapter: React.FC<ChapterProps> = ({
  chapter,
  selectedSize,
  onSelectSize,
  onAdd,
}) => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);

  const [frameIdx, setFrameIdx] = useState(0);
  const frameIdxRef = useRef(0);

  useEffect(() => {
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      const w1 = Math.max(0, Math.min(1, (p - 0.22) / 0.22));
      const w2 = Math.max(0, Math.min(1, (p - 0.58) / 0.22));

      if (layerRefs.current[1]) {
        layerRefs.current[1].style.clipPath = `inset(${(1 - w1) * 100}% 0 0 0)`;
      }
      if (layerRefs.current[2]) {
        layerRefs.current[2].style.clipPath = `inset(${(1 - w2) * 100}% 0 0 0)`;
      }

      if (imgRefs.current[0]) {
        imgRefs.current[0].style.transform = `scale(${1.0 + p * 0.05})`;
      }
      if (imgRefs.current[1]) {
        imgRefs.current[1].style.transform = `scale(${1.06 - w1 * 0.04})`;
      }
      if (imgRefs.current[2]) {
        imgRefs.current[2].style.transform = `scale(${1.06 - w2 * 0.05})`;
      }

      if (barRef.current) {
        barRef.current.style.width = `${Math.round(p * 100)}%`;
      }

      const next = p < 0.33 ? 0 : p < 0.68 ? 1 : 2;
      if (next !== frameIdxRef.current) {
        frameIdxRef.current = next;
        setFrameIdx(next);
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

  const jumpToFrame = (idx: number) => {
    soundEngine.playToggleClick();
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const stops = [0.02, 0.48, 0.94];
    const docTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: docTop + scrollable * stops[idx], behavior: 'smooth' });
  };

  const curFrame = chapter.frames[frameIdx];

  return (
    <div
      ref={sectionRef}
      style={{
        position: 'relative',
        height: '220vh',
        borderTop: '1px solid rgba(24,20,18,0.16)',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          minHeight: 650,
          display: 'flex',
          alignItems: 'center',
          paddingTop: 54,
        }}
      >
        <div className="wrap">
          <div className="showcase-chapter-grid">
            {/* LEFT: 3-Frame Scroll-Driven Daylight Stage */}
            <div>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '6 / 5',
                  maxHeight: '72vh',
                  overflow: 'hidden',
                  border: '1.5px solid #181412',
                  background: '#E6DDD0',
                }}
              >
                {chapter.frames.map((fr, idx) => (
                  <div
                    key={fr.image}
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
                      src={assetUrl(fr.image)}
                      alt={`${chapter.fullTitle} — ${fr.label}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                        willChange: 'transform',
                      }}
                    />
                  </div>
                ))}

                {/* Stock Lot Stamp Badge */}
                <div
                  className="t-tech"
                  style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    background: '#181412',
                    color: '#F5C518',
                    fontSize: 12,
                    fontWeight: 700,
                    padding: '4px 10px',
                    zIndex: 7,
                  }}
                >
                  №{chapter.num}
                </div>

                {/* Bottom progress zip */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 4,
                    background: 'rgba(24,20,18,0.16)',
                    zIndex: 7,
                  }}
                >
                  <div
                    ref={barRef}
                    style={{
                      width: '0%',
                      height: '100%',
                      background: '#D6281E',
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginTop: 12,
                  gap: 16,
                }}
              >
                <span className="t-mono" style={{ fontSize: 11, color: '#5C554C' }}>
                  КАДР 0{frameIdx + 1}/03 · {curFrame.label.toUpperCase()}
                </span>
                <span style={{ fontSize: 13, color: '#4B453E', textAlign: 'right' }}>
                  {curFrame.caption}
                </span>
              </div>
            </div>

            {/* RIGHT: Story, Live 3-Frame Stepper, and Square-Stamp Size + Purchase */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="t-mono" style={{ fontSize: 11, color: '#D6281E' }}>
                ЛОТ №{chapter.num} / 04 · {chapter.edition.toUpperCase()}
              </div>

              <div>
                <h3
                  className="t-display"
                  style={{
                    fontSize: 'clamp(34px, 3.8vw, 52px)',
                    lineHeight: 0.94,
                  }}
                >
                  {chapter.titleMain}{' '}
                  <span className="t-soda-italic" style={{ color: '#D6281E', display: 'block', marginTop: 4 }}>
                    {chapter.titleAccent}
                  </span>
                </h3>
                <p style={{ fontSize: 15, color: '#3F3A34', lineHeight: 1.58, marginTop: 14 }}>
                  {chapter.description}
                </p>
              </div>

              {/* 3-Frame Stepper */}
              <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1.5px solid #181412' }}>
                {chapter.frames.map((fr, idx) => {
                  const active = idx === frameIdx;
                  return (
                    <button
                      key={fr.label}
                      onClick={() => jumpToFrame(idx)}
                      style={{
                        background: active ? 'rgba(245,197,24,0.22)' : 'none',
                        border: 'none',
                        borderBottom: '1px solid rgba(24,20,18,0.18)',
                        padding: '10px 8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        color: active ? '#181412' : '#736A5E',
                        fontWeight: active ? 700 : 500,
                        fontSize: 13.5,
                      }}
                    >
                      <span>
                        <span className="t-tech" style={{ fontSize: 11, marginRight: 10, color: active ? '#D6281E' : '#8C8174' }}>
                          0{idx + 1}
                        </span>
                        {fr.label}
                      </span>
                      <span className="t-mono" style={{ fontSize: 10, opacity: active ? 1 : 0.35 }}>
                        {active ? '● В КАДРЕ' : '→'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="t-mono" style={{ fontSize: 11, color: '#5C554C' }}>
                {chapter.material.toUpperCase()}
              </div>

              {/* Square Stamp Size Selector + Sharp Purchase Row */}
              <div
                style={{
                  paddingTop: 16,
                  borderTop: '1.5px solid #181412',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {chapter.sizes && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="t-mono" style={{ fontSize: 11, color: '#5C554C' }}>
                      РАЗМЕР:
                    </span>
                    <div style={{ display: 'flex' }}>
                      {chapter.sizes.map((sz, idx) => (
                        <button
                          key={sz}
                          onClick={() => {
                            soundEngine.playToggleClick();
                            onSelectSize(sz);
                          }}
                          className="t-tech"
                          style={{
                            width: 36,
                            height: 36,
                            border: '1.5px solid #181412',
                            borderLeft: idx > 0 ? 'none' : '1.5px solid #181412',
                            background: selectedSize === sz ? '#181412' : 'transparent',
                            color: selectedSize === sz ? '#F5C518' : '#181412',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <span className="t-tech" style={{ fontSize: 32, fontWeight: 700 }}>
                    {chapter.price.toLocaleString('ru-RU')} ₽
                  </span>
                  <button
                    className={frameIdx === 2 ? 'btn btn-red' : 'btn btn-dark'}
                    style={{ borderRadius: 0, padding: '14px 22px' }}
                    onClick={onAdd}
                  >
                    <ShoppingBag size={14} />
                    В авоську
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MerchCollageSectionProps {
  onAddToCart: (item: {
    id: string;
    title: string;
    price: number;
    image: string;
    size?: string;
  }) => void;
}

export const MerchCollageSection: React.FC<MerchCollageSectionProps> = ({ onAddToCart }) => {
  const [hoodieSize, setHoodieSize] = useState<'S' | 'M' | 'L' | 'XL'>('L');

  const hoodie = CHAPTERS[0];
  const mug = CHAPTERS[1];
  const tin = CHAPTERS[2];
  const tote = CHAPTERS[3];

  const handleBuy = (ch: MerchChapter) => {
    soundEngine.playMerchSound(ch.id);
    onAddToCart({
      id: ch.id,
      title: ch.fullTitle,
      price: ch.price,
      image: assetUrl(ch.frames[0].image),
      size: ch.sizes ? hoodieSize : undefined,
    });
  };

  return (
    <section
      id="merch"
      style={{
        background: '#EFE7D8',
        color: '#181412',
        position: 'relative',
      }}
    >
      {/* Opening Header — Chunky Soda Rubik 900 + Slanted Red Stamp */}
      <div className="wrap" style={{ paddingTop: 92, paddingBottom: 46 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 28,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 18 }}>
            <h2
              className="t-display"
              style={{
                fontSize: 'clamp(40px, 5.8vw, 76px)',
              }}
            >
              Архив 1976.
            </h2>
            <span
              className="t-soda-italic"
              style={{
                background: '#D6281E',
                color: '#F4EEE2',
                padding: '6px 16px',
                fontSize: 'clamp(18px, 2.2vw, 28px)',
                transform: 'rotate(-2.5deg)',
                display: 'inline-block',
              }}
            >
              4 вещи на века
            </span>
          </div>

          <p style={{ fontSize: 15, lineHeight: 1.58, maxWidth: 380, color: '#4B453E' }}>
            Крутите вниз — для каждой вещи последовательно открываются общий план, деталь и фактура.
          </p>
        </div>
      </div>

      {/* 4 Sequential Scroll-Driven Object Chapters */}
      {CHAPTERS.map((ch) => (
        <ScrollProductChapter
          key={ch.id}
          chapter={ch}
          selectedSize={hoodieSize}
          onSelectSize={setHoodieSize}
          onAdd={() => handleBuy(ch)}
        />
      ))}

      {/* =====================================================================
          ANTI-SLOP FINAL ORDER SHEET — ASYMMETRIC BSK POSYLTORG LEDGER
          (ZERO 4 identical beige cards, ZERO "+ Купить" pills, ZERO detached S/M/L/XL circles!)
      ====================================================================== */}
      <div
        style={{
          borderTop: '2px solid #181412',
          background: '#E8DFCE',
          padding: '72px 0 88px',
        }}
      >
        <div className="wrap">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 18,
              marginBottom: 28,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
              <h3 className="t-display" style={{ fontSize: 'clamp(32px, 4.2vw, 54px)' }}>
                Посылторг БСК
              </h3>
              <span
                className="t-soda-italic"
                style={{
                  background: '#F5C518',
                  color: '#181412',
                  border: '1.5px solid #181412',
                  padding: '4px 12px',
                  fontSize: 16,
                  transform: 'rotate(-2deg)',
                }}
              >
                предзаказ
              </span>
            </div>

            <div className="t-mono" style={{ fontSize: 11, color: '#5C554C' }}>
              ПАРТИЯ №50 · ОТГРУЗКА: СТЕРЛИТАМАК · ОГРАНИЧЕННЫЙ ТИРАЖ
            </div>
          </div>

          {/* ROW 1: Asymmetric 1.48fr (Flagship Hoodie w/ built-in square sizes) + 1fr (Tin Canister) */}
          <div className="posyltorg-top-row">
            {/* 01 HOODIE FLAGSHIP CELL (Horizontal split inside cell, bleed photo, built-in square S/M/L/XL) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)',
                borderRight: '1.5px solid #181412',
                background: '#F4EEE2',
              }}
              className="showcase-chapter-grid"
            >
              <div style={{ position: 'relative', minHeight: 320, overflow: 'hidden' }}>
                <img
                  src={assetUrl(hoodie.frames[0].image)}
                  alt={hoodie.fullTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <span
                  className="t-tech"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    background: '#181412',
                    color: '#F5C518',
                    padding: '6px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  №01 · ФЛАГМАН
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ padding: '22px 22px 18px' }}>
                  <div className="t-mono" style={{ fontSize: 10, color: '#6E665C', marginBottom: 6 }}>
                    {hoodie.edition.toUpperCase()}
                  </div>
                  <div className="t-display" style={{ fontSize: 26, marginBottom: 10 }}>
                    {hoodie.fullTitle}
                  </div>
                  <p style={{ fontSize: 13.5, color: '#4B453E', lineHeight: 1.5, marginBottom: 18 }}>
                    {hoodie.material}
                  </p>

                  {/* Square Stamp Size Grid RIGHT INSIDE Hoodie Cell */}
                  <div style={{ marginBottom: 18 }}>
                    <div className="t-mono" style={{ fontSize: 10, color: '#5C554C', marginBottom: 8 }}>
                      ВЫБЕРИТЕ РАЗМЕР:
                    </div>
                    <div style={{ display: 'flex' }}>
                      {(['S', 'M', 'L', 'XL'] as const).map((sz, idx) => (
                        <button
                          key={sz}
                          onClick={() => {
                            soundEngine.playToggleClick();
                            setHoodieSize(sz);
                          }}
                          className="t-tech"
                          style={{
                            width: 38,
                            height: 36,
                            border: '1.5px solid #181412',
                            borderLeft: idx > 0 ? 'none' : '1.5px solid #181412',
                            background: hoodieSize === sz ? '#181412' : 'transparent',
                            color: hoodieSize === sz ? '#F5C518' : '#181412',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="t-tech" style={{ fontSize: 30, fontWeight: 700 }}>
                    {hoodie.price.toLocaleString('ru-RU')} ₽
                  </div>
                </div>

                <button className="posyltorg-cta" onClick={() => handleBuy(hoodie)}>
                  <span>В авоську ({hoodieSize})</span>
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </div>

            {/* 02 TIN CANISTER VERTICAL CELL */}
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#EFE7D8' }}>
              <div style={{ position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden' }}>
                <img
                  src={assetUrl(tin.frames[1].image)}
                  alt={tin.fullTitle}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <span
                  className="t-tech"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    background: '#181412',
                    color: '#F5C518',
                    padding: '6px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  №02
                </span>
              </div>

              <div style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 14 }}>
                <div>
                  <div className="t-mono" style={{ fontSize: 10, color: '#6E665C', marginBottom: 4 }}>
                    {tin.edition.toUpperCase()}
                  </div>
                  <div className="t-display" style={{ fontSize: 22 }}>{tin.fullTitle}</div>
                </div>
                <span className="t-tech" style={{ fontSize: 24, fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {tin.price.toLocaleString('ru-RU')} ₽
                </span>
              </div>

              <button className="posyltorg-cta" onClick={() => handleBuy(tin)}>
                <span>В авоську</span>
                <ArrowUpRight size={16} />
              </button>
            </div>
          </div>

          {/* ROW 2: Compact Horizontal Ledger Cells for 03 Mug & 04 Tote */}
          <div className="posyltorg-bottom-row">
            {[
              { item: mug, lot: '№03' },
              { item: tote, lot: '№04' },
            ].map(({ item, lot }, idx) => (
              <div
                key={item.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '190px minmax(0, 1fr)',
                  borderRight: idx === 0 ? '1.5px solid #181412' : 'none',
                  background: '#F4EEE2',
                }}
              >
                <div style={{ position: 'relative', overflow: 'hidden', borderRight: '1px solid rgba(24,20,18,0.18)' }}>
                  <img
                    src={assetUrl(item.frames[0].image)}
                    alt={item.fullTitle}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', minHeight: 168 }}
                  />
                  <span
                    className="t-tech"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      background: '#181412',
                      color: '#F5C518',
                      padding: '4px 8px',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {lot}
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ padding: '16px 20px' }}>
                    <div className="t-mono" style={{ fontSize: 10, color: '#6E665C', marginBottom: 4 }}>
                      {item.edition.toUpperCase()}
                    </div>
                    <div className="t-display" style={{ fontSize: 21, marginBottom: 6 }}>{item.fullTitle}</div>
                    <div className="t-tech" style={{ fontSize: 22, fontWeight: 700, color: '#D6281E' }}>
                      {item.price.toLocaleString('ru-RU')} ₽
                    </div>
                  </div>
                  <button className="posyltorg-cta" onClick={() => handleBuy(item)}>
                    <span>В авоську</span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
