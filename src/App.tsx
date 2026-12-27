import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowUp } from 'lucide-react';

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
            <li><a href="#calculator" onClick={(e) => { e.preventDefault(); scrollTo('calculator'); }}>Табло 2063</a></li>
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

      {/* 2. CLEAN CINEMA TIME FLIGHT 1976 → 1996 → 2026 (ZERO DRAFTING STYLE) */}
      <TimeChronographSection />

      {/* 3. 120FPS SCROLL-DRIVEN BLENDER GLB 360° ANATOMY (ZERO NUMBERED PINS) */}
      <AnatomyGLBSection />

      {/* 4. SCROLL-DRIVEN USES CINEMA (PANCAKES → CLEANING → ECO) */}
      <ScrollUsesCinema />

      {/* 5. 120-FRAME SCROLL-DRIVEN MANTAFLOW FIZZ */}
      <FizzCinemaSection onEnsureSound={ensureSound} />

      {/* 6. REDESIGNED SPLIT-FLAP ETERNITY BOARD CALCULATOR */}
      <TestamentCalculator onOpenModal={(res) => setPassportModal(res)} />

      {/* 7. SUNLIT KINFOLK 6-FRAME MERCH COLLAGE */}
      <MerchCollageSection onAddToCart={addToCart} />

      {/* =====================================================================
          8. COMPLETELY REDESIGNED POSTER FOOTER — LIGHT WARM CARDBOARD MONUMENT
      ====================================================================== */}
      <footer
        style={{
          background: '#E8DFD0',
          color: '#171412',
          paddingTop: 72,
          paddingBottom: 40,
          borderTop: '1px solid rgba(23,20,18,0.14)',
          overflow: 'hidden',
        }}
      >
        <div className="wrap">
          {/* Top Editorial Dialogue + Minimal Round Scroll-Up Trigger */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 24,
              flexWrap: 'wrap',
              marginBottom: 42,
            }}
          >
            <div>
              <div className="t-mono" style={{ fontSize: 10.5, letterSpacing: '0.13em', color: '#8C7E6D', marginBottom: 8 }}>
                КОНЕЦ СТРАНИЦЫ · 0 Г ОСТАТКА
              </div>
              <p style={{ fontSize: 'clamp(19px, 2.2vw, 28px)', lineHeight: 1.3, maxWidth: 560, fontWeight: 500 }}>
                Вы доскроллили до дна пачки —{' '}
                <span className="t-serif-italic" style={{ color: '#D4261E', fontSize: '1.14em' }}>
                  первый случай в истории.
                </span>
              </p>
            </div>

            <button
              onClick={() => {
                soundEngine.playCrystalPour();
                scrollTo('top');
              }}
              aria-label="Насыпать ещё раз"
              style={{
                width: 84,
                height: 84,
                borderRadius: '50%',
                border: '1px solid rgba(23,20,18,0.28)',
                background: '#F4EEE2',
                color: '#171412',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                fontFamily: 'var(--font-mono)',
                fontSize: 9.5,
                fontWeight: 600,
                letterSpacing: '0.08em',
                transition: 'all 0.25s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#D4261E';
                e.currentTarget.style.borderColor = '#D4261E';
                e.currentTarget.style.color = '#FFFFFF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#F4EEE2';
                e.currentTarget.style.borderColor = 'rgba(23,20,18,0.28)';
                e.currentTarget.style.color = '#171412';
              }}
            >
              <ArrowUp size={16} />
              <span>НАВЕРХ</span>
            </button>
          </div>

          {/* Authentic Full-Width Stretched Packaging Logo «Сода пищевая» (-14° iconic tilt) */}
          <div
            style={{
              padding: '10px 0 28px',
              width: '100%',
              userSelect: 'none',
            }}
          >
            <svg
              viewBox="0 0 1400 410"
              width="100%"
              style={{ display: 'block', overflow: 'visible' }}
              role="img"
              aria-label="Сода пищевая — ГОСТ 2156-76"
            >
              <g transform="translate(700 205) rotate(-8)">
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fontFamily="Manrope, -apple-system, BlinkMacSystemFont, sans-serif"
                  fontWeight="900"
                  fontStyle="italic"
                  fontSize="275"
                  letterSpacing="-12"
                  fill="#171412"
                >
                  Сода
                </text>
                <text
                  x="22"
                  y="124"
                  textAnchor="middle"
                  fontFamily="Manrope, -apple-system, BlinkMacSystemFont, sans-serif"
                  fontWeight="700"
                  fontStyle="italic"
                  fontSize="112"
                  letterSpacing="-2"
                  fill="#171412"
                >
                  пищевая
                </text>
              </g>
            </svg>
            {/* Subtle Iconic 3-Ink Packaging Hairline Ribbon */}
            <div style={{ display: 'flex', width: '100%', margin: '18px auto 0', height: 4, borderRadius: 99, overflow: 'hidden' }}>
              <span style={{ flex: 2, background: '#D4261E' }} />
              <span style={{ flex: 2, background: '#F5C71A' }} />
              <span style={{ flex: 1, background: '#EB641D' }} />
            </div>
          </div>

          {/* Airy Single-Band Colophon & Minimal Barcode Tap */}
          <div
            style={{
              marginTop: 28,
              paddingTop: 24,
              borderTop: '1px solid rgba(23,20,18,0.14)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 20,
            }}
          >
            <div className="t-mono" style={{ fontSize: 10.5, color: '#5C554C', lineHeight: 1.65 }}>
              <div>АО «Башкирская содовая компания» · Стерлитамак</div>
              <div style={{ color: '#8C7E6D' }}>ГОСТ 2156-76 · Хранить в сухом месте · Передавать по наследству</div>
            </div>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
              {[
                ['chronograph', '1976→2026'],
                ['anatomy', 'Анатомия'],
                ['uses', 'Применение'],
                ['fizz', 'Шипение'],
                ['calculator', 'Табло'],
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
                  style={{
                    fontSize: 11,
                    color: '#171412',
                    textDecoration: 'none',
                    opacity: 0.72,
                  }}
                >
                  {label}
                </a>
              ))}
            </div>

            {/* Minimal Embedded Ink Barcode (no heavy sticker box) */}
            <button
              onClick={() => {
                soundEngine.playBarcodeBeep();
                setScanned(true);
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                textAlign: 'right',
              }}
              title="Нажмите для сканирования штрихкода"
            >
              <svg viewBox="0 0 180 34" width="142" height="28" aria-label="Штрихкод 4 607001 890031">
                {'101001101101001011011001010101100110100101101011001010101101001101'
                  .split('')
                  .map((bit, i) =>
                    bit === '1' ? (
                      <rect key={i} x={4 + i * 2.6} y={2} width={2} height={24} fill="#171412" />
                    ) : null
                  )}
              </svg>
              <div className="t-mono" style={{ fontSize: 9.5, color: scanned ? '#D4261E' : '#6C645A', letterSpacing: '0.14em' }}>
                {scanned ? 'ОРИГИНАЛ БСК · ∞' : '4 607001 890031'}
              </div>
            </button>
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
