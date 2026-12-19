/* ==========================================================================
   SWISS TIME EXPERT — MODULE 3D INTERACTIF : BARILLET ETA 6498-1
   Fichier : barillet-eta6498.js (ES Module Three.js r160)
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('canvas-container-barillet');
const cardEl = document.getElementById('barillet-3d-section');

if (container) {
  const lang = (document.documentElement.lang || 'fr').toLowerCase().slice(0, 2);

  const I18N = {
    fr: {
      hint: 'Glisser : pivoter • Vue Éclatée : ouvrir les 4 pièces • Armage Ressort : enroulement de la molla',
      fsEnter: '⛶ Plein Écran',
      fsExit: '✕ Quitter',
      parts: {
        tambour: {
          name: 'Tambour de Barillet (80 dents)',
          spec: 'Ø extérieur ~16,2 mm • Module 0,15 • 80 dents',
          material: 'Laiton horloger doré (CuZn37)',
          role: 'Boîte cylindrique abritant le ressort et engrenant avec le pignon de centre'
        },
        ressort: {
          name: 'Ressort-Moteur (Nivaflex®)',
          spec: 'Alliage Co-Ni-Cr • Épaisseur ~0,13 mm • Réserve ~46 h',
          material: 'Alliage amagnétique bleui à durcissement structural',
          role: 'Accumule l’énergie potentielle élastique lors de l’armage et restitue le couple'
        },
        arbre: {
          name: 'Arbre de Barillet & Bonde',
          spec: 'Pivot supérieur & inférieur • Bonde avec crochet d’attache',
          material: 'Acier trempé poli-miroir',
          role: 'Axe pivotant entraîné par le rochet pour armer l’extrémité intérieure du ressort'
        },
        couvercle: {
          name: 'Couvercle de Barillet',
          spec: 'Fermeture chassée dans la gorge du tambour',
          material: 'Laiton horloger doré (CuZn37)',
          role: 'Assure le guidage axial de l’arbre et protège le ressort des poussières'
        }
      }
    },
    en: {
      hint: 'Drag: rotate • Exploded View: open the 4 parts • Mainspring Winding: coil tightening',
      fsEnter: '⛶ Fullscreen',
      fsExit: '✕ Exit',
      parts: {
        tambour: {
          name: 'Barrel Drum (80 teeth)',
          spec: 'Outer Ø ~16.2 mm • Module 0.15 • 80 teeth',
          material: 'Gilded watchmaking brass (CuZn37)',
          role: 'Cylindrical housing holding the mainspring and meshing with the center pinion'
        },
        ressort: {
          name: 'Mainspring (Nivaflex®)',
          spec: 'Co-Ni-Cr alloy • Thickness ~0.13 mm • ~46 h power reserve',
          material: 'Blued non-magnetic precipitation-hardened alloy',
          role: 'Stores elastic potential energy during winding and delivers torque to the gear train'
        },
        arbre: {
          name: 'Barrel Arbor & Hub',
          spec: 'Upper & lower pivots • Hub with inner mainspring hook',
          material: 'Mirror-polished hardened steel',
          role: 'Pivoting shaft driven by the ratchet wheel to wind the inner end of the mainspring'
        },
        couvercle: {
          name: 'Barrel Cover',
          spec: 'Snap-fit closure seated in the drum groove',
          material: 'Gilded watchmaking brass (CuZn37)',
          role: 'Provides axial guidance for the arbor and protects the mainspring from dust'
        }
      }
    },
    de: {
      hint: 'Ziehen: Drehen • Explosionsansicht: 4 Teile öffnen • Federaufzug: Wicklung der Zugfeder',
      fsEnter: '⛶ Vollbild',
      fsExit: '✕ Beenden',
      parts: {
        tambour: {
          name: 'Federhaustrommel (80 Zähne)',
          spec: 'Außen-Ø ~16,2 mm • Modul 0,15 • 80 Zähne',
          material: 'Vergoldetes Uhrenmessing (CuZn37)',
          role: 'Zylindrisches Gehäuse für die Zugfeder, greift in das Minutenradtrieb ein'
        },
        ressort: {
          name: 'Zugfeder (Nivaflex®)',
          spec: 'Co-Ni-Cr-Legierung • Stärke ~0,13 mm • ~46 Std. Gangreserve',
          material: 'Gebläute, antimagnetische Ausscheidungslegierung',
          role: 'Speichert beim Aufziehen elastische Energie und gibt das Drehmoment ab'
        },
        arbre: {
          name: 'Federhauswelle & Federkern',
          spec: 'Oberer & unterer Zapfen • Kern mit Einhängehaken',
          material: 'Hochglanzpolierter, gehärteter Stahl',
          role: 'Drehachse, die vom Sperrrad angetrieben wird, um die Zugfeder innen aufzuwickeln'
        },
        couvercle: {
          name: 'Federhausdeckel',
          spec: 'Eingepresster Verschluss in der Nut der Trommel',
          material: 'Vergoldetes Uhrenmessing (CuZn37)',
          role: 'Sichert die axiale Führung der Welle und schützt die Feder vor Staub'
        }
      }
    }
  };

  const T = I18N[lang] || I18N.fr;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    36,
    (container.clientWidth || 800) / (container.clientHeight || 450),
    0.05,
    100
  );
  const initialCamPos = new THREE.Vector3(2.85, 2.35, 3.15);
  camera.position.copy(initialCamPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 450);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.92;
  pmrem.dispose();

  const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x475569, 1.35);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffdf7, 1.5);
  keyLight.position.set(4, 7, 5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.95);
  fillLight.position.set(-5, 3, -4);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xfef3c7, 0.85);
  rimLight.position.set(0, -5, 4);
  scene.add(rimLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 1.65;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.minPolarAngle = 0.05;
  controls.maxPolarAngle = Math.PI - 0.05;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minDistance = 1.5;
  controls.maxDistance = 11.0;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.15;

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a437,
    metalness: 0.86,
    roughness: 0.26,
    envMapIntensity: 1.05
  });
  const brassInnerMat = new THREE.MeshStandardMaterial({
    color: 0xb8892a,
    metalness: 0.82,
    roughness: 0.34,
    envMapIntensity: 0.95
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d9e3,
    metalness: 0.92,
    roughness: 0.19,
    envMapIntensity: 1.15
  });
  const springBlueMat = new THREE.MeshStandardMaterial({
    color: 0xc4ced8,
    metalness: 0.90,
    roughness: 0.23,
    envMapIntensity: 1.10,
    side: THREE.DoubleSide
  });

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  const pickableMeshes = [];
  function registerPartMesh(mesh, partKey) {
    mesh.userData.partKey = partKey;
    pickableMeshes.push(mesh);
  }

  // 1. TAMBOUR DE BARILLET (80 denti)
  const tambourGroup = new THREE.Group();
  rootGroup.add(tambourGroup);

  const drumOuterR = 1.32;
  const drumInnerR = 1.18;
  const drumH = 0.44;
  const bottomThick = 0.07;

  const bottomShape = new THREE.Shape();
  bottomShape.absarc(0, 0, drumOuterR, 0, Math.PI * 2, false);
  const bottomHole = new THREE.Path();
  bottomHole.absarc(0, 0, 0.23, 0, Math.PI * 2, true);
  bottomShape.holes.push(bottomHole);

  const bottomGeo = new THREE.ExtrudeGeometry(bottomShape, {
    depth: bottomThick,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 64
  });
  bottomGeo.rotateX(-Math.PI / 2);
  const bottomMesh = new THREE.Mesh(bottomGeo, brassMat);
  bottomMesh.position.y = -drumH / 2;
  tambourGroup.add(bottomMesh);
  registerPartMesh(bottomMesh, 'tambour');

  const wallShape = new THREE.Shape();
  wallShape.absarc(0, 0, drumOuterR, 0, Math.PI * 2, false);
  const wallHole = new THREE.Path();
  wallHole.absarc(0, 0, drumInnerR, 0, Math.PI * 2, true);
  wallShape.holes.push(wallHole);

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: drumH - bottomThick,
    bevelEnabled: false,
    curveSegments: 64
  });
  wallGeo.rotateX(-Math.PI / 2);
  const wallMesh = new THREE.Mesh(wallGeo, brassInnerMat);
  wallMesh.position.y = -drumH / 2 + bottomThick;
  tambourGroup.add(wallMesh);
  registerPartMesh(wallMesh, 'tambour');

  const numTeeth = 80;
  const toothRootR = drumOuterR - 0.01;
  const toothTipR = drumOuterR + 0.095;
  const gearShape = new THREE.Shape();
  for (let i = 0; i < numTeeth; i++) {
    const a0 = (i / numTeeth) * Math.PI * 2;
    const a1 = ((i + 0.22) / numTeeth) * Math.PI * 2;
    const a2 = ((i + 0.36) / numTeeth) * Math.PI * 2;
    const a3 = ((i + 0.64) / numTeeth) * Math.PI * 2;
    const a4 = ((i + 0.78) / numTeeth) * Math.PI * 2;

    const p0x = Math.cos(a0) * toothRootR, p0y = Math.sin(a0) * toothRootR;
    if (i === 0) gearShape.moveTo(p0x, p0y);
    else gearShape.lineTo(p0x, p0y);

    gearShape.lineTo(Math.cos(a1) * toothRootR, Math.sin(a1) * toothRootR);
    gearShape.lineTo(Math.cos(a2) * toothTipR, Math.sin(a2) * toothTipR);
    gearShape.lineTo(Math.cos(a3) * toothTipR, Math.sin(a3) * toothTipR);
    gearShape.lineTo(Math.cos(a4) * toothRootR, Math.sin(a4) * toothRootR);
  }
  gearShape.closePath();
  const gearHole = new THREE.Path();
  gearHole.absarc(0, 0, drumInnerR + 0.04, 0, Math.PI * 2, true);
  gearShape.holes.push(gearHole);

  const gearGeo = new THREE.ExtrudeGeometry(gearShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1
  });
  gearGeo.rotateX(-Math.PI / 2);
  const gearMesh = new THREE.Mesh(gearGeo, brassMat);
  gearMesh.position.y = -drumH / 2 + 0.05;
  tambourGroup.add(gearMesh);
  registerPartMesh(gearMesh, 'tambour');

  // 2. RESSORT-MOTEUR (Lama elastica a spirale dinamica con l'armage)
  const ressortGroup = new THREE.Group();
  rootGroup.add(ressortGroup);

  const springHeight = 0.28;
  const springThick = 0.022;

  function getSpringTurns(windRatio) {
    // Più lunga e con più giri già a riposo (0%), e con un incremento marcato di spire avvolte quando si carica (100%)
    return THREE.MathUtils.lerp(7.2, 10.8, windRatio);
  }

  function buildMainspringGeometry(windRatio) {
    // - L'ultimo tratto esterno (~180°, t vicino a 1) resta sempre ancorato e schiacciato contro la parete del tamburo (rOuterFixed = 1.156).
    // - A 0% (scarica): più lunga e aperta verso l'esterno (spire più ampie e schiacciate verso la parete esterna).
    // - A 100% (carica): si stringe e si chiude molto più compatta verso l'interno attorno alla bonde, mantenendo sempre fermo l'ultimo giro esterno.
    const turns = getSpringTurns(windRatio);
    const rInner = THREE.MathUtils.lerp(0.42, 0.345, windRatio);
    const rOuterFixed = 1.156;
    const steps = 480;

    const outerHoldFraction = Math.min(0.13, 0.5 / turns);
    const tStartHold = 1 - outerHoldFraction;

    const outerPts = [];
    const innerPts = [];

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = -(1 - t) * turns * Math.PI * 2;

      let r;
      if (t >= tStartHold) {
        // Ultimo tratto esterno (~180°): rimane sempre alla stessa dimensione schiacciata contro il tamburo
        r = rOuterFixed;
      } else {
        const u = t / tStartHold; // 0 = bonde centrale, 1 = verso la parete esterna
        // A 0% (scarica): esponente basso -> spire che si aprono subito verso l'esterno e restano ampie
        // A 100% (carica): esponente alto -> spire interne molto più strette e ravvicinate verso il centro
        const profileExp = THREE.MathUtils.lerp(0.55, 1.85, windRatio);
        const outerLimit = rOuterFixed - THREE.MathUtils.lerp(0.012, 0.025, windRatio);
        r = THREE.MathUtils.lerp(rInner, outerLimit, Math.pow(u, profileExp));
      }

      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      outerPts.push(new THREE.Vector2(cosA * (r + springThick * 0.5), sinA * (r + springThick * 0.5)));
      innerPts.push(new THREE.Vector2(cosA * (r - springThick * 0.5), sinA * (r - springThick * 0.5)));
    }

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(outerPts[0].x, outerPts[0].y);
    for (let i = 1; i < outerPts.length; i++) {
      bladeShape.lineTo(outerPts[i].x, outerPts[i].y);
    }
    for (let i = innerPts.length - 1; i >= 0; i--) {
      bladeShape.lineTo(innerPts[i].x, innerPts[i].y);
    }
    bladeShape.closePath();

    const geo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: springHeight,
      bevelEnabled: false
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -springHeight / 2, 0);
    return geo;
  }

  const springMesh = new THREE.Mesh(buildMainspringGeometry(0.45), springBlueMat);
  ressortGroup.add(springMesh);
  registerPartMesh(springMesh, 'ressort');

  // 3. ARBRE DE BARILLET
  const arbreGroup = new THREE.Group();
  rootGroup.add(arbreGroup);

  const lowerPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 32), steelMat);
  lowerPivot.position.y = -0.32;
  arbreGroup.add(lowerPivot);
  registerPartMesh(lowerPivot, 'arbre');

  const lowerCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.10, 36), steelMat);
  lowerCollar.position.y = -0.17;
  arbreGroup.add(lowerCollar);
  registerPartMesh(lowerCollar, 'arbre');

  const bondeMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.30, 40), steelMat);
  bondeMesh.position.y = 0.0;
  arbreGroup.add(bondeMesh);
  registerPartMesh(bondeMesh, 'arbre');

  const hookMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.06), steelMat);
  hookMesh.position.set(0.34, 0.0, 0);
  arbreGroup.add(hookMesh);
  registerPartMesh(hookMesh, 'arbre');

  const upperCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.16, 36), steelMat);
  upperCollar.position.y = 0.22;
  arbreGroup.add(upperCollar);
  registerPartMesh(upperCollar, 'arbre');

  const squareDrive = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.18, 0.23), steelMat);
  squareDrive.position.y = 0.38;
  arbreGroup.add(squareDrive);
  registerPartMesh(squareDrive, 'arbre');

  const upperTip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.14, 28), steelMat);
  upperTip.position.y = 0.53;
  arbreGroup.add(upperTip);
  registerPartMesh(upperTip, 'arbre');

  // 4. COUVERCLE DE BARILLET
  const couvercleGroup = new THREE.Group();
  rootGroup.add(couvercleGroup);

  const coverShape = new THREE.Shape();
  coverShape.absarc(0, 0, drumInnerR + 0.03, 0, Math.PI * 2, false);
  const coverHole = new THREE.Path();
  coverHole.absarc(0, 0, 0.22, 0, Math.PI * 2, true);
  coverShape.holes.push(coverHole);

  const coverGeo = new THREE.ExtrudeGeometry(coverShape, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 64
  });
  coverGeo.rotateX(-Math.PI / 2);
  const coverMesh = new THREE.Mesh(coverGeo, brassMat);
  coverMesh.position.y = drumH / 2 - 0.035;
  couvercleGroup.add(coverMesh);
  registerPartMesh(coverMesh, 'couvercle');

  // BARRA COMANDI INFERIORE SEMPRE VISIBILE (ANCHE IN PLEIN ÉCRAN)
  const dockEl = document.createElement('div');
  dockEl.className = 'train-hud-dock';
  dockEl.style.zIndex = '25';
  dockEl.innerHTML = `
    <button type="button" class="train-btn active" id="bar-tool-orbit" title="Pivoter le modèle">⟳ Pivoter</button>
    <button type="button" class="train-btn" id="bar-tool-pan" title="Déplacer latéralement">✋ Déplacer</button>
    <span class="train-hud-sep"></span>
    <button type="button" class="train-btn" id="bar-zoom-in" title="Zoom avant">🔍 +</button>
    <button type="button" class="train-btn" id="bar-zoom-out" title="Zoom arrière">🔍 −</button>
    <span class="train-hud-sep"></span>
    <button type="button" class="train-btn active" id="bar-auto-btn" title="Rotation automatique">↻ Auto</button>
    <button type="button" class="train-btn" id="bar-reset-btn" title="Recentrer la vue">Centrer</button>
    <button type="button" class="train-btn" id="bar-fs-btn" title="Plein écran">⛶ Plein Écran</button>
  `;
  container.appendChild(dockEl);

  const barOrbitBtn = dockEl.querySelector('#bar-tool-orbit');
  const barPanBtn = dockEl.querySelector('#bar-tool-pan');
  const barZoomInBtn = dockEl.querySelector('#bar-zoom-in');
  const barZoomOutBtn = dockEl.querySelector('#bar-zoom-out');
  const barAutoBtn = dockEl.querySelector('#bar-auto-btn');
  const barResetBtn = dockEl.querySelector('#bar-reset-btn');
  const barFsBtn = dockEl.querySelector('#bar-fs-btn');

  let currentBarTool = 'orbit';
  let pivotStepAngle = 0;

  function setBarTool(mode, triggerPivotStep = false) {
    currentBarTool = mode;
    const isPan = mode === 'pan';
    barOrbitBtn?.classList.toggle('active', !isPan);
    barPanBtn?.classList.toggle('active', isPan);
    controls.enabled = true;
    controls.enableRotate = !isPan;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.mouseButtons = {
      LEFT: isPan ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.PAN
    };
    if (!isPan && triggerPivotStep) {
      pivotStepAngle += 0.65;
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.65);
      camera.position.copy(controls.target).add(offset);
      controls.update();
    }
  }

  barOrbitBtn?.addEventListener('click', () => {
    controls.autoRotate = false;
    barAutoBtn?.classList.remove('active');
    document.getElementById('barillet-autorotate-btn')?.classList.remove('active');
    setBarTool('orbit', true);
  });
  barPanBtn?.addEventListener('click', () => setBarTool('pan', false));

  function zoomBarrel(factor) {
    const offset = camera.position.clone().sub(controls.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 1.2, 11.0);
    offset.setLength(nextDist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  barZoomInBtn?.addEventListener('click', () => zoomBarrel(0.86));
  barZoomOutBtn?.addEventListener('click', () => zoomBarrel(1.16));

  barAutoBtn?.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    barAutoBtn.classList.toggle('active', controls.autoRotate);
    document.getElementById('barillet-autorotate-btn')?.classList.toggle('active', controls.autoRotate);
  });

  barResetBtn?.addEventListener('click', () => {
    camera.position.copy(initialCamPos);
    controls.target.set(0, 0, 0);
    setBarTool('orbit');
    controls.update();
  });

  barFsBtn?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      cardEl?.requestFullscreen?.().catch((e) => console.warn(e));
    } else {
      document.exitFullscreen?.();
    }
  });

  // SLIDER VUE ÉCLATÉE & ARMAGÉ RESSORT
  const explodeSlider = document.getElementById('barillet-explode-slider');
  const explodeValEl = document.getElementById('barillet-explode-val');
  const windSlider = document.getElementById('barillet-wind-slider');
  const windValEl = document.getElementById('barillet-wind-val');

  function applyExplode(t) {
    const eased = t * t * (3 - 2 * t);
    tambourGroup.position.y = -0.82 * eased;
    ressortGroup.position.y = -0.10 * eased;
    arbreGroup.position.y = 0.64 * eased;
    couvercleGroup.position.y = 1.28 * eased;
  }

  function applyWind(w) {
    if (windValEl) windValEl.textContent = `${Math.round(w * 100)}%`;
    const newGeo = buildMainspringGeometry(w);
    springMesh.geometry.dispose();
    springMesh.geometry = newGeo;
    const currentTurns = getSpringTurns(w);
    // Verso sincronizzato con l'avvolgimento della molla: l'albero ruota nello stesso senso in cui si stringono le spire
    arbreGroup.rotation.y = -currentTurns * Math.PI * 2;
  }

  if (explodeSlider) {
    const initExplode = parseFloat(explodeSlider.value);
    if (!Number.isNaN(initExplode)) {
      if (explodeValEl) explodeValEl.textContent = `${Math.round(initExplode * 100)}%`;
      applyExplode(initExplode);
    }
    explodeSlider.addEventListener('input', () => {
      const v = parseFloat(explodeSlider.value) || 0;
      if (explodeValEl) explodeValEl.textContent = `${Math.round(v * 100)}%`;
      applyExplode(v);
    });
  }

  if (windSlider) {
    const initWind = parseFloat(windSlider.value);
    if (!Number.isNaN(initWind)) {
      applyWind(initWind);
    }
    windSlider.addEventListener('input', () => {
      const w = parseFloat(windSlider.value) || 0;
      applyWind(w);
    });
  }

  // SCHEDA TECNICA AL CLIC SULLA PARTE
  const popupEl = document.getElementById('barillet-spec-popup');
  const popupNameEl = document.getElementById('barillet-popup-name');
  const popupSpecEl = document.getElementById('barillet-popup-spec');
  const popupMatEl = document.getElementById('barillet-popup-material');
  const popupRoleEl = document.getElementById('barillet-popup-role');
  const popupCloseBtn = document.getElementById('barillet-popup-close');

  const savedEmissives = [];

  function clearHighlight() {
    for (const item of savedEmissives) {
      if (item.mesh.material && 'emissive' in item.mesh.material) {
        item.mesh.material.emissive.copy(item.emissive);
        item.mesh.material.emissiveIntensity = item.intensity;
      }
    }
    savedEmissives.length = 0;
    if (popupEl) popupEl.classList.remove('visible');
  }

  function selectPart(partKey) {
    clearHighlight();
    const info = T.parts[partKey];
    if (!info) return;

    const groupMap = {
      tambour: tambourGroup,
      ressort: ressortGroup,
      arbre: arbreGroup,
      couvercle: couvercleGroup
    };
    const grp = groupMap[partKey];
    if (grp) {
      grp.traverse((child) => {
        if (child.isMesh && child.material && 'emissive' in child.material) {
          child.material = child.material.clone();
          savedEmissives.push({
            mesh: child,
            emissive: child.material.emissive.clone(),
            intensity: child.material.emissiveIntensity ?? 1
          });
          child.material.emissive.setHex(0xd4af37);
          child.material.emissiveIntensity = 0.45;
        }
      });
    }

    if (popupNameEl) popupNameEl.textContent = info.name;
    if (popupSpecEl) popupSpecEl.textContent = info.spec;
    if (popupMatEl) popupMatEl.textContent = info.material;
    if (popupRoleEl) popupRoleEl.textContent = info.role;
    if (popupEl) popupEl.classList.add('visible');
  }

  if (popupCloseBtn) {
    popupCloseBtn.addEventListener('click', clearHighlight);
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    downPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (e.button !== 0) return;
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;

    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(pickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.partKey) {
      selectPart(hits[0].object.userData.partKey);
    } else {
      clearHighlight();
    }
  });

  const autoBtn = document.getElementById('barillet-autorotate-btn');
  const fsBtn = document.getElementById('barillet-fullscreen-btn');

  if (autoBtn) {
    autoBtn.addEventListener('click', () => {
      controls.autoRotate = !controls.autoRotate;
      autoBtn.classList.toggle('active', controls.autoRotate);
    });
  }

  if (fsBtn && cardEl) {
    fsBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        cardEl.requestFullscreen?.().catch((e) => console.warn(e));
      } else {
        document.exitFullscreen?.();
      }
    });
  }

  function resizeViewer() {
    const isFs = document.fullscreenElement === cardEl;
    if (fsBtn) {
      fsBtn.textContent = isFs ? T.fsExit : T.fsEnter;
      fsBtn.classList.toggle('active', isFs);
    }
    if (barFsBtn) {
      barFsBtn.textContent = isFs ? T.fsExit : T.fsEnter;
      barFsBtn.classList.toggle('active', isFs);
    }
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 450;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  document.addEventListener('fullscreenchange', resizeViewer);
  window.addEventListener('resize', resizeViewer);

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}
