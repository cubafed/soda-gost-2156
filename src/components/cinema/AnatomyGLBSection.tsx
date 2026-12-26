import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { PackageOpen, Package, RotateCw } from 'lucide-react';
import { attachRoomPMREM, getSoftFloorShadowTexture } from '../../utils/threeHelpers';
import { assetUrl } from '../../utils/assetUrl';
import { soundEngine } from '../../utils/soundEngine';

interface Hotspot {
  id: number;
  code: string;
  label: string;
  spec: string;
  description: string;
  anchor: [number, number, number];
  rot: { x: number; y: number };
  opensFlap?: boolean;
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 1,
    code: '01',
    label: 'Тройная рамка',
    spec: 'КРАСНЫЙ → ЖЁЛТЫЙ → ОРАНЖЕВЫЙ',
    description:
      'В 1996 году внутреннюю красную линию заменили на тёплую оранжевую — так родилась самая узнаваемая цветовая формула на постсоветской кухне.',
    anchor: [0.032, 0.052, 0.023],
    rot: { x: 0.06, y: -0.34 },
  },
  {
    id: 2,
    code: '02',
    label: 'Диагональ 16°',
    spec: 'НАКЛОН ЛОГОТИПА · К. СУЗДАЛЬЦЕВ',
    description:
      'Наклон надписи «Сода пищевая» превратил строгую заводскую этикетку 1976 года в динамичный графический знак, который читается с пяти метров.',
    anchor: [0.0, 0.003, 0.0235],
    rot: { x: 0.03, y: 0.04 },
  },
  {
    id: 3,
    code: '03',
    label: 'Вечный срок',
    spec: 'СРОК ГОДНОСТИ НЕ ОГРАНИЧЕН',
    description:
      'На правой жёлтой грани зафиксирован главный культурный мем упаковки: гидрокарбонат натрия не портится десятилетиями.',
    anchor: [0.038, 0.012, 0.004],
    rot: { x: 0.06, y: -1.48 },
  },
  {
    id: 4,
    code: '04',
    label: '12 пиктограмм',
    spec: 'ОБОРОТ ПАЧКИ · МАТРИЦА 3×4',
    description:
      'На спинке коробки — двенадцать линейных иконок: от выпечки и мытья фруктов до ухода за серебром и чистоты в холодильнике.',
    anchor: [0.0, 0.0, -0.0235],
    rot: { x: 0.05, y: Math.PI - 0.14 },
  },
  {
    id: 5,
    code: '05',
    label: 'Штрихкод и БСК',
    spec: 'EAN-13 · 4 607001 890031',
    description:
      'Левая грань с адресом Башкирской содовой компании в Стерлитамаке и белой плашкой штрихкода.',
    anchor: [-0.038, -0.034, 0.002],
    rot: { x: 0.06, y: 1.5 },
  },
  {
    id: 6,
    code: '06',
    label: 'Вырубной клапан',
    spec: 'КАРТОН 21 PAP · ОТКРЫТИЕ 108°',
    description:
      'Самофиксирующийся картонный замок без клея. В финале скролла или по клику верхний клапан откидывается и открывает кристаллы NaHCO₃ внутри.',
    anchor: [0.0, 0.063, 0.012],
    rot: { x: 0.56, y: -0.28 },
    opensFlap: true,
  },
];

interface PinPos {
  id: number;
  x: number;
  y: number;
  visible: boolean;
}

