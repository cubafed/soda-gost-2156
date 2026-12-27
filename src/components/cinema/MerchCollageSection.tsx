import React, { useEffect, useRef, useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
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
  titleTop: string;
  titleItalic: string;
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
    titleTop: 'ХУДИ',
    titleItalic: 'ГОСТ 2156-76',
    fullTitle: 'Худи «ГОСТ 2156-76»',
    price: 7900,
    edition: 'ТИРАЖ 500 ЭКЗ.',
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
    titleTop: 'КРУЖКА-МЕРНИК',
    titleItalic: '«1 ч.л. без горки»',
    fullTitle: 'Кружка-мерник «1 ч.л. без горки»',
    price: 1650,
    edition: 'ТИРАЖ 1 976 ЭКЗ.',
    material: 'Матовый твёрдый фарфор 350 мл · надглазурная деколь',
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
    titleTop: 'ЖЕСТЯНОЙ КЕЙС',
    titleItalic: '«Вечный саркофаг»',
    fullTitle: 'Жестяной кейс «Вечный саркофаг»',
    price: 1976,
    edition: 'ТИРАЖ 1 976 ЭКЗ.',
    material: 'Шлифованная сталь, эмаль, объёмная штамповка',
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
    titleTop: 'ШОППЕР',
    titleItalic: '«По наследству»',
    fullTitle: 'Шоппер «По наследству»',
    price: 2400,
    edition: 'ТИРАЖ 1 000 ЭКЗ.',
    material: 'Небелёный хлопковый канвас 420 г/м² · репсовые стропы',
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

      // Smooth scroll-driven wipe between the 3 photos of THIS object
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
        borderTop: '1px solid rgba(23,20,18,0.12)',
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
                  borderRadius: 4,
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

                {/* Bottom subtle 2px scroll-frame progress indicator */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: 3,
                    background: 'rgba(23,20,18,0.12)',
                    zIndex: 6,
                  }}
                >
                  <div
                    ref={barRef}
                    style={{
                      width: '0%',
                      height: '100%',
                      background: '#D4261E',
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
                <span className="t-mono" style={{ fontSize: 10.5, color: '#8C7E6D', letterSpacing: '0.09em' }}>
                  КАДР 0{frameIdx + 1} / 03 · {curFrame.label.toUpperCase()}
                </span>
                <span style={{ fontSize: 13, color: '#5C554C', textAlign: 'right' }}>
                  {curFrame.caption}
                </span>
              </div>
            </div>

            {/* RIGHT: Story, Live 3-Frame Stepper, and Purchase/Size Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="t-mono" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', color: '#D4261E' }}>
                ПРЕДМЕТ {chapter.num} / 04 · {chapter.edition}
              </div>

              <div>
                <h3
                  className="t-display"
                  style={{
                    fontSize: 'clamp(34px, 4vw, 56px)',
                    fontWeight: 700,
                    lineHeight: 0.92,
                    marginBottom: 8,
                  }}
                >
                  {chapter.titleTop}{' '}
                  <span className="t-serif-italic" style={{ color: '#D4261E', display: 'block', marginTop: 4 }}>
                    {chapter.titleItalic}
                  </span>
                </h3>
                <p style={{ fontSize: 15, color: '#4B453E', lineHeight: 1.62, marginTop: 14 }}>
                  {chapter.description}
                </p>
              </div>

              {/* Clickable 3-Frame Scroll Index */}
              <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid rgba(23,20,18,0.14)' }}>
                {chapter.frames.map((fr, idx) => {
                  const active = idx === frameIdx;
                  return (
                    <button
                      key={fr.label}
                      onClick={() => jumpToFrame(idx)}
                      style={{
                        background: 'none',
                        border: 'none',
                        borderBottom: '1px solid rgba(23,20,18,0.12)',
                        padding: '11px 0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        cursor: 'pointer',
                        color: active ? '#171412' : '#8C7E6D',
                        fontWeight: active ? 600 : 400,
                        fontSize: 13.5,
                        transition: 'color 0.2s ease',
                      }}
                    >
                      <span>
                        <span className="t-mono" style={{ fontSize: 10.5, marginRight: 10, color: active ? '#D4261E' : '#9B8E7E' }}>
                          0{idx + 1}
                        </span>
                        {fr.label}
                      </span>
                      <span
                        style={{
                          width: active ? 20 : 6,
                          height: 2,
                          background: active ? '#D4261E' : 'rgba(23,20,18,0.2)',
                          transition: 'all 0.25s ease',
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="t-mono" style={{ fontSize: 10.5, color: '#6E665C', letterSpacing: '0.07em' }}>
                {chapter.material.toUpperCase()}
              </div>

              {/* Size Selector + Purchase Trigger (highlights sharply on final frame) */}
              <div
                style={{
                  paddingTop: 16,
                  borderTop: '1px solid rgba(23,20,18,0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {chapter.sizes && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="t-mono" style={{ fontSize: 10.5, color: '#6E665C', marginRight: 6 }}>
                      РАЗМЕР:
                    </span>
                    {chapter.sizes.map((sz) => (
                      <button
                        key={sz}
                        onClick={() => {
                          soundEngine.playToggleClick();
                          onSelectSize(sz);
                        }}
                        className="t-mono"
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 999,
                          border: selectedSize === sz ? '1px solid #171412' : '1px solid rgba(23,20,18,0.25)',
                          background: selectedSize === sz ? '#171412' : 'transparent',
                          color: selectedSize === sz ? '#F4EEE2' : '#171412',
                          fontSize: 11,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                  <span className="t-display" style={{ fontSize: 32, fontWeight: 700 }}>
                    {chapter.price.toLocaleString('ru-RU')} ₽
                  </span>
                  <button
                    className={frameIdx === 2 ? 'btn btn-red' : 'btn btn-dark'}
                    onClick={onAdd}
                  >
                    <ShoppingBag size={13} />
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

  return (
    <section
      id="merch"
      style={{
        background: '#F2ECE1',
        color: '#171412',
        position: 'relative',
      }}
    >
      {/* Opening Header */}
      <div className="wrap" style={{ paddingTop: 96, paddingBottom: 48 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 28,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div
              className="t-mono"
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '0.13em',
                color: '#8C7E6D',
                marginBottom: 12,
              }}
            >
              БСК АРХИВ 1976 · ЛИСТАЙТЕ, ЧТОБЫ РАССМОТРЕТЬ КАЖДЫЙ ПРЕДМЕТ
            </div>
            <h2
              className="t-display"
              style={{
                fontSize: 'clamp(42px, 6.2vw, 88px)',
                fontWeight: 700,
                lineHeight: 0.9,
                letterSpacing: '-0.02em',
              }}
            >
              ВЕЩИ В ТОЙ ЖЕ{' '}
              <span className="t-serif-italic" style={{ color: '#D4261E' }}>
                интонации.
              </span>
            </h2>
          </div>

          <p style={{ fontSize: 15, lineHeight: 1.65, maxWidth: 370, color: '#5C554C' }}>
            Четыре предмета в дневной эстетике 1976 года: прокручивайте вниз — для каждой вещи
            последовательно открываются общий план, деталь и фактура.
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
          onAdd={() => {
            soundEngine.playMerchSound(ch.id);
            onAddToCart({
              id: ch.id,
              title: ch.fullTitle,
              price: ch.price,
              image: assetUrl(ch.frames[0].image),
              size: ch.sizes ? hoodieSize : undefined,
            });
          }}
        />
      ))}

      {/* Final Consolidated Order & Size-Grid Summary at the End of the Showcase */}
      <div
        style={{
          borderTop: '1px solid rgba(23,20,18,0.16)',
          background: '#EBE3D5',
          padding: '72px 0 84px',
        }}
      >
        <div className="wrap">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: 20,
              marginBottom: 36,
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 10.5, letterSpacing: '0.12em', color: '#D4261E', marginBottom: 8 }}>
                ЗАКАЗ И РАЗМЕРНЫЙ РЯД · БСК АРХИВ 1976
              </div>
              <h3 className="t-display" style={{ fontSize: 'clamp(30px, 4vw, 52px)', fontWeight: 700, lineHeight: 0.95 }}>
                ВЫБЕРИТЕ СВОЙ{' '}
                <span className="t-serif-italic" style={{ color: '#D4261E' }}>
                  экземпляр.
                </span>
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="t-mono" style={{ fontSize: 10.5, color: '#6E665C', marginRight: 6 }}>
                РАЗМЕР ХУДИ:
              </span>
              {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() => {
                    soundEngine.playToggleClick();
                    setHoodieSize(sz);
                  }}
                  className="t-mono"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 999,
                    border: hoodieSize === sz ? '1px solid #171412' : '1px solid rgba(23,20,18,0.24)',
                    background: hoodieSize === sz ? '#171412' : 'transparent',
                    color: hoodieSize === sz ? '#F4EEE2' : '#171412',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="summary-order-grid">
            {CHAPTERS.map((ch) => (
              <div
                key={ch.id}
                style={{
                  background: '#F4EEE2',
                  border: '1px solid rgba(23,20,18,0.12)',
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div style={{ aspectRatio: '6 / 5', overflow: 'hidden', background: '#E6DDD0' }}>
                  <img
                    src={assetUrl(ch.frames[0].image)}
                    alt={ch.fullTitle}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div>
                  <div className="t-mono" style={{ fontSize: 10, color: '#8C7E6D', marginBottom: 4 }}>
                    {ch.num} · {ch.sizes ? `РАЗМЕР ${hoodieSize}` : ch.edition}
                  </div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#171412' }}>{ch.fullTitle}</div>
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid rgba(23,20,18,0.1)' }}>
                  <span className="t-mono" style={{ fontSize: 14, fontWeight: 700 }}>
                    {ch.price.toLocaleString('ru-RU')} ₽
                  </span>
                  <button
                    className="collage-add-btn"
                    onClick={() => {
                      soundEngine.playMerchSound(ch.id);
                      onAddToCart({
                        id: ch.id,
                        title: ch.fullTitle,
                        price: ch.price,
                        image: assetUrl(ch.frames[0].image),
                        size: ch.sizes ? hoodieSize : undefined,
                      });
                    }}
                  >
                    <Plus size={12} />
                    Купить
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
