/* ==========================================================================
   ATLAS EXPO 3D — MODULE 2 : ROUAGE & MINUTERIE (BARILLET → AIGUILLES)
   Fichier : FR/atlas/2-rouage-minuterie-eta6498.js
   ========================================================================== */

export function createRouageMinuterieController(ctx) {
  const {
    BLENDER_PIVOTS,
    blenderXYZToMovementLocal,
    buildPivotAtLocalAnchor,
    getMeshesForObjNames,
    meshBaseLocalPos,
    movementGroup,
    movementNormal,
    THREE
  } = ctx;

  // Rapports mécaniques réels du calibre ETA 6498-1 (18 000 A/h = 2,5 Hz = 5 alt./s) :
  // - Roue d'échappement (705, 15 dents) : 1 tour en 6 s
  // - Roue de seconde (220, 60/6 = 10:1)  : 1 tour en 60 s (1 min)
  // - Roue moyenne / petite moyenne (210, 60/8 = 7,5:1) : 1 tour en 450 s (7,5 min)
  // - Roue de centre (201, 64/8 = 8:1)    : 1 tour en 3 600 s (1 h)
  // - Barillet (180, 72/12 = 6:1)         : 1 tour en 21 600 s (6 h)
  const VISUAL_TRAIN_BOOST = 1;

  let secondPivot = null;
  let thirdPivot = null;
  let centrePivot = null;
  let barrelPivot = null;
  let cannonPinionPivot = null;
  let minuteWheelPivot = null;
  let hourWheelPivot = null;

  function buildExplicitWheelPivot(pivotName, catalogNames, codeRegex, localAnchor) {
    const found = [];
    const seen = new Set();

    const fromCat = getMeshesForObjNames(catalogNames);
    fromCat.forEach(m => {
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
      ].join(' ');
      if (codeRegex.test(chain)) {
        seen.add(obj.uuid);
        found.push(obj);
      }
    });

    if (found.length === 0) return null;

    movementGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    found.forEach(m => box.expandByObject(m));
    const centerLocal = movementGroup.worldToLocal(box.getCenter(new THREE.Vector3()));
    const anchor = localAnchor ? localAnchor.clone() : centerLocal;

    const pivot = new THREE.Group();
    pivot.name = pivotName;
    pivot.position.copy(anchor);
    pivot.userData.isKinematicPivot = true;
    movementGroup.add(pivot);
    pivot.updateMatrixWorld(true);

    found.forEach(m => {
      pivot.attach(m);
      meshBaseLocalPos.set(m, m.position.clone());
    });

    return pivot;
  }

  function initPivots() {
    const secondLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.second_220);
    const thirdLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.third_210);
    const centreLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.centre_201);
    const barrelLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.barrel_180);
    const minuteLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.minute_260);
    const hourLocalAnchor   = blenderXYZToMovementLocal(BLENDER_PIVOTS.hour_250);

    secondPivot = buildExplicitWheelPivot(
      'secondPivot_220',
      [
        '220 Second wheel-1__Imported1',
        '220 Second wheel-1__Imported2',
        '220 Second wheel-1__Imported3',
        '220 Second wheel-1__Imported4'
      ],
      /220[\s_]/i,
      secondLocalAnchor
    );

    // Roue moyenne (210) : inclut le pignon ET la planche de roue (Imported1..4 / sous-maillages)
    thirdPivot = buildExplicitWheelPivot(
      'thirdPivot_210',
      [
        '210 Third wheel-1__Imported1',
        '210 Third wheel-1__Imported2',
        '210 Third wheel-1__Imported3',
        '210 Third wheel-1__Imported4'
      ],
      /210[\s_]/i,
      thirdLocalAnchor
    );

    centrePivot = buildExplicitWheelPivot(
      'centrePivot_201',
      [
        '201 Centre wheel-1__Imported1',
        '201 Centre wheel-1__Imported2',
        '201 Centre wheel-1__Imported3',
        '201 Centre wheel-1__Imported4'
      ],
      /201[\s_]/i,
      centreLocalAnchor
    );

    barrelPivot = buildExplicitWheelPivot(
      'barrelPivot_180',
      [
        '180 Movement barrel complete-1__Imported1',
        '180 Movement barrel complete-1__Imported2',
        '180 Movement barrel complete-1__Imported3',
        '180 Movement barrel complete-1__Imported4'
      ],
      /180[\s_]/i,
      barrelLocalAnchor
    );

    cannonPinionPivot = buildPivotAtLocalAnchor(
      ['240 Driver Cannon Pinion-1__Imported1'],
      centreLocalAnchor,
      '240 Driver Cannon Pinion',
      true
    );

    minuteWheelPivot = buildPivotAtLocalAnchor(
      ['260 Minute wheel-1__Imported1'],
      minuteLocalAnchor,
      '260 Minute wheel',
      true
    );

    hourWheelPivot = buildPivotAtLocalAnchor(
      ['250 Hour Wheel-1__Imported1'],
      hourLocalAnchor,
      '250 Hour Wheel',
      true
    );
  }

  function updateFromEscapeAngle(escapeAngle) {
    const drivenEscapeAngle = escapeAngle * VISUAL_TRAIN_BOOST;

    const secondAngle = -drivenEscapeAngle / 10;
    const thirdAngle  = -secondAngle / 7.5;
    const centreAngle = -thirdAngle / 8;
    const barrelAngle = -centreAngle / 6;

    const cannonAngle = centreAngle;
    const minuteAngle = -cannonAngle / 3;
    const hourAngle   = -minuteAngle / 4;

    if (secondPivot) secondPivot.setRotationFromAxisAngle(movementNormal, secondAngle);
    if (thirdPivot) thirdPivot.setRotationFromAxisAngle(movementNormal, thirdAngle);
    if (centrePivot) centrePivot.setRotationFromAxisAngle(movementNormal, centreAngle);
    if (barrelPivot) barrelPivot.setRotationFromAxisAngle(movementNormal, barrelAngle);
    if (cannonPinionPivot) cannonPinionPivot.setRotationFromAxisAngle(movementNormal, cannonAngle);
    if (minuteWheelPivot) minuteWheelPivot.setRotationFromAxisAngle(movementNormal, minuteAngle);
    if (hourWheelPivot) hourWheelPivot.setRotationFromAxisAngle(movementNormal, hourAngle);
  }

  function applyTimeSettingStep({ minStep, cannonStep, hourStep }) {
    if (minuteWheelPivot) minuteWheelPivot.rotateOnAxis(movementNormal, minStep);
    if (cannonPinionPivot) cannonPinionPivot.rotateOnAxis(movementNormal, cannonStep);
    if (hourWheelPivot) hourWheelPivot.rotateOnAxis(movementNormal, hourStep);
  }

  return {
    initPivots,
    updateFromEscapeAngle,
    applyTimeSettingStep
  };
}
