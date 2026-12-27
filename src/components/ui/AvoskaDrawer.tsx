import React, { useEffect, useState } from 'react';
import { X, Trash2, ArrowUpRight, Plus, Minus, Check, RotateCcw, Package } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  size?: string;
  qty: number;
  image?: string;
}

export interface QuickPick {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  weightG: number;
  defaultSize?: string;
  image: string;
}

const HOODIE_SIZES = ['S', 'M', 'L', 'XL'] as const;

const QUICK_PICKS: QuickPick[] = [
  {
    id: 'hoodie',
    title: 'Худи ГОСТ 2156-76',
    subtitle: 'Футер 480 г/м² · вышивка',
    price: 7900,
    weightG: 720,
    defaultSize: 'L',
    image: assetUrl('/seq/merch_hoodie_36/frame_0001.webp'),
  },
  {
    id: 'mug',
    title: 'Кружка-мерник',
    subtitle: 'Твёрдый фарфор 350 мл',
    price: 1650,
    weightG: 340,
    image: assetUrl('/seq/merch_mug_36/frame_0001.webp'),
  },
  {
    id: 'tin',
    title: 'Жестяной кейс',
    subtitle: 'Шлифованная сталь · эмаль',
    price: 1976,
    weightG: 290,
    image: assetUrl('/seq/merch_tin_36/frame_0001.webp'),
  },
  {
    id: 'tote',
    title: 'Шоппер «По наследству»',
    subtitle: 'Канвас 420 г/м² · стропы',
    price: 2400,
    weightG: 310,
    image: assetUrl('/seq/merch_tote_36/frame_0001.webp'),
  },
];

interface AvoskaDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onChangeSize: (id: string, newSize: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onQuickAdd: (item: QuickPick) => void;
  onCheckout: () => void;
  onResetCheckout: () => void;
  onJumpToMerch: () => void;
  checkedOut: boolean;
}

