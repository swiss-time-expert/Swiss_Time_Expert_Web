/* ==========================================================================
   ATLAS EXPO 3D — CATALOGUE 81 COMPOSANTS ETA 6498-1
   Fichier : FR/atlas/atlas-tabella81-eta6498.js
   ========================================================================== */

/**
 * Chaque entrée contient :
 * - id           : identifiant unique de la pièce
 * - code         : référence fournisseur ETA 6498-1
 * - group        : 'bati' | 'barillet' | 'remontoir' | 'echappement' | 'visserie'
 * - name         : nom de la pièce (FR)
 * - role         : rôle mécanique dans le calibre
 * - material     : matière / finition typique
 * - lubrication  : huile ou graisse Moebius de référence
 * - explodedDir  : vecteur [x, y, z] d'éclatement relatif
 * - pivotBlender : coordonnées [x, y, z] de l'axe en scène Blender (à renseigner)
 * - meshNames    : noms d'objets / meshes correspondants dans le .glb
 * - meshIds      : identifiants de mesh GLB correspondants (si connus)
 */
export const PARTS_CATALOG = [
  /* ------------------------------------------------------------------------
     100 · BÂTI & PONTS
     ------------------------------------------------------------------------ */
  {
    id: 'part-100',
    code: '100',
    group: 'bati',
    name: 'Platine',
    role: 'Châssis principal recevant les axes, mobiles, ponts et organes de commande',
    material: 'Laiton nickelé / rhodié',
    lubrication: '—',
    explodedDir: [0, 0, 0],
    pivotBlender: null,
    meshNames: ['100 Main Plate', 'Main Plate'],
    meshIds: []
  },
  {
    id: 'part-110',
    code: '110',
    group: 'bati',
    name: 'Pont de rouage',
    role: 'Maintient et guide les pivots supérieurs des mobiles du train de marche',
    material: 'Laiton rhodié',
    lubrication: '—',
    explodedDir: [0, 0, 1.35],
    pivotBlender: null,
    meshNames: ['110 Train wheel bridge', 'Train wheel bridge'],
    meshIds: []
  },
  {
    id: 'part-120',
    code: '120',
    group: 'bati',
    name: 'Pont de barillet',
    role: 'Maintient l’arbre de barillet et l’ensemble du tambour de réserve de marche',
    material: 'Laiton rhodié',
    lubrication: '—',
    explodedDir: [0, 0, 1.55],
    pivotBlender: null,
    meshNames: ['120 Barrel bridge', 'Barrel bridge'],
    meshIds: []
  },
  {
    id: 'part-125',
    code: '125',
    group: 'bati',
    name: 'Pont d’ancre',
    role: 'Supporte le pivot supérieur de l’ancre et assure son jeu axial',
    material: 'Laiton rhodié',
    lubrication: 'Moebius 9415 / 9010 (selon conception)',
    explodedDir: [0, 0, 1.45],
    pivotBlender: null,
    meshNames: ['125 Pallet bridge', 'Pallet bridge'],
    meshIds: []
  },
  {
    id: 'part-130',
    code: '130',
    group: 'bati',
    name: 'Coq (Pont de balancier)',
    role: 'Fixe le système antichoc supérieur de l’axe de balancier',
    material: 'Laiton rhodié',
    lubrication: 'Moebius 9010 (pivots balancier)',
    explodedDir: [0, 0, 1.75],
    pivotBlender: null,
    meshNames: ['130 Balance cock', 'Balance cock'],
    meshIds: []
  },

  /* ------------------------------------------------------------------------
     180 · BARILLET & ROUAGE
     ------------------------------------------------------------------------ */
  {
    id: 'part-180',
    code: '180',
    group: 'barillet',
    name: 'Barillet complet',
    role: 'Renferme le ressort moteur et transmet le couple au train d’engrenages',
    material: 'Laiton / acier trempé',
    lubrication: 'Moebius 8200 / Kluber P125',
    explodedDir: [0, 0, 0.85],
    pivotBlender: null,
    meshNames: ['180 Barrel', 'Barrel'],
    meshIds: []
  },
  {
    id: 'part-200',
    code: '200',
    group: 'barillet',
    name: 'Grande moyenne (Roue de centre)',
    role: 'Reçoit l’énergie du barillet et entraîne la minuterie ainsi que la roue moyenne',
    material: 'Laiton doré / acier',
    lubrication: 'Moebius 9010',
    explodedDir: [0, 0, 0.65],
    pivotBlender: null,
    meshNames: ['200 Center wheel', 'Center wheel'],
    meshIds: []
  },
  {
    id: 'part-210',
    code: '210',
    group: 'barillet',
    name: 'Mobile de moyenne',
    role: 'Multiplie la vitesse de rotation et transmet le mouvement à la roue des secondes',
    material: 'Laiton doré / acier',
    lubrication: 'Moebius 9010',
    explodedDir: [0, 0, 0.72],
    pivotBlender: null,
    meshNames: ['210 Third wheel', 'Third wheel'],
    meshIds: []
  },
  {
    id: 'part-225',
    code: '225',
    group: 'barillet',
    name: 'Mobile de petite moyenne (Seconde)',
    role: 'Entraîne la roue d’échappement et porte l’aiguille de petite seconde (à 6h)',
    material: 'Laiton doré / acier',
    lubrication: 'Moebius 9010',
    explodedDir: [0, 0, 0.8],
    pivotBlender: null,
    meshNames: ['225 Fourth wheel', 'Fourth wheel'],
    meshIds: []
  },

  /* ------------------------------------------------------------------------
     400 · REMONTOIR & MISE À L'HEURE
     ------------------------------------------------------------------------ */
  {
    id: 'part-401',
    code: '401',
    group: 'remontoir',
    name: 'Tige de remontoir',
    role: 'Transmet la rotation de la couronne vers le remontoir ou la mise à l’heure',
    material: 'Acier inoxydable / trempé',
    lubrication: 'Moebius 9501 (portées / rainure)',
    explodedDir: [1.8, 0, 0.2],
    pivotBlender: null,
    meshNames: ['401 Winding stem', 'Winding stem'],
    meshIds: []
  },
  {
    id: 'part-407',
    code: '407',
    group: 'remontoir',
    name: 'Pignon coulant',
    role: 'Coulisse sur le carré de la tige pour commuter entre remontage et mise à l’heure',
    material: 'Acier trempé',
    lubrication: 'Moebius 9501 / graisse fine',
    explodedDir: [1.35, 0, 0.25],
    pivotBlender: null,
    meshNames: ['407 Sliding pinion', 'Sliding pinion'],
    meshIds: []
  },
  {
    id: 'part-410',
    code: '410',
    group: 'remontoir',
    name: 'Roue de couronne',
    role: 'Transmet le couple de remontage du pignon coulant vers le rochet',
    material: 'Acier / laiton',
    lubrication: 'Moebius 9501',
    explodedDir: [0.9, 0.5, 0.55],
    pivotBlender: null,
    meshNames: ['410 Crown wheel', 'Crown wheel'],
    meshIds: []
  },
  {
    id: 'part-415',
    code: '415',
    group: 'remontoir',
    name: 'Rochet',
    role: 'Arme l’arbre de barillet et empêche le retour en arrière grâce au cliquet',
    material: 'Acier trempé',
    lubrication: 'Moebius 9501 / 8200',
    explodedDir: [0, 0, 1.15],
    pivotBlender: null,
    meshNames: ['415 Ratchet wheel', 'Ratchet wheel'],
    meshIds: []
  },
  {
    id: 'part-420',
    code: '420',
    group: 'remontoir',
    name: 'Cliquet',
    role: 'Verrouille les dents du rochet pour maintenir la tension du ressort moteur',
    material: 'Acier trempé',
    lubrication: 'Moebius 9501',
    explodedDir: [0.4, -0.5, 1.15],
    pivotBlender: null,
    meshNames: ['420 Click', 'Click'],
    meshIds: []
  },
  {
    id: 'part-443',
    code: '443',
    group: 'remontoir',
    name: 'Tirette',
    role: 'Verrouille la tige et commande le déplacement du pignon coulant',
    material: 'Acier trempé',
    lubrication: 'Moebius 9501',
    explodedDir: [1.1, -0.4, -0.2],
    pivotBlender: null,
    meshNames: ['443 Setting lever', 'Setting lever'],
    meshIds: []
  },

  /* ------------------------------------------------------------------------
     700 · ÉCHAPPEMENT & BALANCIER
     ------------------------------------------------------------------------ */
  {
    id: 'part-705',
    code: '705',
    group: 'echappement',
    name: 'Roue d’échappement',
    role: 'Distribue les impulsions à l’ancre à chaque alternance du régulateur',
    material: 'Acier / laiton',
    lubrication: 'Moebius 9415 (dents / levées)',
    explodedDir: [-0.45, 0.35, 0.78],
    pivotBlender: null,
    meshNames: ['705 Escape wheel', '705 Escape wheel-1__Imported1', 'Escape wheel'],
    meshIds: ['mesh4212_mesh']
  },
  {
    id: 'part-710',
    code: '710',
    group: 'echappement',
    name: 'Ancre',
    role: 'Oscille entre les butées et transfère l’énergie de la roue d’échappement au balancier',
    material: 'Acier / rubis synthétiques',
    lubrication: 'Moebius 9415 / 9010',
    explodedDir: [-0.65, -0.25, 0.92],
    pivotBlender: null,
    meshNames: ['710 Pallet fork', 'Pallet fork'],
    meshIds: []
  },
  {
    id: 'part-721',
    code: '721',
    group: 'echappement',
    name: 'Balancier avec spiral',
    role: 'Organe régulateur oscillant à 18 000 A/h (2,5 Hz) sous l’action du spiral',
    material: 'Glucydur / Nivarox / rubis',
    lubrication: 'Moebius 9010 (pivots)',
    explodedDir: [-0.95, 0.55, 1.25],
    pivotBlender: null,
    meshNames: ['721 Balance', '721-3 Hairspring', 'Balance'],
    meshIds: []
  },

  /* ------------------------------------------------------------------------
     5000 · VISSERIE, GOUPILES & ÉLÉMENTS COMPLÉMENTAIRES (19 -> 81)
     ------------------------------------------------------------------------ */
  ...Array.from({ length: 63 }, (_, idx) => {
    const num = idx + 19;
    const code = String(5000 + idx);
    return {
      id: `part-${code}-${num}`,
      code,
      group: 'visserie',
      name: `Composant ETA 6498-1 #${num} (${code})`,
      role: 'Élément de fixation, goupille, ressort ou pignon de la nomenclature 81 pièces',
      material: 'Acier / laiton',
      lubrication: 'Selon fonction (9010 / 9501)',
      explodedDir: [
        ((idx % 5) - 2) * 0.25,
        ((Math.floor(idx / 5) % 5) - 2) * 0.25,
        0.5 + (idx % 4) * 0.2
      ],
      pivotBlender: null,
      meshNames: [`${code}`],
      meshIds: []
    };
  })
];

