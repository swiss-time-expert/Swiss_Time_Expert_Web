/* ==========================================================================
   ATLAS EXPO 3D — MODULE 2 : ROUAGE & MINUTERIE (BARILLET → AIGUILLES)
   Fichier : FR/atlas/2-rouage-minuterie-eta6498.js
   ========================================================================== */

export function createRouageMinuterieController(ctx) {
  const {
    BLENDER_PIVOTS,
    blenderXYZToMovementLocal,
    buildPivotAtLocalAnchor,
    movementNormal
  } = ctx;

  // 1 = rapports réels purs ; > 1 = amplification visuelle pour mieux percevoir
  // la rotation des mobiles lents (210, 201, 180 et minuterie) en vue 3D
  const VISUAL_TRAIN_BOOST = 24;

  let secondPivot = null;
  let thirdPivot = null;
  let centrePivot = null;
  let barrelPivot = null;
  let cannonPinionPivot = null;
  let minuteWheelPivot = null;
  let hourWheelPivot = null;

  function initPivots() {
    const secondLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.second_220);
    const thirdLocalAnchor  = blenderXYZToMovementLocal(BLENDER_PIVOTS.third_210);
    const centreLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.centre_201);
    const barrelLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.barrel_180);
    const minuteLocalAnchor = blenderXYZToMovementLocal(BLENDER_PIVOTS.minute_260);
    const hourLocalAnchor   = blenderXYZToMovementLocal(BLENDER_PIVOTS.hour_250);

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

    thirdPivot = buildPivotAtLocalAnchor(
      [
        '210 Third wheel-1__Imported1',
        '210 Third wheel-1__Imported2',
        '210 Third wheel-1__Imported3'
      ],
      thirdLocalAnchor,
      '210 Third wheel',
      true
    );

    centrePivot = buildPivotAtLocalAnchor(
      [
        '201 Centre wheel-1__Imported1',
        '201 Centre wheel-1__Imported2',
        '201 Centre wheel-1__Imported3',
        '201 Centre wheel-1__Imported4'
      ],
      centreLocalAnchor,
      '201 Centre wheel',
      true
    );

    barrelPivot = buildPivotAtLocalAnchor(
      [
        '180 Movement barrel complete-1__Imported1',
        '180 Movement barrel complete-1__Imported2',
        '180 Movement barrel complete-1__Imported3',
        '180 Movement barrel complete-1__Imported4'
      ],
      barrelLocalAnchor,
      '180 Movement barrel',
      true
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