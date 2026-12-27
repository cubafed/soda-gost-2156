import React from 'react';
import { X, Trash2, ArrowUpRight, Plus } from 'lucide-react';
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

interface QuickPick {
  id: string;
  title: string;
  price: number;
  image: string;
}

const QUICK_PICKS: QuickPick[] = [
  {
    id: 'tin',
    title: 'Жестяной кейс «Вечный саркофаг»',
    price: 1976,
    image: assetUrl('/images/showcase/tin_2_open.jpg'),
  },
  {
    id: 'mug',
    title: 'Кружка-мерник «1 ч.л. без горки»',
    price: 1650,
    image: assetUrl('/images/showcase/mug_1_hero.jpg'),
  },
];

interface AvoskaDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onQuickAdd: (item: QuickPick) => void;
  onCheckout: () => void;
  onJumpToMerch: () => void;
  checkedOut: boolean;
}

export const AvoskaDrawer: React.FC<AvoskaDrawerProps> = ({
  open,
  items,
  onClose,
  onRemove,
  onQuickAdd,
  onCheckout,
  onJumpToMerch,
  checkedOut,
}) => {
  if (!open) return null;
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 10, 9, 0.72)',
        backdropFilter: 'blur(6px)',
        zIndex: 500,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Авоська БСК"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 440,
          background: '#F4EFE6',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          color: '#11100F',
          borderLeft: '2px solid #11100F',
        }}
      >
        {/* Signature Pack Triple Stripe */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ height: 6, background: '#D92B24' }} />
          <div style={{ height: 6, background: '#F7C916' }} />
          <div style={{ height: 2, background: '#F06418' }} />
        </div>

        <div
          style={{
            padding: '20px 26px',
            borderBottom: '1px dashed rgba(17,16,15,0.28)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div className="t-mono" style={{ fontSize: 10, color: '#D92B24', fontWeight: 700, letterSpacing: '0.1em' }}>
              НАКЛАДНАЯ ГОСТ № 2156-76
            </div>
            <div className="t-display" style={{ fontSize: 18, fontWeight: 900, marginTop: 2 }}>
              Авоська БСК
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            style={{
              background: '#11100F',
              color: '#F7C916',
              border: 'none',
              width: 34,
              height: 34,
              cursor: 'pointer',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '24px 26px' }}>
          {checkedOut ? (
            <div
              style={{
                border: '2px solid #D92B24',
                background: '#FAF7F0',
                padding: 24,
                marginTop: 8,
              }}
            >
              <div className="t-mono" style={{ fontSize: 11, color: '#D92B24', fontWeight: 700, marginBottom: 10 }}>
                ОДОБРЕНО ГОСТ 2156-76
              </div>
              <h3 className="t-display" style={{ fontSize: 20, fontWeight: 900, marginBottom: 10 }}>
                Тираж зарезервирован
              </h3>
              <p style={{ fontSize: 14, color: '#5A554E', lineHeight: 1.6 }}>
                Вещи из капсулы «БСК Архив 1976» отложены для вас. Срок годности предзаказа, как и у
                самой пачки, не ограничен.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div>
              <div className="t-mono" style={{ fontSize: 11, color: '#D92B24', fontWeight: 700, marginBottom: 8 }}>
                В НАКЛАДНОЙ ПОКА 0 ПОЗИЦИЙ (0 Г)
              </div>
              <p style={{ fontSize: 14, color: '#4E4A44', lineHeight: 1.55, marginBottom: 22 }}>
                Добавьте вещи из капсулы «БСК Архив 1976» прямо здесь или перейдите к полной витрине:
              </p>

              {/* Quick Archive Picks so empty drawer never feels barren */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
                {QUICK_PICKS.map((pick) => (
                  <div
                    key={pick.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 10,
                      background: '#FAF7F0',
                      border: '1px solid rgba(17,16,15,0.14)',
                    }}
                  >
                    <img
                      src={pick.image}
                      alt={pick.title}
                      style={{ width: 56, height: 56, objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{pick.title}</div>
                      <div className="t-mono" style={{ fontSize: 11, color: '#D92B24', fontWeight: 700, marginTop: 4 }}>
                        {pick.price.toLocaleString('ru-RU')} ₽
                      </div>
                    </div>
                    <button
                      onClick={() => onQuickAdd(pick)}
                      style={{
                        background: '#11100F',
                        color: '#F7C916',
                        border: 'none',
                        padding: '8px 10px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10.5,
                        fontWeight: 700,
                      }}
                    >
                      <Plus size={12} />
                      В чек
                    </button>
                  </div>
                ))}
              </div>

              <button
                className="btn btn-outline"
                style={{ width: '100%' }}
                onClick={() => {
                  soundEngine.playToggleClick();
                  onClose();
                  onJumpToMerch();
                }}
              >
                Открыть всю витрину «Архив 1976»
                <ArrowUpRight size={14} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '14px 0',
                    borderBottom: '1px dashed rgba(17,16,15,0.25)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: 48, height: 48, objectFit: 'cover', border: '1px solid rgba(17,16,15,0.12)' }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{item.title}</div>
                    <div className="t-mono" style={{ fontSize: 11, color: '#6B665F', marginTop: 4 }}>
                      {item.size ? `РАЗМЕР ${item.size} · ` : ''}
                      {item.qty} ШТ. × {item.price.toLocaleString('ru-RU')} ₽
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      soundEngine.playToggleClick();
                      onRemove(item.id);
                    }}
                    aria-label="Удалить"
                    style={{
                      background: 'none',
                      border: '1px solid rgba(17,16,15,0.2)',
                      color: '#11100F',
                      cursor: 'pointer',
                      padding: 7,
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Receipt Footer */}
        <div
          style={{
            padding: '20px 26px 24px',
            borderTop: '1px dashed rgba(17,16,15,0.32)',
            background: '#EAE3D5',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 14,
            }}
          >
            <span className="t-mono" style={{ fontSize: 11, fontWeight: 700 }}>
              ИТОГО ПО НАКЛАДНОЙ:
            </span>
            <span className="t-wide" style={{ fontSize: 22, fontWeight: 900, color: '#D92B24' }}>
              {total.toLocaleString('ru-RU')} ₽
            </span>
          </div>
          <button
            className="btn btn-dark"
            style={{
              width: '100%',
              background: items.length === 0 ? '#9E978E' : '#D92B24',
              borderColor: items.length === 0 ? '#9E978E' : '#D92B24',
              color: '#FFFFFF',
            }}
            disabled={items.length === 0}
            onClick={() => {
              soundEngine.playRubberStamp();
              onCheckout();
            }}
          >
            Оформить предзаказ по ГОСТ
          </button>
        </div>
      </div>
    </div>
  );
};