/**
 * Filtre le catalogue selon le texte saisi et le sous-ensemble sélectionné.
 */
export function filterCatalogParts(query = '', group = 'all') {
  const q = query.trim().toLowerCase();
  return PARTS_CATALOG.filter((part) => {
    const matchesGroup = group === 'all' || part.group === group;
    if (!matchesGroup) return false;
    if (!q) return true;
    return (
      part.code.toLowerCase().includes(q) ||
      part.name.toLowerCase().includes(q) ||
      part.role.toLowerCase().includes(q) ||
      part.material.toLowerCase().includes(q)
    );
  });
}

/**
 * Trouve une pièce du catalogue à partir de son id, son code, un nom de mesh ou un meshId.
 */
export function findCatalogPart({ id, code, objectName, meshId } = {}) {
  if (id) {
    const byId = PARTS_CATALOG.find((p) => p.id === id);
    if (byId) return byId;
  }
  if (meshId) {
    const byMeshId = PARTS_CATALOG.find(
      (p) => Array.isArray(p.meshIds) && p.meshIds.includes(meshId)
    );
    if (byMeshId) return byMeshId;
  }
  if (objectName) {
    const cleanName = objectName.toLowerCase();
    const exact = PARTS_CATALOG.find(
      (p) =>
        p.name.toLowerCase() === cleanName ||
        (Array.isArray(p.meshNames) &&
          p.meshNames.some((mn) => mn.toLowerCase() === cleanName))
    );
    if (exact) return exact;

    const partial = PARTS_CATALOG.find(
      (p) =>
        Array.isArray(p.meshNames) &&
        p.meshNames.some((mn) => cleanName.includes(mn.toLowerCase()))
    );
    if (partial) return partial;
  }
  if (code) {
    const byCode = PARTS_CATALOG.find((p) => p.code === String(code));
    if (byCode) return byCode;
  }
  return null;
}