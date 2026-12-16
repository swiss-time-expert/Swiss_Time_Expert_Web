/* ==========================================================================
   ATLAS EXPO 3D — MODULE 4 : MOTEUR PRINCIPAL THREE.JS, SCÈNE & INTERFACE
   Fichier : FR/atlas/4-moteur-principal-eta6498.js
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PARTS_CATALOG } from './atlas-tabella81-eta6498.js';
import { createRemontageMiseALHeureController } from './1-remontage-mise-a-lheure-eta6498.js';
import { createRouageMinuterieController } from './2-rouage-minuterie-eta6498.js';
import { createEchappementBalancierController } from './3-echappement-balancier-eta6498.js';

const MODEL_URL = '../../ETA_6498-1_Movement_parts.glb';
const LOADER_CIRCUMFERENCE = 2 * Math.PI * 52;

// BLENDER VERIFIED PIVOTS from eta_6498_1_map.json (meters, Blender Z-up -> Three.js via root.matrixWorld)
const BLENDER_PIVOTS = {
  balance_721:  { x: -0.003905, y: 0.000124,  z: -0.010363 },
  pallet_710:   { x: -0.007773, y: 0.0003,    z: -0.00699  },
  escape_705:   { x: -0.01065,  y: -0.001887, z: -0.004747 },
  second_220:   { x: -0.01025,  y: 0.0021,    z: 0.0       },
  third_210:    { x: -0.006074, y: 0.001275,  z: 0.002662  },
  centre_201:   { x: 0.0,       y: -0.00205,  z: 0.0       },
  barrel_180:   { x: 0.0084,    y: -0.0012,   z: 0.0045    },
  crown_420:    { x: 0.0,       y: -0.00115,  z: 0.0111    },
  sliding_410:  { x: 0.0,       y: 0.0004,    z: 0.01592   },
  winding_407:  { x: 0.0,       y: 0.0004,    z: 0.01339   },
  setting1_450: { x: 2e-06,     y: 0.001522,  z: 0.01016   },
  setting2_453: { x: -0.00256,  y: 0.00185,   z: 0.007678  },
  minute_260:   { x: -0.004616, y: 0.00166,   z: 0.002398  },
  hour_250:     { x: 0.0,       y: 0.00185,   z: 0.0       },
  yoke_435:     { x: -0.008565, y: 0.00175,   z: 0.01342   },
  lever_443m:   { x: 0.001962,  y: 0.0014,    z: 0.0171    }
};

const catalogByObj = new Map(PARTS_CATALOG.map(p => [p.obj, p]));

// UI ELEMENTS
const container = document.getElementById('canvas-atlas');
const partsListEl = document.getElementById('parts-list');
const searchInput = document.getElementById('part-search');
const groupFilter = document.getElementById('group-filter');
const visibleCountEl = document.getElementById('visible-count');
const tictacHudEl = document.getElementById('tictac-hud');
const lampTicEl = document.getElementById('lamp-tic');
const lampTacEl = document.getElementById('lamp-tac');
const tictacDetailEl = document.getElementById('tictac-detail');
const barrelHudEl = document.getElementById('barrel-hud');
const chargeBarFillEl = document.getElementById('charge-bar-fill');
const chargeDetailEl = document.getElementById('charge-detail');
const speedSliderEl = document.getElementById('speed-slider');
const speedLabelEl = document.getElementById('speed-label');
const explodeSliderEl = document.getElementById('explode-slider');
const explodePhaseLabelEl = document.getElementById('explode-phase-label');
const drawerEl = document.getElementById('atlas-drawer');
const xrayBtn = document.getElementById('btn-xray');
const clickToLoadEl = document.getElementById('atlas-click-to-load');
const start3DBtn = document.getElementById('btn-start-3d');
const loaderEl = document.getElementById('atlas-loader');
const loaderRingEl = document.getElementById('loader-ring-progress');
const loaderPercentEl = document.getElementById('loader-percent');
const loaderText = document.getElementById('loader-text');

// THREE.JS SETUP WITH ANTI-GLARE CALIBRATED LIGHTING (SIDES A & B)
const scene = new THREE.Scene();
window.__atlasScene = scene;

window.__diag705 = function diag705() {
  const rows = [];
  scene.traverse((o) => {
    const n = o.name || '';
    const cat = o.userData?.catalogObj || '';
    if (/705|mesh4212/i.test(n) || /705|escape/i.test(cat)) {
      rows.push({
        type: o.type,
        isMesh: Boolean(o.isMesh),
        name: n,
        parent: o.parent?.name || '(unnamed)',
        parentIsPivot: Boolean(o.parent?.userData?.isKinematicPivot),
        catalogObj: cat,
        visible: o.visible,
        rotY: Number((o.rotation?.y ?? 0).toFixed(4)),
        pos: (o.position ? o.position.toArray().map(v => Number(v.toFixed(5))) : [])
      });
    }
  });
  console.log('[DIAG 705]', rows);
  return rows;
};
const camera = new THREE.PerspectiveCamera(
  35,
  Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
  0.01,
  200
);

const initialCamPos = new THREE.Vector3(1.15, 2.55, 2.75);
camera.position.copy(initialCamPos);

let renderer = null;
let controls = null;
let envTex = null;
let cameraFillLight = null;

// SCENE & KINEMATIC STATE
const movementGroup = new THREE.Group();
scene.add(movementGroup);

const selectionOutlineGroup = new THREE.Group();
movementGroup.add(selectionOutlineGroup);

const meshesByCatalogObj = new Map();
const meshBaseLocalPos = new WeakMap();
const meshBaseScale = new WeakMap();
const meshOrigMat = new WeakMap();
const pickableMeshes = [];

let is3DStarted = false;
let isModelReady = false;
let selectedObjName = null;
let isolatedObjName = null;
let activeGroupIsolation = null;
let xrayPlatesActive = false;

let animRunning = false;
let windRunning = false;
let setTimeRunning = false;
let panModeActive = false;
let slowFactor = 12;
let realtimeBurstTimer = null;
let simTime = 0;

const sharedReserveState = {
  mainspringReserve: 0.45
};

const movementNormal = new THREE.Vector3(0, 1, 0);

// CONTROLLERS MODULAIRES (1, 2, 3)
let remontageController = null;
let rouageController = null;
let echappementController = null;

// CIRCULAR LOADER (0% - 100%)
if (loaderRingEl) {
  loaderRingEl.style.strokeDasharray = String(LOADER_CIRCUMFERENCE.toFixed(2));
  loaderRingEl.style.strokeDashoffset = String(LOADER_CIRCUMFERENCE.toFixed(2));
}

function setCircularProgress(rawPercent, statusLabel = '') {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(rawPercent) || 0)));
  const offset = LOADER_CIRCUMFERENCE * (1 - clamped / 100);
  if (loaderRingEl) {
    loaderRingEl.style.strokeDashoffset = String(offset.toFixed(2));
  }
  if (loaderPercentEl) {
    loaderPercentEl.textContent = `${clamped}%`;
  }
  const progressbar = loaderEl?.querySelector('[role="progressbar"]');
  if (progressbar) {
    progressbar.setAttribute('aria-valuenow', String(clamped));
  }
  if (statusLabel && loaderText) {
    loaderText.textContent = statusLabel;
  }
}

function normName(n) {
  return (n || '').replace(/_/g, ' ').replace(/--/g, '–').trim();
}

function resolveCatalogKey(meshObj) {
  let cur = meshObj;
  while (cur) {
    if (cur.name && catalogByObj.has(cur.name)) return cur.name;
    const n = normName(cur.name);
    if (n && catalogByObj.has(n)) return n;
    cur = cur.parent;
  }
  cur = meshObj;
  while (cur) {
    if (cur.name) {
      const n = normName(cur.name);
      for (const key of catalogByObj.keys()) {
        if (n.startsWith(key) || key.startsWith(n)) return key;
      }
    }
    cur = cur.parent;
  }
  return meshObj.name || meshObj.parent?.name || '';
}

function getMeshesForObjNames(objNames) {
  const out = [];
  const seen = new Set();
  objNames.forEach(n => {
    const candidates = [n, n.replace(/ /g, '_'), normName(n)];
    candidates.forEach(c => {
      const list = meshesByCatalogObj.get(c);
      if (list) {
        list.forEach(m => {
          if (!seen.has(m.uuid)) {
            seen.add(m.uuid);
            out.push(m);
          }
        });
      }
    });
  });
  return out;
}

function getMeshesByPrefix(prefix) {
  const out = [];
  const seen = new Set();
  const normPref = normName(prefix).toLowerCase();
  meshesByCatalogObj.forEach((list, key) => {
    const normKey = normName(key).toLowerCase();
    if (normKey.startsWith(normPref)) {
      list.forEach(m => {
        if (!seen.has(m.uuid)) {
          seen.add(m.uuid);
          out.push(m);
        }
      });
    }
  });
  return out;
}

function getCenterOfObjects(objNames) {
  const meshes = getMeshesForObjNames(objNames);
  if (meshes.length === 0) return null;
  movementGroup.updateMatrixWorld(true);
  const box = new THREE.Box3();
  meshes.forEach(m => box.expandByObject(m));
  const worldCenter = box.getCenter(new THREE.Vector3());
  return movementGroup.worldToLocal(worldCenter);
}

function buildPivotAtLocalAnchor(partObjNames, localAnchorPoint, fallbackPrefix = '', keepAnchorY = false) {
  let meshes = getMeshesForObjNames(partObjNames);
  if (meshes.length === 0 && fallbackPrefix) {
    meshes = getMeshesByPrefix(fallbackPrefix);
  }
  if (meshes.length === 0) return null;

  movementGroup.updateMatrixWorld(true);
  const partBox = new THREE.Box3();
  meshes.forEach(m => partBox.expandByObject(m));
  const partLocalCenter = movementGroup.worldToLocal(partBox.getCenter(new THREE.Vector3()));

  const anchor = localAnchorPoint ? localAnchorPoint.clone() : partLocalCenter.clone();
  if (!keepAnchorY) {
    anchor.y = partLocalCenter.y;
  }

  const pivot = new THREE.Group();
  pivot.position.copy(anchor);
  movementGroup.add(pivot);
  pivot.updateMatrixWorld(true);

  meshes.forEach(m => {
    pivot.attach(m);
    meshBaseLocalPos.set(m, m.position.clone());
  });
  pivot.userData.isKinematicPivot = true;
  return pivot;
}

function buildPivotWithJewelAnchor(partObjNames, jewelObjNames = [], fallbackPrefix = '') {
  const jewelCenter = jewelObjNames.length > 0 ? getCenterOfObjects(jewelObjNames) : null;
  return buildPivotAtLocalAnchor(partObjNames, jewelCenter, fallbackPrefix);
}

function buildFlexPivot(springObjNames, anchorScrewObjNames) {
  const springMeshes = getMeshesForObjNames(springObjNames);
  if (springMeshes.length === 0) return null;
  const screwCenter = getCenterOfObjects(anchorScrewObjNames);
  return buildPivotAtLocalAnchor(springObjNames, screwCenter);
}

// AZURE/CYAN SELECTION OUTLINE (0x22d3ee) + dark contrast edge
const outlineAzureMat = new THREE.LineBasicMaterial({ color: 0x22d3ee });
const outlineDarkContrastMat = new THREE.LineBasicMaterial({ color: 0x071824 });

function clearSelectionOutline() {
  while (selectionOutlineGroup.children.length > 0) {
    const child = selectionOutlineGroup.children.pop();
    child.geometry?.dispose();
  }
}

function updateSelectionOutline(meshList) {
  clearSelectionOutline();
  if (!meshList || meshList.length === 0) return;

  movementGroup.updateMatrixWorld(true);
  const invMovMatrix = movementGroup.matrixWorld.clone().invert();

  meshList.forEach(mesh => {
    if (!mesh.geometry || !mesh.visible) return;
    const baseMatrix = new THREE.Matrix4().copy(invMovMatrix).multiply(mesh.matrixWorld);

    const azureGeo = new THREE.EdgesGeometry(mesh.geometry, 18);
    const azureLines = new THREE.LineSegments(azureGeo, outlineAzureMat);
    azureLines.matrixAutoUpdate = false;
    azureLines.matrix.copy(baseMatrix);
    azureLines.matrix.decompose(azureLines.position, azureLines.quaternion, azureLines.scale);
    selectionOutlineGroup.add(azureLines);

    const darkGeo = new THREE.EdgesGeometry(mesh.geometry, 18);
    const darkLines = new THREE.LineSegments(darkGeo, outlineDarkContrastMat);
    darkLines.matrixAutoUpdate = false;
    const expandScale = new THREE.Matrix4().makeScale(1.006, 1.006, 1.006);
    darkLines.matrix.copy(baseMatrix).multiply(expandScale);
    darkLines.matrix.decompose(darkLines.position, darkLines.quaternion, darkLines.scale);
    selectionOutlineGroup.add(darkLines);
  });
}

// DRAWER TOGGLE
function toggleDrawer() {
  drawerEl?.classList.toggle('collapsed');
}
document.getElementById('btn-toggle-drawer')?.addEventListener('click', toggleDrawer);
document.getElementById('drawer-tab')?.addEventListener('click', toggleDrawer);

// X-RAY PLATINES ONLY
function isPlateOrBridgeObj(objName) {
  const n = normName(objName);
  return (
    n.startsWith('100 Main Plate') ||
    n.startsWith('105M Barrel bridge') ||
    n.startsWith('110 Train wheel bridge') ||
    n.startsWith('121 Balancing bridge') ||
    n.startsWith('125 Pallet bridge')
  );
}

function isRubyJewelMesh(mesh, objName) {
  const nameL = ((mesh.name || '') + ' ' + (objName || '')).toLowerCase();
  if (nameL.includes('rubis') || nameL.includes('ruby')) return true;
  const matName = ((mesh.material && mesh.material.name) || '').toLowerCase();
  if (matName.includes('ruby') || matName.includes('rubis')) return true;
  const col = mesh.material && mesh.material.color;
  if (col && col.r > 0.45 && col.g < 0.22 && col.b < 0.22) return true;
  return false;
}

function applyRubyGemStyle(baseMat) {
  const gem = baseMat.clone();
  if ('color' in gem) gem.color.setHex(0xb91c3c);
  if ('emissive' in gem) {
    gem.emissive.setHex(0x5c091a);
    gem.emissiveIntensity = 0.45;
  }
  if ('roughness' in gem) gem.roughness = 0.12;
  if ('metalness' in gem) gem.metalness = 0.05;
  if ('clearcoat' in gem) gem.clearcoat = 1.0;
  if ('clearcoatRoughness' in gem) gem.clearcoatRoughness = 0.06;
  gem.transparent = true;
  gem.opacity = 0.84;
  gem.depthWrite = true;
  return gem;
}

function setXrayState(active) {
  xrayPlatesActive = Boolean(active);
  if (xrayBtn) {
    xrayBtn.classList.toggle('xray-on', xrayPlatesActive);
    xrayBtn.classList.toggle('active', xrayPlatesActive);
    xrayBtn.setAttribute('aria-pressed', String(xrayPlatesActive));
  }
  applyVisibilityAndHighlight();
}

xrayBtn?.addEventListener('click', () => {
  setXrayState(!xrayPlatesActive);
});

function renderSidebar() {
  if (!partsListEl || !searchInput || !groupFilter || !visibleCountEl) return;
  const q = searchInput.value.trim().toLowerCase();
  const grp = groupFilter.value;

  const filtered = PARTS_CATALOG.filter(p => {
    if (grp !== 'ALL' && p.group !== grp) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.mat.toLowerCase().includes(q) ||
      p.lube.toLowerCase().includes(q) ||
      p.teeth.toLowerCase().includes(q) ||
      p.ratio.toLowerCase().includes(q) ||
      p.note.toLowerCase().includes(q) ||
      p.groupLabel.toLowerCase().includes(q)
    );
  });

  visibleCountEl.textContent = 'Calibre ETA 6498-1';
  partsListEl.innerHTML = '';

  let currentGroup = '';
  filtered.forEach(part => {
    if (part.group !== currentGroup) {
      currentGroup = part.group;
      const isGroupIso = activeGroupIsolation === part.group;
      const gh = document.createElement('div');
      gh.className = 'group-header' + (isGroupIso ? ' active-group' : '');
      gh.innerHTML = `<span>${part.groupLabel}</span><span class="group-badge-action">${isGroupIso ? '✓ Isolé' : 'Isoler'}</span>`;
      gh.addEventListener('click', () => toggleGroupIsolation(part.group));
      partsListEl.appendChild(gh);
    }

    const isSelected = selectedObjName === part.obj;
    const isDry = part.lube.toLowerCase().startsWith('à sec');
    const shortLube = isDry ? 'À sec' : part.lube.split('(')[0].trim();

    const item = document.createElement('div');
    item.className = 'part-item' + (isSelected ? ' selected' : '');
    item.dataset.obj = part.obj;
    item.innerHTML = `
      <div class="part-item-top">
        <span>${part.name}</span>
        <span class="part-code">${part.code}</span>
      </div>
      <div class="part-item-sub">
        <span>${part.teeth !== '—' ? part.teeth : part.mat.split(',')[0]}</span>
        <span class="lube-pill-mini ${isDry ? 'dry' : ''}">${shortLube}</span>
      </div>
      <div class="part-tech-sheet">
        <div class="tech-grid">
          <span class="tech-k">Réf. ETA :</span><span class="tech-v">${part.code}</span>
          <span class="tech-k">Matériau :</span><span class="tech-v">${part.mat}</span>
          <span class="tech-k">Denture / Cote :</span><span class="tech-v teeth">${part.teeth}</span>
          <span class="tech-k">Rapport :</span><span class="tech-v ratio">${part.ratio}</span>
          <span class="tech-k">Lubrification :</span><span class="tech-v lube">${part.lube}</span>
        </div>
        <div class="tech-note">${part.note}</div>
        <div class="tech-actions">
          <button type="button" class="yt-btn btn-inline-zoom">🔍 Centrer</button>
        </div>
      </div>
    `;

    item.addEventListener('click', (e) => {
      if (e.target.closest('.btn-inline-zoom')) {
        e.stopPropagation();
        focusOnCatalogObj(part.obj);
        return;
      }
      if (e.target.closest('.part-tech-sheet')) return;
      selectPart(part.obj, false);
    });

    partsListEl.appendChild(item);
  });
}

function applyVisibilityAndHighlight() {
  if (!isModelReady) return;
  const filterVal = groupFilter ? groupFilter.value : 'ALL';
  const activeGrp = activeGroupIsolation || (filterVal !== 'ALL' ? filterVal : null);
  const allowedInGroup = activeGrp
    ? new Set(PARTS_CATALOG.filter(p => p.group === activeGrp).map(p => p.obj))
    : null;

  const selectedMeshes = [];

  meshesByCatalogObj.forEach((meshList, objName) => {
    const isPlateOrBridge = isPlateOrBridgeObj(objName);
    const isXrayOnPlate = Boolean(xrayPlatesActive && isPlateOrBridge && selectedObjName !== objName);

    let isVisible = true;
    let dimmed = false;

    if (isolatedObjName) {
      const isoCat = catalogByObj.get(isolatedObjName);
      const sameGroupAsIsolated = isoCat ? (catalogByObj.get(objName)?.group === isoCat.group) : false;
      isVisible = (objName === isolatedObjName) || sameGroupAsIsolated;
      dimmed = (objName !== isolatedObjName) && sameGroupAsIsolated;
    } else if (allowedInGroup) {
      isVisible = allowedInGroup.has(objName);
    } else if (isXrayOnPlate) {
      dimmed = true;
    }

    meshList.forEach(mesh => {
      const prevMat = mesh.material;
      const orig = meshOrigMat.get(mesh);
      if (!orig) return;

      mesh.visible = isVisible;
      mesh.userData.xrayGhost = isVisible && isXrayOnPlate;

      if (!isVisible) return;

      if (prevMat && prevMat !== orig && typeof prevMat.dispose === 'function') {
        prevMat.dispose();
      }

      const ruby = isRubyJewelMesh(mesh, objName);

      if (objName === selectedObjName || objName === isolatedObjName) {
        selectedMeshes.push(mesh);
        if (ruby) {
          mesh.material = applyRubyGemStyle(orig);
        } else {
          const hiMat = orig.clone();
          if ('emissive' in hiMat) {
            hiMat.emissive.setHex(0x22d3ee);
            hiMat.emissiveIntensity = 0.22;
          }
          mesh.material = hiMat;
        }
      } else if (dimmed && !ruby) {
        const ghost = orig.clone();
        ghost.transparent = true;
        ghost.opacity = 0.14;
        ghost.depthWrite = false;
        mesh.material = ghost;
      } else if (ruby) {
        mesh.material = applyRubyGemStyle(orig);
      } else {
        mesh.material = orig;
      }
    });
  });

  updateSelectionOutline(selectedMeshes);
  updateContextHudsVisibility();
}

function updateContextHudsVisibility() {
  const isReadableSlowMo = animRunning && slowFactor >= 4;
  tictacHudEl?.classList.toggle('visible', Boolean(isReadableSlowMo));

  const isBarrelSelected = selectedObjName && selectedObjName.startsWith('180 Movement barrel');
  barrelHudEl?.classList.toggle('visible', Boolean(windRunning || isBarrelSelected));
  updateReserveUI();
}

function updateReserveUI() {
  const pct = Math.round(sharedReserveState.mainspringReserve * 100);
  const hours = (sharedReserveState.mainspringReserve * 46).toFixed(1).replace('.', ',');
  if (chargeBarFillEl) chargeBarFillEl.style.width = `${pct}%`;
  if (chargeDetailEl) chargeDetailEl.textContent = `${pct}% (~${hours} h / 46 h)`;
}

function focusOnCatalogObj(objName) {
  if (!isModelReady || !controls) return;
  const meshList = getMeshesForObjNames([objName]);
  if (meshList.length === 0) return;
  const box = new THREE.Box3();
  meshList.forEach(m => box.expandByObject(m));
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.25);
  const dir = camera.position.clone().sub(controls.target).normalize();
  controls.target.copy(center);
  camera.position.copy(center).addScaledVector(dir, Math.max(maxDim * 2.5, 0.9));
  controls.update();
}

function selectPart(objName, shouldFocus = false) {
  selectedObjName = objName;
  isolatedObjName = null;
  if (window.innerWidth >= 768) {
    drawerEl?.classList.remove('collapsed');
  }
  renderSidebar();
  applyVisibilityAndHighlight();

  const activeEl = partsListEl?.querySelector(`.part-item[data-obj="${CSS.escape(objName)}"]`);
  if (activeEl) activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

  if (shouldFocus) focusOnCatalogObj(objName);
}

function toggleGroupIsolation(grp) {
  isolatedObjName = null;
  selectedObjName = null;
  activeGroupIsolation = activeGroupIsolation === grp ? null : grp;
  renderSidebar();
  applyVisibilityAndHighlight();
}

const playPauseBtn = document.getElementById('btn-play-pause');
const windBtn = document.getElementById('btn-wind-toggle');
const setBtn = document.getElementById('btn-set-toggle');
const burstBtn = document.getElementById('btn-realtime-burst');

function stopAllModes() {
  animRunning = false;
  windRunning = false;
  setTimeRunning = false;
  playPauseBtn?.classList.remove('active');
  if (playPauseBtn) playPauseBtn.textContent = '▶';
  windBtn?.classList.remove('active');
  setBtn?.classList.remove('active');
  remontageController?.setKeylessWorksPosition(false);
  updateContextHudsVisibility();
}

function initRendererAndLights() {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight));
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  envTex = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
  pmrem.dispose();
  scene.environment = envTex;
  scene.environmentIntensity = 0.58;

  // Illuminazione uniforme e bilanciata su entrambi i lati senza abbagliamenti né zone troppo scure
  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 1.28);
  scene.add(hemiLight);

  const dirLightSideA = new THREE.DirectionalLight(0xfffdf9, 0.72);
  dirLightSideA.position.set(4, 7, 5);
  scene.add(dirLightSideA);

  const dirLightSideAFill = new THREE.DirectionalLight(0xf1f5f9, 0.52);
  dirLightSideAFill.position.set(-4.5, 6.5, -4);
  scene.add(dirLightSideAFill);

  const dirLightSideB1 = new THREE.DirectionalLight(0xf8fafc, 0.78);
  dirLightSideB1.position.set(-3.5, -7.5, 4.5);
  scene.add(dirLightSideB1);

  const dirLightSideB2 = new THREE.DirectionalLight(0xe2e8f0, 0.65);
  dirLightSideB2.position.set(4.5, -6.5, -4.5);
  scene.add(dirLightSideB2);

  cameraFillLight = new THREE.DirectionalLight(0xffffff, 0.36);
  camera.add(cameraFillLight);
  cameraFillLight.position.set(0.2, 0.5, 1.0);
  scene.add(camera);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = false;
  controls.screenSpacePanning = true;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const visiblePickables = pickableMeshes.filter(m => m.visible);
    const hits = raycaster.intersectObjects(visiblePickables, false);
    const validHit = hits.find(h => !h.object.userData.xrayGhost);
    if (validHit) {
      const hitName = validHit.object.userData.catalogObj || validHit.object.name;
      if (hitName) selectPart(hitName, false);
    }
  });
}

function loadMovementGLB() {
  setCircularProgress(0, 'Calibre ETA 6498-1...');
  const gltfLoader = new GLTFLoader();

  gltfLoader.load(
    MODEL_URL,
    (gltf) => {
      const root = gltf.scene;

      const box = new THREE.Box3().setFromObject(root);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      root.scale.setScalar(3.4 / maxDim);

      box.setFromObject(root);
      box.getCenter(center);
      root.position.sub(center);
      movementGroup.add(root);

      // Index catalog keys also by underscore-normalized form so GLB names like '710_Pallet_fork-1__Imported1'
      // match catalog entries like '710 Pallet fork-1__Imported1' cleanly.
      const catalogByNormObj = new Map();
      PARTS_CATALOG.forEach(p => {
        catalogByNormObj.set(p.obj, p.obj);
        catalogByNormObj.set(normName(p.obj), p.obj);
      });

      function resolveCatalogKeyUnified(meshObj) {
        let cur = meshObj;
        while (cur) {
          if (cur.name) {
            if (catalogByNormObj.has(cur.name)) return catalogByNormObj.get(cur.name);
            const n = normName(cur.name);
            if (catalogByNormObj.has(n)) return catalogByNormObj.get(n);
          }
          cur = cur.parent;
        }
        return resolveCatalogKey(meshObj);
      }

      root.traverse((child) => {
        if (!child.isMesh) return;
        const key = resolveCatalogKeyUnified(child);
        child.userData.catalogObj = key;
        if (!meshesByCatalogObj.has(key)) meshesByCatalogObj.set(key, []);
        meshesByCatalogObj.get(key).push(child);
        const normKey = normName(key);
        if (normKey && normKey !== key) {
          if (!meshesByCatalogObj.has(normKey)) meshesByCatalogObj.set(normKey, []);
          meshesByCatalogObj.get(normKey).push(child);
        }
        const underKey = key.replace(/ /g, '_');
        if (underKey && underKey !== key) {
          if (!meshesByCatalogObj.has(underKey)) meshesByCatalogObj.set(underKey, []);
          meshesByCatalogObj.get(underKey).push(child);
        }
        if (child.material && 'roughness' in child.material && child.material.roughness < 0.25) {
          const softMat = child.material.clone();
          softMat.roughness = Math.min(0.42, softMat.roughness + 0.16);
          if ('metalness' in softMat && softMat.metalness > 0.85) {
            softMat.metalness = 0.78;
          }
          child.material = softMat;
        }
        meshOrigMat.set(child, child.material);
        pickableMeshes.push(child);
      });

      const plateMeshes = getMeshesForObjNames(['100 Main Plate-1__Imported1']);
      const barrelBridgeMeshes = getMeshesForObjNames(['105M Barrel bridge-1__Imported1']);
      if (plateMeshes.length > 0) {
        movementGroup.updateMatrixWorld(true);
        const pBox = new THREE.Box3();
        plateMeshes.forEach(m => pBox.expandByObject(m));
        const pSize = pBox.getSize(new THREE.Vector3());

        if (pSize.z < pSize.x && pSize.z < pSize.y) {
          root.rotation.x = -Math.PI / 2;
        } else if (pSize.x < pSize.y && pSize.x < pSize.z) {
          root.rotation.z = Math.PI / 2;
        }
        movementGroup.updateMatrixWorld(true);

        if (barrelBridgeMeshes.length > 0) {
          const pCenterY = getCenterOfObjects(['100 Main Plate-1__Imported1']).y;
          const bCenterY = getCenterOfObjects(['105M Barrel bridge-1__Imported1']).y;
          if (bCenterY < pCenterY) {
            root.rotation.z += Math.PI;
            movementGroup.updateMatrixWorld(true);
          }
        }
      }

      const plateCenter = getCenterOfObjects(['100 Main Plate-1__Imported1']) || new THREE.Vector3();
      const stemCenter = getCenterOfObjects(['401 Winding stem-1__Imported1']);
      if (stemCenter) {
        const stemDir = new THREE.Vector3(stemCenter.x - plateCenter.x, 0, stemCenter.z - plateCenter.z);
        if (stemDir.lengthSq() > 1e-6) {
          stemDir.normalize();
          const currentAngle = Math.atan2(stemDir.x, stemDir.z);
          const targetAngle = Math.atan2(0, -1);
          movementGroup.rotation.y = targetAngle - currentAngle;
          movementGroup.updateMatrixWorld(true);
        }
      }

      const alignedBox = new THREE.Box3().setFromObject(movementGroup);
      const alignedCenter = alignedBox.getCenter(new THREE.Vector3());
      root.position.sub(alignedCenter);
      movementGroup.updateMatrixWorld(true);
      root.updateMatrixWorld(true);

      function blenderXYZToMovementLocal(b) {
        const inRoot = new THREE.Vector3(b.x, b.z, -b.y);
        const inWorld = inRoot.applyMatrix4(root.matrixWorld);
        return movementGroup.worldToLocal(inWorld);
      }

      const sharedCtx = {
        THREE,
        BLENDER_PIVOTS,
        blenderXYZToMovementLocal,
        buildPivotAtLocalAnchor,
        buildPivotWithJewelAnchor,
        buildFlexPivot,
        getCenterOfObjects,
        getMeshesForObjNames,
        meshBaseLocalPos,
        meshBaseScale,
        movementGroup,
        movementNormal
      };

      // Initialisation séquentielle des 3 contrôleurs :
      // 1. Remontage & mise à l'heure
      remontageController = createRemontageMiseALHeureController(sharedCtx);
      remontageController.initPivots();

      // 2. Rouage & minuterie
      rouageController = createRouageMinuterieController(sharedCtx);
      rouageController.initPivots();

      // 3. Échappement & organe réglant
      echappementController = createEchappementBalancierController(sharedCtx);
      echappementController.initPivots();

      pickableMeshes.forEach(m => {
        if (!meshBaseLocalPos.has(m)) {
          meshBaseLocalPos.set(m, m.position.clone());
        }
      });

      isModelReady = true;
      applyVisibilityAndHighlight();

      setCircularProgress(100, 'Modèle prêt');
      if (loaderEl) {
        loaderEl.style.opacity = '0';
        setTimeout(() => loaderEl.classList.add('is-hidden'), 350);
      }
    },
    (xhr) => {
      if (xhr && xhr.lengthComputable && xhr.total > 0) {
        const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        setCircularProgress(pct, `Calibre ETA 6498-1 : ${pct}%`);
      } else if (xhr && xhr.loaded > 0) {
        const est = Math.min(95, Math.round(xhr.loaded / 250000));
        setCircularProgress(est, `Calibre ETA 6498-1 : ${est}%`);
      }
    },
    (err) => {
      console.error(err);
      setCircularProgress(0, 'Erreur : vérifiez la présence de ETA_6498-1_Movement_parts.glb.');
    }
  );
}

function start3D() {
  if (is3DStarted) return;
  is3DStarted = true;
  clickToLoadEl?.classList.add('is-hidden');
  loaderEl?.classList.remove('is-hidden');
  if (loaderEl) loaderEl.style.opacity = '1';
  initRendererAndLights();
  loadMovementGLB();
  requestAnimationFrame(animate);
}

start3DBtn?.addEventListener('click', start3D);

// UI EVENTS
searchInput?.addEventListener('input', renderSidebar);
groupFilter?.addEventListener('change', () => {
  isolatedObjName = null;
  selectedObjName = null;
  activeGroupIsolation = groupFilter.value !== 'ALL' ? groupFilter.value : null;
  renderSidebar();
  applyVisibilityAndHighlight();
});

document.getElementById('btn-show-all')?.addEventListener('click', () => {
  isolatedObjName = null;
  selectedObjName = null;
  activeGroupIsolation = null;
  setXrayState(false);
  if (groupFilter) groupFilter.value = 'ALL';
  if (searchInput) searchInput.value = '';
  renderSidebar();
  applyVisibilityAndHighlight();
});

if (speedSliderEl) {
  speedSliderEl.style.display = 'none';
}

function updateSpeedUI() {
  if (speedLabelEl) {
    speedLabelEl.textContent = slowFactor === 1 ? '1× Réel' : `1/${slowFactor}×`;
  }
  updateContextHudsVisibility();
}

speedSliderEl?.addEventListener('input', (e) => {
  if (realtimeBurstTimer) {
    clearTimeout(realtimeBurstTimer);
    realtimeBurstTimer = null;
    burstBtn?.classList.remove('active');
  }
  slowFactor = Number(e.target.value);
  updateSpeedUI();
});

burstBtn?.addEventListener('click', () => {
  const prevFactor = slowFactor > 1 ? slowFactor : 12;
  slowFactor = 1;
  if (speedSliderEl) speedSliderEl.value = '1';
  updateSpeedUI();

  if (!animRunning) {
    animRunning = true;
    playPauseBtn?.classList.add('active');
    if (playPauseBtn) playPauseBtn.textContent = '⏸';
  }
  burstBtn.classList.add('active');

  if (realtimeBurstTimer) clearTimeout(realtimeBurstTimer);
  realtimeBurstTimer = setTimeout(() => {
    slowFactor = prevFactor;
    if (speedSliderEl) speedSliderEl.value = String(prevFactor);
    burstBtn.classList.remove('active');
    updateSpeedUI();
    realtimeBurstTimer = null;
  }, 15000);
});

playPauseBtn?.addEventListener('click', () => {
  if (setTimeRunning) {
    setTimeRunning = false;
    setBtn?.classList.remove('active');
    remontageController?.setKeylessWorksPosition(false);
  }
  animRunning = !animRunning;
  playPauseBtn.classList.toggle('active', animRunning);
  playPauseBtn.textContent = animRunning ? '⏸' : '▶';
  updateContextHudsVisibility();
});

windBtn?.addEventListener('click', () => {
  if (setTimeRunning) {
    setTimeRunning = false;
    setBtn?.classList.remove('active');
  }
  windRunning = !windRunning;
  windBtn.classList.toggle('active', windRunning);
  remontageController?.setKeylessWorksPosition(false);
  updateContextHudsVisibility();
});

setBtn?.addEventListener('click', () => {
  if (windRunning) {
    windRunning = false;
    windBtn?.classList.remove('active');
  }
  if (animRunning) {
    animRunning = false;
    playPauseBtn?.classList.remove('active');
    if (playPauseBtn) playPauseBtn.textContent = '▶';
  }
  setTimeRunning = !setTimeRunning;
  setBtn.classList.toggle('active', setTimeRunning);
  remontageController?.setKeylessWorksPosition(setTimeRunning);
  updateContextHudsVisibility();
});

function zoomByFactor(factor) {
  if (!controls) return;
  const offset = camera.position.clone().sub(controls.target);
  offset.multiplyScalar(factor);
  offset.clampLength(0.45, 14.0);
  camera.position.copy(controls.target).add(offset);
  controls.update();
}
const zoomInBtn = document.getElementById('btn-zoom-in');
const zoomOutBtn = document.getElementById('btn-zoom-out');
if (zoomInBtn) {
  zoomInBtn.textContent = '🔍+';
  zoomInBtn.title = 'Zoom avant (+)';
}
if (zoomOutBtn) {
  zoomOutBtn.textContent = '🔍−';
  zoomOutBtn.title = 'Zoom arrière (−)';
}
zoomInBtn?.addEventListener('click', () => zoomByFactor(0.8));
zoomOutBtn?.addEventListener('click', () => zoomByFactor(1.25));

const SPEED_STEPS = [24, 18, 12, 8, 6, 4, 2, 1];
if (speedSliderEl && speedSliderEl.parentElement) {
  const stepWrap = document.createElement('span');
  stepWrap.className = 'speed-step-controls';
  stepWrap.style.display = 'inline-flex';
  stepWrap.style.gap = '4px';
  stepWrap.style.marginRight = '6px';

  const btnSlower = document.createElement('button');
  btnSlower.type = 'button';
  btnSlower.className = 'yt-btn';
  btnSlower.id = 'btn-speed-slower';
  btnSlower.textContent = '−';
  btnSlower.title = 'Ralentir';

  const btnFaster = document.createElement('button');
  btnFaster.type = 'button';
  btnFaster.className = 'yt-btn';
  btnFaster.id = 'btn-speed-faster';
  btnFaster.textContent = '+';
  btnFaster.title = 'Accélérer vers 1× Réel';

  function stepSpeed(deltaIdx) {
    if (realtimeBurstTimer) {
      clearTimeout(realtimeBurstTimer);
      realtimeBurstTimer = null;
      burstBtn?.classList.remove('active');
    }
    let idx = SPEED_STEPS.indexOf(slowFactor);
    if (idx === -1) {
      idx = SPEED_STEPS.reduce((bestI, val, i) =>
        Math.abs(val - slowFactor) < Math.abs(SPEED_STEPS[bestI] - slowFactor) ? i : bestI, 0);
    }
    const nextIdx = Math.max(0, Math.min(SPEED_STEPS.length - 1, idx + deltaIdx));
    slowFactor = SPEED_STEPS[nextIdx];
    if (speedSliderEl) speedSliderEl.value = String(slowFactor);
    updateSpeedUI();
  }

  btnSlower.addEventListener('click', () => stepSpeed(-1));
  btnFaster.addEventListener('click', () => stepSpeed(1));
  stepWrap.appendChild(btnSlower);
  stepWrap.appendChild(btnFaster);
  speedSliderEl.parentElement.insertBefore(stepWrap, speedSliderEl);
}

const panBtn = document.getElementById('btn-pan-mode');
const pivotBtn = document.getElementById('btn-pivot-mode');

function setInteractionMode(isPan) {
  panModeActive = isPan;
  panBtn?.classList.toggle('active', isPan);
  pivotBtn?.classList.toggle('active', !isPan);
  if (!controls || !renderer) return;
  if (isPan) {
    controls.mouseButtons.LEFT = THREE.MOUSE.PAN;
    controls.touches.ONE = THREE.TOUCH.PAN;
    renderer.domElement.style.cursor = 'grab';
  } else {
    controls.mouseButtons.LEFT = THREE.MOUSE.ROTATE;
    controls.touches.ONE = THREE.TOUCH.ROTATE;
    renderer.domElement.style.cursor = 'default';
  }
}
panBtn?.addEventListener('click', () => setInteractionMode(true));
pivotBtn?.addEventListener('click', () => setInteractionMode(false));

const fsBtn = document.getElementById('btn-fullscreen');
const shellEl = document.getElementById('atlas-shell');
function syncFullscreenButton() {
  const isFs = Boolean(document.fullscreenElement);
  shellEl?.classList.toggle('is-fullscreen', isFs);
  fsBtn?.classList.toggle('active', isFs);
  if (fsBtn) fsBtn.textContent = isFs ? '🡼 Quitter plein écran' : '⛶ Plein écran';
}
fsBtn?.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    shellEl?.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
});
document.addEventListener('fullscreenchange', syncFullscreenButton);

document.getElementById('btn-view-bridges')?.addEventListener('click', () => {
  if (!controls) return;
  controls.target.set(0, 0, 0);
  camera.position.set(0.95, 2.75, 2.55);
  controls.update();
});
document.getElementById('btn-view-dial')?.addEventListener('click', () => {
  if (!controls) return;
  controls.target.set(0, 0, 0);
  camera.position.set(-0.95, -2.75, 2.55);
  controls.update();
});

window.addEventListener('resize', () => {
  if (!container) return;
  const w = Math.max(1, container.clientWidth);
  const h = Math.max(1, container.clientHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (renderer) {
    renderer.setSize(w, h);
  }
});

// Explosion disabled in this Atlas file (kept for dedicated exploded view page)
if (explodeSliderEl) {
  explodeSliderEl.style.display = 'none';
  if (explodeSliderEl.parentElement) {
    explodeSliderEl.parentElement.style.display = 'none';
  }
}
if (explodePhaseLabelEl) {
  explodePhaseLabelEl.style.display = 'none';
}

renderSidebar();
updateSpeedUI();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);

  if (isModelReady) {
    // 1. Marche normale : Module 3 (échappement) pilote Module 2 (rouage & minuterie)
    if (animRunning && echappementController && rouageController) {
      const dt = rawDt / slowFactor;
      simTime += dt;

      sharedReserveState.mainspringReserve = Math.max(0.0, sharedReserveState.mainspringReserve - dt * 0.0025);
      if (barrelHudEl?.classList.contains('visible')) updateReserveUI();

      const escapeAngle = echappementController.update(simTime, {
        onBeatUpdate: ({ isTac, impulseActive }) => {
          if (!tictacHudEl?.classList.contains('visible')) return;
          lampTicEl?.classList.toggle('tic-on', !isTac && impulseActive);
          lampTacEl?.classList.toggle('tac-on', isTac && impulseActive);
          if (tictacDetailEl) {
            tictacDetailEl.textContent = isTac
              ? 'TAC — Impulsion palette de sortie (12°)'
              : 'TIC — Impulsion palette d’entrée (12°)';
          }
        }
      });

      rouageController.updateFromEscapeAngle(escapeAngle);
    }

    // 2. Remontage manuel : Module 1
    if (windRunning && remontageController) {
      remontageController.updateWinding(rawDt, slowFactor, sharedReserveState);
      if (barrelHudEl?.classList.contains('visible')) updateReserveUI();
    }

    // 3. Mise à l'heure : Module 1 pilote Module 2
    if (setTimeRunning && remontageController) {
      remontageController.updateTimeSetting(rawDt, slowFactor, rouageController);
    }

    if (selectedObjName && (animRunning || windRunning || setTimeRunning)) {
      updateSelectionOutline(getMeshesForObjNames([selectedObjName]));
    }
  }

  if (controls) controls.update();
  if (renderer) renderer.render(scene, camera);
}
