import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowUp, ArrowUpRight } from 'lucide-react';

import { HeroCinemaSection } from './components/cinema/HeroCinemaSection';
import { TimeChronographSection } from './components/cinema/TimeChronographSection';
import { AnatomyGLBSection } from './components/cinema/AnatomyGLBSection';
import { ScrollUsesCinema } from './components/cinema/ScrollUsesCinema';
import { FizzCinemaSection } from './components/cinema/FizzCinemaSection';
import { TestamentCalculator } from './components/cinema/TestamentCalculator';
import { AvoskaDrawer, CartItem } from './components/ui/AvoskaDrawer';
import { PassportModal } from './components/ui/PassportModal';
import { PassportResult } from './utils/passportCanvas';
import { assetUrl } from './utils/assetUrl';
import { soundEngine } from './utils/soundEngine';

type MerchId = 'tin' | 'hoodie' | 'tote' | 'mug';

const MERCH_CATALOG: {
  id: MerchId;
  num: string;
  code: string;
  name: string;
  price: number;
  material: string;
  edition: string;
  line: string;
  image: string;
  sizes?: string[];
}[] = [
  {
    id: 'tin',
    num: '01',
    code: 'БСК-76-01',
    name: 'Жестяной кейс «Вечный саркофаг»',
    price: 1976,
    material: 'Шлифованная жесть 0,6 мм, эмаль, штамповка',
    edition: 'Тираж 1 976 экз.',
    line: 'Тиснёный металлический футляр ровно под габарит пачки 75×45×125 мм — чтобы ваш картон дожил до XXII века.',
    image: '/images/merch-tin.jpg',
  },
  {
    id: 'hoodie',
    num: '02',
    code: 'БСК-76-02',
    name: 'Худи «ГОСТ 2156-76»',
    price: 7900,
    material: 'Хлопковый футер-трёхнитка 480 г/м², вышивка',
    edition: 'Тираж 500 экз.',
    line: 'Тяжёлый оверсайз оттенка немелованного картона 21 PAP с тройной вышитой рамкой и жёлтой биркой на манжете.',
    image: '/images/merch-hoodie.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: 'tote',
    num: '03',
    code: 'БСК-76-03',
    name: 'Шоппер «По наследству»',
    price: 2400,
    material: 'Небелёный хлопковый канвас 420 г/м², репсовые стропы',
    edition: 'Тираж 1 000 экз.',
    line: 'Утилитарная сумка с фирменной жёлтой боковой гранью и плотными красными ручками — выдержит пятьдесят пачек.',
    image: '/images/merch-tote.jpg',
  },
  {
    id: 'mug',
    num: '04',
    code: 'БСК-76-04',
    name: 'Кружка-мерник «1 ч.л. без горки»',
    price: 1650,
    material: 'Твёрдый фарфор 350 мл, надглазурная деколь',
    edition: 'Тираж 1 976 экз.',
    line: 'Лаконичный цилиндр с опоясывающей тройной полосой снаружи и мерной шкалой для выпечки внутри.',
    image: '/images/merch-mug.jpg',
  },
];

