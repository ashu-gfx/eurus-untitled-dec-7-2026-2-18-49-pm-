import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, RotateCcw } from 'lucide-react';
import type { Bottle3DConfig } from '../types/store';

interface SkincareBottle3DProps {
  config: Bottle3DConfig;
  className?: string;
  compact?: boolean;
  showControls?: boolean;
  bgHex?: string;
}

type CameraPreset = 'hero' | 'front' | 'top';

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  hero: { pos: [2.75, 1.9, 5.15], target: [0, 1.18, 0] },
  front: { pos: [0, 1.32, 5.55], target: [0, 1.18, 0] },
  top: { pos: [1.85, 3.85, 3.65], target: [0, 1.35, 0] },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createLabelTexture(config: Bottle3DConfig, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = config.labelBg;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle vertical paper fiber lines
  ctx.strokeStyle = 'rgba(0,0,0,0.03)';
  for (let i = 0; i < 512; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  // Border frame
  ctx.strokeStyle = config.labelInk;
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 460, 460);
  ctx.globalAlpha = 1;

  // Brand wordmark
  ctx.fillStyle = config.labelInk;
  ctx.textAlign = 'center';
  ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('eurus.', 256, 130);

  // Hairline rule
  ctx.globalAlpha = 0.35;
  ctx.fillRect(190, 160, 132, 2);
  ctx.globalAlpha = 1;

  // Product title
  ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(config.labelTitle, 256, 240);

  // Subtitle
  ctx.globalAlpha = 0.72;
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(config.labelSubtitle, 256, 282);

  // Minimalist botanical note
  ctx.globalAlpha = 0.55;
  ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Botanical Apothecary', 256, 372);
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('99.9% NATURAL ORIGIN · CRUELTY-FREE', 256, 420);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createStoneBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 42;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n = (seed >>> 24) & 255;
    const v = 115 + Math.floor((n / 255) * 40);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
  grad.addColorStop(0, 'rgba(20, 18, 15, 0.42)');
  grad.addColorStop(0.55, 'rgba(20, 18, 15, 0.14)');
  grad.addColorStop(1, 'rgba(20, 18, 15, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function buildCompositeBottle(
  config: Bottle3DConfig,
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): { root: THREE.Group; capGroup: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const root = new THREE.Group();
  const capGroup = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(config.bodyColor),
    roughness: config.roughness,
    metalness: config.glassy ? 0.05 : 0.02,
    clearcoat: config.glassy ? 0.9 : 0.25,
    clearcoatRoughness: config.glassy ? 0.08 : 0.35,
    reflectivity: config.glassy ? 0.9 : 0.4,
    transmission: config.glassy && !isSoftwareGl ? 0.32 : 0,
    thickness: 0.6,
    ior: 1.52,
  });
  disposables.push(bodyMat);

  const innerLiquidMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.bodyColor).multiplyScalar(0.75),
    roughness: 0.25,
    metalness: 0.08,
  });
  disposables.push(innerLiquidMat);

  const capMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.capColor),
    roughness: config.metalCap ? 0.22 : 0.62,
    metalness: config.metalCap ? 0.86 : 0.06,
  });
  disposables.push(capMat);

  const collarAccentMat = new THREE.MeshStandardMaterial({
    color: config.metalCap ? new THREE.Color('#d7c29e') : new THREE.Color('#2c2824'),
    roughness: 0.25,
    metalness: 0.85,
  });
  disposables.push(collarAccentMat);

  const labelTex = createLabelTexture(config, maxAnisotropy);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(labelTex, labelMat);

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    y = 0,
    castShadow = !isSoftwareGl,
  ) => {
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = y;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = !isSoftwareGl;
    parent.add(mesh);
    return mesh;
  };

  if (config.shape === 'jar') {
    // Cream jar with thick glass base, frosted wall, inner cream dome, ribbed shoulder, matte lid
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.72, 0.0),
      new THREE.Vector2(0.78, 0.06),
      new THREE.Vector2(0.8, 0.16),
      new THREE.Vector2(0.8, 0.86),
      new THREE.Vector2(0.74, 0.94),
      new THREE.Vector2(0.68, 0.98),
      new THREE.Vector2(0.68, 1.08),
      new THREE.Vector2(0.58, 1.08),
    ];
    addMesh(root, new THREE.LatheGeometry(pts, 32), bodyMat);
    // Thick base disc
    addMesh(root, new THREE.CylinderGeometry(0.7, 0.7, 0.14, 28), innerLiquidMat, 0.08);
    // Inner whipped cream core
    addMesh(root, new THREE.CylinderGeometry(0.62, 0.62, 0.72, 28), new THREE.MeshStandardMaterial({ color: '#f3ede2', roughness: 0.55 }), 0.56);
    // Label wrap
    const labelGeo = new THREE.CylinderGeometry(0.805, 0.805, 0.56, 32, 1, true, -Math.PI * 0.42, Math.PI * 0.84);
    addMesh(root, labelGeo, labelMat, 0.51, false);
    // Rim accent ring
    addMesh(root, new THREE.TorusGeometry(0.72, 0.018, 10, 32), collarAccentMat, 0.96).rotation.x = Math.PI / 2;

    // Lid group
    const lidPts = [
      new THREE.Vector2(0.7, 0.97),
      new THREE.Vector2(0.81, 0.97),
      new THREE.Vector2(0.82, 1.01),
      new THREE.Vector2(0.82, 1.38),
      new THREE.Vector2(0.79, 1.42),
      new THREE.Vector2(0.0, 1.43),
    ];
    addMesh(capGroup, new THREE.LatheGeometry(lidPts, 32), capMat);
    addMesh(capGroup, new THREE.TorusGeometry(0.78, 0.012, 8, 32), collarAccentMat, 1.41).rotation.x = Math.PI / 2;
  } else if (config.shape === 'pump') {
    // Tall apothecary pump bottle
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.56, 0.0),
      new THREE.Vector2(0.62, 0.07),
      new THREE.Vector2(0.62, 1.56),
      new THREE.Vector2(0.56, 1.78),
      new THREE.Vector2(0.32, 1.92),
      new THREE.Vector2(0.24, 1.98),
      new THREE.Vector2(0.24, 2.14),
    ];
    addMesh(root, new THREE.LatheGeometry(pts, 32), bodyMat);
    addMesh(root, new THREE.CylinderGeometry(0.54, 0.54, 0.1, 24), innerLiquidMat, 0.06);
    const labelGeo = new THREE.CylinderGeometry(0.626, 0.626, 1.02, 32, 1, true, -Math.PI * 0.45, Math.PI * 0.9);
    addMesh(root, labelGeo, labelMat, 0.88, false);
    addMesh(root, new THREE.CylinderGeometry(0.27, 0.27, 0.06, 24), collarAccentMat, 2.02);

    // Pump collar, neck stem, head, and curved spout nozzle
    addMesh(capGroup, new THREE.CylinderGeometry(0.28, 0.29, 0.26, 24), capMat, 2.16);
    addMesh(capGroup, new THREE.CylinderGeometry(0.11, 0.11, 0.26, 18), collarAccentMat, 2.38);
    addMesh(capGroup, new THREE.CylinderGeometry(0.22, 0.22, 0.2, 24), capMat, 2.54);
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.55, 0.12),
      new THREE.Vector3(0, 2.55, 0.48),
      new THREE.Vector3(0, 2.47, 0.62),
    ]);
    addMesh(capGroup, new THREE.TubeGeometry(spoutCurve, 12, 0.048, 12, false), capMat);
  } else if (config.shape === 'tube') {
    // Minimalist tapered squeeze tube standing upright on flip cap
    const capGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.34, 28);
    addMesh(capGroup, capGeo, capMat, 0.17);
    addMesh(capGroup, new THREE.TorusGeometry(0.3, 0.012, 8, 28), collarAccentMat, 0.34).rotation.x = Math.PI / 2;

    const tubeGeo = new THREE.CylinderGeometry(0.58, 0.3, 1.95, 28);
    tubeGeo.scale(1, 1, 0.52);
    addMesh(root, tubeGeo, bodyMat, 1.31);
    // Crimped flat top seal
    const crimpGeo = new THREE.BoxGeometry(1.16, 0.12, 0.09);
    addMesh(root, crimpGeo, bodyMat, 2.31);
    // Front label plane slightly offset
    const planeGeo = new THREE.PlaneGeometry(0.72, 0.92);
    const labelMesh = addMesh(root, planeGeo, labelMat, 1.38, false);
    labelMesh.position.z = 0.265;
    labelMesh.rotation.x = -0.065;
  } else if (config.shape === 'mist' || config.shape === 'flacon') {
    // Sleek cylindrical glass flacon / aromatic spray with brushed aluminum cap
    const r = config.shape === 'mist' ? 0.5 : 0.56;
    const h = config.shape === 'mist' ? 1.85 : 1.62;
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(r - 0.06, 0.0),
      new THREE.Vector2(r, 0.07),
      new THREE.Vector2(r, h - 0.18),
      new THREE.Vector2(r * 0.86, h),
      new THREE.Vector2(r * 0.42, h + 0.09),
      new THREE.Vector2(r * 0.42, h + 0.24),
    ];
    addMesh(root, new THREE.LatheGeometry(pts, 32), bodyMat);
    addMesh(root, new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.14, 24), innerLiquidMat, 0.08);
    const labelGeo = new THREE.CylinderGeometry(r + 0.006, r + 0.006, h * 0.58, 32, 1, true, -Math.PI * 0.44, Math.PI * 0.88);
    addMesh(root, labelGeo, labelMat, h * 0.48, false);
    addMesh(root, new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.07, 24), collarAccentMat, h + 0.14);

    // Tall brushed overcap
    const capH = 0.54;
    addMesh(capGroup, new THREE.CylinderGeometry(r * 0.48, r * 0.48, capH, 28), capMat, h + 0.16 + capH / 2);
    addMesh(capGroup, new THREE.TorusGeometry(r * 0.48, 0.012, 8, 28), collarAccentMat, h + 0.16 + capH).rotation.x = Math.PI / 2;
  } else {
    // Signature Amber Glass Dropper Serum Bottle (default)
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.52, 0.0),
      new THREE.Vector2(0.58, 0.06),
      new THREE.Vector2(0.58, 1.34),
      new THREE.Vector2(0.55, 1.52),
      new THREE.Vector2(0.38, 1.66),
      new THREE.Vector2(0.24, 1.72),
      new THREE.Vector2(0.24, 1.88),
      new THREE.Vector2(0.27, 1.9),
      new THREE.Vector2(0.22, 1.94),
    ];
    addMesh(root, new THREE.LatheGeometry(pts, 32), bodyMat);
    // Heavy glass bottom & inner serum depth
    addMesh(root, new THREE.CylinderGeometry(0.5, 0.5, 0.12, 24), innerLiquidMat, 0.08);
    // Front label wrap
    const labelGeo = new THREE.CylinderGeometry(0.586, 0.586, 0.84, 32, 1, true, -Math.PI * 0.45, Math.PI * 0.9);
    addMesh(root, labelGeo, labelMat, 0.74, false);
    // Subtle metallic neck ring
    addMesh(root, new THREE.TorusGeometry(0.25, 0.018, 10, 28), collarAccentMat, 1.76).rotation.x = Math.PI / 2;

    // Dropper cap group (collar + matte silicone bulb + internal glass pipette stem!)
    const collarGeo = new THREE.CylinderGeometry(0.3, 0.31, 0.36, 28);
    addMesh(capGroup, collarGeo, capMat, 1.98);
    const bulbMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.capColor).lerp(new THREE.Color('#dfd4c4'), 0.35),
      roughness: 0.78,
      metalness: 0.0,
    });
    disposables.push(bulbMat);
    const bulbPts = [
      new THREE.Vector2(0.19, 2.15),
      new THREE.Vector2(0.18, 2.48),
      new THREE.Vector2(0.14, 2.58),
      new THREE.Vector2(0.07, 2.63),
      new THREE.Vector2(0.0, 2.64),
    ];
    addMesh(capGroup, new THREE.LatheGeometry(bulbPts, 24), bulbMat);
    // Internal glass pipette revealed when exploded!
    const pipetteMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.65,
    });
    disposables.push(pipetteMat);
    addMesh(capGroup, new THREE.CylinderGeometry(0.045, 0.032, 1.25, 16), pipetteMat, 1.18, false);
    addMesh(capGroup, new THREE.ConeGeometry(0.032, 0.12, 14), pipetteMat, 0.5, false).rotation.x = Math.PI;
  }

  root.add(capGroup);
  return { root, capGroup, disposables };
}