export const AvoskaDrawer: React.FC<AvoskaDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onChangeSize,
  onRemove,
  onClear,
  onQuickAdd,
  onCheckout,
  onResetCheckout,
  onJumpToMerch,
  checkedOut,
}) => {
  const [removingIds, setRemovingIds] = useState<Record<string, boolean>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Close gracefully on Escape key & lock background scroll while sheet is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const totalQty = items.reduce((s, i) => s + i.qty, 0);
  const totalGrams = items.reduce((s, i) => {
    const base = QUICK_PICKS.find((q) => i.id.startsWith(q.id))?.weightG ?? 500;
    return s + base * i.qty;
  }, 0);
  const sodaPacksEq = totalGrams / 500;
  const fillPct = Math.min(100, Math.round((sodaPacksEq / 5) * 100));

  const triggerRemove = (id: string) => {
    soundEngine.playFlapSnap();
    setRemovingIds((prev) => ({ ...prev, [id]: true }));
    window.setTimeout(() => {
      onRemove(id);
      setRemovingIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 240);
  };

  const triggerQuickAdd = (pick: QuickPick) => {
    onQuickAdd(pick);
    setJustAddedId(pick.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === pick.id ? null : curr));
    }, 650);
  };

  // Always show items not yet in cart on the bottom shelf (or all 4 when empty)
  const shelfItems = QUICK_PICKS.filter(
    (pick) => items.length === 0 || !items.some((it) => it.id.startsWith(pick.id))
  );

  return (
    <div
      className={`avoska-backdrop ${open ? 'is-open' : ''}`}
      onClick={onClose}
      aria-hidden={!open}
    >
      {/* Floating Kinetic Apple Liquid Glass Sheet + Editorial GOST 2156-76 Heritage */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Авоська БСК"
        className="avoska-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Signature Hairline 3-Color GOST Thread */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: 2.5, flexShrink: 0 }}>
          <div style={{ background: '#D6281E' }} />
          <div style={{ background: '#F5C518' }} />
          <div style={{ background: '#E86F1F' }} />
        </div>

        {/* Header */}
        <div
          style={{
            padding: '20px 24px 16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.10)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div>
            <div
              className="t-mono"
              style={{
                fontSize: 10,
                color: '#F5C518',
                letterSpacing: '0.12em',
                marginBottom: 4,
              }}
            >
              НАКЛАДНАЯ ГОСТ 2156-76 · ПАРТИЯ №50
            </div>
            <div className="t-display" style={{ fontSize: 20, color: '#F4EFE4' }}>
              Авоська БСК
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playToggleClick();
              onClose();
            }}
            aria-label="Закрыть авоську"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              color: '#F4EFE4',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              transition: 'transform 0.18s ease, background 0.18s ease',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Living GOST Weight & Soda-Pack Equivalent Telemetry Gauge */}
        <div
          style={{
            padding: '12px 24px 14px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(255, 255, 255, 0.025)',
          }}
        >
          <div
            className="t-mono"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 10.5,
              letterSpacing: '0.06em',
              marginBottom: 8,
            }}
          >
            <span style={{ color: 'rgba(244, 239, 228, 0.68)' }}>
              {totalQty > 0
                ? `МАССА ${totalGrams.toLocaleString('ru-RU')} Г · ≈ ${sodaPacksEq.toFixed(1).replace('.', ',')} ПАЧКИ СОДЫ`
                : 'АВОСЬКА ПУСТА · 0 ПАЧЕК СОДЫ'}
            </span>

            {items.length > 0 && !checkedOut && (
              <button
                onClick={() => {
                  soundEngine.playFlapSnap();
                  onClear();
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(244, 239, 228, 0.48)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                }}
              >
                Очистить всё
              </button>
            )}
          </div>

          {/* Animated Fill Bar */}
          <div
            style={{
              height: 4,
              borderRadius: 99,
              background: 'rgba(255, 255, 255, 0.10)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${fillPct}%`,
                height: '100%',
                borderRadius: 99,
                background: 'linear-gradient(90deg, #D6281E 0%, #F5C518 65%, #E86F1F 100%)',
                boxShadow: fillPct > 0 ? '0 0 12px rgba(245, 197, 24, 0.55)' : 'none',
                transition: 'width 0.45s cubic-bezier(0.22, 1.15, 0.36, 1)',
              }}
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 24px 24px' }}>
          {checkedOut ? (
            <div
              className="avoska-item-enter"
              style={{
                position: 'relative',
                padding: '28px 24px',
                borderRadius: 20,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(245, 197, 24, 0.36)',
                overflow: 'hidden',
              }}
            >
              {/* Animated Slammed OTK Rubber Stamp */}
              <div
                className="avoska-stamp-slam t-mono"
                style={{
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '8px 16px',
                  border: '2px solid #D6281E',
                  borderRadius: 8,
                  color: '#FF5A4E',
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  marginBottom: 18,
                  boxShadow: 'inset 0 0 12px rgba(214, 40, 30, 0.22)',
                }}
              >
                <span>ОТК БСК · ОДОБРЕНО</span>
                <span style={{ fontSize: 9, opacity: 0.8, marginTop: 2 }}>ТАЛОН № 2156-76</span>
              </div>

              <h3 className="t-display" style={{ fontSize: 20, marginBottom: 10, color: '#F4EFE4' }}>
                Заказ зафиксирован
              </h3>
              <p style={{ fontSize: 13.5, lineHeight: 1.6, color: 'rgba(244, 239, 228, 0.74)', marginBottom: 18 }}>
                {totalQty} поз. на сумму <strong style={{ color: '#F5C518' }}>{total.toLocaleString('ru-RU')} ₽</strong>{' '}
                (вес {totalGrams.toLocaleString('ru-RU')} г — как {sodaPacksEq.toFixed(1).replace('.', ',')} пачки соды).
                Это демонстрационный промо-сайт, но накладная сохранена в сессии.
              </p>

              <button
                onClick={() => {
                  soundEngine.playToggleClick();
                  onResetCheckout();
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 16px',
                  borderRadius: 10,
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: '#F4EFE4',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                <RotateCcw size={13} />
                <span>Собрать новую авоську</span>
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {/* SECTION A: Active Cart Items w/ Explicit − 1 +, Size Switcher & Удалить */}
              {items.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div
                    className="t-mono"
                    style={{ fontSize: 10, color: 'rgba(244, 239, 228, 0.46)', letterSpacing: '0.1em' }}
                  >
                    В АВОСЬКЕ ({totalQty})
                  </div>

                  {items.map((item, idx) => {
                    const isHoodie = item.id.startsWith('hoodie');
                    const isRemoving = Boolean(removingIds[item.id]);
                    const fallbackImg =
                      QUICK_PICKS.find((q) => item.id.startsWith(q.id))?.image ?? QUICK_PICKS[0].image;

                    return (
                      <div
                        key={item.id}
                        className={`avoska-card avoska-item-enter ${isRemoving ? 'is-removing' : ''}`}
                        style={{
                          animationDelay: `${Math.min(idx, 5) * 45}ms`,
                          padding: 13,
                          borderRadius: 18,
                          background: 'rgba(255, 255, 255, 0.048)',
                          border: '1px solid rgba(255, 255, 255, 0.11)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 12,
                        }}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: '68px minmax(0, 1fr)', gap: 13, alignItems: 'center' }}>
                          <img
                            src={item.image || fallbackImg}
                            alt={item.title}
                            style={{
                              width: 68,
                              height: 68,
                              objectFit: 'cover',
                              borderRadius: 12,
                              background: '#080807',
                              border: '1px solid rgba(255, 255, 255, 0.10)',
                            }}
                          />

                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 14, fontWeight: 600, color: '#F4EFE4', lineHeight: 1.25 }}>
                              {item.title}
                            </div>

                            <div className="t-wide" style={{ fontSize: 15, color: '#F5C518', marginTop: 5 }}>
                              {(item.price * item.qty).toLocaleString('ru-RU')} ₽
                            </div>

                            {/* Inline Size Picker for Hoodie right inside Avoska! */}
                            {isHoodie && (
                              <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                                {HOODIE_SIZES.map((sz) => {
                                  const active = (item.size || 'L') === sz;
                                  return (
                                    <button
                                      key={sz}
                                      onClick={() => {
                                        soundEngine.playToggleClick();
                                        onChangeSize(item.id, sz);
                                      }}
                                      className="t-mono"
                                      style={{
                                        width: 28,
                                        height: 24,
                                        borderRadius: 6,
                                        border: active
                                          ? '1px solid #F5C518'
                                          : '1px solid rgba(255, 255, 255, 0.14)',
                                        background: active ? '#F5C518' : 'rgba(255, 255, 255, 0.04)',
                                        color: active ? '#11100F' : 'rgba(244, 239, 228, 0.72)',
                                        fontSize: 10.5,
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                      }}
                                    >
                                      {sz}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Clear Tactile Bottom Action Row: [ −  1  + ]  and  [ Удалить ] */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingTop: 10,
                            borderTop: '1px solid rgba(255, 255, 255, 0.07)',
                          }}
                        >
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: 3,
                              borderRadius: 10,
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.14)',
                            }}
                          >
                            <button
                              onClick={() => {
                                if (item.qty <= 1) {
                                  triggerRemove(item.id);
                                } else {
                                  soundEngine.playToggleClick();
                                  onUpdateQty(item.id, -1);
                                }
                              }}
                              aria-label="Убрать 1 штуку"
                              style={{
                                width: 28,
                                height: 26,
                                borderRadius: 7,
                                border: 'none',
                                background: 'rgba(255, 255, 255, 0.06)',
                                color: '#F4EFE4',
                                display: 'grid',
                                placeItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Minus size={13} />
                            </button>
                            <span
                              className="t-mono"
                              style={{ minWidth: 28, textAlign: 'center', fontSize: 12.5, color: '#F4EFE4' }}
                            >
                              {item.qty}
                            </span>
                            <button
                              onClick={() => {
                                soundEngine.playToggleClick();
                                onUpdateQty(item.id, 1);
                              }}
                              aria-label="Добавить 1 штуку"
                              style={{
                                width: 28,
                                height: 26,
                                borderRadius: 7,
                                border: 'none',
                                background: 'rgba(255, 255, 255, 0.12)',
                                color: '#F5C518',
                                display: 'grid',
                                placeItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <button
                            onClick={() => triggerRemove(item.id)}
                            className="avoska-del-btn"
                          >
                            <Trash2 size={12} />
                            <span>Удалить</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* SECTION B: Always-Accessible Quick-Add Shelf («Добавить из Архива 1976») */}
              {shelfItems.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div
                    className="t-mono"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                      fontSize: 10,
                      color: 'rgba(244, 239, 228, 0.52)',
                      letterSpacing: '0.1em',
                    }}
                  >
                    <Package size={12} color="#F5C518" />
                    <span>{items.length === 0 ? 'ДОБАВИТЬ ИЗ АРХИВА 1976' : 'ДОБАВИТЬ ЕЩЁ В АВОСЬКУ'}</span>
                  </div>

                  {shelfItems.map((pick, idx) => {
                    const added = justAddedId === pick.id;
                    return (
                      <div
                        key={pick.id}
                        className="avoska-card avoska-item-enter"
                        style={{
                          animationDelay: `${(idx + 1) * 45}ms`,
                          display: 'grid',
                          gridTemplateColumns: '56px minmax(0, 1fr) auto',
                          gap: 12,
                          alignItems: 'center',
                          padding: 10,
                          borderRadius: 16,
                          background: 'rgba(255, 255, 255, 0.038)',
                          border: '1px solid rgba(255, 255, 255, 0.09)',
                        }}
                      >
                        <img
                          src={pick.image}
                          alt={pick.title}
                          style={{
                            width: 56,
                            height: 56,
                            objectFit: 'cover',
                            borderRadius: 10,
                            background: '#080807',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: '#F4EFE4', lineHeight: 1.25 }}>
                            {pick.title}
                          </div>
                          <div style={{ fontSize: 11, color: 'rgba(244, 239, 228, 0.48)', marginTop: 2 }}>
                            {pick.subtitle}
                          </div>
                          <div className="t-wide" style={{ fontSize: 12.5, color: '#F5C518', marginTop: 4 }}>
                            {pick.price.toLocaleString('ru-RU')} ₽
                          </div>
                        </div>
                        <button
                          onClick={() => triggerQuickAdd(pick)}
                          className="avoska-add-btn"
                          style={
                            added
                              ? { background: '#F5C518', borderColor: '#F5C518', color: '#11100F' }
                              : undefined
                          }
                        >
                          {added ? <Check size={13} /> : <Plus size={13} />}
                          <span>{added ? 'В чеке' : 'Добавить'}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                onClick={() => {
                  soundEngine.playToggleClick();
                  onClose();
                  onJumpToMerch();
                }}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 12,
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  color: 'rgba(244, 239, 228, 0.84)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: 'pointer',
                }}
              >
                <span>Покрутить лоты в 3D-шоуруме</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Footer Checkout Strip */}
        <div
          style={{
            padding: '18px 24px 22px',
            borderTop: '1px solid rgba(255, 255, 255, 0.10)',
            background: 'rgba(7, 7, 6, 0.62)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
            <span className="t-mono" style={{ fontSize: 10.5, color: 'rgba(244, 239, 228, 0.55)', letterSpacing: '0.08em' }}>
              ИТОГО ПО НАКЛАДНОЙ
            </span>
            <span className="t-wide" style={{ fontSize: 24, color: '#F4EFE4' }}>
              {total.toLocaleString('ru-RU')} ₽
            </span>
          </div>

          <button
            disabled={items.length === 0 || checkedOut}
            onClick={() => {
              soundEngine.playBarcodeBeep();
              window.setTimeout(() => soundEngine.playCardboardThump(), 120);
              onCheckout();
            }}
            className="btn btn-red"
            style={{
              width: '100%',
              borderRadius: 12,
              padding: '15px 20px',
              opacity: items.length === 0 || checkedOut ? 0.36 : 1,
              cursor: items.length === 0 || checkedOut ? 'not-allowed' : 'pointer',
            }}
          >
            <span>{checkedOut ? 'Одобрено ОТК · Талон №2156-76' : 'Оформить предзаказ по ГОСТ'}</span>
            {!checkedOut && <ArrowUpRight size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
};
