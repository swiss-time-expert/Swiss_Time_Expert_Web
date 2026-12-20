/* ==========================================================================
   SWISS TIME EXPERT — TRANSMISSION 3D (ETA 6498-1, 4 MOBILES SANS AIGUILLE)
   Fichier partagé : racine du dépôt (../transmission-eta6498.js da FR/, EN/, DE/)
   Mode complanaire sécurisé : pas de fallback sur C, pose GLB préservée.
   ========================================================================== */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const TRANSMISSION_PARTS_I18N = {
  fr: {
    badge: 'Fiche Composant',
    teethLabel: 'Denture / Rapport',
    matLabel: 'Matière & Finition',
    roleLabel: 'Rôle cinématique',
    explodeLabel: 'Éclaté',
    rotateBtn: '↻ Rotation',
    centerBtn: 'Centrer',
    fullscreenBtn: '⛶ Plein écran',
    exitFsBtn: '✕ Quitter',
    loadError: 'Modèle introuvable : placez train-eta6498-4pcs.glb à la racine du dépôt.',
    parts: {
      B: {
        repere: 'B — Barillet (180)',
        name: 'Barillet complet (Tambour, Ressort, Arbre, Couvercle)',
        teeth: 'Z = 72 dents · Rapport 6 : 1 (→ centre)',
        material: 'Laiton horloger & acier trempé',
        role: 'Accumule l’énergie mécanique et entraîne le pignon de centre.'
      },
      C: {
        repere: 'C — Roue de centre (201)',
        name: 'Roue de centre (Grande moyenne)',
        teeth: 'Z = 64 / z = 12 · 1 tour / heure',
        material: 'Laiton doré & pignon acier poli',
        role: 'Transmet le couple principal et commande la minuterie.'
      },
      M: {
        repere: 'M — Roue moyenne (210)',
        name: 'Roue de troisième (Petite moyenne)',
        teeth: 'Z = 60 / z = 8 · Rapport 7,5 : 1',
        material: 'Laiton doré & acier roulé',
        role: 'Démultiplie la rotation vers la roue de seconde.'
      },
      S: {
        repere: 'S — Roue de seconde (220)',
        name: 'Roue de seconde (4e)',
        teeth: 'Z = 60 / z = 8 · 1 tour / minute',
        material: 'Laiton doré & pivot prolongé 6 h',
        role: 'Fournit la base de temps à la minute et alimente l’échappement.'
      }
    }
  },
  en: {
    badge: 'Component Spec',
    teethLabel: 'Teeth / Ratio',
    matLabel: 'Material & Finish',
    roleLabel: 'Kinematic role',
    explodeLabel: 'Explode',
    rotateBtn: '↻ Spin',
    centerBtn: 'Center',
    fullscreenBtn: '⛶ Fullscreen',
    exitFsBtn: '✕ Exit',
    loadError: 'Model not found: place train-eta6498-4pcs.glb at the repository root.',
    parts: {
      B: {
        repere: 'B — Barrel (180)',
        name: 'Complete Barrel (Drum, Mainspring, Arbor, Cover)',
        teeth: 'Z = 72 teeth · 6 : 1 ratio (→ center)',
        material: 'Watchmaking brass & hardened steel',
        role: 'Stores mechanical energy and drives the center pinion.'
      },
      C: {
        repere: 'C — Center Wheel (201)',
        name: 'Center Wheel (Great Wheel)',
        teeth: 'Z = 64 / z = 12 · 1 rev / hour',
        material: 'Gilt brass & polished steel pinion',
        role: 'Transmits main torque and drives the motion work.'
      },
      M: {
        repere: 'M — Third Wheel (210)',
        name: 'Third Wheel',
        teeth: 'Z = 60 / z = 8 · 7.5 : 1 ratio',
        material: 'Gilt brass & burnished steel',
        role: 'Steps up angular speed toward the fourth/seconds wheel.'
      },
      S: {
        repere: 'S — Fourth / Seconds Wheel (220)',
        name: 'Seconds Wheel',
        teeth: 'Z = 60 / z = 8 · 1 rev / minute',
        material: 'Gilt brass & 6 o’clock extended pivot',
        role: 'Delivers the one-minute reference and feeds the escapement.'
      }
    }
  },
  de: {
    badge: 'Bauteil-Datenblatt',
    teethLabel: 'Zähne / Übersetzung',
    matLabel: 'Werkstoff & Finish',
    roleLabel: 'Funktion',
    explodeLabel: 'Explodiert',
    rotateBtn: '↻ Lauf',
    centerBtn: 'Zentrieren',
    fullscreenBtn: '⛶ Vollbild',
    exitFsBtn: '✕ Beenden',
    loadError: 'Modell nicht gefunden: train-eta6498-4pcs.glb im Stammverzeichnis ablegen.',
    parts: {
      B: {
        repere: 'B — Federhaus (180)',
        name: 'Federhaus komplett (Trommel, Feder, Welle, Deckel)',
        teeth: 'Z = 72 Zähne · 6 : 1 (→ Zentrum)',
        material: 'Uhrmachermessing & gehärteter Stahl',
        role: 'Speichert mechanische Energie und treibt das Minutentrieb an.'
      },
      C: {
        repere: 'C — Zentrumrad (201)',
        name: 'Zentrumrad (Grosses Bodenrad)',
        teeth: 'Z = 64 / z = 12 · 1 U/h',
        material: 'Messing vergoldet & Stahlritzel',
        role: 'Überträgt das Hauptdrehmoment und das Zeigerwerk.'
      },
      M: {
        repere: 'M — Kleinbodenrad (210)',
        name: 'Kleinbodenrad (3. Rad)',
        teeth: 'Z = 60 / z = 8 · 7,5 : 1',
        material: 'Messing vergoldet & polierter Stahl',
        role: 'Untersetzt die Drehung zum Sekundenrad.'
      },
      S: {
        repere: 'S — Sekundenrad (220)',
        name: 'Sek