export const AnatomyGLBSection: React.FC = () => {
  const outerSectionRef = useRef<HTMLElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [activeId, setActiveId] = useState<number>(1);
  const [flapOpen, setFlapOpen] = useState<boolean>(false);
  const [modelLoaded, setModelLoaded] = useState<boolean>(false);
  const [pins, setPins] = useState<PinPos[]>([]);

  const targetRotRef = useRef({ x: 0.06, y: -0.34 });
  const isDraggingRef = useRef(false);
  const manualOverrideRef = useRef(false);
  const lastScrollBucketRef = useRef(-1);
  const flapOpenRef = useRef(false);
  flapOpenRef.current = flapOpen;

  const activeSpot = HOTSPOTS.find((h) => h.id === activeId) || HOTSPOTS[0];

  // Scroll-Driven 360° 120FPS Choreography: scrolling smoothly spins the real Blender GLB & opens the lid!
  useEffect(() => {
    const onScroll = () => {
      const el = outerSectionRef.current;
      if (!el || isDraggingRef.current) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / scrollable;

      // Only drive rotation while the user is actively scrolling inside this section
      if (raw < 0 || raw > 1) {
        manualOverrideRef.current = false;
        return;
      }

      if (manualOverrideRef.current) return;

      // Smooth continuous 360° orbit from 0 -> 2π across scroll, then tilt & pop lid at 82%..100%
      if (raw < 0.82) {
        const orbitT = raw / 0.82;
        targetRotRef.current.y = -0.34 - orbitT * (Math.PI * 2);
        targetRotRef.current.x = 0.06 + Math.sin(orbitT * Math.PI) * 0.08;
      } else {
        const lidT = (raw - 0.82) / 0.18;
        targetRotRef.current.y = -0.34 - Math.PI * 2;
        targetRotRef.current.x = 0.06 + lidT * 0.5;
      }

      const shouldOpen = raw >= 0.82;
      if (shouldOpen !== flapOpenRef.current) {
        setFlapOpen(shouldOpen);
        if (shouldOpen) soundEngine.playFlapSnap();
      }

      // Sync active hotspot label smoothly with scroll phase (0..5)
      const bucket = Math.min(5, Math.floor(raw * 6));
      if (bucket !== lastScrollBucketRef.current) {
        lastScrollBucketRef.current = bucket;
        setActiveId(HOTSPOTS[bucket].id);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const selectSpot = (spot: Hotspot) => {
    soundEngine.playToggleClick();
    manualOverrideRef.current = true;
    setActiveId(spot.id);
    targetRotRef.current = { ...spot.rot };
    if (spot.opensFlap) {
      if (!flapOpen) soundEngine.playFlapSnap();
      setFlapOpen(true);
    } else if (flapOpen) {
      setFlapOpen(false);
    }
  };

  const toggleFlap = () => {
    manualOverrideRef.current = true;
    const next = !flapOpen;
    setFlapOpen(next);
    if (next) {
      soundEngine.playFlapSnap();
      targetRotRef.current = { x: Math.max(targetRotRef.current.x, 0.52), y: targetRotRef.current.y };
    } else {
      soundEngine.playCardboardThump();
      targetRotRef.current = { x: 0.06, y: targetRotRef.current.y };
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const getCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      return aspect < 1.1 ? 0.52 : 0.44;
    };

    const camera = new THREE.PerspectiveCamera(
      27,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.01,
      20
    );
    camera.position.set(0, 0.022, getCameraZ(container.clientWidth, container.clientHeight));
    camera.lookAt(0, 0.008, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const disposeEnv = attachRoomPMREM(renderer, scene, 0.52);

    const keyLight = new THREE.DirectionalLight('#fff6ea', 1.85);
    keyLight.position.set(-0.55, 0.75, 0.85);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#e8effa', 0.65);
    fillLight.position.set(0.65, 0.25, 0.45);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#ffbe7b', 1.15);
    rimLight.position.set(0.3, 0.55, -0.75);
    scene.add(rimLight);

    const topInteriorLight = new THREE.PointLight('#ffffff', 0.45, 1.5);
    topInteriorLight.position.set(0, 0.32, 0.14);
    scene.add(topInteriorLight);

    const pivot = new THREE.Group();
    scene.add(pivot);

    const shadowGeo = new THREE.PlaneGeometry(0.16, 0.12);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: getSoftFloorShadowTexture(),
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.072;
    scene.add(shadow);

    let lidHingeObj: THREE.Object3D | null = null;
    let loadedRoot: THREE.Object3D | null = null;
    let disposed = false;

    const loader = new GLTFLoader();
    loader.load(assetUrl('/models/soda_pack_blender.glb'), (gltf) => {
      if (disposed) return;
      const model = gltf.scene;
      model.position.set(0, -0.0625, 0);
      model.traverse((obj) => {
        if (obj.name === 'Lid_Hinge_Pivot') {
          lidHingeObj = obj;
        }
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const std = m as THREE.MeshStandardMaterial;
            if (std.map) {
              std.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
              std.map.needsUpdate = true;
            }
          });
        }
      });
      pivot.add(model);
      loadedRoot = model;
      setModelLoaded(true);
    });

    let prevX = 0;
    let prevY = 0;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      isDraggingRef.current = true;
      manualOverrideRef.current = true;
      prevX = e.clientX;
      prevY = e.clientY;
      container.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotRef.current.y += dx * 0.0085;
      targetRotRef.current.x = THREE.MathUtils.clamp(targetRotRef.current.x + dy * 0.006, -0.55, 0.85);
    };
    const onUp = () => {
      isDraggingRef.current = false;
      container.style.cursor = 'grab';
    };

    container.style.cursor = 'grab';
    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.position.z = getCameraZ(w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '160px' }
    );
    io.observe(container);

    const anchorVecs = HOTSPOTS.map((h) => new THREE.Vector3(...h.anchor));
    const worldVec = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    let frame = 0;
    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = (now - startTime) / 1000;
      pivot.position.y = Math.sin(t * 1.1) * 0.0018;
      pivot.rotation.x += (targetRotRef.current.x - pivot.rotation.x) * 0.14;
      pivot.rotation.y += (targetRotRef.current.y - pivot.rotation.y) * 0.14;

      if (lidHingeObj) {
        const targetFlap = flapOpenRef.current ? -1.86 : 0.0;
        lidHingeObj.rotation.x += (targetFlap - lidHingeObj.rotation.x) * 0.14;
      }

      renderer.render(scene, camera);

      frame++;
      if (frame % 2 === 0 && container) {
        pivot.updateMatrixWorld();
        const w = container.clientWidth;
        const h = container.clientHeight;
        const nextPins: PinPos[] = HOTSPOTS.map((spot, idx) => {
          worldVec.copy(anchorVecs[idx]).applyMatrix4(pivot.matrixWorld);
          const rel = worldVec.clone().sub(pivot.position).normalize();
          camDir.copy(camera.position).sub(worldVec).normalize();
          const facing = rel.dot(camDir) > -0.02;
          const proj = worldVec.clone().project(camera);
          return {
            id: spot.id,
            x: (proj.x * 0.5 + 0.5) * w,
            y: (-proj.y * 0.5 + 0.5) * h,
            visible: facing,
          };
        });
        setPins(nextPins);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      shadowGeo.dispose();
      shadowMat.dispose();
      disposeEnv();
      if (loadedRoot) {
        loadedRoot.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
        });
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="anatomy"
      ref={outerSectionRef}
      data-surface="dark"
      style={{
        position: 'relative',
        width: '100%',
        height: '190vh',
        background: '#080807',
        color: '#F4F1EA',
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          width: '100%',
          height: '100vh',
          minHeight: 700,
          background: 'radial-gradient(ellipse 68% 64% at 50% 48%, #211E1B 0%, #0D0C0B 72%, #080807 100%)',
          display: 'flex',
          flexDirection: 'column',
          padding: '74px 40px 26px',
          overflow: 'hidden',
        }}
      >
        {/* Top Info Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 24,
            flexWrap: 'wrap',
            flexShrink: 0,
            zIndex: 8,
          }}
        >
          <div>
            <div className="t-mono" style={{ fontSize: 11, letterSpacing: '0.13em', color: '#F7C916', marginBottom: 8 }}>
              01 / СКРОЛЛ-ОРБИТА 360° · BLENDER GLB 120 FPS
            </div>
            <h2
              className="t-display"
              style={{
                fontSize: 'clamp(26px, 3.6vw, 48px)',
                fontWeight: 900,
                lineHeight: 0.96,
                letterSpacing: '-0.03em',
              }}
            >
              АНАТОМИЯ ИКОНЫ
            </h2>
            <div
              className="t-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 10.5,
                color: 'rgba(244,241,234,0.62)',
                marginTop: 10,
              }}
            >
              <RotateCw size={12} color="#F7C916" />
              СКРОЛЛЬТЕ ДЛЯ ПОЛНОГО ОБОРОТА 360° ИЛИ ВРАЩАЙТЕ МЫШКОЙ
            </div>
          </div>

          <div
            style={{
              maxWidth: 420,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              textAlign: 'right',
              gap: 10,
            }}
          >
            <div className="t-mono" style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.11em', color: '#F06418' }}>
              УЗЕЛ {activeSpot.code} · {activeSpot.spec}
            </div>
            <h3 className="t-display" style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.1 }}>
              {activeSpot.label}
            </h3>
            <p style={{ fontSize: 13.5, lineHeight: 1.55, color: 'rgba(244,241,234,0.78)' }}>
              {activeSpot.description}
            </p>
            <button
              className="btn btn-light"
              style={{
                marginTop: 4,
                padding: '10px 18px',
                background: flapOpen ? '#F7C916' : 'rgba(244,241,234,0.1)',
                borderColor: flapOpen ? '#F7C916' : 'rgba(244,241,234,0.28)',
                color: flapOpen ? '#11100F' : '#F4F1EA',
                fontWeight: 700,
              }}
              onClick={toggleFlap}
            >
              {flapOpen ? <Package size={14} /> : <PackageOpen size={14} />}
              {flapOpen ? 'Закрыть клапан' : 'Открыть клапан (108°)'}
            </button>
          </div>
        </div>

        {/* Center WebGL Stage */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 340,
            width: '100%',
            margin: '4px 0 12px',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

          {!modelLoaded && (
            <div
              className="t-mono"
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                fontSize: 11,
                color: 'rgba(244,241,234,0.5)',
                pointerEvents: 'none',
              }}
            >
              ЗАГРУЗКА 3D-МОДЕЛИ ГОСТ 2156-76…
            </div>
          )}

          {pins.map((pin) => {
            const active = pin.id === activeId;
            return (
              <button
                key={pin.id}
                onClick={(e) => {
                  e.stopPropagation();
                  const spot = HOTSPOTS.find((h) => h.id === pin.id);
                  if (spot) selectSpot(spot);
                }}
                aria-label={`Деталь 0${pin.id}`}
                style={{
                  position: 'absolute',
                  left: `${pin.x}px`,
                  top: `${pin.y}px`,
                  transform: `translate(-50%, -50%) scale(${active ? 1.18 : 1})`,
                  opacity: pin.visible ? 1 : 0.14,
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  border: active ? '1.5px solid #F7C916' : '1px solid rgba(244,241,234,0.55)',
                  background: active ? '#F7C916' : 'rgba(12,12,11,0.78)',
                  color: active ? '#11100F' : '#F4F1EA',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'background 0.2s ease, color 0.2s ease, transform 0.2s ease',
                  zIndex: active ? 10 : 4,
                }}
              >
                0{pin.id}
              </button>
            );
          })}
        </div>

        {/* Bottom 6-Node Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
            gap: 8,
            flexShrink: 0,
            zIndex: 8,
          }}
        >
          {HOTSPOTS.map((spot) => {
            const active = spot.id === activeId;
            return (
              <button
                key={spot.id}
                onClick={() => selectSpot(spot)}
                style={{
                  textAlign: 'left',
                  padding: '11px 13px',
                  background: active ? '#F7C916' : 'rgba(244,241,234,0.06)',
                  color: active ? '#11100F' : '#F4F1EA',
                  border: active ? '1px solid #F7C916' : '1px solid rgba(244,241,234,0.16)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                <div
                  className="t-mono"
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    opacity: active ? 0.85 : 0.55,
                    marginBottom: 4,
                  }}
                >
                  {spot.code}
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: active ? 700 : 500,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {spot.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