export default function App() {
  const navRef = useRef<HTMLElement>(null);

  const [soundOn, setSoundOn] = useState(false);
  const [passportModal, setPassportModal] = useState<PassportResult | null>(null);

  const [selectedMerch, setSelectedMerch] = useState<MerchId>('tin');
  const [hoodieSize, setHoodieSize] = useState('L');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [receiptShown, setReceiptShown] = useState(false);

  // Instant native scroll theme sync for navbar (ZERO scroll-hijacking, ZERO Lenis!)
  useEffect(() => {
    const syncNav = () => {
      if (!navRef.current) return;
      const darkSections = document.querySelectorAll<HTMLElement>('[data-surface="dark"]');
      const probeY = 28;
      let onDark = false;
      darkSections.forEach((sec) => {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) onDark = true;
      });
      navRef.current.classList.toggle('nav-dark', onDark);
    };
    syncNav();
    window.addEventListener('scroll', syncNav, { passive: true });
    window.addEventListener('resize', syncNav, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncNav);
      window.removeEventListener('resize', syncNav);
    };
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setEnabled(next);
    if (next) setTimeout(() => soundEngine.playCardboardThump(), 100);
  };

  const ensureSound = () => {
    if (!soundOn) {
      setSoundOn(true);
      soundEngine.setEnabled(true);
    }
  };

  const addToCart = (item: { id: string; title: string; price: number; image: string; size?: string }) => {
    const key = item.size ? `${item.id}-${item.size}` : item.id;
    soundEngine.playBarcodeBeep();
    setCheckedOut(false);
    setCartItems((prev) => {
      const ex = prev.find((i) => i.id === key);
      if (ex) return prev.map((i) => (i.id === key ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { id: key, title: item.title, price: item.price, size: item.size, image: item.image, qty: 1 }];
    });
    setCartOpen(true);
  };

  const triggerScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setReceiptShown(true);
    soundEngine.playBarcodeBeep();
    setTimeout(() => setIsScanning(false), 740);
  };

  const activeCatalogItem = MERCH_CATALOG.find((m) => m.id === selectedMerch) || MERCH_CATALOG[0];
  const cartQty = cartItems.reduce((s, i) => s + i.qty, 0);

  return (
    <div id="top">
      {/* Subtle Global Uncoated Paper / Letterpress Grain Overlay */}
      <div className="paper-grain-overlay" aria-hidden="true" />

      {/* =====================================================================
          FIXED EDITORIAL HEADER
      ====================================================================== */}
      <header ref={navRef} className="site-nav nav-dark">
        <a
          href="#top"
          className="site-nav-brand"
          onClick={(e) => {
            e.preventDefault();
            scrollTo('top');
          }}
        >
          <span className="brand-tri-bar" aria-hidden="true">
            <span style={{ background: '#D4261E' }} />
            <span style={{ background: '#F5C71A' }} />
            <span style={{ background: '#EB641D' }} />
          </span>
          <span>Сода · ГОСТ 2156-76</span>
        </a>

        <nav>
          <ul className="site-nav-links">
            <li><a href="#chronograph" onClick={(e) => { e.preventDefault(); scrollTo('chronograph'); }}>1976→2026</a></li>
            <li><a href="#anatomy" onClick={(e) => { e.preventDefault(); scrollTo('anatomy'); }}>Анатомия 360°</a></li>
            <li><a href="#uses" onClick={(e) => { e.preventDefault(); scrollTo('uses'); }}>Применение</a></li>
            <li><a href="#fizz" onClick={(e) => { e.preventDefault(); scrollTo('fizz'); }}>Шипение</a></li>
            <li><a href="#calculator" onClick={(e) => { e.preventDefault(); scrollTo('calculator'); }}>Завещание</a></li>
            <li><a href="#merch" onClick={(e) => { e.preventDefault(); scrollTo('merch'); }}>Каталог 1976</a></li>
          </ul>
        </nav>

        <div className="site-nav-tools">
          <button className="nav-tool-btn" onClick={toggleSound}>
            {soundOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span>{soundOn ? 'Звук вкл' : 'Звук выкл'}</span>
          </button>
          <button
            className="nav-tool-btn"
            onClick={() => {
              soundEngine.playToggleClick();
              setCartOpen(true);
            }}
          >
            <span>Авоська ({cartQty})</span>
          </button>
        </div>
      </header>

      {/* =====================================================================
          1. SCROLL-DRIVEN 120-FRAME CYCLES HERO + FLAP CRYSTAL BURST
      ====================================================================== */}
      <HeroCinemaSection onJumpToAnatomy={() => scrollTo('chronograph')} />

      {/* =====================================================================
          2. REDESIGNED TIME CHRONOGRAPH 1976 → 1996 → 2026 (SCROLL-DRIVEN)
      ====================================================================== */}
      <TimeChronographSection />

      {/* =====================================================================
          3. 120FPS SCROLL-DRIVEN BLENDER GLB 360° ANATOMY + PHYSICAL FLAP
      ====================================================================== */}
      <AnatomyGLBSection />

      {/* =====================================================================
          4. SCROLL-DRIVEN 1000 И 1 ПРИМЕНЕНИЕ (БЛИНЧИКИ → УБОРКА → ЭКО-БЫТ)
      ====================================================================== */}
      <ScrollUsesCinema />

      {/* =====================================================================
          5. 120-FRAME SCROLL-DRIVEN BLENDER MANTAFLOW FIZZ
      ====================================================================== */}
      <FizzCinemaSection onEnsureSound={ensureSound} />

      {/* =====================================================================
          6. «ЗАВЕЩАНИЕ ГОСТ 2156-76» ARCHIVAL SHEET
      ====================================================================== */}
      <TestamentCalculator onOpenModal={(res) => setPassportModal(res)} />

      {/* =====================================================================
          7. REDESIGNED MERCH: TACTILE PRINT MONOGRAPH CATALOG ON 21 PAP PAPER
             (ZERO dark e-commerce cards, ZERO AI-slop yellow buttons!)
      ====================================================================== */}
      <section
        id="merch"
        className="paper-surface"
        style={{
          color: '#171412',
          padding: '92px 0 100px',
          position: 'relative',
        }}
      >
        <div className="wrap">
          {/* Editorial Catalog Masthead with Print Registration Marks */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 24,
              flexWrap: 'wrap',
              paddingBottom: 28,
              marginBottom: 48,
              borderBottom: '1px solid rgba(23,20,18,0.22)',
            }}
          >
            <div>
              <div
                className="t-mono"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  color: '#D4261E',
                  marginBottom: 12,
                }}
              >
                <span className="reg-mark" style={{ color: '#171412' }}>+</span>
                КАТАЛОГ-ОПИСЬ ВНИИТЭ · БСК АРХИВ 1976
              </div>
              <h2
                className="t-display"
                style={{
                  fontSize: 'clamp(40px, 5.8vw, 82px)',
                  fontWeight: 700,
                  lineHeight: 0.9,
                  letterSpacing: '-0.02em',
                }}
              >
                ВЕЩИ С ТЕМ ЖЕ{' '}
                <span className="t-serif-italic" style={{ color: '#D4261E' }}>
                  сроком годности.
                </span>
              </h2>
            </div>

            <div style={{ maxWidth: 340, textAlign: 'right' }}>
              <p style={{ fontSize: 14, color: '#5C554C', lineHeight: 1.6 }}>
                Четыре предметных образца, собранных по цветовой формуле 1976 года — без лишнего
                логотипа на груди.
              </p>
            </div>
          </div>

          {/* Monograph Split: Left Authentic Pack-Framed Studio Plate | Right Printed Index Ledger */}
          <div className="catalog-split">
            {/* Left Large Tactile Studio Plate inside Authentic Rounded Triple Pack Frame */}
            <div>
              <div className="pack-triple-frame" style={{ boxShadow: '0 24px 54px rgba(23,20,18,0.14)' }}>
                <div className="pack-triple-frame-mid">
                  <div className="pack-triple-frame-inner" style={{ position: 'relative', background: '#191614' }}>
                    <img
                      key={activeCatalogItem.image}
                      src={assetUrl(activeCatalogItem.image)}
                      alt={activeCatalogItem.name}
                      className="fade-in-up"
                      style={{
                        width: '100%',
                        aspectRatio: '5 / 4',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Plate Caption + Contact Sheet Thumbnails */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                  marginTop: 18,
                  paddingTop: 14,
                  borderTop: '1px dashed rgba(23,20,18,0.24)',
                  flexWrap: 'wrap',
                }}
              >
                <div className="t-mono" style={{ fontSize: 10.5, color: '#5C554C', letterSpacing: '0.09em' }}>
                  ИЛЛ. {activeCatalogItem.num}/04 · АРТ. {activeCatalogItem.code} · {activeCatalogItem.edition.toUpperCase()}
                </div>

                {/* 4 Tactile Filmstrip Contact Thumbnails */}
                <div style={{ display: 'flex', gap: 8 }}>
                  {MERCH_CATALOG.map((thumb) => {
                    const active = thumb.id === selectedMerch;
                    return (
                      <button
                        key={thumb.id}
                        onClick={() => {
                          soundEngine.playMerchSound(thumb.id);
                          setSelectedMerch(thumb.id);
                        }}
                        aria-label={thumb.name}
                        style={{
                          width: 48,
                          height: 40,
                          padding: 2,
                          background: active ? '#D4261E' : 'transparent',
                          border: active ? '1px solid #D4261E' : '1px solid rgba(23,20,18,0.22)',
                          cursor: 'pointer',
                          opacity: active ? 1 : 0.65,
                          transition: 'all 0.2s ease',
                        }}
                      >
                        <img
                          src={assetUrl(thumb.image)}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Printed Archival Index Ledger (Interactive Accordion Rows) */}
            <div style={{ borderTop: '2px solid #171412' }}>
              {MERCH_CATALOG.map((item) => {
                const isSelected = item.id === selectedMerch;
                return (
                  <div key={item.id} className="catalog-row">
                    <button
                      className="catalog-row-btn"
                      onClick={() => {
                        soundEngine.playMerchSound(item.id);
                        setSelectedMerch(item.id);
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
                        <span
                          className="t-mono"
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: isSelected ? '#D4261E' : '#7D756A',
                          }}
                        >
                          {item.num}
                        </span>
                        <span
                          className="t-display"
                          style={{
                            fontSize: 'clamp(22px, 2.2vw, 30px)',
                            fontWeight: isSelected ? 700 : 500,
                            color: isSelected ? '#171412' : '#5C554C',
                            lineHeight: 1.05,
                          }}
                        >
                          {item.name}
                        </span>
                      </div>
                      <span
                        className="t-mono"
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: isSelected ? '#D4261E' : '#5C554C',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.price.toLocaleString('ru-RU')} ₽
                      </span>
                    </button>

                    {isSelected && (
                      <div className="fade-in-up" style={{ padding: '0 0 24px 32px' }}>
                        <p style={{ fontSize: 14.5, color: '#3E3933', lineHeight: 1.6, marginBottom: 14 }}>
                          {item.line}
                        </p>

                        <div
                          className="t-mono"
                          style={{
                            fontSize: 11,
                            color: '#6C645A',
                            padding: '10px 0',
                            borderTop: '1px dashed rgba(23,20,18,0.2)',
                            borderBottom: '1px dashed rgba(23,20,18,0.2)',
                            marginBottom: 18,
                          }}
                        >
                          МАТЕРИАЛ: {item.material.toUpperCase()}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                          {item.sizes ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span className="t-mono" style={{ fontSize: 10.5, color: '#6C645A', marginRight: 6 }}>
                                РАЗМЕР:
                              </span>
                              {item.sizes.map((sz) => (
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
                                    background: hoodieSize === sz ? '#171412' : 'transparent',
                                    color: hoodieSize === sz ? '#F4EEE2' : '#171412',
                                    border: '1px solid rgba(23,20,18,0.34)',
                                    fontSize: 11,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <span className="t-mono" style={{ fontSize: 10.5, color: '#6C645A' }}>
                              {item.edition.toUpperCase()}
                            </span>
                          )}

                          <button
                            className="btn btn-red"
                            onClick={() =>
                              addToCart({
                                id: item.id,
                                title: item.name,
                                price: item.price,
                                image: assetUrl(item.image),
                                size: item.sizes ? hoodieSize : undefined,
                              })
                            }
                          >
                            Положить в авоську
                            <ArrowUpRight size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. REDESIGNED FINALE: PACKAGING DIE-CUT PROOF SHEET FOOTER
             (Letterpress charcoal + Pantone ink color bar + die-cut folds + embedded barcode)
      ====================================================================== */}
      <footer
        data-surface="dark"
        style={{
          background: '#151311',
          color: '#F2EBE0',
          position: 'relative',
          overflow: 'hidden',
          borderTop: '1px dashed rgba(242,235,224,0.28)',
        }}
      >
        {/* Top Printing Press Color Control Strip (Exact Pack Pantone Swatches) */}
        <div
          className="wrap"
          style={{
            paddingTop: 22,
            paddingBottom: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            borderBottom: '1px dashed rgba(242,235,224,0.18)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <span className="reg-mark">+</span>
            {[
              { hex: '#D4261E', code: '485 C' },
              { hex: '#F5C71A', code: '116 C' },
              { hex: '#EB641D', code: '165 C' },
              { hex: '#ECE4D5', code: '21 PAP' },
            ].map((sw) => (
              <span key={sw.code} className="t-mono" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 10, color: 'rgba(242,235,224,0.68)' }}>
                <span style={{ width: 12, height: 12, background: sw.hex, display: 'inline-block', border: '1px solid rgba(255,255,255,0.2)' }} />
                {sw.code}
              </span>
            ))}
          </div>
          <span className="t-mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(242,235,224,0.48)' }}>
            ЛИСТ ВЫРУБКИ · ДНО ПАЧКИ · МАСШТАБ 1:1
          </span>
        </div>

        {/* Monumental Full-Width Die-Cut Watermark Typography */}
        <div className="wrap" style={{ paddingTop: 52, paddingBottom: 48 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 32,
              flexWrap: 'wrap',
              paddingBottom: 48,
              borderBottom: '1px solid rgba(242,235,224,0.14)',
            }}
          >
            <div>
              <h2
                className="t-display"
                style={{
                  fontSize: 'clamp(44px, 7.2vw, 108px)',
                  fontWeight: 700,
                  lineHeight: 0.88,
                  letterSpacing: '-0.02em',
                }}
              >
                ДНО ПАЧКИ.
                <br />
                <span className="t-serif-italic" style={{ color: '#F5C71A' }}>
                  Первый случай в истории.
                </span>
              </h2>
            </div>

            <button
              className="btn btn-outline-light"
              style={{ padding: '16px 26px' }}
              onClick={() => {
                soundEngine.playCrystalPour();
                scrollTo('top');
              }}
            >
              Насыпать ещё раз
              <ArrowUp size={13} />
            </button>
          </div>

          {/* Die-Cut Lower Proof Grid: Specs | Navigation | Embedded Control Barcode */}
          <div
            className="grid-swiss"
            style={{
              paddingTop: 40,
              paddingBottom: 40,
              borderBottom: '1px dashed rgba(242,235,224,0.18)',
              alignItems: 'start',
            }}
          >
            <div className="span-mobile-12" style={{ gridColumn: '1 / span 4' }}>
              <div className="t-mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(242,235,224,0.45)', marginBottom: 14 }}>
                РЕКВИЗИТЫ ПРОИЗВОДСТВА
              </div>
              <p style={{ fontSize: 13.5, color: 'rgba(242,235,224,0.78)', lineHeight: 1.65 }}>
                АО «Башкирская содовая компания»
                <br />
                453110, Республика Башкортостан,
                <br />
                г. Стерлитамак, ул. Техническая, 32
              </p>
              <div className="t-mono" style={{ fontSize: 10.5, color: '#F5C71A', marginTop: 14 }}>
                НАТРИЙ ДВУУГЛЕКИСЛЫЙ · E500 (ii) · 500 Г
              </div>
            </div>

            <div className="span-mobile-12" style={{ gridColumn: '5 / span 4' }}>
              <div className="t-mono" style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(242,235,224,0.45)', marginBottom: 14 }}>
                ГЛАВЫ
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px 20px' }}>
                {[
                  ['hero', '01 · Начало'],
                  ['chronograph', '02 · 1976→2026'],
                  ['anatomy', '03 · Анатомия 360°'],
                  ['uses', '04 · Применение'],
                  ['fizz', '05 · Шипение'],
                  ['merch', '06 · Каталог 1976'],
                ].map(([id, label]) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(id);
                    }}
                    className="t-mono"
                    style={{
                      color: 'rgba(242,235,224,0.76)',
                      textDecoration: 'none',
                      fontSize: 11.5,
                    }}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>

            {/* Embedded Tactile Paper Control Barcode (No loud yellow plastic box!) */}
            <div className="span-mobile-12" style={{ gridColumn: '9 / span 4' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 10,
                }}
                className="t-mono"
              >
                <span style={{ fontSize: 10, letterSpacing: '0.12em', color: 'rgba(242,235,224,0.45)' }}>
                  КОНТРОЛЬНЫЙ ШТРИХКОД · EAC
                </span>
                <span style={{ fontSize: 10, color: '#D4261E' }}>КЛИК → СКАН</span>
              </div>
              <div
                className={`barcode-plate ${isScanning ? 'scanning' : ''}`}
                onMouseEnter={triggerScan}
                onClick={triggerScan}
              >
                <div className="barcode-laser-line" />
                <svg viewBox="0 0 260 76" width="100%" height="68" aria-label="Штрихкод 4 607001 890031">
                  {'101001101101001011011001010101100110100101101011001010101101001101'
                    .split('')
                    .map((bit, i) =>
                      bit === '1' ? (
                        <rect
                          key={i}
                          x={8 + i * 3.7}
                          y={2}
                          width={3.0}
                          height={i < 3 || i > 62 || (i > 30 && i < 35) ? 58 : 48}
                          fill="#171412"
                        />
                      ) : null
                    )}
                  <text
                    x="130"
                    y="72"
                    textAnchor="middle"
                    fontFamily="IBM Plex Mono, monospace"
                    fontSize="11.5"
                    fontWeight="600"
                    letterSpacing="2.5"
                    fill="#171412"
                  >
                    4 607001 890031
                  </text>
                </svg>
                {receiptShown && (
                  <div
                    className="t-mono fade-in-up"
                    style={{
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: '1px dashed rgba(23,20,18,0.28)',
                      fontSize: 10,
                      color: '#171412',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>ОРИГИНАЛ БСК · ГОСТ 2156-76</span>
                    <strong style={{ color: '#D4261E' }}>СРОК: ∞</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div
            className="t-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              paddingTop: 20,
              fontSize: 10,
              letterSpacing: '0.1em',
              color: 'rgba(242,235,224,0.42)',
            }}
          >
            <span>ГОСТ 2156-76 · ХРАНИТЬ В СУХОМ МЕСТЕ</span>
            <span>ПЕРЕДАВАТЬ ПО НАСЛЕДСТВУ · 1976 — ∞</span>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          DRAWER & PASSPORT MODAL
      ====================================================================== */}
      <AvoskaDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onRemove={(id) => setCartItems((prev) => prev.filter((i) => i.id !== id))}
        onQuickAdd={(pick) =>
          addToCart({
            id: pick.id,
            title: pick.title,
            price: pick.price,
            image: pick.image,
          })
        }
        onCheckout={() => setCheckedOut(true)}
        onJumpToMerch={() => scrollTo('merch')}
        checkedOut={checkedOut}
      />

      {passportModal && <PassportModal result={passportModal} onClose={() => setPassportModal(null)} />}
    </div>
  );
}