export function SkincareBottle3D({
  config,
  className = '',
  compact = false,
  showControls = true,
  bgHex = '#f2efe9',
}: SkincareBottle3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [preset, setPreset] = useState<CameraPreset>('hero');
  const [ready, setReady] = useState(false);

  const stateRef = useRef({
    exploded: false,
    preset: 'hero' as CameraPreset,
    transitionActive: false,
    requestRender: () => {},
  });

  useEffect(() => {
    stateRef.current.exploded = exploded;
    stateRef.current.requestRender();
  }, [exploded]);

  const handlePreset = (next: CameraPreset) => {
    setPreset(next);
    stateRef.current.preset = next;
    stateRef.current.transitionActive = true;
    stateRef.current.requestRender();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(container.clientWidth, 240);
    const height = Math.max(container.clientHeight, 240);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(bgHex);
    scene.background = bgColor;
    scene.fog = new THREE.Fog(bgColor, 7, 16);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    // Studio environment map via RoomEnvironment (zero external HDR 404s)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Warm key / cool fill / subtle rim 3-point lighting rig
    const hemi = new THREE.HemisphereLight('#eef2f6', '#c5b8a5', 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff4e4', 1.85);
    keyLight.position.set(3.8, 5.6, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -1.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#f2e3ce', 0.85);
    rimLight.position.set(-3.5, 3.2, -3.2);
    scene.add(rimLight);

    // Travertine stone pedestal + contact shadow grounding
    const stoneBump = createStoneBumpTexture();
    const plinthMat = new THREE.MeshStandardMaterial({
      color: '#d6cec0',
      roughness: 0.86,
      metalness: 0.02,
      bumpMap: stoneBump,
      bumpScale: 0.02,
    });
    const plinthPts = [
      new THREE.Vector2(0, -0.34),
      new THREE.Vector2(1.42, -0.34),
      new THREE.Vector2(1.42, -0.03),
      new THREE.Vector2(1.38, 0.0),
      new THREE.Vector2(0, 0.0),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPts, 48);
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.receiveShadow = !isSoftwareGl;
    scene.add(plinth);

    // Subtle soft radial contact shadow plane at y = 0.015 (disjoint depth, no Z-fight)
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.CircleGeometry(1.05, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.015;
    scene.add(shadowDisc);

    // Composite procedural hero bottle
    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const { root: bottleGroup, capGroup, disposables } = buildCompositeBottle(
      config,
      isSoftwareGl,
      maxAniso,
    );
    bottleGroup.position.y = 0.02;
    bottleGroup.rotation.y = 0.42;
    scene.add(bottleGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enablePan = false;
    controls.enableZoom = !compact;
    controls.minDistance = 3.2;
    controls.maxDistance = 7.8;
    controls.maxPolarAngle = Math.PI * 0.51;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.update();

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let capOffset = 0;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsFollowUp = false;

        // Smooth exploded cap transition
        const targetCap = stateRef.current.exploded ? (config.shape === 'tube' ? -0.38 : 0.68) : 0;
        if (Math.abs(capOffset - targetCap) > 0.003) {
          capOffset = THREE.MathUtils.damp(capOffset, targetCap, isSoftwareGl ? 18 : 8, Math.max(dt, 0.016));
          capGroup.position.y = capOffset;
          needsFollowUp = true;
        } else if (capOffset !== targetCap) {
          capOffset = targetCap;
          capGroup.position.y = capOffset;
        }

        // Smooth camera preset transition (cancelled on user drag start)
        if (stateRef.current.transitionActive) {
          const p = CAMERA_PRESETS[stateRef.current.preset];
          _targetPos.set(...p.pos);
          _targetLook.set(...p.target);
          if (isSoftwareGl) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            stateRef.current.transitionActive = false;
          } else {
            const alpha = 1 - Math.exp(-7 * Math.max(dt, 0.016));
            camera.position.lerp(_targetPos, alpha);
            controls.target.lerp(_targetLook, alpha);
            if (camera.position.distanceTo(_targetPos) < 0.015) {
              camera.position.copy(_targetPos);
              controls.target.copy(_targetLook);
              stateRef.current.transitionActive = false;
            } else {
              needsFollowUp = true;
            }
          }
        }

        const damped = controls.update();
        if (damped && !isSoftwareGl) {
          needsFollowUp = true;
        }

        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsFollowUp)) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    stateRef.current.requestRender = requestRender;

    const onControlStart = () => {
      stateRef.current.transitionActive = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 200);
      const h = Math.max(container.clientHeight, 200);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    requestRender();
    setReady(true);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      plinthGeo.dispose();
      plinthMat.dispose();
      stoneBump.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
    };
  }, [config, compact, bgHex]);

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#f2efe9] ${className}`}>
      <div
        ref={mountRef}
        data-testid="skincare-3d-canvas"
        aria-label={`Interactive 3D view of ${config.labelTitle}`}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f2efe9] text-xs text-[#585651]">
          Loading 3D vessel…
        </div>
      )}

      {showControls && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#ffffff]/95 border border-black/10 rounded-full px-2 py-1 shadow-sm max-w-[94%]">
          {(['hero', 'front', 'top'] as CameraPreset[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handlePreset(key)}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                preset === key
                  ? 'bg-[#1a1a1a] text-white'
                  : 'text-[#4e4b45] hover:text-[#1a1a1a]'
              }`}
            >
              {key === 'hero' ? '3/4' : key === 'front' ? 'Front' : 'Cap'}
            </button>
          ))}
          <span className="h-3.5 w-px bg-black/10 mx-0.5" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              exploded
                ? 'bg-[#9b9683] text-white'
                : 'text-[#4e4b45] hover:text-[#1a1a1a]'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>{exploded ? 'Close' : 'Open Cap'}</span>
          </button>
          <button
            type="button"
            aria-label="Reset 3D camera"
            onClick={() => {
              setExploded(false);
              handlePreset('hero');
            }}
            className="p-1.5 text-[#4e4b45] hover:text-[#1a1a1a] rounded-full transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
