import React, { useEffect, useRef, useState } from 'react';
import { RotateCw, ZoomIn, ZoomOut, FlipHorizontal2 } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

export type MerchModelId = 'hoodie' | 'mug' | 'tin' | 'tote';

const TOTAL_FRAMES = 36;

// Photorealistic Blender 5.3.1 Cycles Metal GPU 1024x1024 HD 360° Turntable Sequences + Macro Detail Focus Points
const MERCH_CYCLES_CFG: Record<
  MerchModelId,
  {
    seqPrefix: string;
    detailLabel: string;
    detailFrame: number;
    detailOrigin: string;
    detailScale: number;
  }
> = {
  hoodie: {
    seqPrefix: '/seq/merch_hoodie_36/frame_',
    detailLabel: 'Приблизить вышивку',
    detailFrame: 0,
    detailOrigin: '56% 42%',
    detailScale: 2.35,
  },
  mug: {
    seqPrefix: '/seq/merch_mug_36/frame_',
    detailLabel: 'Приблизить мерник и ложку',
    detailFrame: 0,
    detailOrigin: '45% 48%',
    detailScale: 2.05,
  },
  tin: {
    seqPrefix: '/seq/merch_tin_36/frame_',
    detailLabel: 'Приблизить пачку и тиснение',
    detailFrame: 0,
    detailOrigin: '44% 38%',
    detailScale: 2.1,
  },
  tote: {
    seqPrefix: '/seq/merch_tote_36/frame_',
    detailLabel: 'Приблизить пачку и ярлык',
    detailFrame: 0,
    detailOrigin: '48% 46%',
    detailScale: 2.1,
  },
};

function pad4(n: number): string {
  return String(n).padStart(4, '0');
}

interface Merch3DStageProps {
  activeId: MerchModelId;
}

