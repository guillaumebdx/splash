// Un niveau = une ambiance + des réglages de difficulté.
export const NIVEAUX = [
  {
    nom: 'Coucher de soleil', longueur: 1900, objectif: 32, temps: 125, vitesse: 27, voitures: 0.6,
    ambiance: {
      zenith: '#2b3f8f', milieu: '#c25a94', horizon: '#ff9a4d', soleil: '#ffd08a', nuage: '#ff8f7a', ombreNuage: '#7a4a8c',
      hauteurSoleil: 0.085, tailleSoleil: 0.05, eclatSoleil: 9, etoiles: 0,
      brume: '#e98a6c', densite: 0.0033, lumiere: '#ffa35c', forceLumiere: 5, ciel: '#c79bd8', solRefl: '#a8655c', forceCiel: 0.95,
      appoint: 0.75, env: 0.6, fenetres: 0.75, lampes: 0.6, tours: '#8f5475', exposition: 0.95,
    },
  },
  {
    nom: 'Crépuscule', longueur: 2200, objectif: 40, temps: 135, vitesse: 30, voitures: 0.8,
    ambiance: {
      zenith: '#141a55', milieu: '#6b2f8f', horizon: '#ff5f86', soleil: '#ff8a70', nuage: '#e0568f', ombreNuage: '#3a2a70',
      hauteurSoleil: 0.035, tailleSoleil: 0.06, eclatSoleil: 6, etoiles: 0.5,
      brume: '#a34a86', densite: 0.0036, lumiere: '#ff7f90', forceLumiere: 2.8, ciel: '#8a7ae0', solRefl: '#6a3f70', forceCiel: 1.1,
      appoint: 0.7, env: 0.75, fenetres: 1.3, lampes: 1, tours: '#55306f', exposition: 1,
    },
  },
  {
    nom: 'Nuit néon', longueur: 2500, objectif: 50, temps: 140, vitesse: 33, voitures: 1,
    ambiance: {
      zenith: '#050822', milieu: '#141a4d', horizon: '#4a2c80', soleil: '#cfe0ff', nuage: '#46509a', ombreNuage: '#0d1236',
      hauteurSoleil: 0.2, tailleSoleil: 0.032, eclatSoleil: 4, etoiles: 1,
      brume: '#2c2460', densite: 0.004, lumiere: '#8fa8ff', forceLumiere: 1.7, ciel: '#6a78e0', solRefl: '#4a2f6a', forceCiel: 1.5,
      appoint: 0.8, env: 0.7, fenetres: 1.7, lampes: 1.5, tours: '#1d1b48', exposition: 1.1,
    },
  },
];
