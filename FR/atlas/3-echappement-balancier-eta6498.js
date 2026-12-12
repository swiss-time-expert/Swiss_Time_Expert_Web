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

  function findEscapeMeshesFallback() {
    const found = [];
    const seen = new Set();
    movementGroup.traverse((obj) => {
      if (!obj.isMesh || seen.has(obj.uuid)) return;
      const n = ((obj.name || '') + ' ' + (obj.userData?.catalogObj || '')).toLowerCase();
      if (n.includes('705') || n.includes('escape')) {
        seen.add(obj.uuid);
        found.push(obj);
      }
    });
    return found;
  }

  function buildEscapePivotSafe(localAnchor) {
    let pivot = buildPivotAtLocalAnchor(
      [
        '705 Escape wheel-1__Imported1',
        '705 Escape wheel-1__Imported2',
        '705 Escape wheel-1__Imported3'
      ],
      localAnchor,
      '705 Escape wheel',
      true
    );
    if (pivot) return pivot;

    const fallbackMeshes = findEscapeMeshesFallback();
    if (fallbackMeshes.length === 0) return null;

    movementGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    fallbackMeshes.forEach(m => box.expandByObject(m));
    const centerLocal = movementGroup.worldToLocal(box.getCenter(new THREE.Vector3()));
    const anchor = localAnchor ? localAnchor.clone() : centerLocal;

    pivot = new THREE.Group();
    pivot.position.copy(anchor);
    movementGroup.add(pivot);
    pivot.updateMatrixWorld(true);

    fallbackMeshes.forEach(m => {
      pivot.attach(m);
      meshBaseLocalPos.set(m, m.position.clone());
    });
    pivot.userData.isKinematicPivot = true;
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
      '721 Balance',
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

    // 3. Ancre (710) pivotée sur son axe (mesh1436)
    palletPivot = buildPivotAtLocalAnchor(
      [
        '710 Pallet fork-1__Imported1',
        '710 Pallet fork-1__Imported2',
        '710 Pallet fork-1__Imported3'
      ],
      palletLocalAnchor,
      '710 Pallet fork',
      true
    );

    // 4. Roue d'échappement (705) pivotée sur son axe vérifié
    escapePivot = buildEscapePivotSafe(escapeLocalAnchor);
  }

  /**
   * Calcule la cinématique synchronisée de l'échappement à ancre suisse :
   * - Oscillation sinusoïdale du balancier (721) et respiration du spiral.
   * - Passage de l'ellipse au point mort (crossing) déclenchant le basculement
   *   de l'ancre (710) d'une goupille de limitation à l'autre.
   * - Avance de 12° (1/2 pas de dent) de la roue d'échappement (705) pendant
   *   l'impulsion, suivie du repos sur la levée opposée.
   */
  function update(simTime, hudCallbacks = {}) {
    const phase = simTime * FREQ_HZ * Math.PI * 2;
    const swingNorm = Math.sin(phase);
    const balanceAngle = swingNorm * BALANCE_AMPLITUDE_RAD;

    // Chaque demi-période (alternance) commence exactement au passage par zéro du balancier
    const halfCycles = simTime * FREQ_HZ * 2;
    const beatIndex = Math.floor(halfCycles);
    const beatFrac = halfCycles - beatIndex; // 0.0 -> 1.0 sur une alternance
    const isTac = (beatIndex % 2) === 1;

    // Fenêtre d'engagement ellipse / fourchette autour du point mort (0.00 -> 0.22 de l'alternance)
    // Pendant l'arc libre (0.22 -> 1.00), l'ellipse est hors de la fourchette et l'ancre reste au repos.
    const impulseSpan = 0.22;
    const rawProgress = Math.min(Math.max(beatFrac / impulseSpan, 0), 1);
    const smoothProgress = rawProgress * rawProgress * (3 - 2 * rawProgress);

    // Basculement de l'ancre entre -PALLET_BANKING_RAD (repos TIC) et +PALLET_BANKING_RAD (repos TAC)
    const startBank = isTac ? -PALLET_BANKING_RAD : PALLET_BANKING_RAD;
    const endBank   = isTac ? PALLET_BANKING_RAD : -PALLET_BANKING_RAD;
    const palletAngle = startBank + (endBank - startBank) * smoothProgress;

    // Avance discrète de 12° de la roue d'échappement pendant le dégagement/impulsion, puis arrêt net au repos
    const escapeAngle = -(beatIndex + smoothProgress) * ESCAPE_STEP_RAD;

    if (balancePivot) {
      balancePivot.setRotationFromAxisAngle(movementNormal, balanceAngle);
    }

    if (hairspringPivot) {
      const bs = meshBaseScale.get(hairspringPivot);
      if (bs) {
        const breath = 1.0 + swingNorm * 0.065;
        hairspringPivot.scale.set(bs.x * breath, bs.y, bs.z * breath);
        hairspringPivot.setRotationFromAxisAngle(movementNormal, -balanceAngle);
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
