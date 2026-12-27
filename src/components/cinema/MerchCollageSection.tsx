import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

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
        padding: '108px 0 116px',
        position: 'relative',
      }}
    >
      <div className="wrap">
        {/* Serene Kinfolk Editorial Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 28,
            flexWrap: 'wrap',
            marginBottom: 56,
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
              БСК АРХИВ 1976 · ЛИМИТИРОВАННАЯ КОЛЛЕКЦИЯ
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

          <p
            style={{
              fontSize: 15,
              lineHeight: 1.65,
              maxWidth: 370,
              color: '#5C554C',
            }}
          >
            Небелёный хлопок, матовый фарфор и шлифованная сталь — предметы на каждый день,
            вдохновлённые тройной рамкой 1976 года.
          </p>
        </div>

        {/* ===================================================================
            ASYMMETRIC SUNLIT EDITORIAL PHOTO COLLAGE (6 CURATED FRAMES)
        ==================================================================== */}
        <div className="merch-collage-grid">
          {/* FRAME 1 (Cols 1-5, tall portrait): HOODIE */}
          <figure className="collage-item collage-hoodie">
            <div className="collage-photo-wrap" style={{ aspectRatio: '4 / 5' }}>
              <img src={assetUrl('/images/merch_sun_hoodie.jpg')} alt="Худи ГОСТ 2156-76" loading="lazy" />
            </div>
            <figcaption className="collage-caption">
              <div>
                <div className="collage-title">Худи «ГОСТ 2156-76»</div>
                <div className="collage-sub">Футер 480 г/м² · вышитая тройная рамка</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {(['S', 'M', 'L', 'XL'] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => {
                        soundEngine.playToggleClick();
                        setHoodieSize(sz);
                      }}
                      className="t-mono"
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 999,
                        border: hoodieSize === sz ? '1px solid #171412' : '1px solid rgba(23,20,18,0.22)',
                        background: hoodieSize === sz ? '#171412' : 'transparent',
                        color: hoodieSize === sz ? '#F4EEE2' : '#171412',
                        fontSize: 10,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                <button
                  className="collage-add-btn"
                  onClick={() => {
                    soundEngine.playMerchSound('hoodie');
                    onAddToCart({
                      id: 'hoodie',
                      title: 'Худи «ГОСТ 2156-76»',
                      price: 7900,
                      image: assetUrl('/images/merch_sun_hoodie.jpg'),
                      size: hoodieSize,
                    });
                  }}
                >
                  <Plus size={12} />7 900 ₽
                </button>
              </div>
            </figcaption>
          </figure>

          {/* FRAME 2 (Cols 6-9, landscape 4:3): NANO BANANA DAYLIGHT MUG */}
          <figure className="collage-item collage-mug">
            <div className="collage-photo-wrap" style={{ aspectRatio: '4 / 3' }}>
              <img src={assetUrl('/images/merch_sun_mug.jpg')} alt="Кружка-мерник 1 ч.л." loading="lazy" />
            </div>
            <figcaption className="collage-caption">
              <div>
                <div className="collage-title">Кружка-мерник «1 ч.л.»</div>
                <div className="collage-sub">Матовый фарфор 350 мл · тройная полоса</div>
              </div>
              <button
                className="collage-add-btn"
                onClick={() => {
                  soundEngine.playMerchSound('mug');
                  onAddToCart({
                    id: 'mug',
                    title: 'Кружка-мерник «1 ч.л.»',
                    price: 1650,
                    image: assetUrl('/images/merch_sun_mug.jpg'),
                  });
                }}
              >
                <Plus size={12} />1 650 ₽
              </button>
            </figcaption>
          </figure>

          {/* FRAME 3 (Cols 10-12, vertical shifted down): TIN CANISTER */}
          <figure className="collage-item collage-tin">
            <div className="collage-photo-wrap" style={{ aspectRatio: '4 / 5' }}>
              <img src={assetUrl('/images/merch_sun_tin.jpg')} alt="Жестяной кейс Вечный саркофаг" loading="lazy" />
            </div>
            <figcaption className="collage-caption">
              <div>
                <div className="collage-title">Жестяной саркофаг</div>
                <div className="collage-sub">Сталь и эмаль · ровно под пачку 500 г</div>
              </div>
              <button
                className="collage-add-btn"
                onClick={() => {
                  soundEngine.playMerchSound('tin');
                  onAddToCart({
                    id: 'tin',
                    title: 'Жестяной кейс «Вечный саркофаг»',
                    price: 1976,
                    image: assetUrl('/images/merch_sun_tin.jpg'),
                  });
                }}
              >
                <Plus size={12} />1 976 ₽
              </button>
            </figcaption>
          </figure>

          {/* FRAME 4 (Cols 6-9, macro detail plate underneath Mug) */}
          <figure className="collage-item collage-detail">
            <div className="collage-photo-wrap" style={{ aspectRatio: '4 / 3' }}>
              <img src={assetUrl('/images/merch_sun_tin_macro.jpg')} alt="Макро-деталь эмали и стали" loading="lazy" />
            </div>
            <figcaption className="collage-caption-minimal t-mono">
              ДЕТАЛЬ · ШЛИФОВАННАЯ СТАЛЬ И ТРОЙНОЙ РЕЛЬЕФ ЭМАЛИ
            </figcaption>
          </figure>

          {/* FRAME 5 (Cols 2-6, second row portrait): CANVAS TOTE */}
          <figure className="collage-item collage-tote">
            <div className="collage-photo-wrap" style={{ aspectRatio: '4 / 5' }}>
              <img src={assetUrl('/images/merch_sun_tote.jpg')} alt="Шоппер По наследству" loading="lazy" />
            </div>
            <figcaption className="collage-caption">
              <div>
                <div className="collage-title">Шоппер «По наследству»</div>
                <div className="collage-sub">Канвас 420 г/м² · жёлтый бок и красные стропы</div>
              </div>
              <button
                className="collage-add-btn"
                onClick={() => {
                  soundEngine.playMerchSound('tote');
                  onAddToCart({
                    id: 'tote',
                    title: 'Шоппер «По наследству»',
                    price: 2400,
                    image: assetUrl('/images/merch_sun_tote.jpg'),
                  });
                }}
              >
                <Plus size={12} />2 400 ₽
              </button>
            </figcaption>
          </figure>

          {/* FRAME 6 (Cols 7-11, second row editorial anchor): SUNLIT SODA PACK */}
          <figure className="collage-item collage-pack">
            <div className="collage-photo-wrap" style={{ aspectRatio: '4 / 5' }}>
              <img src={assetUrl('/images/merch_sun_pack_sun.jpg')} alt="Оригинальная пачка Соды в утреннем свете" loading="lazy" />
            </div>
            <figcaption className="collage-caption-minimal" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
              <span className="t-serif-italic" style={{ fontSize: 22, color: '#171412' }}>
                Первоисточник · с 1976 года
              </span>
              <span className="t-mono" style={{ fontSize: 10.5, color: '#8C7E6D' }}>
                ГОСТ 2156-76 · 500 Г
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};
