/* ==========================================================================
   SWISS TIME EXPERT — MODULE 3D INTERACTIF : ORGANE RÉGLANT (ETA 6498-1)
   Fichier : organe-reglant-eta6498.js (ES Module Three.js r160)
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.getElementById('canvas-container-balance');
const cardEl = document.getElementById('organe-reglant-3d-section');
const labelsLayer = document.getElementById('bal-labels-layer');

if (container) {
  const lang = (document.documentElement.lang || 'fr').toLowerCase().slice(0, 2);

  const I18N = {
    fr: {
      hint: 'Glisser : pivoter • Clic sur un composant : nom & fiche technique • Sans vue éclatée',
      fsEnter: '⛶ Plein Écran',
      fsExit: '✕ Quitter',
      parts: {
        piton: {
          label: 'Piton',
          name: 'Piton de Spiral',
          spec: 'Ancrage fixe sur pont de balancier',
          material: 'Acier trempé poli',
          role: 'Immobilise l’extrémité extérieure du spiral'
        },
        virole: {
          label: 'Virole',
          name: 'Virole de Spiral',
          spec: 'Anneau chassé sur l’axe du balancier',
          material: 'Acier trempé poli',
          role: 'Fixe l’extrémité intérieure du spiral sur l’axe'
        },
        pivot: {
          label: 'Pivot',
          name: 'Pivot de Balancier',
          spec: 'Extrémité rectifiée & roulée (~0,07 mm)',
          material: 'Acier trempé haute dureté',
          role: 'Assure le guidage angulaire dans les pierres et contre-pivots'
        },
        spiral: {
          label: 'Spiral',
          name: 'Spiral Régulateur',
          spec: '18’000 à 28’800 A/h • Spires concentriques',
          material: 'Alliage auto-compensateur bleui',
          role: 'Fournit le couple de rappel élastique isochrone'
        },
        serge: {
          label: 'Serge du balancier',
          name: 'Serge du Balancier',
          spec: 'Anneau périphérique à forte inertie',
          material: 'Laiton doré horloger (CuZn37)',
          role: 'Concentré de masse définissant le moment d’inertie I'
        },
        bras: {
          label: 'Bras du balancier',
          name: 'Bras du Balancier',
          spec: 'Rayons rigides d’équilibrage',
          material: 'Laiton doré horloger (CuZn37)',
          role: 'Relient le moyeu central à la serge périphérique'
        },
        raquette: {
          label: 'Raquette',
          name: 'Raquette de Réglage',
          spec: 'Goupilles de raquette (clé / pince)',
          material: 'Acier poli-miroir',
          role: 'Modifie la longueur active du spiral pour régler la marche'
        },
        doublePlateau: {
          label: 'Double plateau',
          name: 'Double Plateau',
          spec: 'Grand plateau d’impulsion + petit plateau de sécurité',
          material: 'Acier trempé poli',
          role: 'Supporte l’ellipse d’impulsion et l’encoche de sécurité'
        },
        ellipse: {
          label: 'Ellipse',
          name: 'Ellipse (Rubis d’Impulsion)',
          spec: 'Pierre taillée en forme d’ellipse',
          material: 'Rubis synthétique (Corindon Al₂O₃)',
          role: 'Reçoit et transmet l’impulsion entre l’ancre et le balancier'
        }
      }
    },
    en: {
      hint: 'Drag: rotate • Click a part: label & technical sheet • No exploded view',
      fsEnter: '⛶ Fullscreen',
      fsExit: '✕ Exit',
      parts: {
        piton: {
          label: 'Stud (Piton)',
          name: 'Hairspring Stud (Piton)',
          spec: 'Fixed anchor on balance cock',
          material: 'Polished hardened steel',
          role: 'Secures the outer end of the hairspring'
        },
        virole: {
          label: 'Collet (Virole)',
          name: 'Hairspring Collet (Virole)',
          spec: 'Fitted collar on the balance staff',
          material: 'Polished hardened steel',
          role: 'Anchors the inner coil of the hairspring to the staff'
        },
        pivot: {
          label: 'Pivot',
          name: 'Balance Pivot',
          spec: 'Burnished & ground tip (~0.07 mm)',
          material: 'High-hardness hardened steel',
          role: 'Guides the balance staff inside jewels and endstones'
        },
        spiral: {
          label: 'Hairspring',
          name: 'Regulating Hairspring',
          spec: '18,000–28,800 vph • Concentric coils',
          material: 'Blued self-compensating alloy',
          role: 'Provides the isochronous elastic restoring torque'
        },
        serge: {
          label: 'Balance rim',
          name: 'Balance Rim (Serge)',
          spec: 'Peripheral high-inertia ring',
          material: 'Gilded watchmaking brass (CuZn37)',
          role: 'Concentrates mass to establish rotational inertia I'
        },
        bras: {
          label: 'Balance arms',
          name: 'Balance Arms (Bras)',
          spec: 'Rigid structural spokes',
          material: 'Gilded watchmaking brass (CuZn37)',
          role: 'Connect the central hub to the outer balance rim'
        },
        raquette: {
          label: 'Regulator index',
          name: 'Regulator Index (Raquette)',
          spec: 'Curb pins assembly',
          material: 'Mirror-polished steel',
          role: 'Adjusts active hairspring length to regulate watch rate'
        },
        doublePlateau: {
          label: 'Double roller',
          name: 'Double Roller (Double Plateau)',
          spec: 'Impulse roller + safety roller',
          material: 'Polished hardened steel',
          role: 'Carries the impulse jewel and safety crescent'
        },
        ellipse: {
          label: 'Impulse jewel',
          name: 'Impulse Jewel (Ellipse)',
          spec: 'Elliptical synthetic jewel',
          material: 'Synthetic ruby (Corundum Al₂O₃)',
          role: 'Receives and transfers impulse between pallet fork and balance'
        }
      }
    },
    de: {
      hint: 'Ziehen: Drehen • Klick auf Bauteil: Name & Datenblatt • Ohne Explosionsansicht',
      fsEnter: '⛶ Vollbild',
      fsExit: '✕ Beenden',
      parts: {
        piton: {
          label: 'Spiralklötzchen',
          name: 'Spiralklötzchen (Piton)',
          spec: 'Feste Verankerung am Unruhkloben',
          material: 'Polierter gehärteter Stahl',
          role: 'Fixiert das äußere Ende der Spiralfeder'
        },
        virole: {
          label: 'Spiralrolle',
          name: 'Spiralrolle (Virole)',
          spec: 'Auf der Unruhwelle sitzender Ring',
          material: 'Polierter gehärteter Stahl',
          role: 'Befestigt das innere Federende an der Unruhwelle'
        },
        pivot: {
          label: 'Zapfen',
          name: 'Unruhzapfen (Pivot)',
          spec: 'Rollierter Präzisionszapfen (~0,07 mm)',
          material: 'Hochfester gehärteter Stahl',
          role: 'Führt die Unruhwelle in Lager- und Decksteinen'
        },
        spiral: {
          label: 'Spiralfeder',
          name: 'Regulierspirale (Spiral)',
          spec: '18’000–28’800 A/h • Konzentrische Umgänge',
          material: 'Gebläute Ausgleichslegierung',
          role: 'Liefert das isochrone Rückstellmoment'
        },
        serge: {
          label: 'Unruhreif',
          name: 'Unruhreif (Serge)',
          spec: 'Äußerer Trägheitsring',
          material: 'Vergoldetes Uhrenmessing (CuZn37)',
          role: 'Bestimmt durch seine Masse das Trägheitsmoment I'
        },
        bras: {
          label: 'Unruhschenkel',
          name: 'Unruhschenkel (Bras)',
          spec: 'Steife Verbindungsstege',
          material: 'Vergoldetes Uhrenmessing (CuZn37)',
          role: 'Verbinden die Nabe mit dem äußeren Unruhreif'
        },
        raquette: {
          label: 'Rücker',
          name: 'Rückerzeiger (Raquette)',
          spec: 'Rückerstifte zur Gangregulierung',
          material: 'Hochglanzpolierter Stahl',
          role: 'Verändert die wirksame Spirallänge zur Gangreglage'
        },
        doublePlateau: {
          label: 'Doppelrolle',
          name: 'Doppelrolle (Double Plateau)',
          spec: 'Hebelrolle & Sicherheitsrolle',
          material: 'Polierter gehärteter Stahl',
          role: 'Trägt den Hebelstein und die Sicherheitsaussparung'
        },
        ellipse: {
          label: 'Hebelstein',
          name: 'Hebelstein (Ellipse)',
          spec: 'Elliptischer Funktionsstein',
          material: 'Synthetischer Rubin (Korund Al₂O₃)',
          role: 'Überträgt den Impuls zwischen Anker und Unruh'
        }
      }
    }
  };

  const T = I18N[lang] || I18N.fr;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    36,
    (container.clientWidth || 800) / (container.clientHeight || 480),
    0.05,
    100
  );
  const initialCamPos = new THREE.Vector3(2.15, 1.65, 2.45);
  camera.position.copy(initialCamPos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth || 800, container.clientHeight || 480);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  container.appendChild(renderer.domElement);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.9;
    pmrem.dispose();
  } catch (envErr) {
    console.warn('RoomEnvironment non disponibile, uso luci direzionali:', envErr);
  }

  scene.add(new THREE.HemisphereLight(0xf8fafc, 0x475569, 1.4));
  const keyLight = new THREE.DirectionalLight(0xfffdf7, 1.65);
  keyLight.position.set(4, 7, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.0);
  rimLight.position.set(-4, 4, -4);
  scene.add(rimLight);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = true;
  controls.enableZoom = true;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd9a83e, metalness: 0.84, roughness: 0.25 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, metalness: 0.90, roughness: 0.18 });
  const springBlueMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x0f2966,
    emissiveIntensity: 0.25,
    metalness: 0.82,
    roughness: 0.22,
    side: THREE.DoubleSide
  });
  const rubyMat = new THREE.MeshStandardMaterial({
    color: 0xd61c2e,
    emissive: 0x3b0309,
    emissiveIntensity: 0.25,
    metalness: 0.12,
    roughness: 0.14
  });

  const organeRoot = new THREE.Group();
  scene.add(organeRoot);

  // Sotto-gruppo oscillante (balancier + serge + bras + virole + spiral + double plateau + ellipse)
  const oscillatingGroup = new THREE.Group();
  organeRoot.add(oscillatingGroup);

  // Sotto-gruppo fisso di riferimento (piton + raquette + pivot estremo)
  const fixedGroup = new THREE.Group();
  organeRoot.add(fixedGroup);

  const pickableMeshes = [];
  const partAnchorObjects = {};

  function registerPart(mesh, partKey) {
    mesh.userData.partKey = partKey;
    pickableMeshes.push(mesh);
    if (!partAnchorObjects[partKey]) {
      partAnchorObjects[partKey] = mesh;
    }
  }

  // 1. Axe & Pivot
  const staffMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.35, 32), steelMat);
  oscillatingGroup.add(staffMesh);
  registerPart(staffMesh, 'pivot');

  const upperPivotTip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.22, 24), steelMat);
  upperPivotTip.position.y = 0.78;
  fixedGroup.add(upperPivotTip);

  // 2. Serge du balancier & Bras du balancier
  const rimR = 1.24;
  const rimGeo = new THREE.TorusGeometry(rimR, 0.075, 24, 96);
  rimGeo.rotateX(Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, brassMat);
  rimMesh.position.y = 0.12;
  oscillatingGroup.add(rimMesh);
  registerPart(rimMesh, 'serge');

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const armGeo = new THREE.BoxGeometry(rimR - 0.12, 0.055, 0.09);
    const armMesh = new THREE.Mesh(armGeo, brassMat);
    armMesh.position.set(Math.cos(angle) * ((rimR - 0.12) / 2), 0.12, Math.sin(angle) * ((rimR - 0.12) / 2));
    armMesh.rotation.y = -angle;
    oscillatingGroup.add(armMesh);
    registerPart(armMesh, 'bras');
  }

  // 3. Virole & Spiral régulateur
  const viroleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 32), steelMat);
  viroleMesh.position.y = 0.36;
  oscillatingGroup.add(viroleMesh);
  registerPart(viroleMesh, 'virole');

  const spiralPts = [];
  const coils = 7.5;
  const ptsCount = 320;
  for (let i = 0; i <= ptsCount; i++) {
    const t = i / ptsCount;
    const a = t * coils * Math.PI * 2;
    const r = THREE.MathUtils.lerp(0.16, 0.92, t);
    spiralPts.push(new THREE.Vector3(Math.cos(a) * r, 0.36, Math.sin(a) * r));
  }
  const spiralCurve = new THREE.CatmullRomCurve3(spiralPts);
  const spiralGeo = new THREE.TubeGeometry(spiralCurve, 320, 0.011, 8, false);
  const spiralMesh = new THREE.Mesh(spiralGeo, springBlueMat);
  oscillatingGroup.add(spiralMesh);
  registerPart(spiralMesh, 'spiral');

  // 4. Piton & Raquette
  const pitonMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 24), steelMat);
  pitonMesh.position.set(0.95, 0.42, 0.12);
  fixedGroup.add(pitonMesh);
  registerPart(pitonMesh, 'piton');

  const raquetteArm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.035, 0.075), steelMat);
  raquetteArm.position.set(0.46, 0.43, 0.32);
  raquetteArm.rotation.y = -0.22;
  fixedGroup.add(raquetteArm);
  registerPart(raquetteArm, 'raquette');

  // 5. Double plateau & Ellipse
  const rollerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.075, 48), steelMat);
  rollerMesh.position.y = -0.34;
  oscillatingGroup.add(rollerMesh);
  registerPart(rollerMesh, 'doublePlateau');

  const ellipseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 0.14), rubyMat);
  ellipseMesh.position.set(0.25, -0.34, 0.06);
  oscillatingGroup.add(ellipseMesh);
  registerPart(ellipseMesh, 'ellipse');

  // Etichette HTML sovrapposte proiettate in 3D
  const labelEls = {};
  if (labelsLayer) {
    Object.keys(T.parts).forEach((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bal-pin-label';
      btn.dataset.partKey = key;
      btn.textContent = T.parts[key].label;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectPart(key);
      });
      labelsLayer.appendChild(btn);
      labelEls[key] = btn;
    });
  }

  // Tentativo opzionale di caricamento GLB esterno se presente nel progetto
  const gltfLoader = new GLTFLoader();
  const candidateGlbUrls = ['../organe_reglant_eta6498.glb', '../balancier_spiral_eta6498.glb'];
  (function tryLoadCustomGlb(idx) {
    if (idx >= candidateGlbUrls.length) return;
    gltfLoader.load(
      candidateGlbUrls[idx],
      (gltf) => {
        if (!gltf.scene) return;
        const customGroup = gltf.scene;
        const mapByName = [
          { re: /piton|stud|klotz/i, key: 'piton' },
          { re: /virole|collet|rolle/i, key: 'virole' },
          { re: /pivot|zapfen|axe/i, key: 'pivot' },
          { re: /spiral|hairspring/i, key: 'spiral' },
          { re: /serge|rim|reif/i, key: 'serge' },
          { re: /bras|arm|schenkel/i, key: 'bras' },
          { re: /raquette|regulator|rucker/i, key: 'raquette' },
          { re: /plateau|roller/i, key: 'doublePlateau' },
          { re: /ellipse|impulse|rubis|ruby/i, key: 'ellipse' }
        ];
        let matchedAny = false;
        customGroup.traverse((child) => {
          if (child.isMesh) {
            const n = ((child.name || '') + ' ' + (child.parent?.name || '')).toLowerCase();
            const found = mapByName.find((m) => m.re.test(n));
            if (found) {
              child.userData.partKey = found.key;
              pickableMeshes.push(child);
              partAnchorObjects[found.key] = child;
              matchedAny = true;
            }
          }
        });
        if (matchedAny) {
          oscillatingGroup.visible = false;
          fixedGroup.visible = false;
          const box = new THREE.Box3().setFromObject(customGroup);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          customGroup.scale.setScalar(2.4 / maxDim);
          box.setFromObject(customGroup);
          box.getCenter(center);
          customGroup.position.sub(center);
          organeRoot.add(customGroup);
        }
      },
      undefined,
      () => tryLoadCustomGlb(idx + 1)
    );
  })(0);

  // Scheda tecnica al clic
  const popupEl = document.getElementById('bal-spec-popup');
  const popupNameEl = document.getElementById('bal-popup-name');
  const popupSpecEl = document.getElementById('bal-popup-spec');
  const popupMatEl = document.getElementById('bal-popup-material');
  const popupRoleEl = document.getElementById('bal-popup-role');
  const popupCloseBtn = document.getElementById('bal-popup-close');

  const savedEmissives = [];
  let activePartKey = null;

  function clearHighlight() {
    for (const item of savedEmissives) {
      if (item.mesh.material && 'emissive' in item.mesh.material) {
        item.mesh.material.emissive.copy(item.emissive);
        item.mesh.material.emissiveIntensity = item.intensity;
      }
    }
    savedEmissives.length = 0;
    activePartKey = null;
    Object.values(labelEls).forEach((el) => el.classList.remove('active'));
    if (popupEl) popupEl.style.display = 'none';
  }

  function selectPart(partKey) {
    clearHighlight();
    const info = T.parts[partKey];
    if (!info) return;
    activePartKey = partKey;

    pickableMeshes.forEach((mesh) => {
      if (mesh.userData.partKey === partKey && mesh.material && 'emissive' in mesh.material) {
        mesh.material = mesh.material.clone();
        savedEmissives.push({
          mesh,
          emissive: mesh.material.emissive.clone(),
          intensity: mesh.material.emissiveIntensity ?? 1
        });
        mesh.material.emissive.setHex(0xd4af37);
        mesh.material.emissiveIntensity = 0.5;
      }
    });

    if (labelEls[partKey]) labelEls[partKey].classList.add('active');
    if (popupNameEl) popupNameEl.textContent = info.name;
    if (popupSpecEl) popupSpecEl.textContent = info.spec;
    if (popupMatEl) popupMatEl.textContent = info.material;
    if (popupRoleEl) popupRoleEl.textContent = info.role;
    if (popupEl) popupEl.style.display = 'block';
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

  // Controlli toolbar
  let labelsVisible = true;
  let oscActive = true;

  const labelsBtn = document.getElementById('bal-labels-btn');
  const oscBtn = document.getElementById('bal-osc-btn');
  const autoBtn = document.getElementById('bal-autorotate-btn');
  const fsBtn = document.getElementById('bal-fullscreen-btn');

  if (labelsBtn) {
    labelsBtn.addEventListener('click', () => {
      labelsVisible = !labelsVisible;
      labelsBtn.classList.toggle('active', labelsVisible);
      if (labelsLayer) labelsLayer.style.display = labelsVisible ? 'block' : 'none';
    });
  }

  if (oscBtn) {
    oscBtn.addEventListener('click', () => {
      oscActive = !oscActive;
      oscBtn.classList.toggle('active', oscActive);
    });
  }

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
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || 480;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  document.addEventListener('fullscreenchange', resizeViewer);
  window.addEventListener('resize', resizeViewer);

  const worldPos = new THREE.Vector3();
  function updateLabelsProjection() {
    if (!labelsVisible || !labelsLayer) return;
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    organeRoot.updateMatrixWorld(true);

    Object.keys(labelEls).forEach((key) => {
      const el = labelEls[key];
      const obj = partAnchorObjects[key];
      if (!el || !obj) return;
      obj.getWorldPosition(worldPos);
      worldPos.project(camera);
      const visible = worldPos.z < 1;
      el.style.display = visible ? 'block' : 'none';
      if (visible) {
        el.style.left = `${((worldPos.x + 1) * 0.5) * w}px`;
        el.style.top = `${((-worldPos.y + 1) * 0.5) * h}px`;
      }
    });
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    if (oscActive) {
      oscillatingGroup.rotation.y = Math.sin(elapsed * 4.5) * 0.95;
    }
    controls.update();
    renderer.render(scene, camera);
    updateLabelsProjection();
  }
  renderer.render(scene, camera);
  updateLabelsProjection();
  animate();
}
