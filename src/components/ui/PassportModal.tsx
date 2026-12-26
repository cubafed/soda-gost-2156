import React, { useState } from 'react';
import { Download, Check, Copy, X } from 'lucide-react';
import { downloadPassportStoryPNG, PassportResult } from '../../utils/passportCanvas';
import { soundEngine } from '../../utils/soundEngine';

interface PassportModalProps {
  result: PassportResult | null;
  onClose: () => void;
}

export const PassportModal: React.FC<PassportModalProps> = ({ result, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!result) return null;

  const handleCopy = () => {
    const shareText = `Моя пачка «Соды пищевой» (ГОСТ 2156-76) закончится в ${result.endYear} году. Статус: «${result.statusTitle}». Наследник: ${result.heirLine}.`;
    navigator.clipboard?.writeText(shareText).catch(() => {});
    soundEngine.playToggleClick();
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(12, 12, 11, 0.78)',
        backdropFilter: 'blur(12px)',
        zIndex: 600,
        display: 'grid',
        placeItems: 'center',
        padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="fade-in-up"
        style={{
          width: '100%',
          maxWidth: 540,
          background: '#F4F1EA',
          color: '#11100F',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Surgical Triple-Line Brand Accent Strip at top */}
        <div style={{ height: 4, background: '#D92B24' }} />
        <div style={{ height: 4, background: '#F7C916' }} />
        <div style={{ height: 2, background: '#F06418' }} />

        <div style={{ padding: '36px 36px 32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
            <span className="t-kicker">ПАСПОРТ ДОЛГОЖИТЕЛЬСТВА {result.serialCode}</span>
            <button
              onClick={onClose}
              aria-label="Закрыть"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: '#11100F',
                padding: 4,
              }}
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ paddingBottom: 24, borderBottom: '1px solid rgba(17,16,15,0.14)', marginBottom: 24 }}>
            <div className="t-kicker" style={{ color: '#D92B24', marginBottom: 6 }}>
              ОРИЕНТИРОВОЧНЫЙ ГОД ИСЧЕРПАНИЯ
            </div>
            <div
              className="t-display"
              style={{
                fontSize: 'clamp(48px, 8vw, 76px)',
                fontWeight: 800,
                lineHeight: 0.96,
                letterSpacing: '-0.03em',
                color: '#11100F',
              }}
            >
              {result.endYear}
            </div>
          </div>

          <div style={{ marginBottom: 26 }}>
            <div className="t-kicker" style={{ marginBottom: 6 }}>
              КАТЕГОРИЯ РЕЛИКВИИ
            </div>
            <div style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.35 }}>
              «{result.statusTitle}»
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 20,
              padding: '18px 0',
              borderTop: '1px solid rgba(17,16,15,0.12)',
              borderBottom: '1px solid rgba(17,16,15,0.12)',
              marginBottom: 28,
            }}
          >
            <div>
              <div className="t-kicker" style={{ marginBottom: 4 }}>
                НАСЛЕДНИК
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 500 }}>{result.heirLine}</div>
            </div>
            <div>
              <div className="t-kicker" style={{ marginBottom: 4 }}>
                ЗАПАС / ПАТИНА
              </div>
              <div className="t-mono" style={{ fontSize: 13.5 }}>
                +{result.yearsLeft} ЛЕТ · {result.wearPercent}%
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              className="btn btn-dark"
              style={{ flex: 1 }}
              onClick={() => {
                soundEngine.playFlapSnap();
                downloadPassportStoryPNG(result);
              }}
            >
              <Download size={14} />
              Скачать Stories PNG
            </button>
            <button className="btn btn-outline" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Скопировано' : 'Копировать'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
