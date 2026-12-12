/* ==========================================================================
   ATLAS EXPO 3D — MODULE 3 : ÉCHAPPEMENT & ORGANE RÉGLANT (705 / 710 / 721)
   Fichier : FR/atlas/3-echappement-balancier-eta6498.js
   ========================================================================== */

export function createEchappementBalancierController(ctx) {
  const {
    BLENDER_PIVOTS,
    blenderXYZToMovementLocal,
    buildPivotAtLocalAnchor,
    getMeshesForObjNames,
    meshBaseLocalPos,
    meshBaseScale,
    movementGroup,
    movementNormal,
    THREE
  } = ctx;

  let balancePivot = null;
  let hairspringPivot = null;
  let hairspringMesh = null;
  let palletPivot = null;
  let escapePivot = null;

  // Paramètres mécaniques ETA 6498-1 (18 000 A/h = 2,5 Hz = 5 alternances/s, roue 15 dents)
  const FREQ_HZ = 2.5;
  const ESCAPE_TEETH = 15;
  const ESCAPE_STEP_RAD = Math.PI / ESCAPE_TEETH; // 12° par alternance (24° par cycle complet)
  const BALANCE_AMPLITUDE_RAD = 2.15;             // ~123° d'amplitude visuelle lisible
  const PALLET_BANKING_RAD = 0.095;               // ~5,4° de repos contre goupille de limitation

  function collectEscapeMeshes() {
    const found = [];
    const seen = new Set();

    const fromCatalog = getMeshesForObjNames(['705 Escape wheel-1__Imported1']);
    fromCatalog.forEach(m => {
      if (m && m.isMesh && !seen.has(m.uuid)) {
        seen.add(m.uuid);
        found.push(m);
      }
    });

    movementGroup.traverse((obj) => {
      if (!obj.isMesh || seen.has(obj.uuid)) return;
      const chain = [
        obj.name || '',
        obj.parent?.name || '',
        obj.parent?.parent?.name || '',
        obj.userData?.catalogObj || ''
      ].join(' ').toLowerCase();

      if (chain.includes('705') || chain.includes('escape') || obj.name.startsWith('mesh4212')) {
        seen.add(obj.uuid);
        found.push(obj);
      }
    });

    return found;
  }

  function buildEscapePivotExplicit(localAnchor) {
    const meshes = collectEscapeMeshes();
    if (meshes.length === 0) return null;

    movementGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    meshes.forEach(m => box.expandByObject(m));
    const centerLocal = movementGroup.worldToLocal(box.getCenter(new THREE.Vector3()));
    const anchor = localAnchor ? localAnchor.clone() : centerLocal;

    const pivot = new THREE.Group();
    pivot.name = 'escapePivot_705';
    pivot.position.copy(anchor);
    pivot.userData.isKinematicPivot = true;
    movementGroup.add(pivot);
    pivot.updateMatrixWorld(true);

    meshes.forEach(m => {
      pivot.attach(m);
      meshBaseLocalPos.set(m, m.position.clone());
    });

    return pivot;
  }

  function collectPalletMeshes() {
    const found = [];
    const seen = new Set();

    const fromCatalog = getMeshesForObjNames([
      '710 Pallet fork-1__Imported1',
      '710 Pallet fork-1__Imported2',
      '710 Pallet fork-1__Imported3'
    ]);
    fromCatalog.forEach(m => {
      if (m && m.isMesh && !seen.has(m.uuid)) {
        seen.add(m.uuid);
        found.push(m);
      }
    });

    movementGroup.traverse((obj) => {
      if (!obj.isMesh || seen.has(obj.uuid)) return;
      const chain = [
        obj.name || '',
        obj.parent?.name || '',
        obj.parent?.parent?.name || '',
        obj.userData?.catalogObj || ''
      ].join(' ').toLowerCase();

      if (
        (chain.includes('710') || chain.includes('pallet fork')) &&
        !chain.includes('125') &&
        !chain.includes('bridge') &&
        !chain.includes('121')
      ) {
        seen.add(obj.uuid);
        found.push(obj);
      }
    });

    return found;
  }

  function buildPalletPivotExplicit(localAnchor) {
    const meshes = collectPalletMeshes();
    if (meshes.length === 0) return null;

    movementGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    meshes.forEach(m => box.expandByObject(m));
    const centerLocal = movementGroup.worldToLocal(box.getCenter(new THREE.Vector3()));
    const anchor = localAnchor ? localAnchor.clone() : centerLocal;

    const pivot = new THREE.Group();
    pivot.name = 'palletPivot_710';
    pivot.position.copy(anchor);
    pivot.userData.isKinematicPivot = true;
    movementGroup.add(pivot);
    pivot.updateMatrixWorld(true);

    meshes.forEach(m => {
      pivot.attach(m);
      meshBaseLocalPos.set(m, m.position.clone());
    });

    return pivot;
  }

  function initPivots() {
    const balanceLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.balance_721);
    const palletLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.pallet_710);
    const escapeLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.escape_705);

    // 1. Balancier complet + axe + virole + plateau/ellipse pivotés sur l'axe 721
    balancePivot = buildPivotAtLocalAnchor(
      [
        '721 Balance-1__Imported1',
        '721 Balance-1__Imported2',
        '721 Balance-1__Imported4',
        '721 Balance-1__Imported5'
      ],
      balanceLocalAnchor,
      '',
      true
    );

    // 2. Spiral pivoté sur le même axe 721 pour respiration concentrique sans dérive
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

    // 3. Ancre (710) pivotée explicitement sur son axe vérifié
    palletPivot = buildPalletPivotExplicit(palletLocalAnchor);

    // 4. Roue d'échappement (705 : mesh4212_mesh + mesh4212_mesh_1) pivotée explicitement
    escapePivot = buildEscapePivotExplicit(escapeLocalAnchor);
  }

  function update(simTime, hudCallbacks = {}) {
    // Chaque demi-période (alternance) commence exactement au passage par zéro du balancier :
    // swingNorm = -cos(simTime * FREQ_HZ * Math.PI * 2) => 0 quando simTime = 0 (crossing).
    const phase = simTime * FREQ_HZ * Math.PI * 2;
    const swingNorm = -Math.cos(phase);
    const balanceAngle = swingNorm * BALANCE_AMPLITUDE_RAD;

    const halfCycles = simTime * FREQ_HZ * 2;
    const beatIndex = Math.floor(halfCycles);
    const beatFrac = halfCycles - beatIndex;
    const isTac = (beatIndex % 2) === 1;

    // Finestra d'engagement attorno al crossing (0.00 -> 0.24 dell'alternanza)
    const impulseSpan = 0.24;
    const rawProgress = Math.min(Math.max(beatFrac / impulseSpan, 0), 1);
    const smoothProgress = rawProgress * rawProgress * (3 - 2 * rawProgress);

    // Basculement dell'ancora tra -PALLET_BANKING_RAD e +PALLET_BANKING_RAD
    // allineato alla direzione del passaggio dell'ellisse
    const startBank = isTac ? PALLET_BANKING_RAD : -PALLET_BANKING_RAD;
    const endBank   = isTac ? -PALLET_BANKING_RAD : PALLET_BANKING_RAD;
    const palletAngle = startBank + (endBank - startBank) * smoothProgress;

    // Avanzo a scatti di 12° (1/2 passo dentatura) esattamente durante l'impulso/dégagement
    const escapeAngle = -(beatIndex + smoothProgress) * ESCAPE_STEP_RAD;

    if (balancePivot) {
      balancePivot.setRotationFromAxisAngle(movementNormal, balanceAngle);
    }

    // Le spiral (721-3) est pitonné fixe au coq (121) : il ne tourne pas sur lui-même,
    // il respire concentriquement (expansion / contraction radiale autour de l'axe 721).
    if (hairspringPivot) {
      const bs = meshBaseScale.get(hairspringPivot);
      if (bs) {
        const breath = 1.0 + swingNorm * 0.045;
        hairspringPivot.scale.set(bs.x * breath, bs.y, bs.z * breath);
      }
    }

    if (palletPivot) {
      palletPivot.setRotationFromAxisAngle(movementNormal, palletAngle);
    }

    if (escapePivot) {
      escapePivot.setRotationFromAxisAngle(movementNormal, escapeAngle);
    }

    if (hudCallbacks.onBeatUpdate) {
      const impulseActive = beatFrac <= impulseSpan;
      hudCallbacks.onBeatUpdate({
        isTac,
        impulseActive,
        beatFrac
      });
    }

    return escapeAngle;
  }

  return {
    initPivots,
    update
  };
}
