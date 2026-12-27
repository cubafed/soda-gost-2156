import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RotateCw } from 'lucide-react';
import { attachRoomPMREM, getSoftFloorShadowTexture } from '../../utils/threeHelpers';
import { assetUrl } from '../../utils/assetUrl';

export type MerchModelId = 'hoodie' | 'mug' | 'tin' | 'tote';

const MODEL_PATHS: Record<MerchModelId, string> = {
  hoodie: '/models/merch_hoodie.glb',
  mug: '/models/merch_mug.glb',
  tin: '/models/merch_tin.glb',
  tote: '/models/merch_tote.glb',
};

// Target visual size on the dark studio stage per object
const TARGET_SIZE: Record<MerchModelId, number> = {
  hoodie: 0.222,
  mug: 0.175,
  tin: 0.205,
  tote: 0.228,
};

interface Merch3DStageProps {
  activeId: MerchModelId;
}

export const Merch3DStage: React.FC<Merch3DStageProps> = ({ activeId }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef<MerchModelId>(activeId);
  activeIdRef.current = activeId;

  const [loading, setLoading] = useState(true);
  const modelsRef = useRef<Partial<Record<MerchModelId, THREE.Group>>>({});
  const stageGroupRef = useRef<THREE.Group | null>(null);
  const spinBoostRef = useRef(0);
  const switchProgressRef = useRef(1);

  // Trigger dramatic spin-in boost whenever user switches merch object
  useEffect(() => {
    spinBoostRef.current = 0.095;
    switchProgressRef.current = 0;

    const groups = modelsRef.current;
    (Object.keys(MODEL_PATHS) as MerchModelId[]).forEach((id) => {
      const g = groups[id];
      if (g) {
        g.visible = id === activeId;
      }
    });
  }, [activeId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      28,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.01,
      20
    );
    camera.position.set(0, 0.045, 0.56);
    camera.lookAt(0, 0.0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const disposeEnv = attachRoomPMREM(renderer, scene, 0.65);

    // Sculptural Dark-Studio 3-Point + Warm Rim Lighting
    const keyLight = new THREE.DirectionalLight('#fff6ea', 1.85);
    keyLight.position.set(-0.65, 0.95, 0.9);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbe5f6', 0.58);
    fillLight.position.set(0.85, 0.35, 0.55);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#ffb86b', 1.95);
    rimLight.position.set(0.35, 0.68, -0.85);
    scene.add(rimLight);

    const underRim = new THREE.PointLight('#f5c518', 0.38, 1.8);
    underRim.position.set(-0.32, -0.18, -0.35);
    scene.add(underRim);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);
    stageGroupRef.current = stageGroup;

    // Subtle soft floor contact shadow on black studio plane
    const shadowGeo = new THREE.PlaneGeometry(0.26, 0.22);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: getSoftFloorShadowTexture(),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.132;
    scene.add(shadow);

    // Load all 4 Blender GLBs cleanly & normalize scale/center
    let disposed = false;
    const loader = new GLTFLoader();

    (Object.keys(MODEL_PATHS) as MerchModelId[]).forEach((id) => {
      loader.load(assetUrl(MODEL_PATHS[id]), (gltf) => {
        if (disposed) return;
        const wrapper = new THREE.Group();
        const root = gltf.scene;

        // Compute bounding box to center & scale uniformly
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = TARGET_SIZE[id] / maxDim;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

        wrapper.add(root);
        wrapper.visible = id === activeIdRef.current;
        stageGroup.add(wrapper);
        modelsRef.current[id] = wrapper;

        if (id === activeIdRef.current) {
          setLoading(false);
        }
      });
    });

    // Pointer Drag-to-Orbit + Scroll Momentum Boost
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotX = 0.1;
    let rotY = -0.22;
    let lastScrollY = window.scrollY;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      container.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      rotY += dx * 0.01;
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.45, 0.65);
    };
    const onUp = () => {
      isDragging = false;
      container.style.cursor = 'grab';
    };

    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      spinBoostRef.current = THREE.MathUtils.clamp(
        spinBoostRef.current + dy * 0.00028,
        -0.06,
        0.06
      );
    };

    container.style.cursor = 'grab';
    container.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('scroll', onScroll, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.position.z = w / h < 1.0 ? 0.68 : 0.56;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '180px' }
    );
    io.observe(container);

    let rafId = 0;
    const t0 = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = (now - t0) / 1000;

      // Continuous smooth 360° turntable spin + scroll/switch momentum decay
      if (!isDragging) {
        rotY += 0.0075 + spinBoostRef.current;
        spinBoostRef.current *= 0.92;
      }

      // Smooth scale-in reveal when switching object
      switchProgressRef.current = Math.min(1, switchProgressRef.current + 0.075);
      const easeIn = 1 - Math.pow(1 - switchProgressRef.current, 3);
      const s = 0.88 + easeIn * 0.12;

      stageGroup.scale.setScalar(s);
      stageGroup.position.y = Math.sin(t * 1.4) * 0.005;
      stageGroup.rotation.y = rotY;
      stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.1;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      shadowGeo.dispose();
      shadowMat.dispose();
      disposeEnv();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 'min(64vh, 560px)',
        minHeight: 420,
        background:
          'radial-gradient(ellipse 68% 64% at 50% 48%, #1C1916 0%, #0D0C0B 56%, #070706 100%)',
        touchAction: 'none',
        userSelect: 'none',
        overflow: 'hidden',
      }}
    >
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {loading && (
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
          ЗАГРУЗКА 3D-МОДЕЛИ BLENDER…
        </div>
      )}

      <div
        className="t-mono"
        style={{
          position: 'absolute',
          left: 16,
          bottom: 14,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          fontSize: 10,
          letterSpacing: '0.12em',
          color: 'rgba(244,239,228,0.52)',
          pointerEvents: 'none',
        }}
      >
        <RotateCw size={11} color="#F5C518" />
        3D BLENDER · 360° ВРАЩЕНИЕ · ПОТЯНИТЕ МЫШКОЙ
      </div>
    </div>
  );
};