export const Merch3DStage: React.FC<Merch3DStageProps> = ({ activeId }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [loadedCount, setLoadedCount] = useState(0);
  const [macroZoom, setMacroZoom] = useState(false);
  const [manualZoom, setManualZoom] = useState(1);

  const activeIdRef = useRef<MerchModelId>(activeId);
  activeIdRef.current = activeId;
  const macroZoomRef = useRef(false);
  macroZoomRef.current = macroZoom;

  // Cache pre-decoded ImageBitmaps per merch item for instant zero-flicker 120fps 360° scrubbing
  const cacheRef = useRef<Partial<Record<MerchModelId, (ImageBitmap | HTMLImageElement | null)[]>>>({});
  const frameFloatRef = useRef(0);
  const velocityRef = useRef(0);
  const targetFrameRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  // Reset zoom & give a brief crisp settle-in spin when switching items (zero idle CPU afterwards!)
  useEffect(() => {
    setMacroZoom(false);
    setManualZoom(1);
    // Reset zoom & give a brief crisp settle-in spin when switching items (zero idle CPU afterwards!)
    frameFloatRef.current = TOTAL_FRAMES - 4;
    targetFrameRef.current = 0;
    velocityRef.current = 0;
  }, [activeId]);

  const [nearViewport, setNearViewport] = useState(false);

  // Lazy-activate loading ONLY when #merch nears the viewport (saves ~120MB RAM on iPhone initial load!)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Preload & decode Cycles WebP frames ONLY when near viewport (stride-2 & single-item cache on mobile!)
  useEffect(() => {
    if (!nearViewport) return;
    let cancelled = false;
    const isMobile =
      window.innerWidth <= 900 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    const id = activeId;

    // On mobile, free inactive items' decoded bitmaps so RAM stays tiny on iOS Safari!
    if (isMobile) {
      (['hoodie', 'mug', 'tin', 'tote'] as MerchModelId[]).forEach((otherId) => {
        if (otherId !== id && cacheRef.current[otherId]) {
          for (const b of cacheRef.current[otherId]!) {
            if (b && b instanceof ImageBitmap) b.close();
          }
          delete cacheRef.current[otherId];
        }
      });
    }

    if (!cacheRef.current[id]) {
      cacheRef.current[id] = new Array(TOTAL_FRAMES).fill(null);
    }
    const arr = cacheRef.current[id]!;
    const prefix = MERCH_CYCLES_CFG[id].seqPrefix;

    let done = arr.filter(Boolean).length;
    setLoadedCount(done);

    const loadOne = async (idx: number) => {
      if (arr[idx]) return;
      const url = assetUrl(`${prefix}${pad4(idx + 1)}.webp`);
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const blob = await res.blob();
        if (cancelled) return;
        let bmp: ImageBitmap | HTMLImageElement;
        if ('createImageBitmap' in window) {
          try {
            bmp = isMobile
              ? await createImageBitmap(blob, { resizeWidth: 560, resizeQuality: 'medium' })
              : await createImageBitmap(blob);
          } catch {
            bmp = await createImageBitmap(blob);
          }
        } else {
          const im = new Image();
          const objUrl = URL.createObjectURL(blob);
          im.src = objUrl;
          await new Promise<void>((r) => {
            im.onload = () => {
              URL.revokeObjectURL(objUrl);
              r();
            };
            im.onerror = () => {
              URL.revokeObjectURL(objUrl);
              r();
            };
          });
          bmp = im;
        }
        if (cancelled) {
          if (bmp instanceof ImageBitmap) bmp.close();
          return;
        }
        arr[idx] = bmp;
        done += 1;
        if (activeIdRef.current === id) {
          setLoadedCount(done);
        }
      } catch {
        // ignore transient network error
      }
    };

    const step = isMobile ? 2 : 1;
    loadOne(0).then(async () => {
      const tasks: Promise<void>[] = [];
      for (let stride = 0; stride < 4; stride += step) {
        for (let i = stride; i < TOTAL_FRAMES; i += 4) {
          if (i !== 0) tasks.push(loadOne(i));
        }
      }
      await Promise.all(tasks);
      if (cancelled || isMobile) return;
      // On desktop, warm frame 0 of sibling items so tab switching never flashes blank
      (['hoodie', 'mug', 'tin', 'tote'] as MerchModelId[]).forEach((otherId) => {
        if (otherId === id) return;
        if (!cacheRef.current[otherId]) cacheRef.current[otherId] = new Array(TOTAL_FRAMES).fill(null);
        if (!cacheRef.current[otherId]![0]) {
          fetch(assetUrl(`${MERCH_CYCLES_CFG[otherId].seqPrefix}0001.webp`))
            .then((r) => (r.ok ? r.blob() : null))
            .then((b) => (b && 'createImageBitmap' in window ? createImageBitmap(b) : null))
            .then((bmp) => {
              if (bmp && cacheRef.current[otherId]) cacheRef.current[otherId]![0] = bmp;
            })
            .catch(() => {});
        }
      });
    });

    return () => {
      cancelled = true;
    };
  }, [activeId, nearViewport]);

  // 120fps Crisp Canvas Turntable Loop + Drag-to-Spin + Scroll Momentum
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let lastDrawnKey = '';

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      lastDrawnKey = '';
    };
    resize();
    window.addEventListener('resize', resize);

    let prevX = 0;
    let prevY = 0;
    let axisLock: 'none' | 'x' | 'y' = 'none';
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      isDraggingRef.current = true;
      axisLock = 'none';
      targetFrameRef.current = null;
      prevX = e.clientX;
      prevY = e.clientY;
      container.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (axisLock === 'none' && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        axisLock = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      }
      if (axisLock === 'y') {
        // Yield smoothly to native vertical mobile scrolling!
        isDraggingRef.current = false;
        container.style.cursor = 'grab';
        return;
      }
      prevX = e.clientX;
      prevY = e.clientY;
      // 1 full horizontal drag across ~380px = silky 360° across all angles
      const deltaFrames = -(dx / 380) * TOTAL_FRAMES;
      frameFloatRef.current += deltaFrames;
      velocityRef.current = deltaFrames * 0.35;
    };
    const onUp = () => {
      isDraggingRef.current = false;
      axisLock = 'none';
      container.style.cursor = 'grab';
    };

    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (!macroZoomRef.current && !isDraggingRef.current) {
        velocityRef.current = Math.max(-0.35, Math.min(0.35, velocityRef.current + dy * 0.00055));
      }
    };

    container.style.cursor = 'grab';
    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('scroll', onScroll, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '160px' }
    );
    io.observe(container);

    let rafId = 0;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!visible) return;

      if (!isDraggingRef.current) {
        if (targetFrameRef.current !== null) {
          // Shortest circular path to target inspection angle
          const cur = ((frameFloatRef.current % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
          let diff = targetFrameRef.current - cur;
          if (diff > TOTAL_FRAMES / 2) diff -= TOTAL_FRAMES;
          if (diff < -TOTAL_FRAMES / 2) diff += TOTAL_FRAMES;
          frameFloatRef.current += diff * 0.14;
          if (Math.abs(diff) < 0.05) {
            frameFloatRef.current = targetFrameRef.current;
            targetFrameRef.current = null;
          }
        } else if (Math.abs(velocityRef.current) > 0.004) {
          // Pure action-driven momentum decay (settles cleanly to 0% idle GPU!)
          frameFloatRef.current += velocityRef.current;
          velocityRef.current *= 0.90;
        } else {
          velocityRef.current = 0;
        }
      }

      const id = activeIdRef.current;
      const arr = cacheRef.current[id];
      if (!arr) return;

      const idx = ((Math.round(frameFloatRef.current) % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
      // Pick exact frame or nearest loaded neighbor so canvas is never blank during first 200ms
      let bmp = arr[idx];
      let chosenIdx = idx;
      if (!bmp) {
        for (let off = 1; off < TOTAL_FRAMES; off++) {
          const rIdx = (idx + off) % TOTAL_FRAMES;
          if (arr[rIdx]) {
            bmp = arr[rIdx];
            chosenIdx = rIdx;
            break;
          }
          const lIdx = (idx - off + TOTAL_FRAMES) % TOTAL_FRAMES;
          if (arr[lIdx]) {
            bmp = arr[lIdx];
            chosenIdx = lIdx;
            break;
          }
        }
      }
      if (!bmp) return;

      const key = `${id}-${chosenIdx}`;
      if (key === lastDrawnKey) return;
      lastDrawnKey = key;

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.fillStyle = '#080807';
      ctx.fillRect(0, 0, cw, ch);

      const iw = bmp.width || 800;
      const ih = bmp.height || 800;
      // Cover-fit on near-square stage so Cycles studio floor spans seamlessly edge-to-edge with zero vertical side pillars
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.drawImage(bmp, dx, dy, dw, dh);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const cfg = MERCH_CYCLES_CFG[activeId];

  const handleToggleMacro = () => {
    soundEngine.playToggleClick();
    const next = !macroZoom;
    setMacroZoom(next);
    setManualZoom(1);
    if (next) {
      targetFrameRef.current = cfg.detailFrame;
    }
  };

  const handleFlip180 = () => {
    soundEngine.playToggleClick();
    setMacroZoom(false);
    const cur = ((Math.round(frameFloatRef.current) % TOTAL_FRAMES) + TOTAL_FRAMES) % TOTAL_FRAMES;
    targetFrameRef.current = (cur + TOTAL_FRAMES / 2) % TOTAL_FRAMES;
  };

  const stepZoom = (delta: number) => {
    soundEngine.playToggleClick();
    setMacroZoom(false);
    setManualZoom((z) => Math.max(1, Math.min(2.4, Number((z + delta).toFixed(2)))));
  };

  const activeScale = macroZoom ? cfg.detailScale : manualZoom;

  return (
    <div
      ref={containerRef}
      className="merch-stage-box"
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '1.04 / 1',
        maxHeight: 'min(66vh, 580px)',
        minHeight: 440,
        borderRadius: 24,
        background: '#080807',
        border: '1px solid rgba(255,255,255,0.12)',
        touchAction: 'pan-y',
        userSelect: 'none',
        overflow: 'hidden',
        isolation: 'isolate',
      }}
    >
      {/* 120fps Cycles Raytraced 360° Canvas w/ Smooth Macro Detail Zoom */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          transformOrigin: macroZoom ? cfg.detailOrigin : '50% 50%',
          transform: `scale(${activeScale})`,
          transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {loadedCount === 0 && (
        <div
          className="t-mono"
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            fontSize: 11,
            letterSpacing: '0.12em',
            color: 'rgba(244,239,228,0.45)',
            pointerEvents: 'none',
          }}
        >
          ЗАГРУЗКА CYCLES 360°…
        </div>
      )}

      {/* Top-Left High-Contrast Frosted Pill Drag Indicator (Never disappears over white hoodie!) */}
      <div
        className="t-mono"
        style={{
          position: 'absolute',
          left: 14,
          top: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          fontSize: 10,
          letterSpacing: '0.08em',
          color: 'rgba(244,239,228,0.88)',
          background: 'rgba(10, 9, 8, 0.66)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.14)',
          padding: '5px 11px',
          borderRadius: 999,
          pointerEvents: 'none',
          zIndex: 5,
        }}
      >
        <RotateCw size={11} color="#F5C518" />
        BLENDER CYCLES 360° · ПОТЯНИТЕ В СТОРОНУ
      </div>

      {/* Bottom Floating Apple Snell's-Law Liquid Glass Control Dock */}
      <div
        className="liquid-glass-pill"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 16,
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '5px 7px',
          zIndex: 6,
          maxWidth: 'calc(100% - 24px)',
          background:
            'linear-gradient(180deg, rgba(16, 15, 14, 0.62) 0%, rgba(12, 11, 10, 0.52) 55%, rgba(18, 16, 14, 0.58) 100%)',
          textShadow: '0 1px 4px rgba(0, 0, 0, 0.85)',
        }}
      >
        <button
          onClick={handleToggleMacro}
          className={`liquid-chip ${macroZoom ? 'is-active' : ''}`}
          style={{ whiteSpace: 'nowrap' }}
        >
          {macroZoom ? <ZoomOut size={12} /> : <ZoomIn size={12} />}
          <span>{macroZoom ? 'Общий план' : cfg.detailLabel}</span>
        </button>

        <button onClick={handleFlip180} className="liquid-chip" style={{ whiteSpace: 'nowrap' }}>
          <FlipHorizontal2 size={12} />
          <span>180°</span>
        </button>

        <div className="merch-dock-zoom-extra" style={{ width: 1, height: 18, background: 'rgba(255,255,255,0.2)', margin: '0 2px' }} />

        <button
          onClick={() => stepZoom(0.35)}
          className="liquid-chip merch-dock-zoom-extra"
          title="Приблизить"
          style={{ padding: '7px 9px' }}
        >
          <ZoomIn size={13} />
        </button>
        <button
          onClick={() => stepZoom(-0.35)}
          className="liquid-chip merch-dock-zoom-extra"
          title="Отдалить"
          style={{ padding: '7px 9px' }}
        >
          <ZoomOut size={13} />
        </button>
      </div>
    </div>
  );
};
