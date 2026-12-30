import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';

interface CompiledMaterial {
  color: [number, number, number];
  alpha?: number;
  metalness?: number;
  roughness?: number;
}

interface CompiledDrawCall {
  stage: string;
  material: number;
  posOffset: number;
  nrmOffset: number;
  idxOffset: number;
  vertexCount: number;
  idxCount: number;
  triangleCount: number;
}

interface CompiledManifest {
  ee_pivot_three?: [number, number, number];
  materials: CompiledMaterial[];
  draw_calls: CompiledDrawCall[];
  stats?: {
    compiled_draw_calls?: number;
    compiled_triangles?: number;
  };
}

type ViewPreset = 'iso' | 'front' | 'side' | 'top';

export function HueDini3DViewer() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [statsText, setStatsText] = useState('Loading Onshape CAD…');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [preset, setPreset] = useState<ViewPreset>('iso');

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const matsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const radiusRef = useRef<number>(220);

  const applyView = (v: ViewPreset) => {
    setPreset(v);
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    const r = radiusRef.current;
    ctrl.target.set(0, 0, 0);
    if (v === 'iso') cam.position.set(r * 1.15, r * 0.85, r * 1.15);
    else if (v === 'front') cam.position.set(0, r * 0.14, r * 1.65);
    else if (v === 'side') cam.position.set(r * 1.65, r * 0.18, 0);
    else if (v === 'top') cam.position.set(0, r * 1.85, r * 0.08);
    cam.lookAt(0, 0, 0);
    ctrl.update();
  };

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoOrbit;
    }
  }, [autoOrbit]);

  useEffect(() => {
    for (const m of matsRef.current) {
      m.wireframe = wireframe;
      m.needsUpdate = true;
    }
  }, [wireframe]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.MeshStandardMaterial[] = [];

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setStatus('error');
      return;
    }

    const w = Math.max(280, container.clientWidth);
    const h = Math.max(280, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, w / h, 1, 4000);
    camera.position.set(260, 190, 260);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.05;
    controls.minDistance = 80;
    controls.maxDistance = 900;
    controls.maxPolarAngle = Math.PI * 0.49;
    controlsRef.current = controls;

    // Pause gentle auto-orbit as soon as the visitor grabs the model
    const onStartDrag = () => setAutoOrbit(false);
    controls.addEventListener('start', onStartDrag);

    // Balanced studio lighting for pastel blue / pink / white PLA + steel rails
    const hemi = new THREE.HemisphereLight(0xf3f7fb, 0x1e2430, 1.35);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 1.55);
    key.position.set(260, 380, 240);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xc8e1f5, 0.72);
    fill.position.set(-280, 160, -180);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xf2d1ea, 0.52);
    rim.position.set(-60, 220, 320);
    scene.add(rim);

    const pivotGroup = new THREE.Group();
    const modelRoot = new THREE.Group();
    pivotGroup.add(modelRoot);
    scene.add(pivotGroup);

    const grid = new THREE.GridHelper(520, 20, 0x3b4454, 0x1f2530);
    grid.position.y = -1;
    scene.add(grid);

    // Fetch compiled polygonized Onshape mesh
    Promise.all([
      fetch('./models/v3_gantry_compiled.json').then((r) => {
        if (!r.ok) throw new Error('Manifest unavailable');
        return r.json() as Promise<CompiledManifest>;
      }),
      fetch('./models/v3_gantry_compiled.bin').then((r) => {
        if (!r.ok) throw new Error('Binary geometry unavailable');
        return r.arrayBuffer();
      }),
    ])
      .then(([manifest, binBuf]) => {
        if (disposed) return;

        for (const m of manifest.materials) {
          const lum = (m.color[0] + m.color[1] + m.color[2]) / 3;
          const isSteel = Math.abs(m.color[0] - m.color[2]) < 0.04 && lum > 0.35 && lum < 0.78;
          const mat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(m.color[0], m.color[1], m.color[2]),
            roughness: isSteel ? 0.32 : 0.42,
            metalness: isSteel ? 0.65 : 0.06,
          });
          materials.push(mat);
        }
        matsRef.current = materials;

        const eeGroup = new THREE.Group();
        if (manifest.ee_pivot_three) {
          eeGroup.position.set(
            manifest.ee_pivot_three[0],
            manifest.ee_pivot_three[1],
            manifest.ee_pivot_three[2]
          );
        }
        modelRoot.add(eeGroup);

        for (const dc of manifest.draw_calls) {
          const posArr = new Float32Array(binBuf, dc.posOffset, dc.vertexCount * 3);
          const nrmArr = new Float32Array(binBuf, dc.nrmOffset, dc.vertexCount * 3);
          const idxArr = new Uint32Array(binBuf, dc.idxOffset, dc.idxCount);

          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
          geo.setAttribute('normal', new THREE.BufferAttribute(nrmArr, 3));
          geo.setIndex(new THREE.BufferAttribute(idxArr, 1));
          geometries.push(geo);

          const mesh = new THREE.Mesh(geo, materials[dc.material] || materials[0]);
          if (dc.stage === 'eeStage' || dc.stage === 'plunger') {
            eeGroup.add(mesh);
          } else {
            modelRoot.add(mesh);
          }
        }

        // Rotate CAD assembly 180 deg around Y so front (+Z) and right Z-tower (+X) match the studio renders
        pivotGroup.rotation.y = Math.PI;
        pivotGroup.updateMatrixWorld(true);

        // Center assembly cleanly and sit feet flush on the studio grid
        const box = new THREE.Box3().setFromObject(pivotGroup);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        pivotGroup.position.set(-center.x, -center.y, -center.z);
        grid.position.y = -size.y / 2 - 0.5;

        const maxDim = Math.max(size.x, size.y, size.z);
        const r = maxDim * 0.92;
        radiusRef.current = r;
        controls.minDistance = r * 0.55;
        controls.maxDistance = r * 3.8;
        camera.position.set(r * 1.15, r * 0.85, r * 1.15);
        camera.lookAt(0, 0, 0);
        controls.update();

        const tris = manifest.stats?.compiled_triangles ?? 0;
        const draws = manifest.stats?.compiled_draw_calls ?? manifest.draw_calls.length;
        setStatsText(`${(tris / 1000).toFixed(1)}k tris · ${draws} draws · Onshape CAD`);
        setStatus('ready');
      })
      .catch(() => {
        if (!disposed) setStatus('error');
      });

    const onResize = () => {
      if (!container || !renderer) return;
      const nw = Math.max(240, container.clientWidth);
      const nh = Math.max(240, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    const animate = () => {
      if (disposed || !renderer) return;
      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onStartDrag);
      controls.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div className="cad-carousel">
      <div className="cad-carousel-bar">
        <div className="cad-carousel-tabs" role="tablist" aria-label="3D camera views">
          {(['iso', 'front', 'side', 'top'] as ViewPreset[]).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={preset === v}
              className={`cad-tab${preset === v ? ' is-active' : ''}`}
              style={{ textTransform: 'capitalize' }}
              onClick={() => applyView(v)}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="cad-carousel-actions">
          <button
            type="button"
            className={`gantry-icon-btn${autoOrbit ? ' is-active' : ''}`}
            onClick={() => setAutoOrbit((a) => !a)}
          >
            {autoOrbit ? <Pause size={12} /> : <Play size={12} />}
            Orbit
          </button>
          <button
            type="button"
            className={`gantry-icon-btn${wireframe ? ' is-active' : ''}`}
            onClick={() => setWireframe((w) => !w)}
          >
            <Box size={12} />
            Wire
          </button>
          <button
            type="button"
            className="gantry-icon-btn"
            onClick={() => applyView('iso')}
            aria-label="Reset camera"
          >
            <RotateCcw size={12} />
          </button>
        </div>
      </div>

      <div
        className="cad-carousel-stage"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(146,196,226,0.12), rgba(11,13,17,0.96) 68%)',
          cursor: 'grab',
        }}
      >
        <div ref={mountRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />

        {status === 'loading' && (
          <div
            className="mono"
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.84rem',
              color: 'var(--ink-muted)',
              pointerEvents: 'none',
            }}
          >
            Loading polygonized Onshape mesh (2.25 MB)…
          </div>
        )}

        {status === 'error' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
            }}
          >
            <img
              src="./media/huedini/render-iso-hero.png"
              alt="Hue-Dini V3 isometric CAD render"
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
        )}
      </div>

      <div
        className="cad-carousel-caption"
        style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.5rem' }}
      >
        <span>Drag to orbit · Scroll to zoom · Right-drag to pan</span>
        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
          {statsText}
        </span>
      </div>
    </div>
  );
}
