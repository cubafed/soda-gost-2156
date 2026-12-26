import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

let cachedSparkSprite: THREE.CanvasTexture | null = null;
let cachedSoftGlow: THREE.CanvasTexture | null = null;

// Crisp optical diamond/crystal bokeh sprite (eliminates harsh square Three.js points)
export function getCrystalSpriteTexture(): THREE.CanvasTexture {
  if (cachedSparkSprite) return cachedSparkSprite;
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 1, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.24, 'rgba(255, 252, 245, 0.92)');
  grad.addColorStop(0.55, 'rgba(255, 245, 230, 0.28)');
  grad.addColorStop(1, 'rgba(255, 245, 230, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(c);
  cachedSparkSprite = tex;
  return tex;
}

// Soft diffused volumetric halo / studio shadow texture
export function getSoftRadialTexture(rgbaInner: string, rgbaOuter: string): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  grad.addColorStop(0, rgbaInner);
  grad.addColorStop(1, rgbaOuter);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export function getSoftFloorShadowTexture(): THREE.CanvasTexture {
  if (cachedSoftGlow) return cachedSoftGlow;
  cachedSoftGlow = getSoftRadialTexture('rgba(17, 15, 13, 0.48)', 'rgba(17, 15, 13, 0)');
  return cachedSoftGlow;
}

// Micro-chamfered cardboard box geometry (1.6 x 2.5 x 1.0 = exact 80x125x50mm ratio)
export function createChamferedPackGeometry(): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(1.6, 2.5, 1.0, 6, 6, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ax = Math.abs(vx) > 0.77 ? 1 : 0;
    const ay = Math.abs(vy) > 1.22 ? 1 : 0;
    const az = Math.abs(vz) > 0.47 ? 1 : 0;
    if (ax + ay + az >= 2) {
      pos.setXYZ(i, vx * 0.988, vy * 0.992, vz * 0.984);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function attachRoomPMREM(renderer: THREE.WebGLRenderer, scene: THREE.Scene, intensity = 0.48) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = intensity;
  return () => {
    envRT.dispose();
    pmrem.dispose();
  };
}
