/* ==========================================================================
   ATLAS EXPO 3D — MOTEUR THREE.JS & CINÉMATIQUE ETA 6498-1
   Fichier : FR/atlas/atlas-3D-eta6498.js
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PARTS_CATALOG } from './atlas-tabella81-eta6498.js';

const MODEL_URL = '../../ETA_6498-1_Movement_parts.glb';
const LOADER_CIRCUMFERENCE = 2 * Math.PI * 52;

// BLENDER VERIFIED PIVOTS (meters, Blender Z-up -> converted to Three.js Y-up via root.matrixWorld)
const BLENDER_PIVOTS = {
  balance_721: { x: -0.003905, y: 0.000124, z: -0.010363 },
  pallet_710:  { x: -0.007773, y: 0.0003,   z: -0.00699  },
  escape_705:  { x: -0.01065,  y: -0.001887, z: -0.004747 },
  second_220:  { x: -0.01025,  y: 0.0021,   z: 0.0       }
};

// Explosion reach multiplier so the slider gives wide, well-modulated separation
const EXPLODE_RANGE_SCALE = 1.85;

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

// Blender-style orange selection outline container
const selectionOutlineGroup = new THREE.Group();
movementGroup.add(selectionOutlineGroup);
const outlineMat = new THREE.LineBasicMaterial({ color: 0xff7a1a });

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

let mainspringReserve = 0.45;
let movementNormal = new THREE.Vector3(0, 1, 0);
let stemAxis = new THREE.Vector3(0, 0, -1);

// Kinematic pivots
let balancePivot = null;
let hairspringPivot = null;
let hairspringMesh = null;
let palletPivot = null;
let escapePivot = null;
let secondPivot = null;
let thirdPivot = null;
let centrePivot = null;
let barrelPivot = null;
let barrelArborMesh = null;
let cannonPinionPivot = null;
let minuteWheelPivot = null;
let hourWheelPivot = null;

let ratchetPivot = null;
let crownWheelPivot = null;
let windingPinionPivot = null;
let slidingPinionPivot = null;
let windingStemPivot = null;
let settingWheel1Pivot = null;
let settingWheel2Pivot = null;

let clickFlexPivot = null;
let yokePivot = null;
let yokeSpringFlexPivot = null;
let settingLeverPivot = null;
let jumperFlexPivot = null;

let stemBasePos = null;
let slidingBasePos = null;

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
        if (n.startsWith(key)) return key;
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

// Prefix-aware lookup so components like 705 Escape wheel match even if mesh sub-names vary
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

// DOUBLE OUTLINE (outer dark contrast + inner bright cyan / brass-friendly highlight)
const outlineDarkMat = new THREE.LineBasicMaterial({ color: 0x090d16 });
const outlineCyanMat = new THREE.LineBasicMaterial({ color: 0x22d3ee });
const outlineBrassMat = new THREE.LineBasicMaterial({ color: 0x38bdf8 });

function isBrassPart(objName) {
  const cat = catalogByObj.get(objName);
  const matStr = (cat?.mat || '').toLowerCase();
  return matStr.includes('laiton') || matStr.includes('brass') || matStr.includes('cuivre') || matStr.includes('bronze');
}

function clearSelectionOutline() {
  while (selectionOutlineGroup.children.length > 0) {
    const child = selectionOutlineGroup.children.pop();
    child.geometry?.dispose();
  }
}

function updateSelectionOutline(meshList, objName = '') {
  clearSelectionOutline();
  if (!meshList || meshList.length === 0) return;

  movementGroup.updateMatrixWorld(true);
  const invMovMatrix = movementGroup.matrixWorld.clone().invert();
  const innerMat = isBrassPart(objName) ? outlineBrassMat : outlineCyanMat;

  meshList.forEach(mesh => {
    if (!mesh.geometry || !mesh.visible) return;
    const baseMatrix = new THREE.Matrix4().copy(invMovMatrix).multiply(mesh.matrixWorld);

    // Inner bright stroke
    const innerGeo = new THREE.EdgesGeometry(mesh.geometry, 22);
    const innerLines = new THREE.LineSegments(innerGeo, innerMat);
    innerLines.matrixAutoUpdate = false;
    innerLines.matrix.copy(baseMatrix);
    innerLines.matrix.decompose(innerLines.position, innerLines.quaternion, innerLines.scale);
    selectionOutlineGroup.add(innerLines);

    // Outer dark contrast stroke slightly expanded from pivot/center for clean double-line readability
    const outerGeo = new THREE.EdgesGeometry(mesh.geometry, 22);
    const outerLines = new THREE.LineSegments(outerGeo, outlineDarkMat);
    outerLines.matrixAutoUpdate = false;
    const expandScale = new THREE.Matrix4().makeScale(1.008, 1.008, 1.008);
    outerLines.matrix.copy(baseMatrix).multiply(expandScale);
    outerLines.matrix.decompose(outerLines.position, outerLines.quaternion, outerLines.scale);
    selectionOutlineGroup.add(outerLines);
  });
}

// DRAWER TOGGLE
function toggleDrawer() {
  drawerEl?.classList.toggle('collapsed');
}
document.getElementById('btn-toggle-drawer')?.addEventListener('click', toggleDrawer);
document.getElementById('drawer-tab')?.addEventListener('click', toggleDrawer);

// X-RAY PLATINES ONLY (covers main plate + bridges so internal gear train & escapement become visible)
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
  if (nameL.includes('rubis') || nameL.includes('ruby') || nameL.includes('pierre') || nameL.includes('incabloc')) {
    // Only treat small jewel elements or explicit ruby names as rubies
    if (nameL.includes('rubis') || nameL.includes('ruby')) return true;
  }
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

  visibleCountEl.textContent = `${filtered.length} composant${filtered.length > 1 ? 's' : ''} affiché${filtered.length > 1 ? 's' : ''}`;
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
          <button type="button" class="yt-btn btn-inline-isolate">${isolatedObjName === part.obj ? '👁️ Tout réafficher' : '🎯 Isoler cette pièce'}</button>
          <button type="button" class="yt-btn btn-inline-zoom">🔍 Centrer</button>
        </div>
      </div>
    `;

    item.addEventListener('click', (e) => {
      if (e.target.closest('.btn-inline-isolate')) {
        e.stopPropagation();
        isolatedObjName = isolatedObjName === part.obj ? null : part.obj;
        if (isolatedObjName) {
          selectedObjName = isolatedObjName;
        }
        activeGroupIsolation = null;
        renderSidebar();
        applyVisibilityAndHighlight();
        return;
      }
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
            hiMat.emissiveIntensity = 0.16;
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

  updateSelectionOutline(selectedMeshes, selectedObjName || '');
  updateContextHudsVisibility();
}

function updateContextHudsVisibility() {
  const isEscapementSelected = selectedObjName && (
    selectedObjName.startsWith('710 Pallet fork') ||
    selectedObjName.startsWith('705 Escape wheel') ||
    selectedObjName.startsWith('721 Balance')
  );
  const isReadableSlowMo = animRunning && slowFactor >= 4;
  tictacHudEl?.classList.toggle('visible', Boolean(isEscapementSelected && isReadableSlowMo));

  const isBarrelSelected = selectedObjName && selectedObjName.startsWith('180 Movement barrel');
  barrelHudEl?.classList.toggle('visible', Boolean(windRunning || isBarrelSelected));
  updateReserveUI();
}

function updateReserveUI() {
  const pct = Math.round(mainspringReserve * 100);
  const hours = (mainspringReserve * 46).toFixed(1).replace('.', ',');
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

// SEQUENTIAL 3-STAGE EXPLODED VIEW
const SCREW_SEQUENCE = [
  { obj: '5121 Screw for balance bridge-1__Imported1', delay: 0.00, lift: 1.18 },
  { obj: '5125 Screw for pallet bridge-1-1__Imported1', delay: 0.08, lift: 1.05 },
  { obj: '5125 Screw for pallet bridge-1__Imported1', delay: 0.14, lift: 1.05 },
  { obj: '5110 Screw for train wheel bridge-1__Imported1', delay: 0.20, lift: 1.12 },
  { obj: '5105 Screw for barrel bridge-1-1__Imported1', delay: 0.26, lift: 1.15 },
  { obj: '5105 Screw for barrel bridge-1__Imported1', delay: 0.32, lift: 1.15 },
  { obj: '5105 Screw for barrel bridge-2-1__Imported1', delay: 0.38, lift: 1.15 },
  { obj: '5415 Screw for ratchet wheel-1__Imported1', delay: 0.44, lift: 1.24 },
  { obj: '5420 Screw for crown wheel-1__Imported1', delay: 0.50, lift: 1.24 },
  { obj: '5425 Screw for click-1__Imported1', delay: 0.56, lift: 1.22 },
  { obj: '5445 Screw for combined setting lever-1__Imported1', delay: 0.62, lift: 1.16 },
  { obj: '5443 Screw for setting lever-1__Imported1', delay: 0.68, lift: -0.92 }
];

const LAYER_OFFSETS = {
  '303 Two–piece regulator with pointer-1__Imported1': 0.96,
  '303 Two–piece regulator with pointer-1__Imported2': 0.96,
  '303 Two–piece regulator with pointer-1__Imported3': 0.96,
  '303 Two–piece regulator with pointer-1__Imported4': 0.96,
  '303 Two–piece regulator with pointer-1__Imported5': 0.96,
  'Incabloc over-1__Imported1': 0.92,
  'Incabloc over-1__Imported2': 0.92,
  'Incabloc over-1__Imported3': 0.92,
  'Incabloc over-1__Imported4': 0.92,
  '121 Balancing bridge-1__Imported1': 0.84,
  '721 Balance-1__Imported1': 0.62,
  '721 Balance-1__Imported2': 0.62,
  '721 Balance-1__Imported3': 0.62,
  '721 Balance-1__Imported4': 0.62,
  '721 Balance-1__Imported5': 0.62,
  '125 Pallet bridge-1__Imported1': 0.72,
  '125 Pallet bridge-1__Imported2': 0.72,
  '710 Pallet fork-1__Imported1': 0.48,
  '710 Pallet fork-1__Imported2': 0.48,
  '710 Pallet fork-1__Imported3': 0.48,
  '415 Ratchet wheel-1__Imported1': 0.94,
  '420 Crown wheel-1__Imported1': 0.94,
  '422 Crown wheel ring-1__Imported1': 0.90,
  '425 Click-1__Imported1': 0.88,
  '105M Barrel bridge-1__Imported1': 0.76,
  '105M Barrel bridge-1__Imported2': 0.76,
  '105M Barrel bridge-1__Imported3': 0.76,
  '110 Train wheel bridge-1__Imported1': 0.76,
  '110 Train wheel bridge-1__Imported2': 0.76,
  '110 Train wheel bridge-1__Imported3': 0.76,
  '110 Train wheel bridge-1__Imported4': 0.76,
  '705 Escape wheel-1__Imported1': 0.46,
  '220 Second wheel-1__Imported1': 0.44,
  '220 Second wheel-1__Imported2': 0.44,
  '220 Second wheel-1__Imported3': 0.44,
  '220 Second wheel-1__Imported4': 0.44,
  '210 Third wheel-1__Imported1': 0.40,
  '210 Third wheel-1__Imported2': 0.40,
  '210 Third wheel-1__Imported3': 0.40,
  '201 Centre wheel-1__Imported1': 0.34,
  '201 Centre wheel-1__Imported2': 0.34,
  '201 Centre wheel-1__Imported3': 0.34,
  '201 Centre wheel-1__Imported4': 0.34,
  '180 Movement barrel complete-1__Imported1': 0.36,
  '180 Movement barrel complete-1__Imported2': 0.36,
  '180 Movement barrel complete-1__Imported3': 0.36,
  '180 Movement barrel complete-1__Imported4': 0.36,
  '407 Winding pinion-1__Imported1': -0.26,
  '410 Sliding pinion-1__Imported1': -0.26,
  '435 Yoke-1__Imported1': -0.34,
  '440 Yoke Spring Compressed-1__Imported1': -0.34,
  '443M Setting Lever-1__Imported1': -0.40,
  '445M Setting Lever Jumper-1__Imported1': -0.38,
  '450 Setting Wheel-1__Imported1': -0.36,
  '453 Intermediate Setting Wheel-1__Imported1': -0.36,
  '240 Driver Cannon Pinion-1__Imported1': -0.34,
  '260 Minute wheel-1__Imported1': -0.46,
  '250 Hour Wheel-1__Imported1': -0.58,
  'Incabloc under-1__Imported1': -0.28,
  'Incabloc under-1__Imported2': -0.28,
  'Incabloc under-1__Imported3': -0.28,
  'Incabloc under-1__Imported4': -0.28
};

function getLocalExplosionAxis(mesh) {
  if (!mesh.parent) return movementNormal.clone();
  movementGroup.updateMatrixWorld(true);
  const worldOrigin = movementGroup.localToWorld(new THREE.Vector3(0, 0, 0));
  const worldTip = movementGroup.localToWorld(movementNormal.clone());
  const localOrigin = mesh.parent.worldToLocal(worldOrigin);
  const localTip = mesh.parent.worldToLocal(worldTip);
  return localTip.sub(localOrigin).normalize();
}

// Compact sub-assembly multipliers so going-train & winding/setting stay together as cohesive units
const GROUP_COHESION = {
  '220 Second wheel': 0.56,
  '210 Third wheel': 0.56,
  '201 Centre wheel': 0.56,
  '407 Winding pinion': 0.72,
  '410 Sliding pinion': 0.72,
  '435 Yoke': 0.72,
  '440 Yoke Spring Compressed': 0.72,
  '443M Setting Lever': 0.72,
  '445M Setting Lever Jumper': 0.72,
  '450 Setting Wheel': 0.72,
  '453 Intermediate Setting Wheel': 0.72
};

function getCohesionFactor(objName) {
  const n = normName(objName);
  for (const [prefix, factor] of Object.entries(GROUP_COHESION)) {
    if (n.startsWith(prefix)) return factor;
  }
  return 1.0;
}

function applySequentialExplosion(rawPct) {
  const maxSlider = Number(explodeSliderEl?.max) || 100;
  const t = Math.min(Math.max(rawPct / maxSlider, 0), 1);
  const displayPct = Math.round(t * 100);

  if (explodePhaseLabelEl) {
    if (displayPct === 0) {
      explodePhaseLabelEl.textContent = '0%';
    } else if (displayPct <= 25) {
      explodePhaseLabelEl.textContent = `Vis & Platines ${displayPct}%`;
    } else {
      explodePhaseLabelEl.textContent = `Éclaté ${displayPct}%`;
    }
  }

  if (!isModelReady) return;

  // Phase 1 (0..25%): unscrew screws & gently separate bridges/plates
  const phase1 = Math.min(t / 0.25, 1);
  const smoothP1 = phase1 * phase1 * (3 - 2 * phase1);

  SCREW_SEQUENCE.forEach(s => {
    const list = getMeshesForObjNames([s.obj]);
    if (!list.length) return;

    const localSpin = Math.min(Math.max((phase1 - s.delay * 0.25) / 0.65, 0), 1);
    const localLift = Math.min(Math.max((phase1 - (0.15 + s.delay * 0.25)) / 0.75, 0), 1);
    const smoothLift = localLift * localLift * (3 - 2 * localLift);

    list.forEach(m => {
      const basePos = meshBaseLocalPos.get(m);
      if (!basePos) return;
      const localAxis = getLocalExplosionAxis(m);
      m.position.copy(basePos).addScaledVector(localAxis, s.lift * 0.45 * EXPLODE_RANGE_SCALE * smoothLift);
      const turns = localSpin * Math.PI * 5 * (s.obj.startsWith('5420') ? -1 : 1);
      m.setRotationFromAxisAngle(localAxis, turns);
    });
  });

  // Phase 2 (25..100%): smooth, wide expansion of all remaining layers
  const phase2 = t <= 0.25 ? 0 : (t - 0.25) / 0.75;
  const smoothP2 = phase2 * phase2 * (3 - 2 * phase2);

  Object.entries(LAYER_OFFSETS).forEach(([objName, offset]) => {
    const list = getMeshesForObjNames([objName]);
    if (!list.length) return;
    const isBridge = isPlateOrBridgeObj(objName);
    const cohesion = getCohesionFactor(objName);
    // Bridges start lifting slightly in Phase 1 (0..25%) and complete in Phase 2 (25..100%)
    const layerFactor = isBridge
      ? (0.22 * smoothP1 + 0.78 * smoothP2)
      : smoothP2;

    list.forEach(m => {
      if (m.parent && m.parent.userData && m.parent.userData.isKinematicPivot) {
        const p = m.parent;
        if (!meshBaseLocalPos.has(p)) {
          meshBaseLocalPos.set(p, p.position.clone());
        }
        const pBase = meshBaseLocalPos.get(p);
        const pAxis = getLocalExplosionAxis(p);
        p.position.copy(pBase).addScaledVector(pAxis, offset * cohesion * EXPLODE_RANGE_SCALE * layerFactor);
        return;
      }
      const basePos = meshBaseLocalPos.get(m);
      if (!basePos) return;
      const localAxis = getLocalExplosionAxis(m);
      m.position.copy(basePos).addScaledVector(localAxis, offset * cohesion * EXPLODE_RANGE_SCALE * layerFactor);
    });
  });

  if (selectedObjName) {
    updateSelectionOutline(getMeshesForObjNames([selectedObjName]), selectedObjName);
  }
}

function setKeylessWorksPosition(isSettingPos1) {
  const pullDist = isSettingPos1 ? 0.14 : 0.0;
  if (windingStemPivot && stemBasePos) {
    windingStemPivot.position.copy(stemBasePos).addScaledVector(stemAxis, pullDist);
  }
  if (slidingPinionPivot && slidingBasePos) {
    slidingPinionPivot.position.copy(slidingBasePos).addScaledVector(stemAxis, -pullDist * 0.72);
  }
  if (settingLeverPivot) {
    settingLeverPivot.setRotationFromAxisAngle(movementNormal, isSettingPos1 ? 0.11 : 0);
  }
  if (yokePivot) {
    yokePivot.setRotationFromAxisAngle(movementNormal, isSettingPos1 ? -0.10 : 0);
  }
  if (jumperFlexPivot) {
    jumperFlexPivot.setRotationFromAxisAngle(movementNormal, isSettingPos1 ? 0.05 : 0);
  }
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
  setKeylessWorksPosition(false);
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
  renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  // Balanced 3-point + Side B (dial side) studio lighting so neither side goes dark
  const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x94a3b8, 1.15);
  scene.add(hemiLight);

  // Side A (bridges) key light
  const dirLightSideA = new THREE.DirectionalLight(0xfffaf0, 1.25);
  dirLightSideA.position.set(4, 7, 5);
  scene.add(dirLightSideA);

  // Side B (dial side) dedicated key + rim lights
  const dirLightSideB1 = new THREE.DirectionalLight(0xf8fafc, 1.35);
  dirLightSideB1.position.set(-3.5, -7.5, 4.5);
  scene.add(dirLightSideB1);

  const dirLightSideB2 = new THREE.DirectionalLight(0xdbeafe, 0.95);
  dirLightSideB2.position.set(4.5, -6.5, -4.5);
  scene.add(dirLightSideB2);

  // Soft camera-mounted fill light so whichever face you inspect stays readable
  cameraFillLight = new THREE.DirectionalLight(0xffffff, 0.55);
  camera.add(cameraFillLight);
  cameraFillLight.position.set(0.5, 0.8, 1.0);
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
  setCircularProgress(0, 'Chargement d’Atlas Expo — ETA 6498-1...');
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

      root.traverse((child) => {
        if (!child.isMesh) return;
        const key = resolveCatalogKey(child);
        child.userData.catalogObj = key;
        if (!meshesByCatalogObj.has(key)) meshesByCatalogObj.set(key, []);
        meshesByCatalogObj.get(key).push(child);
        const normKey = normName(key);
        if (normKey && normKey !== key) {
          if (!meshesByCatalogObj.has(normKey)) meshesByCatalogObj.set(normKey, []);
          meshesByCatalogObj.get(normKey).push(child);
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

      const stemTipLocal = getCenterOfObjects(['401 Winding stem-1__Imported1']);
      const slidingLocal = getCenterOfObjects(['410 Sliding pinion-1__Imported1']);
      if (stemTipLocal && slidingLocal) {
        stemAxis.copy(stemTipLocal).sub(slidingLocal).normalize();
      } else {
        stemAxis.set(0, 0, -1);
      }

      root.updateMatrixWorld(true);

      function blenderXYZToMovementLocal(b) {
        const inRoot = new THREE.Vector3(b.x, b.z, -b.y);
        const inWorld = inRoot.applyMatrix4(root.matrixWorld);
        return movementGroup.worldToLocal(inWorld);
      }

      const balanceLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.balance_721);
      const palletLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.pallet_710);
      const escapeLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.escape_705);
      const secondLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.second_220);

      // 1. Balance wheel + staff + collet + roller pivoted on exact Blender axis
      balancePivot = buildPivotAtLocalAnchor(
        [
          '721 Balance-1__Imported1',
          '721 Balance-1__Imported2',
          '721 Balance-1__Imported4',
          '721 Balance-1__Imported5'
        ],
        balanceLocalAnchor
      );

      // 2. Hairspring pivoted on the exact same balance axis so radial breathing stays concentric
      const hairspringList = getMeshesForObjNames(['721 Balance-1__Imported3']);
      if (hairspringList.length > 0 && balancePivot) {
        hairspringMesh = hairspringList[0];
        hairspringPivot = new THREE.Group();
        hairspringPivot.position.copy(balancePivot.position);
        movementGroup.add(hairspringPivot);
        hairspringPivot.updateMatrixWorld(true);
        hairspringPivot.attach(hairspringMesh);
        meshBaseLocalPos.set(hairspringMesh, hairspringMesh.position.clone());
        meshBaseScale.set(hairspringPivot, hairspringPivot.scale.clone());
      }

      // 3. Pallet fork pivoted on pinion axis (from JSON, not ruby)
      palletPivot = buildPivotAtLocalAnchor(
        [
          '710 Pallet fork-1__Imported1',
          '710 Pallet fork-1__Imported2',
          '710 Pallet fork-1__Imported3'
        ],
        palletLocalAnchor
      );

      // 4. Escape wheel (705): if partLocalCenter is near origin, use the mesh's own center
      // when localAnchorPoint hasn't been rotated with the root alignment.
      let escapeMeshes = getMeshesForObjNames([
        '705 Escape wheel-1__Imported1',
        '705 Escape wheel-1__Imported2',
        '705 Escape wheel-1__Imported3'
      ]);
      if (escapeMeshes.length === 0) {
        escapeMeshes = getMeshesByPrefix('705 Escape wheel');
      }
      if (escapeMeshes.length > 0) {
        movementGroup.updateMatrixWorld(true);
        const escBox = new THREE.Box3();
        escapeMeshes.forEach(m => escBox.expandByObject(m));
        const escCenterLocal = movementGroup.worldToLocal(escBox.getCenter(new THREE.Vector3()));
        escapePivot = new THREE.Group();
        escapePivot.position.copy(escCenterLocal);
        escapePivot.userData.isKinematicPivot = true;
        movementGroup.add(escapePivot);
        escapePivot.updateMatrixWorld(true);
        escapeMeshes.forEach(m => {
          escapePivot.attach(m);
          meshBaseLocalPos.set(m, m.position.clone());
        });
      }

      // 5. Second wheel (220) pivoted on Blender 3D Cursor axis (-0.01025, 0.0021, 0)
      secondPivot = buildPivotAtLocalAnchor(
        [
          '220 Second wheel-1__Imported1',
          '220 Second wheel-1__Imported2',
          '220 Second wheel-1__Imported3',
          '220 Second wheel-1__Imported4'
        ],
        secondLocalAnchor,
        '220 Second wheel',
        true
      );

      thirdPivot = buildPivotWithJewelAnchor(
        [
          '210 Third wheel-1__Imported1',
          '210 Third wheel-1__Imported2',
          '210 Third wheel-1__Imported3'
        ],
        ['110 Train wheel bridge-1__Imported3']
      );

      centrePivot = buildPivotWithJewelAnchor([
        '201 Centre wheel-1__Imported1',
        '201 Centre wheel-1__Imported2',
        '201 Centre wheel-1__Imported3',
        '201 Centre wheel-1__Imported4'
      ]);

      barrelPivot = buildPivotWithJewelAnchor([
        '180 Movement barrel complete-1__Imported1',
        '180 Movement barrel complete-1__Imported2',
        '180 Movement barrel complete-1__Imported3',
        '180 Movement barrel complete-1__Imported4'
      ]);
      const arborList = getMeshesForObjNames(['180 Movement barrel complete-1__Imported3']);
      if (arborList.length > 0) barrelArborMesh = arborList[0];

      cannonPinionPivot = buildPivotWithJewelAnchor(['240 Driver Cannon Pinion-1__Imported1']);
      minuteWheelPivot = buildPivotWithJewelAnchor(['260 Minute wheel-1__Imported1']);
      hourWheelPivot = buildPivotWithJewelAnchor(['250 Hour Wheel-1__Imported1']);

      ratchetPivot = buildPivotWithJewelAnchor(['415 Ratchet wheel-1__Imported1']);
      crownWheelPivot = buildPivotWithJewelAnchor(['420 Crown wheel-1__Imported1'], ['422 Crown wheel ring-1__Imported1']);
      windingPinionPivot = buildPivotWithJewelAnchor(['407 Winding pinion-1__Imported1']);
      slidingPinionPivot = buildPivotWithJewelAnchor(['410 Sliding pinion-1__Imported1']);
      windingStemPivot = buildPivotWithJewelAnchor(['401 Winding stem-1__Imported1']);
      settingWheel1Pivot = buildPivotWithJewelAnchor(['450 Setting Wheel-1__Imported1']);
      settingWheel2Pivot = buildPivotWithJewelAnchor(['453 Intermediate Setting Wheel-1__Imported1']);

      clickFlexPivot = buildFlexPivot(['425 Click-1__Imported1'], ['5425 Screw for click-1__Imported1']);
      yokePivot = buildFlexPivot(['435 Yoke-1__Imported1'], ['440 Yoke Spring Compressed-1__Imported1']);
      yokeSpringFlexPivot = buildFlexPivot(['440 Yoke Spring Compressed-1__Imported1'], ['435 Yoke-1__Imported1']);
      settingLeverPivot = buildFlexPivot(['443M Setting Lever-1__Imported1'], ['5443 Screw for setting lever-1__Imported1']);
      jumperFlexPivot = buildFlexPivot(['445M Setting Lever Jumper-1__Imported1'], ['5445 Screw for combined setting lever-1__Imported1']);

      if (windingStemPivot) stemBasePos = windingStemPivot.position.clone();
      if (slidingPinionPivot) slidingBasePos = slidingPinionPivot.position.clone();

      pickableMeshes.forEach(m => {
        if (!meshBaseLocalPos.has(m)) {
          meshBaseLocalPos.set(m, m.position.clone());
        }
      });

      isModelReady = true;
      applyVisibilityAndHighlight();
      if (explodeSliderEl && Number(explodeSliderEl.value) > 0) {
        applySequentialExplosion(Number(explodeSliderEl.value));
      }

      setCircularProgress(100, 'Modèle prêt');
      if (loaderEl) {
        loaderEl.style.opacity = '0';
        setTimeout(() => loaderEl.classList.add('is-hidden'), 350);
      }
    },
    (xhr) => {
      if (xhr && xhr.lengthComputable && xhr.total > 0) {
        const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
        setCircularProgress(pct, `Chargement Atlas Expo : ${pct}%`);
      } else if (xhr && xhr.loaded > 0) {
        const est = Math.min(95, Math.round(xhr.loaded / 250000));
        setCircularProgress(est, `Chargement Atlas Expo : ${est}%`);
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

explodeSliderEl?.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  if (val > 0 && (windRunning || setTimeRunning)) {
    stopAllModes();
  }
  applySequentialExplosion(val);
});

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
    if (explodeSliderEl && Number(explodeSliderEl.value) > 0) {
      explodeSliderEl.value = '0';
      applySequentialExplosion(0);
    }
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
  if (explodeSliderEl && Number(explodeSliderEl.value) > 0) {
    explodeSliderEl.value = '0';
    applySequentialExplosion(0);
  }
  if (setTimeRunning) {
    setTimeRunning = false;
    setBtn?.classList.remove('active');
    setKeylessWorksPosition(false);
  }
  animRunning = !animRunning;
  playPauseBtn.classList.toggle('active', animRunning);
  playPauseBtn.textContent = animRunning ? '⏸' : '▶';
  updateContextHudsVisibility();
});

windBtn?.addEventListener('click', () => {
  if (explodeSliderEl && Number(explodeSliderEl.value) > 0) {
    explodeSliderEl.value = '0';
    applySequentialExplosion(0);
  }
  if (setTimeRunning) {
    setTimeRunning = false;
    setBtn?.classList.remove('active');
  }
  windRunning = !windRunning;
  windBtn.classList.toggle('active', windRunning);
  setKeylessWorksPosition(false);
  updateContextHudsVisibility();
});

setBtn?.addEventListener('click', () => {
  if (explodeSliderEl && Number(explodeSliderEl.value) > 0) {
    explodeSliderEl.value = '0';
    applySequentialExplosion(0);
  }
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
  setKeylessWorksPosition(setTimeRunning);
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

// Speed step buttons (- slower / + faster toward 1x real time) alongside existing slider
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

// Widen explosion slider CSS track slightly so fine modulation is easier
if (explodeSliderEl) {
  explodeSliderEl.style.minWidth = '150px';
  explodeSliderEl.step = '1';
}

renderSidebar();
updateSpeedUI();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);

  if (isModelReady) {
    if (animRunning) {
      const dt = rawDt / slowFactor;
      simTime += dt;

      mainspringReserve = Math.max(0.0, mainspringReserve - dt * 0.0025);
      if (barrelHudEl?.classList.contains('visible')) updateReserveUI();

      const freq = 2.5;
      const phase = simTime * freq * Math.PI * 2;
      const swingNorm = Math.sin(phase);
      const balanceAngle = swingNorm * 2.15;

      if (hairspringPivot) {
        const bs = meshBaseScale.get(hairspringPivot);
        if (bs) {
          const breath = 1.0 + swingNorm * 0.065;
          hairspringPivot.scale.set(bs.x * breath, bs.y, bs.z * breath);
          // Keep hairspring stud alignment anchored rather than swinging full balance arc
          hairspringPivot.setRotationFromAxisAngle(movementNormal, -balanceAngle * 0.85);
        }
      }

      const halfCycles = simTime * freq * 2;
      const beatIndex = Math.floor(halfCycles);
      const beatFrac = halfCycles - beatIndex;

      const snap = Math.tanh((beatFrac - 0.5) * 18.0);
      const isTac = (beatIndex % 2) === 1;
      const palletAngle = (isTac ? -snap : snap) * 0.13;

      const stepProgress = Math.min(Math.max((beatFrac - 0.42) / 0.18, 0), 1);
      const smoothStep = stepProgress * stepProgress * (3 - 2 * stepProgress);
      const escapeAngle = -(beatIndex + smoothStep) * (Math.PI / 15);

      if (tictacHudEl?.classList.contains('visible')) {
        const impulseActive = beatFrac >= 0.35 && beatFrac <= 0.72;
        lampTicEl?.classList.toggle('tic-on', !isTac && impulseActive);
        lampTacEl?.classList.toggle('tac-on', isTac && impulseActive);
        if (tictacDetailEl) {
          tictacDetailEl.textContent = isTac
            ? 'TAC — Impulsion palette de sortie (12°)'
            : 'TIC — Impulsion palette d’entrée (12°)';
        }
      }

      const secondAngle = -escapeAngle / 10;
      const thirdAngle  = -secondAngle / 7.5;
      const centreAngle = -thirdAngle / 8;
      const barrelAngle = -centreAngle / 6;

      const cannonAngle = centreAngle;
      const minuteAngle = -cannonAngle / 3;
      const hourAngle   = -minuteAngle / 4;

      if (balancePivot) balancePivot.setRotationFromAxisAngle(movementNormal, balanceAngle);
      if (palletPivot) palletPivot.setRotationFromAxisAngle(movementNormal, palletAngle);
      if (escapePivot) escapePivot.setRotationFromAxisAngle(movementNormal, escapeAngle);
      if (secondPivot) secondPivot.setRotationFromAxisAngle(movementNormal, secondAngle);
      if (thirdPivot) thirdPivot.setRotationFromAxisAngle(movementNormal, thirdAngle);
      if (centrePivot) centrePivot.setRotationFromAxisAngle(movementNormal, centreAngle);
      if (barrelPivot) barrelPivot.setRotationFromAxisAngle(movementNormal, barrelAngle);
      if (cannonPinionPivot) cannonPinionPivot.setRotationFromAxisAngle(movementNormal, cannonAngle);
      if (minuteWheelPivot) minuteWheelPivot.setRotationFromAxisAngle(movementNormal, minuteAngle);
      if (hourWheelPivot) hourWheelPivot.setRotationFromAxisAngle(movementNormal, hourAngle);
    }

    if (windRunning) {
      const wDt = rawDt / Math.max(slowFactor * 0.35, 1);
      const crownSpeed = 2.6 * wDt;

      mainspringReserve = Math.min(1.0, mainspringReserve + wDt * 0.085);
      if (barrelHudEl?.classList.contains('visible')) updateReserveUI();

      const stemStep = crownSpeed * (44 / 18);
      if (windingStemPivot) windingStemPivot.rotateOnAxis(stemAxis, stemStep);
      if (slidingPinionPivot) {
        slidingPinionPivot.rotateOnAxis(stemAxis, stemStep);
        if (slidingBasePos) {
          // Harmonious subtle axial glide along stem axis during winding engagement
          const glideOffset = Math.sin(performance.now() * 0.0022) * 0.012;
          slidingPinionPivot.position.copy(slidingBasePos).addScaledVector(stemAxis, glideOffset);
        }
      }
      if (windingPinionPivot) windingPinionPivot.rotateOnAxis(stemAxis, stemStep);

      if (crownWheelPivot) crownWheelPivot.rotateOnAxis(movementNormal, -crownSpeed);
      const ratchetStep = crownSpeed * (44 / 62);
      if (ratchetPivot) ratchetPivot.rotateOnAxis(movementNormal, ratchetStep);
      if (barrelArborMesh) barrelArborMesh.rotateOnAxis(movementNormal, ratchetStep);

      // Natural click snap: gradual outward deflection while riding the ratchet tooth slope,
      // followed by a brisk inward snap when the tooth tip clears the click beak
      if (ratchetPivot) {
        const ratchetAngle = ratchetPivot.rotation.y || 0;
        const toothSpan = (Math.PI * 2) / 62;
        const rawTooth = Math.abs(ratchetAngle) / toothSpan;
        const u = rawTooth - Math.floor(rawTooth);
        const rampOut = Math.pow(Math.min(u / 0.78, 1), 1.35);
        const snapIn = u > 0.78 ? Math.pow((u - 0.78) / 0.22, 0.45) : 0;
        const clickProfile = u <= 0.78 ? rampOut : (1.0 - snapIn);
        const flexAngle = clickProfile * 0.11;

        if (clickFlexPivot) clickFlexPivot.setRotationFromAxisAngle(movementNormal, flexAngle);
        if (yokeSpringFlexPivot) yokeSpringFlexPivot.setRotationFromAxisAngle(movementNormal, -flexAngle * 0.3);
      }
    }

    if (setTimeRunning) {
      const sDt = rawDt / Math.max(slowFactor * 0.35, 1);
      const stemSetSpeed = 4.2 * sDt;

      if (windingStemPivot) windingStemPivot.rotateOnAxis(stemAxis, stemSetSpeed);
      if (slidingPinionPivot) slidingPinionPivot.rotateOnAxis(stemAxis, stemSetSpeed);

      const sw1Step = stemSetSpeed * (16 / 20);
      const sw2Step = -sw1Step;
      const minStep = -sw2Step * (20 / 42);
      const cannonStep = -minStep * (42 / 14);
      const hourStep = -minStep * (12 / 48);

      if (settingWheel1Pivot) settingWheel1Pivot.rotateOnAxis(movementNormal, sw1Step);
      if (settingWheel2Pivot) settingWheel2Pivot.rotateOnAxis(movementNormal, sw2Step);
      if (minuteWheelPivot) minuteWheelPivot.rotateOnAxis(movementNormal, minStep);
      if (cannonPinionPivot) cannonPinionPivot.rotateOnAxis(movementNormal, cannonStep);
      if (hourWheelPivot) hourWheelPivot.rotateOnAxis(movementNormal, hourStep);
    }

    if (selectedObjName && (animRunning || windRunning || setTimeRunning)) {
      updateSelectionOutline(getMeshesForObjNames([selectedObjName]), selectedObjName);
    }
  }

  if (controls) controls.update();
  if (renderer) renderer.render(scene, camera);
}
