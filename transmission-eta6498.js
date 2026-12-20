import json, os

print("Exists map:", os.path.exists("eta_6498_1_map_v2.json"))
pivots = {}
if os.path.exists("eta_6498_1_map_v2.json"):
    with open("eta_6498_1_map_v2.json", "r", encoding="utf-8") as f:
        piv_data = json.load(f)
    pivots = piv_data.get("section_5_train_pivots", {})

js_code = """/* ==========================================================================
   SWISS TIME EXPERT — TRANSMISSION 3D (ETA 6498-1, 4 MOBILES SANS AIGUILLE)
   Mode complanaire sécurisé : pas de fallback sur C, pose GLB préservée,
   rotation douce sur l'axe de l'arbre de chaque mobile (sans désaxer le plan).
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
    explodeLabel: 'Éclaté',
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
    explodeLabel: 'Explode',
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
    explodeLabel: 'Explodiert',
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

export const TRANSMISSION_PIVOTS_ETA6498 = """ + json.dumps({
    "B": pivots.get("B_barrel_180", {"x": 0.0084, "y": -0.00055, "z": 0.0045}),
    "C": pivots.get("C_centre_wheel_201", {"x": 0.0, "y": -0.00205, "z": 0.0}),
    "M": pivots.get("M_third_wheel_210", {"x": -0.006074, "y": 0.001275, "z": 0.002662}),
    "S": pivots.get("S_second_wheel_220", {"x": -0.01025, "y": 0.0021, "z": 0.0})
}, indent=2) + """;

const GEAR_SIGNS = { B: 1, C: -1, M: 1, S: -1 };
const GEAR_SPEEDS = { B: 0.12, C: 0.36, M: 0.72, S: 1.44 };

function detectLang(explicitLang) {
  const raw = (explicitLang || document.documentElement.lang || 'fr').toLowerCase();
  if (raw.startsWith('de')) return 'de';
  if (raw.startsWith('en')) return 'en';
  return 'fr';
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

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.0005, 50);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.75;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.35));
  const keyLight = new THREE.DirectionalLight(0xfff5d6, 1.65);
  keyLight.position.set(0.06, 0.12, 0.14);
  scene.add(keyLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;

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

  // Barra controlli compatta (Dark Atelier)
  const dock = document.createElement('div');
  dock.style.cssText = [
    'position:absolute;bottom:12px;left:50%;transform:translateX(-50%);z-index:24;',
    'display:flex;flex-wrap:nowrap;align-items:center;gap:8px;',
    'background:rgba(13,19,31,0.92);border:1px solid rgba(212,175,55,0.55);',
    'border-radius:10px;padding:6px 10px;color:#f8fafc;font-size:0.78rem;'
  ].join('');
  dock.innerHTML = `
    <label style="display:flex;align-items:center;gap:5px;color:#ffd43b;font-weight:700;white-space:nowrap;">
      ${i18n.explodeLabel}
      <input type="range" data-explode min="0" max="1" step="0.01" value="0" style="width:76px;accent-color:#d4af37;">
    </label>
    <button type="button" data-spin class="train-btn active">${i18n.rotateBtn}</button>
    <button type="button" data-reset class="train-btn">${i18n.centerBtn}</button>
    <button type="button" data-fs class="train-btn">${i18n.fullscreenBtn}</button>
  `;
  container.appendChild(dock);

  const root = new THREE.Group();
  scene.add(root);

  const partEntries = []; // { key, pivot, meshes, basePos }
  const pickables = [];

  function fitCameraToRoot() {
    root.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(root);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 0.03;
    const dist = (maxDim / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.45;
    controls.target.copy(center);
    camera.position.set(center.x, center.y + dist * 0.18, center.z + dist * 0.96);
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
        // Nessun fallback su C : exclut ponts/platine/vis parasites
        if (!key || !buckets[key]) {
          obj.visible = false;
          return;
        }
        buckets[key].push(obj);
        keptMeshes.push(obj);
      });

      // Détacher les 4 mobiles en conservant leur pose mondiale exacte, puis les attacher à un pivot local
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

        partEntries.push({
          key,
          pivot,
          basePos: pivotPos.clone()
        });
      });

      // Si aucun mesh n'a matché (noms atypiques), afficher la scène filtrée sans planter
      if (!partEntries.length) {
        keptMeshes.forEach((m) => { m.visible = true; root.add(m); pickables.push(m); });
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

  let spinEnabled = true;
  let explodeAmount = 0;
  let elapsed = 0;

  const explodeInput = dock.querySelector('[data-explode]');
  explodeInput.addEventListener('input', () => {
    explodeAmount = parseFloat(explodeInput.value) || 0;
    const spread = explodeAmount * 0.008;
    const offsets = {
      B: new THREE.Vector3(0.4, 0.2, 0.8),
      C: new THREE.Vector3(0.0, 0.0, 0.4),
      M: new THREE.Vector3(-0.3, 0.1, -0.3),
      S: new THREE.Vector3(-0.6, 0.2, -0.8)
    };
    partEntries.forEach((entry) => {
      const off = offsets[entry.key] || new THREE.Vector3();
      entry.pivot.position.copy(entry.basePos).addScaledVector(off, spread);
    });
  });

  const spinBtn = dock.querySelector('[data-spin]');
  spinBtn.addEventListener('click', () => {
    spinEnabled = !spinEnabled;
    spinBtn.classList.toggle('active', spinEnabled);
  });

  dock.querySelector('[data-reset]').addEventListener('click', () => {
    explodeAmount = 0;
    explodeInput.value = '0';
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
    const isFs = document.fullscreenElement === container;
    fsBtn.textContent = isFs ? i18n.exitFsBtn : i18n.fullscreenBtn;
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
        // Rotation locale légère sans basculer le plan général du train
        entry.pivot.rotation.y = Math.sin(elapsed * speed) * 0.06 * sign;
      });
    }
    controls.update();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  return { scene, camera, renderer, partEntries };
}

if (document.getElementById('canvas-container-transmission')) {
  initTransmission3D();
}
"""

with open("transmission-eta6498.js", "w", encoding="utf-8") as f:
    f.write(js_code)

print("Updated transmission-eta6498.js", len(js_code), "bytes")