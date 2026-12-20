/* ==========================================================================
   SWISS TIME EXPERT — TRANSMISSION 3D (ETA 6498-1, 4 MOBILES SANS AIGUILLE)
   Fichier partagé : racine du dépôt (../transmission-eta6498.js depuis FR/, EN/, DE/)
   v5 : Fix sparizione allo zoom con 2 dita su touchpad (near plane dinamico,
        minDistance/maxDistance calibrati, zoomSpeed smorzato, preventDefault su
        pinch-wheel) + tasti lente 🔍 + / − solo su desktop/Windows.
   ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const TRANSMISSION_PARTS_I18N = {
  fr: {
    badge: 'Fiche Composant',
    teethLabel: 'Denture / Rapport',
    matLabel: 'Matière & Finition',
    roleLabel: 'Rôle cinématique',
    zoomInTitle: 'Zoom avant (maintenir appuyé)',
    zoomOutTitle: 'Zoom arrière (maintenir appuyé)',
    rotateBtn: '↻ Rotation',
    centerBtn: 'Centrer',
    fullscreenBtn: '⛶ Plein écran',
    exitFsBtn: '✕ Quitter',
    loadError: 'Modèle introuvable : placez train-eta6498-4pcs.glb à la racine du dépôt.',
    parts: {
      B: {
        repere: 'B — Barillet (180)',
        name: 'Barillet complet (Tambour, Ressort, Arbre, Couvercle)',
        teeth: 'Z = 72 dents · Rapport 6 : 1 (→ centre)',
        material: 'Laiton horloger & acier trempé',
        role: 'Accumule l’énergie mécanique et entraîne le pignon de centre.'
      },
      C: {
        repere: 'C — Roue de centre (201)',
        name: 'Roue de centre (Grande moyenne)',
        teeth: 'Z = 64 / z = 12 · 1 tour / heure',
        material: 'Laiton doré & pignon acier poli',
        role: 'Transmet le couple principal et commande la minuterie.'
      },
      M: {
        repere: 'M — Roue moyenne (210)',
        name: 'Roue de troisième (Petite moyenne)',
        teeth: 'Z = 60 / z = 8 · Rapport 7,5 : 1',
        material: 'Laiton doré & acier roulé',
        role: 'Démultiplie la rotation vers la roue de seconde.'
      },
      S: {
        repere: 'S — Roue de seconde (220)',
        name: 'Roue de seconde (4e)',
        teeth: 'Z = 60 / z = 8 · 1 tour / minute',
        material: 'Laiton doré & pivot prolongé 6 h',
        role: 'Fournit la base de temps à la minute et alimente l’échappement.'
      }
    }
  },
  en: {
    badge: 'Component Spec',
    teethLabel: 'Teeth / Ratio',
    matLabel: 'Material & Finish',
    roleLabel: 'Kinematic role',
    zoomInTitle: 'Zoom in (hold)',
    zoomOutTitle: 'Zoom out (hold)',
    rotateBtn: '↻ Spin',
    centerBtn: 'Center',
    fullscreenBtn: '⛶ Fullscreen',
    exitFsBtn: '✕ Exit',
    loadError: 'Model not found: place train-eta6498-4pcs.glb at the repository root.',
    parts: {
      B: {
        repere: 'B — Barrel (180)',
        name: 'Complete Barrel (Drum, Mainspring, Arbor, Cover)',
        teeth: 'Z = 72 teeth · 6 : 1 ratio (→ center)',
        material: 'Watchmaking brass & hardened steel',
        role: 'Stores mechanical energy and drives the center pinion.'
      },
      C: {
        repere: 'C — Center Wheel (201)',
        name: 'Center Wheel (Great Wheel)',
        teeth: 'Z = 64 / z = 12 · 1 rev / hour',
        material: 'Gilt brass & polished steel pinion',
        role: 'Transmits main torque and drives the motion work.'
      },
      M: {
        repere: 'M — Third Wheel (210)',
        name: 'Third Wheel',
        teeth: 'Z = 60 / z = 8 · 7.5 : 1 ratio',
        material: 'Gilt brass & burnished steel',
        role: 'Steps up angular speed toward the fourth/seconds wheel.'
      },
      S: {
        repere: 'S — Fourth / Seconds Wheel (220)',
        name: 'Seconds Wheel',
        teeth: 'Z = 60 / z = 8 · 1 rev / minute',
        material: 'Gilt brass & 6 o’clock extended pivot',
        role: 'Delivers the one-minute reference and feeds the escapement.'
      }
    }
  },
  de: {
    badge: 'Bauteil-Datenblatt',
    teethLabel: 'Zähne / Übersetzung',
    matLabel: 'Werkstoff & Finish',
    roleLabel: 'Funktion',
    zoomInTitle: 'Vergrössern (halten)',
    zoomOutTitle: 'Verkleinern (halten)',
    rotateBtn: '↻ Lauf',
    centerBtn: 'Zentrieren',
    fullscreenBtn: '⛶ Vollbild',
    exitFsBtn: '✕ Beenden',
    loadError: 'Modell nicht gefunden: train-eta6498-4pcs.glb im Stammverzeichnis ablegen.',
    parts: {
      B: {
        repere: 'B — Federhaus (180)',
        name: 'Federhaus komplett (Trommel, Feder, Welle, Deckel)',
        teeth: 'Z = 72 Zähne · 6 : 1 (→ Zentrum)',
        material: 'Uhrmachermessing & gehärteter Stahl',
        role: 'Speichert mechanische Energie und treibt das Minutentrieb an.'
      },
      C: {
        repere: 'C — Zentrumrad (201)',
        name: 'Zentrumrad (Grosses Bodenrad)',
        teeth: 'Z = 64 / z = 12 · 1 U/h',
        material: 'Messing vergoldet & Stahlritzel',
        role: 'Überträgt das Hauptdrehmoment und das Zeigerwerk.'
      },
      M: {
        repere: 'M — Kleinbodenrad (210)',
        name: 'Kleinbodenrad (3. Rad)',
        teeth: 'Z = 60 / z = 8 · 7,5 : 1',
        material: 'Messing vergoldet & polierter Stahl',
        role: 'Untersetzt die Drehung zum Sekundenrad.'
      },
      S: {
        repere: 'S — Sekundenrad (220)',
        name: 'Sekundenrad',
        teeth: 'Z = 60 / z = 8 · 1 U/min',
        material: 'Messing vergoldet & Zapfen bei 6 h',
        role: 'Liefert den Minutentakt und versorgt die Hemmung.'
      }
    }
  }
};

export const TRANSMISSION_PIVOTS_ETA6498 = {
  B: { x: 0.0084, y: -0.00055, z: 0.0045 },
  C: { x: 0.0, y: -0.00205, z: 0.0 },
  M: { x: -0.006074, y: 0.001275, z: 0.002662 },
  S: { x: -0.01025, y: 0.0021, z: 0.0 }
};

const GEAR_SIGNS = { B: 1, C: -1, M: 1, S: -1 };
const GEAR_SPEEDS = { B: 0.12, C: 0.36, M: 0.72, S: 1.44 };

function detectLang(explicitLang) {
  const raw = (explicitLang || document.documentElement.lang || 'fr').toLowerCase();
  if (raw.startsWith('de')) return 'de';
  if (raw.startsWith('en')) return 'en';
  return 'fr';
}

function isMobileViewport() {
  return Boolean(
    window.__STE_IS_MOBILE__ ||
    (window.matchMedia && window.matchMedia('(max-width: 768px)').matches)
  );
}

function classifyPartKey(mesh) {
  let chain = '';
  let cur = mesh;
  while (cur) {
    if (cur.name) chain += ' ' + cur.name;
    cur = cur.parent;
  }
  if (/180|barrel|tambour|drum|mainspring|ressort/i.test(chain)) return 'B';
  if (/201|centre|center/i.test(chain)) return 'C';
  if (/210|third|troisi[eè]me/i.test(chain)) return 'M';
  if (/220|second|seconde/i.test(chain)) return 'S';
  return null;
}

function computeMeshCenterWorld(mesh) {
  mesh.updateWorldMatrix(true, false);
  const box = new THREE.Box3().setFromObject(mesh);
  if (box.isEmpty()) return new THREE.Vector3();
  return box.getCenter(new THREE.Vector3());
}

export function initTransmission3D(options = {}) {
  const containerId = options.containerId || 'canvas-container-transmission';
  const container = document.getElementById(containerId);
  if (!container || container.dataset.steInit === '1') return null;
  container.dataset.steInit = '1';

  const lang = detectLang(options.lang);
  const i18n = TRANSMISSION_PARTS_I18N[lang] || TRANSMISSION_PARTS_I18N.fr;
  const modelUrl = options.modelUrl || '../train-eta6498-4pcs.glb';

  const scene = new THREE.Scene();
  const width = container.clientWidth || 800;
  const height = container.clientHeight || 430;

  // Near plane ultra-fine per evitare il clipping su modelli in metri (ETA 6498-1 ~0.036 m)
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.0001, 20);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.42;
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  // Ambiente & Illuminazione rinforzata
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 1.12;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x475569, 2.2));

  const keyLight = new THREE.DirectionalLight(0xfff8e1, 2.6);
  keyLight.position.set(0.06, 0.14, 0.16);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xeef6ff, 1.45);
  fillLight.position.set(-0.09, -0.05, 0.12);
  scene.add(fillLight);

  const backLight = new THREE.DirectionalLight(0xfff2cc, 1.35);
  backLight.position.set(-0.04, 0.10, -0.14);
  scene.add(backLight);

  const rimLight = new THREE.DirectionalLight(0xffdf85, 1.55);
  rimLight.position.set(0.12, -0.06, -0.08);
  scene.add(rimLight);
  backLight.position.set(-0.04, 0.10, -0.14);
  scene.add(backLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enableZoom = true;
  // Rallenta lo zoom del touchpad per evitare salti fuori dalla scena
  controls.zoomSpeed = 0.65;
  controls.minDistance = 0.008;
  controls.maxDistance = 0.16;


  // Stili dedicati fullscreen per ingrandire dock, lenti e pulsanti
  if (!document.getElementById('ste-tx-fs-style')) {
    const styleEl = document.createElement('style');
    styleEl.id = 'ste-tx-fs-style';
    styleEl.textContent = `
      #${containerId}:fullscreen .ste-tx-dock,
      #${containerId}:-webkit-full-screen .ste-tx-dock {
        bottom: 26px !important;
        padding: 12px 18px !important;
        gap: 12px !important;
        border-radius: 14px !important;
      }
      #${containerId}:fullscreen .ste-tx-dock .train-btn,
      #${containerId}:-webkit-full-screen .ste-tx-dock .train-btn {
        padding: 11px 18px !important;
        font-size: 1.05rem !important;
        border-radius: 9px !important;
      }
      #${containerId}:fullscreen .ste-tx-popup,
      #${containerId}:-webkit-full-screen .ste-tx-popup {
        top: 24px !important;
        left: 24px !important;
        max-width: 420px !important;
        font-size: 0.96rem !important;
        padding: 16px 20px !important;
      }
    `;
    document.head.appendChild(styleEl);
  }

  // Pop-up scheda componente al tocco / clic
  const popup = document.createElement('div');
  popup.className = 'ste-tx-popup';
  popup.style.cssText = [
    'position:absolute;top:12px;left:12px;z-index:25;display:none;',
    'max-width:300px;background:rgba(13,19,31,0.95);border:1px solid #d4af37;',
    'border-left:4px solid #d4af37;border-radius:8px;padding:11px 13px;',
    'color:#f8fafc;font-size:0.82rem;box-shadow:0 10px 24px rgba(0,0,0,0.55);'
  ].join('');
  popup.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
      <span style="color:#ffd43b;font-weight:800;font-size:0.72rem;text-transform:uppercase;">${i18n.badge}</span>
      <button type="button" data-close style="background:none;border:none;color:#cbd5e1;font-size:1rem;cursor:pointer;">✕</button>
    </div>
    <div data-name style="font-weight:700;font-size:0.95rem;margin-bottom:6px;">—</div>
    <div style="color:#94a3b8;font-size:0.74rem;">${i18n.teethLabel}</div>
    <div data-teeth style="font-weight:600;margin-bottom:4px;">—</div>
    <div style="color:#94a3b8;font-size:0.74rem;">${i18n.matLabel}</div>
    <div data-mat style="font-weight:600;margin-bottom:4px;">—</div>
    <div style="color:#94a3b8;font-size:0.74rem;">${i18n.roleLabel}</div>
    <div data-role style="color:#e2e8f0;">—</div>
  `;
  container.appendChild(popup);
  popup.querySelector('[data-close]').addEventListener('click', () => {
    popup.style.display = 'none';
  });

  // Barra controlli desktop only: 🔍 + / 🔍 −, Rotation, Centrer, Plein écran
  let spinEnabled = typeof options.spinEnabled === 'boolean' ? options.spinEnabled : false;
  let elapsed = 0;

  const dock = document.createElement('div');
  dock.className = 'ste-tx-dock';
  dock.style.cssText = [
    'position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:24;',
    'display:' + (isMobileViewport() ? 'none' : 'flex') + ';',
    'flex-wrap:nowrap;align-items:center;gap:6px;',
    'background:rgba(13,19,31,0.92);border:1px solid rgba(212,175,55,0.55);',
    'border-radius:10px;padding:6px 10px;color:#f8fafc;font-size:0.78rem;'
  ].join('');
  dock.innerHTML = `
    <button type="button" data-zoom-in class="train-btn" title="${i18n.zoomInTitle}">🔍 +</button>
    <button type="button" data-zoom-out class="train-btn" title="${i18n.zoomOutTitle}">🔍 −</button>
    <button type="button" data-spin class="train-btn ${spinEnabled ? 'active' : ''}">${i18n.rotateBtn}</button>
    <button type="button" data-reset class="train-btn">${i18n.centerBtn}</button>
    <button type="button" data-fs class="train-btn">${i18n.fullscreenBtn}</button>
  `;
  container.appendChild(dock);

  const root = new THREE.Group();
  // Angolazione 3D leggera per valorizzare profondità, pignoni e spessori
  root.rotation.set(0.22, -0.32, 0.04);
  scene.add(root);

  const partEntries = [];
  const pickables = [];

  function updateZoomBoundsFromSize(maxDim) {
    controls.minDistance = Math.max(0.004, maxDim * 0.35);
    controls.maxDistance = Math.max(0.08, maxDim * 4.5);
    camera.near = Math.max(0.00005, maxDim * 0.004);
    camera.far = Math.max(5, maxDim * 200);
    camera.updateProjectionMatrix();
  }

  function applyZoomScale(scaleFactor) {
    const offset = camera.position.clone().sub(controls.target);
    const currentDist = offset.length() || 0.03;
    const clampedDist = THREE.MathUtils.clamp(
      currentDist * scaleFactor,
      controls.minDistance,
      controls.maxDistance
    );
    offset.setLength(clampedDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  // Blocca lo zoom di pagina su pinch/ctrl+wheel dal touchpad e applica uno zoom controllato
  renderer.domElement.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        e.stopPropagation();
        const factor = e.deltaY < 0 ? 0.92 : 1.08;
        applyZoomScale(factor);
      }
    },
    { passive: false }
  );

  // Tasti lente 🔍 + / 🔍 − con tenuta continua
  let zoomHoldTimer = null;
  function bindZoomBtn(selector, scaleFactor) {
    const btn = dock.querySelector(selector);
    if (!btn) return;
    const start = (e) => {
      e.preventDefault();
      applyZoomScale(scaleFactor);
      clearInterval(zoomHoldTimer);
      zoomHoldTimer = setInterval(() => applyZoomScale(scaleFactor), 65);
    };
    const stop = () => {
      clearInterval(zoomHoldTimer);
      zoomHoldTimer = null;
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
  }
  bindZoomBtn('[data-zoom-in]', 0.88);
  bindZoomBtn('[data-zoom-out]', 1.14);

  function fitCameraToRoot() {
    root.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(root);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 0.03;
    updateZoomBoundsFromSize(maxDim);

    const zoomFactor = isMobileViewport() ? 1.38 : 1.08;
    const dist = (maxDim / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * zoomFactor;
    controls.target.copy(center);
    camera.position.set(center.x + dist * 0.08, center.y + dist * 0.18, center.z + dist * 0.94);
    controls.update();
  }

  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      const sourceScene = gltf.scene;
      sourceScene.updateWorldMatrix(true, true);

      const buckets = { B: [], C: [], M: [], S: [] };
      const keptMeshes = [];
      sourceScene.traverse((obj) => {
        if (!obj.isMesh) return;
        const key = classifyPartKey(obj);
        if (!key || !buckets[key]) {
          obj.visible = false;
          return;
        }
        buckets[key].push(obj);
        keptMeshes.push(obj);
      });

      Object.entries(buckets).forEach(([key, meshes]) => {
        if (!meshes.length) return;
        const pCfg = TRANSMISSION_PIVOTS_ETA6498[key];
        const pivotPos = pCfg
          ? new THREE.Vector3(pCfg.x, pCfg.y, pCfg.z)
          : computeMeshCenterWorld(meshes[0]);

        const pivot = new THREE.Group();
        pivot.position.copy(pivotPos);
        pivot.userData.partKey = key;
        root.add(pivot);

        meshes.forEach((mesh) => {
          mesh.userData.partKey = key;
          pivot.attach(mesh);
          pickables.push(mesh);
        });

        partEntries.push({ key, pivot, basePos: pivotPos.clone() });
      });

      if (!partEntries.length) {
        keptMeshes.forEach((m) => {
          m.visible = true;
          root.add(m);
          pickables.push(m);
        });
      }

      fitCameraToRoot();
    },
    undefined,
    () => {
      const err = document.createElement('div');
      err.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#ffd43b;padding:16px;text-align:center;';
      err.textContent = i18n.loadError;
      container.appendChild(err);
    }
  );

  const spinBtn = dock.querySelector('[data-spin]');
  spinBtn.addEventListener('click', () => {
    spinEnabled = !spinEnabled;
    spinBtn.classList.toggle('active', spinEnabled);
    if (!spinEnabled) {
      partEntries.forEach((entry) => entry.pivot.rotation.set(0, 0, 0));
    }
  });

  dock.querySelector('[data-reset]').addEventListener('click', () => {
    partEntries.forEach((entry) => {
      entry.pivot.position.copy(entry.basePos);
      entry.pivot.rotation.set(0, 0, 0);
    });
    fitCameraToRoot();
  });

  const fsBtn = dock.querySelector('[data-fs]');
  fsBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    if (!hits.length) {
      popup.style.display = 'none';
      return;
    }
    const key = hits[0].object.userData.partKey;
    const spec = i18n.parts[key];
    if (!spec) return;
    popup.querySelector('[data-name]').textContent = `${spec.repere} — ${spec.name}`;
    popup.querySelector('[data-teeth]').textContent = spec.teeth;
    popup.querySelector('[data-mat]').textContent = spec.material;
    popup.querySelector('[data-role]').textContent = spec.role;
    popup.style.display = 'block';
  });

  function onResize() {
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 430;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    dock.style.display = isMobileViewport() ? 'none' : 'flex';
    const isFs = document.fullscreenElement === container;
    fsBtn.textContent = isFs ? i18n.exitFsBtn : i18n.fullscreenBtn;
    dock.style.transform = isFs ? 'translateX(-50%) scale(1.18)' : 'translateX(-50%) scale(1)';
    dock.style.transformOrigin = 'bottom center';
  }
  window.addEventListener('resize', onResize);
  document.addEventListener('fullscreenchange', onResize);

  let lastTime = performance.now();
  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (spinEnabled) {
      elapsed += dt;
      partEntries.forEach((entry) => {
        const sign = GEAR_SIGNS[entry.key] || 1;
        const speed = GEAR_SPEEDS[entry.key] || 0.25;
        entry.pivot.rotation.y = Math.sin(elapsed * speed) * 0.06 * sign;
      });
    }
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return { scene, camera, renderer, partEntries, fitCameraToRoot };
}

if (document.getElementById('canvas-container-transmission')) {
  initTransmission3D();
}
