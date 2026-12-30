import * as THREE from 'three';

const VITESSE = 5; // unités par seconde
const LIMITE = 9.5; // le cube reste sur le sol

// Scène, caméra, rendu
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 8, 12);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Lumières
scene.add(new THREE.HemisphereLight(0xffffff, 0x557755, 1.5));
const soleil = new THREE.DirectionalLight(0xffffff, 2);
soleil.position.set(5, 10, 5);
soleil.castShadow = true;
soleil.shadow.camera.left = soleil.shadow.camera.bottom = -15;
soleil.shadow.camera.right = soleil.shadow.camera.top = 15;
scene.add(soleil);

// Sol
const sol = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x66bb6a }),
);
sol.rotation.x = -Math.PI / 2;
sol.receiveShadow = true;
scene.add(sol);

// Cube
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0xff7043 }),
);
cube.position.y = 0.5;
cube.castShadow = true;
scene.add(cube);

// Clavier : event.code désigne la position de la touche,
// donc KeyW/KeyA = Z/Q sur un clavier français.
const TOUCHES = {
  ArrowUp: [0, -1],
  KeyW: [0, -1],
  ArrowDown: [0, 1],
  KeyS: [0, 1],
  ArrowLeft: [-1, 0],
  KeyA: [-1, 0],
  ArrowRight: [1, 0],
  KeyD: [1, 0],
};
const appuyees = new Set();

addEventListener('keydown', (e) => {
  if (!(e.code in TOUCHES) || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  appuyees.add(e.code);
});
addEventListener('keyup', (e) => appuyees.delete(e.code));
addEventListener('blur', () => appuyees.clear());

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// Boucle du jeu
const direction = new THREE.Vector3();
let precedent = performance.now();

renderer.setAnimationLoop(() => {
  const maintenant = performance.now();
  const delta = Math.min((maintenant - precedent) / 1000, 0.1);
  precedent = maintenant;

  direction.set(0, 0, 0);
  for (const code of appuyees) {
    direction.x += TOUCHES[code][0];
    direction.z += TOUCHES[code][1];
  }
  direction.normalize();
  cube.position.addScaledVector(direction, VITESSE * delta);
  cube.position.x = THREE.MathUtils.clamp(cube.position.x, -LIMITE, LIMITE);
  cube.position.z = THREE.MathUtils.clamp(cube.position.z, -LIMITE, LIMITE);

  renderer.render(scene, camera);
});

// Accès pour les tests automatiques, uniquement en développement
if (import.meta.env.DEV) window.jeu = { cube };
