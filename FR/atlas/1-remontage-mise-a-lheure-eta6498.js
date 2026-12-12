/* ==========================================================================
   ATLAS EXPO 3D — MODULE 1 : REMONTAGE & MISE À L'HEURE (TIGE / BARILLET)
   Fichier : FR/atlas/1-remontage-mise-a-lheure-eta6498.js
   ========================================================================== */

export function createRemontageMiseALHeureController(ctx) {
  const {
    THREE,
    BLENDER_PIVOTS,
    getCenterOfObjects,
    buildPivotWithJewelAnchor,
    buildFlexPivot,
    getMeshesForObjNames,
    movementNormal
  } = ctx;

  let stemAxis = new THREE.Vector3(0, 0, -1);

  let ratchetPivot = null;
  let crownWheelPivot = null;
  let windingPinionPivot = null;
  let slidingPinionPivot = null;
  let windingStemPivot = null;
  let settingWheel1Pivot = null;
  let settingWheel2Pivot = null;
  let barrelArborMesh = null;

  let clickFlexPivot = null;
  let yokePivot = null;
  let yokeSpringFlexPivot = null;
  let settingLeverPivot = null;
  let jumperFlexPivot = null;

  let stemBasePos = null;
  let slidingBasePos = null;

  function initPivots() {
    const stemTipLocal = getCenterOfObjects(['401 Winding stem-1__Imported1']);
    const slidingLocal = getCenterOfObjects(['410 Sliding pinion-1__Imported1']);
    if (stemTipLocal && slidingLocal) {
      stemAxis.copy(stemTipLocal).sub(slidingLocal).normalize();
    } else {
      stemAxis.set(0, 0, -1);
    }

    ratchetPivot = buildPivotWithJewelAnchor(['415 Ratchet wheel-1__Imported1']);
    crownWheelPivot = buildPivotWithJewelAnchor(
      ['420 Crown wheel-1__Imported1'],
      ['422 Crown wheel ring-1__Imported1']
    );
    windingPinionPivot = buildPivotWithJewelAnchor(['407 Winding pinion-1__Imported1']);
    slidingPinionPivot = buildPivotWithJewelAnchor(['410 Sliding pinion-1__Imported1']);
    windingStemPivot = buildPivotWithJewelAnchor(['401 Winding stem-1__Imported1']);
    settingWheel1Pivot = buildPivotWithJewelAnchor(['450 Setting Wheel-1__Imported1']);
    settingWheel2Pivot = buildPivotWithJewelAnchor(['453 Intermediate Setting Wheel-1__Imported1']);

    clickFlexPivot = buildFlexPivot(['425 Click-1__Imported1'], ['5425 Screw for click-1__Imported1']);
    yokePivot = buildFlexPivot(['435 Yoke-1__Imported1'], ['440 Yoke Spring Compressed-1__Imported1']);
    yokeSpringFlexPivot = buildFlexPivot(['440 Yoke Spring Compressed-1__Imported1'], ['435 Yoke-1__Imported1']);
    settingLeverPivot = buildFlexPivot(
      ['443M Setting Lever-1__Imported1'],
      ['5443 Screw for setting lever-1__Imported1']
    );
    jumperFlexPivot = buildFlexPivot(
      ['445M Setting Lever Jumper-1__Imported1'],
      ['5445 Screw for combined setting lever-1__Imported1']
    );

    const arborList = getMeshesForObjNames(['180 Movement barrel complete-1__Imported3']);
    if (arborList.length > 0) barrelArborMesh = arborList[0];

    if (windingStemPivot) stemBasePos = windingStemPivot.position.clone();
    if (slidingPinionPivot) slidingBasePos = slidingPinionPivot.position.clone();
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

  function updateWinding(rawDt, slowFactor, state) {
    const wDt = rawDt / Math.max(slowFactor * 0.35, 1);
    const crownSpeed = 2.6 * wDt;

    state.mainspringReserve = Math.min(1.0, state.mainspringReserve + wDt * 0.085);

    const stemStep = crownSpeed * (44 / 18);
    if (windingStemPivot) windingStemPivot.rotateOnAxis(stemAxis, stemStep);
    if (slidingPinionPivot) {
      slidingPinionPivot.rotateOnAxis(stemAxis, stemStep);
      if (slidingBasePos) {
        slidingPinionPivot.position.copy(slidingBasePos);
      }
    }
    if (windingPinionPivot) windingPinionPivot.rotateOnAxis(stemAxis, stemStep);

    if (crownWheelPivot) crownWheelPivot.rotateOnAxis(movementNormal, -crownSpeed);
    const ratchetStep = crownSpeed * (44 / 62);
    if (ratchetPivot) ratchetPivot.rotateOnAxis(movementNormal, ratchetStep);
    if (barrelArborMesh) barrelArborMesh.rotateOnAxis(movementNormal, ratchetStep);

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

  function updateTimeSetting(rawDt, slowFactor, rouageController) {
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

    rouageController?.applyTimeSettingStep({
      minStep,
      cannonStep,
      hourStep
    });
  }

  return {
    initPivots,
    setKeylessWorksPosition,
    updateWinding,
    updateTimeSetting
  };
}
