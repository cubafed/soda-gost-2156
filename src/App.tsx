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
import { LiquidGlassSheen } from './components/ui/LiquidGlassSheen';
import { PassportResult } from './utils/passportCanvas';
import { soundEngine } from './utils/soundEngine';

const NAV_ITEMS = [
  { id: 'chronograph', label: '1976→2026' },
  { id: 'anatomy', label: 'Анатомия 360°' },
  { id: 'uses', label: 'Применение' },
  { id: 'fizz', label: 'Шипение' },
  { id: 'calculator', label: 'Прибор ОТК' },
  { id: 'merch', label: 'Архив 1976' },
] as const;

export default function App() {
  const navRef = useRef<HTMLElement>(null);
  const navTrackRef = useRef<HTMLUListElement>(null);
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [activeNav, setActiveNav] = useState<string>('');
  const [navDark, setNavDark] = useState<boolean>(true);
  const [navPointer, setNavPointer] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.25 });
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  // Press-Hold & Drag Presentation Scrubber on the Apple Liquid Glass Pill!
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubPct, setScrubPct] = useState(0);
  const scrubRef = useRef({ down: false, dragged: false, startX: 0 });
  const suppressClickRef = useRef(false);

  const [soundOn, setSoundOn] = useState(false);
  const [passportModal, setPassportModal] = useState<PassportResult | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const [scanned, setScanned] = useState(false);

  // Sync sliding Apple Liquid Glass active pill indicator geometry (when not manually scrubbing)
  useEffect(() => {
    if (isScrubbing) return;
    const updateIndicator = () => {
      if (!activeNav) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const el = navLinkRefs.current[activeNav];
      if (!el) return;
      setIndicator({
        left: el.offsetLeft,
        width: el.offsetWidth,
        visible: true,
      });
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeNav, isScrubbing]);

  // Apple iOS 26 Hold-and-Drag Scrub Handlers: press & slide left/right along nav bar to scrub entire presentation!
  const scrubToClientX = (clientX: number) => {
    const track = navTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const pillW = Math.max(indicator.width || 110, 96);
    const maxOffset = Math.max(1, rect.width - pillW);
    const relX = Math.max(0, Math.min(1, (clientX - rect.left - pillW * 0.5) / maxOffset));

    // Move magnifying Liquid Glass droplet 1:1 with pointer
    setIndicator({
      left: relX * maxOffset,
      width: pillW,
      visible: true,
    });
    setScrubPct(Math.round(relX * 100));

    // Smoothly scrub entire document scroll position 0% -> 100%
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: relX * maxScroll, behavior: 'auto' });
  };

  const onTrackPointerDown = (e: React.PointerEvent<HTMLUListElement>) => {
    scrubRef.current = { down: true, dragged: false, startX: e.clientX };
  };

  const onTrackPointerMove = (e: React.PointerEvent<HTMLUListElement>) => {
    if (!scrubRef.current.down) return;
    if (!scrubRef.current.dragged && Math.abs(e.clientX - scrubRef.current.startX) > 6) {
      scrubRef.current.dragged = true;
      suppressClickRef.current = true;
      setIsScrubbing(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore if pointer already ended
      }
      soundEngine.playToggleClick();
    }
    if (scrubRef.current.dragged) {
      scrubToClientX(e.clientX);
    }
  };

  const onTrackPointerUp = (e: React.PointerEvent<HTMLUListElement>) => {
    if (!scrubRef.current.down) return;
    const wasDragged = scrubRef.current.dragged;
    scrubRef.current.down = false;
    scrubRef.current.dragged = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    if (wasDragged) {
      setIsScrubbing(false);
      soundEngine.playToggleClick();
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }
  };

  // Instant native scroll theme sync + active section tracker for Liquid Glass pill
  useEffect(() => {
    const syncNav = () => {
      if (!navRef.current) return;
      const darkSections = document.querySelectorAll<HTMLElement>('[data-surface="dark"]');
      const probeY = 38;
      let onDark = false;
      darkSections.forEach((sec) => {
        const r = sec.getBoundingClientRect();
        if (r.top <= probeY && r.bottom >= probeY) onDark = true;
      });
      navRef.current.classList.toggle('nav-dark', onDark);
      setNavDark((prev) => (prev === onDark ? prev : onDark));

      // Update active nav pill smoothly as user scrolls through chapters
      const midY = window.innerHeight * 0.35;
      let current = '';
      for (const item of NAV_ITEMS) {
        const sec = document.getElementById(item.id);
        if (!sec) continue;
        const r = sec.getBoundingClientRect();
        if (r.top <= midY && r.bottom >= 80) {
          current = item.id;
        }
      }
      setActiveNav(current);
    };
    syncNav();
    window.addEventListener('scroll', syncNav, { passive: true });
    window.addEventListener('resize', syncNav, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncNav);
      window.removeEventListener('resize', syncNav);
    };
  }, []);

  const handleNavPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = navRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setNavPointer({ x: nx, y: ny });
  };

  const scrollTo = (id: string) => {
    if (id !== 'top') {
      setActiveNav(id);
      soundEngine.playToggleClick();
    } else {
      setActiveNav('');
    }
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

  const changeCartItemSize = (id: string, newSize: string) => {
    setCartItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (!target || target.size === newSize) return prev;
      const baseId = id.replace(/-(S|M|L|XL)$/, '');
      const nextKey = `${baseId}-${newSize}`;
      const existing = prev.find((i) => i.id === nextKey && i.id !== id);
      if (existing) {
        return prev
          .map((i) => (i.id === nextKey ? { ...i, qty: i.qty + target.qty } : i))
          .filter((i) => i.id !== id);
      }
      return prev.map((i) => (i.id === id ? { ...i, id: nextKey, size: newSize } : i));
    });
  };

  const cartQty = cartItems.reduce((s, i) => s + i.qty, 0);

  return (
    <div id="top">
      {/* 3D Cardboard Flap Opening Preloader */}
      <PackOpeningPreloader />

      {/* =====================================================================
          FULL-WIDTH EDGE-TO-EDGE 120 FPS GPU APPLE iOS 26 LIQUID GLASS HEADER
      ====================================================================== */}
      <header ref={navRef} className="site-nav nav-dark" onMouseMove={handleNavPointerMove}>
        <LiquidGlassSheen
          pointerX={navPointer.x}
          pointerY={navPointer.y}
          active={isScrubbing}
          dark={navDark}
          radius={0}
        />
        <div className="site-nav-inner">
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

          <nav style={{ position: 'relative' }}>
            <ul
              ref={navTrackRef}
              className={`site-nav-links ${isScrubbing ? 'is-scrubbing' : ''}`}
              onPointerDown={onTrackPointerDown}
              onPointerMove={onTrackPointerMove}
              onPointerUp={onTrackPointerUp}
              onPointerCancel={onTrackPointerUp}
            >
              <span
                className={`nav-liquid-indicator ${isScrubbing ? 'is-scrubbing' : ''}`}
                aria-hidden="true"
                style={{
                  transform: `translateX(${indicator.left}px) scale(${isScrubbing ? 1.14 : 1})`,
                  width: `${indicator.width}px`,
                  opacity: indicator.visible ? 1 : 0,
                }}
              />
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    ref={(el) => {
                      navLinkRefs.current[item.id] = el;
                    }}
                    href={`#${item.id}`}
                    draggable={false}
                    className={activeNav === item.id ? 'is-active' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      if (suppressClickRef.current) return;
                      scrollTo(item.id);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            {/* Floating Liquid Glass Scrubbing Readout Tooltip when Hold-Dragging! */}
            {isScrubbing && (
              <div
                className="liquid-glass-pill t-mono"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 10px)',
                  left: `${indicator.left + indicator.width * 0.5}px`,
                  transform: 'translateX(-50%)',
                  padding: '5px 12px',
                  fontSize: 10,
                  letterSpacing: '0.1em',
                  color: '#F5C518',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                СКРОЛЛ ПРЕЗЕНТАЦИИ · {scrubPct}%
              </div>
            )}
          </nav>

          <div className="site-nav-tools">
            <button
              className={`nav-tool-btn ${soundOn ? 'is-pressed' : ''}`}
              onClick={toggleSound}
              aria-label={soundOn ? 'Выключить звук' : 'Включить звук'}
            >
              {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span className="sound-label-desktop">{soundOn ? 'Звук вкл' : 'Звук выкл'}</span>
            </button>
            <button
              className={`nav-tool-btn ${cartOpen ? 'is-pressed' : ''}`}
              onClick={() => {
                soundEngine.playToggleClick();
                setCartOpen(true);
              }}
            >
              <span>Авоська ({cartQty})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Apple iOS 26 Liquid Glass Bottom Chapter Dock (<= 1024px, hidden when Avoska is open!) */}
      {!cartOpen && (
        <nav className="mobile-glass-dock hide-scrollbar" aria-label="Разделы сайта">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`mobile-dock-item ${activeNav === item.id ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(item.id);
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}

      <div className={`site-stage ${cartOpen ? 'is-sheet-open' : ''}`}>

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

      {/* 7. SCROLL-DRIVEN 4-OBJECT SHOWCASE + DARK 3D BLENDER SHOWROOM */}
      <MerchCollageSection onAddToCart={addToCart} />

      {/* =====================================================================
          8. MONUMENTAL BORDERLESS DARK FOOTER (SEAMLESS FROM SHOWROOM)
             Zero heavy cartouche frame, zero 4-cell table, pure wide «Сода пищевая»
      ====================================================================== */}
      <footer
        data-surface="dark"
        className="site-footer-mobile-pad"
        style={{
          background: '#0C0B0A',
          color: '#F4EFE4',
          paddingBottom: 42,
        }}
      >
        {/* Razor-thin 3-color pack thread */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: 3 }}>
          <div style={{ background: '#D6281E' }} />
          <div style={{ background: '#F5C518' }} />
          <div style={{ background: '#E86F1F' }} />
        </div>

        <div className="wrap" style={{ paddingTop: 52 }}>
          {/* Clean Top Statement Row (Zero boxed tabs or AI circles) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 24,
              flexWrap: 'wrap',
              marginBottom: 24,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
              <span className="t-mono" style={{ fontSize: 11, color: 'rgba(244,239,228,0.58)', letterSpacing: '0.09em' }}>
                ОСТАТОК 0 Г
              </span>
              <span style={{ fontSize: 15, color: 'rgba(244,239,228,0.82)' }}>
                Вы доскроллили до дна.{' '}
                <span style={{ color: '#F5C518' }}>Первый случай в истории.</span>
              </span>
            </div>

            <button
              onClick={() => {
                soundEngine.playFlapSnap();
                scrollTo('top');
              }}
              className="t-mono"
              style={{
                background: 'none',
                border: 'none',
                color: '#F4EFE4',
                fontSize: 11,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 0',
                opacity: 0.78,
                transition: 'opacity 0.18s ease, color 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.color = '#F5C518';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = '0.78';
                e.currentTarget.style.color = '#F4EFE4';
              }}
            >
              <span>Наверх</span>
              <ArrowUp size={14} />
            </button>
          </div>

          {/* Centerpiece: Monumental Edge-to-Edge Stretched Wide «Сода пищевая» (Zero Frame!) */}
          <div style={{ padding: '18px 0 34px', userSelect: 'none' }}>
            <svg
              viewBox="0 0 1440 420"
              width="100%"
              style={{ display: 'block', overflow: 'visible' }}
              role="img"
              aria-label="Сода пищевая — ГОСТ 2156-76"
            >
              <g transform="translate(720 228) rotate(-6.5) skewX(-6)">
                <text
                  x="0"
                  y="20"
                  textAnchor="middle"
                  style={{
                    fontFamily: "'Unbounded', sans-serif",
                    fontWeight: 800,
                  }}
                  fontSize="260"
                  letterSpacing="-10"
                  fill="#F4EFE4"
                >
                  Сода
                </text>
                <text
                  x="22"
                  y="132"
                  textAnchor="middle"
                  style={{
                    fontFamily: "'Unbounded', sans-serif",
                    fontWeight: 700,
                  }}
                  fontSize="94"
                  letterSpacing="-2"
                  fill="#F5C518"
                >
                  пищевая
                </text>
              </g>
            </svg>
          </div>

          {/* Single Clean Bottom Hairline Row (Zero 4-Cell Table!) */}
          <div
            style={{
              borderTop: '1px solid rgba(244,239,228,0.12)',
              paddingTop: 26,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 24,
            }}
          >
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: '#F4EFE4', marginBottom: 4 }}>
                АО «Башкирская содовая компания» · Стерлитамак
              </div>
              <div className="t-mono" style={{ fontSize: 10.5, color: 'rgba(244,239,228,0.48)', letterSpacing: '0.06em' }}>
                ГОСТ 2156-76 · ХРАНИТЬ В СУХОМ МЕСТЕ · ПЕРЕДАВАТЬ ПО НАСЛЕДСТВУ
              </div>
            </div>

            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap' }}>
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
                  style={{
                    fontSize: 10.5,
                    letterSpacing: '0.06em',
                    color: 'rgba(244,239,228,0.6)',
                    textDecoration: 'none',
                  }}
                >
                  {label}
                </a>
              ))}
            </div>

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
              <svg viewBox="0 0 180 28" width="146" height="24" aria-label="Штрихкод 4 607001 890031">
                {'101001101101001011011001010101100110100101101011001010101101001101'
                  .split('')
                  .map((bit, i) =>
                    bit === '1' ? (
                      <rect key={i} x={4 + i * 2.6} y={1} width={2} height={24} fill="#F4EFE4" opacity="0.88" />
                    ) : null
                  )}
              </svg>
              <div
                className="t-mono"
                style={{
                  fontSize: 9.5,
                  color: scanned ? '#F5C518' : 'rgba(244,239,228,0.52)',
                  letterSpacing: '0.16em',
                  marginTop: 2,
                  textAlign: 'center',
                }}
              >
                {scanned ? 'ОРИГИНАЛ БСК · ∞' : '4 607001 890031'}
              </div>
            </button>
          </div>
        </div>
      </footer>
      </div>

      {/* KINETIC LIQUID GLASS AVOSKA SHEET & PASSPORT MODAL */}
      <AvoskaDrawer
        open={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(id, delta) =>
          setCartItems((prev) =>
            prev
              .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
              .filter((i) => i.qty > 0)
          )
        }
        onChangeSize={changeCartItemSize}
        onRemove={(id) => setCartItems((prev) => prev.filter((i) => i.id !== id))}
        onClear={() => {
          setCartItems([]);
          setCheckedOut(false);
        }}
        onQuickAdd={(pick) =>
          addToCart({
            id: pick.id,
            title: pick.title,
            price: pick.price,
            size: pick.defaultSize,
            image: pick.image,
          })
        }
        onCheckout={() => setCheckedOut(true)}
        onResetCheckout={() => {
          setCartItems([]);
          setCheckedOut(false);
        }}
        onJumpToMerch={() => scrollTo('merch')}
        checkedOut={checkedOut}
      />

      {passportModal && <PassportModal result={passportModal} onClose={() => setPassportModal(null)} />}
    </div>
  );
}
