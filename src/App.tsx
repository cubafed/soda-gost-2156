import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowUp } from 'lucide-react';

import { PackOpeningPreloader } from './components/cinema/PackOpeningPreloader';
import { HeroCinemaSection } from './components/cinema/HeroCinemaSection';
import { TimeChronographSection } from './components/cinema/TimeChronographSection';
import { AnatomyGLBSection } from './components/cinema/AnatomyGLBSection';
import { ScrollUsesCinema } from './components/cinema/ScrollUsesCinema';
import { FizzCinemaSection } from './components/cinema/FizzCinemaSection';
import { TestamentCalculator } from './components/cinema/TestamentCalculator';
import { MerchCollageSection } from './components/cinema/MerchCollageSection';
import { AvoskaDrawer, CartItem } from './components/ui/AvoskaDrawer';
import { PassportModal } from './components/ui/PassportModal';
import { PassportResult } from './utils/passportCanvas';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  const navRef = useRef<HTMLElement>(null);

  const [soundOn, setSoundOn] = useState(false);
  const [passportModal, setPassportModal] = useState<PassportResult | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const [scanned, setScanned] = useState(false);

  // Instant native scroll theme sync for navbar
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

  const cartQty = cartItems.reduce((s, i) => s + i.qty, 0);

  return (
    <div id="top">
      {/* 3D Cardboard Flap Opening Preloader */}
      <PackOpeningPreloader />

      <div className="paper-grain-overlay" aria-hidden="true" />

      {/* =====================================================================
          FIXED HEADER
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
            <span style={{ background: '#D6281E' }} />
            <span style={{ background: '#F5C518' }} />
            <span style={{ background: '#E86F1F' }} />
          </span>
          <span>Сода · ГОСТ 2156-76</span>
        </a>

        <nav>
          <ul className="site-nav-links">
            <li><a href="#chronograph" onClick={(e) => { e.preventDefault(); scrollTo('chronograph'); }}>1976→2026</a></li>
            <li><a href="#anatomy" onClick={(e) => { e.preventDefault(); scrollTo('anatomy'); }}>Анатомия 360°</a></li>
            <li><a href="#uses" onClick={(e) => { e.preventDefault(); scrollTo('uses'); }}>Применение</a></li>
            <li><a href="#fizz" onClick={(e) => { e.preventDefault(); scrollTo('fizz'); }}>Шипение</a></li>
            <li><a href="#calculator" onClick={(e) => { e.preventDefault(); scrollTo('calculator'); }}>Прибор ОТК</a></li>
            <li><a href="#merch" onClick={(e) => { e.preventDefault(); scrollTo('merch'); }}>Архив 1976</a></li>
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

      {/* 1. SCROLL-DRIVEN 120-FRAME CYCLES HERO + 60-FRAME CRYSTAL BURST */}
      <HeroCinemaSection onJumpToAnatomy={() => scrollTo('chronograph')} />

      {/* 2. PHYSICALLY RELIT 1976 → 1996 → 2026 TABLE CHRONOGRAPH */}
      <TimeChronographSection />

      {/* 3. 120FPS SCROLL-DRIVEN BLENDER GLB 360° ANATOMY */}
      <AnatomyGLBSection />

      {/* 4. SCROLL-DRIVEN USES CINEMA (PANCAKES → CLEANING → ECO) */}
      <ScrollUsesCinema />

      {/* 5. 120-FRAME SCROLL-DRIVEN MANTAFLOW FIZZ */}
      <FizzCinemaSection onEnsureSound={ensureSound} />

      {/* 6. ANTI-SLOP OTK INSTRUMENT SPLIT-FLAP CALCULATOR */}
      <TestamentCalculator onOpenModal={(res) => setPassportModal(res)} />

      {/* 7. SCROLL-DRIVEN 4-OBJECT SHOWCASE + ASYMMETRIC POSYLTORG ORDER SHEET */}
      <MerchCollageSection onAddToCart={addToCart} />

      {/* =====================================================================
          8. ANTI-SLOP FOOTER — AUTHENTIC CARDBOARD PACK CARTOUCHE & BOTTOM FLAP
             (ZERO round "↑ НАВЕРХ" AI circle, ZERO serif italics!)
      ====================================================================== */}
      <footer
        style={{
          background: '#EAE1D0',
          color: '#181412',
          paddingBottom: 42,
          overflow: 'hidden',
        }}
      >
        {/* Solid Authentic 3-Color Pack Top Ribbon */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: 12 }}>
          <div style={{ background: '#D6281E' }} />
          <div style={{ background: '#F5C518' }} />
          <div style={{ background: '#E86F1F' }} />
        </div>

        <div className="wrap" style={{ paddingTop: 44 }}>
          {/* Top Row: Direct Bold Rubik Statement + Cardboard Flap Tab (Replaces AI Circle!) */}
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
              <div className="t-mono" style={{ fontSize: 11, color: '#D6281E', marginBottom: 6 }}>
                ОСТАТОК: 0 Г · ДНО ПАЧКИ
              </div>
              <div className="t-display" style={{ fontSize: 'clamp(22px, 2.8vw, 34px)' }}>
                Вы доскроллили до дна.{' '}
                <span className="t-soda-italic" style={{ color: '#D6281E' }}>
                  Первый случай в истории.
                </span>
              </div>
            </div>

            {/* Cardboard Tuck-In Flap Tab */}
            <button
              onClick={() => {
                soundEngine.playFlapSnap();
                scrollTo('top');
              }}
              className="t-display"
              style={{
                background: '#F5C518',
                color: '#181412',
                border: '1.5px solid #181412',
                borderRadius: '10px 10px 0 0',
                padding: '13px 22px',
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.02em',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                transition: 'background 0.18s ease, color 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#D6281E';
                e.currentTarget.style.color = '#FFFFFF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#F5C518';
                e.currentTarget.style.color = '#181412';
              }}
            >
              <span>На верхнюю полку</span>
              <ArrowUp size={15} />
            </button>
          </div>

          {/* Centerpiece: Bold Stretched «Сода пищевая» Logo Inside Authentic Rounded Triple Pack Cartouche */}
          <div
            style={{
              background: '#D6281E',
              padding: 7,
              borderRadius: 22,
              marginBottom: 34,
            }}
          >
            <div
              style={{
                background: '#F5C518',
                padding: 7,
                borderRadius: 16,
              }}
            >
              <div
                style={{
                  position: 'relative',
                  background: '#F4EEE2',
                  border: '2.5px solid #E86F1F',
                  borderRadius: 11,
                  padding: '28px 24px 26px',
                  userSelect: 'none',
                }}
              >
                <div
                  className="t-mono"
                  style={{
                    textAlign: 'center',
                    fontSize: 11,
                    letterSpacing: '0.16em',
                    color: '#5C554C',
                    marginBottom: 18,
                  }}
                >
                  НАТРИЙ ДВУУГЛЕКИСЛЫЙ
                </div>

                <svg
                  viewBox="0 0 1400 410"
                  width="100%"
                  style={{ display: 'block', overflow: 'visible' }}
                  role="img"
                  aria-label="Сода пищевая — ГОСТ 2156-76"
                >
                  <g transform="translate(700 226) rotate(-7.5)">
                    <text
                      x="0"
                      y="22"
                      textAnchor="middle"
                      fontFamily="Rubik, sans-serif"
                      fontWeight="900"
                      fontStyle="italic"
                      fontSize="280"
                      letterSpacing="-14"
                      fill="#181412"
                    >
                      Сода
                    </text>
                    <text
                      x="20"
                      y="128"
                      textAnchor="middle"
                      fontFamily="Rubik, sans-serif"
                      fontWeight="800"
                      fontStyle="italic"
                      fontSize="106"
                      letterSpacing="-3"
                      fill="#181412"
                    >
                      пищевая
                    </text>
                  </g>
                </svg>

                {/* Bottom Cartouche Stamp Row */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginTop: 4,
                    padding: '0 8px',
                  }}
                >
                  <span className="t-mono" style={{ fontSize: 11, color: '#5C554C' }}>
                    РАЗРЫХЛИТЕЛЬ E-500 (ii)
                  </span>
                  <span className="t-tech" style={{ fontSize: 13, fontWeight: 700, color: '#181412', letterSpacing: '0.06em' }}>
                    МАССА НЕТТО 500 Г · ГОСТ 2156-76
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Cell Ruled Side-Panel Specification Colophon + White-Backed Print Barcode */}
          <div className="footer-spec-grid">
            <div className="footer-spec-cell">
              <div className="t-mono" style={{ fontSize: 9.5, color: '#6E665C', marginBottom: 6 }}>
                ИЗГОТОВИТЕЛЬ
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.45 }}>
                АО «Башкирская содовая компания»
                <br />
                г. Стерлитамак, ул. Техническая, 32
              </div>
            </div>

            <div className="footer-spec-cell">
              <div className="t-mono" style={{ fontSize: 9.5, color: '#6E665C', marginBottom: 6 }}>
                УСЛОВИЯ ХРАНЕНИЯ
              </div>
              <div style={{ fontSize: 13, lineHeight: 1.45, color: '#3F3A34' }}>
                Хранить в сухом месте · Передавать по наследству · Срок годности не ограничен
              </div>
            </div>

            <div className="footer-spec-cell">
              <div className="t-mono" style={{ fontSize: 9.5, color: '#6E665C', marginBottom: 6 }}>
                РАЗДЕЛЫ
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
                {[
                  ['chronograph', '1976→2026'],
                  ['anatomy', 'Анатомия'],
                  ['uses', 'Применение'],
                  ['fizz', 'Шипение'],
                  ['calculator', 'Прибор ОТК'],
                  ['merch', 'Архив'],
                ].map(([id, label]) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(id);
                    }}
                    className="t-mono"
                    style={{ fontSize: 11, color: '#181412', textDecoration: 'none' }}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>

            <div className="footer-spec-cell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <button
                onClick={() => {
                  soundEngine.playBarcodeBeep();
                  setScanned(true);
                }}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid rgba(24,20,18,0.22)',
                  padding: '10px 14px 8px',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'center',
                }}
                title="Нажмите для сканирования штрихкода"
              >
                <svg viewBox="0 0 180 34" width="100%" height="30" aria-label="Штрихкод 4 607001 890031">
                  {'101001101101001011011001010101100110100101101011001010101101001101'
                    .split('')
                    .map((bit, i) =>
                      bit === '1' ? (
                        <rect key={i} x={4 + i * 2.6} y={2} width={2} height={26} fill="#181412" />
                      ) : null
                    )}
                </svg>
                <div className="t-mono" style={{ fontSize: 10, color: scanned ? '#D6281E' : '#181412', letterSpacing: '0.14em', marginTop: 2 }}>
                  {scanned ? 'ОРИГИНАЛ БСК · ∞' : '4 607001 890031'}
                </div>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* DRAWER & PASSPORT MODAL */}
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
