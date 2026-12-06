const ETA_6498_GROUPS = {
  "01_Platina": [
    "100 Main Plate-1__Imported1", "100 Main Plate-1__Imported2",
    "100 Main Plate-1__Imported3", "100 Main Plate-1__Imported4",
    "100 Main Plate-1__Imported5", "100 Main Plate-1__Imported6"
  ],
  "06_Scappamento_Ancora": [
    "710 Pallet fork-1__Imported1",
    "710 Pallet fork-1__Imported2",
    "710 Pallet fork-1__Imported3"
  ],
  "07_Bilanciere_e_Spirale": [
    "721 Balance-1__Imported1", "721 Balance-1__Imported2",
    "721 Balance-1__Imported3", "721 Balance-1__Imported4",
    "721 Balance-1__Imported5",
    "303 Two–piece regulator with pointer-1__Imported1",
    "303 Two–piece regulator with pointer-1__Imported2",
    "303 Two–piece regulator with pointer-1__Imported3",
    "303 Two–piece regulator with pointer-1__Imported4",
    "303 Two–piece regulator with pointer-1__Imported5",
    "Incabloc over-1__Imported1", "Incabloc over-1__Imported2",
    "Incabloc over-1__Imported3", "Incabloc over-1__Imported4",
    "Incabloc under-1__Imported1", "Incabloc under-1__Imported2",
    "Incabloc under-1__Imported3", "Incabloc under-1__Imported4"
  ]
};

function isolateGroup(rootScene, groupKey) {
  const activeNames = new Set(ETA_6498_GROUPS[groupKey] || []);
  rootScene.traverse((obj) => {
    if (!obj.isMesh) return;
    const isMatch = activeNames.has(obj.name);
    obj.visible = true;
    if (obj.material) {
      obj.material.transparent = !isMatch;
      obj.material.opacity = isMatch ? 1.0 : 0.18;
    }
  });
}