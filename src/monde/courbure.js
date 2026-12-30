// La route est droite dans le code ; ce fichier la « plie » à l'affichage.
// Le joueur est toujours en z = 0 et le monde avance vers lui.
import * as THREE from 'three';

export const uBend = { value: new THREE.Vector2(0, 0.00022) };
export const GLSL_COURBE = `
uniform vec2 uBend;
vec4 courbe(vec4 p) {
  float d = max(0.0, -p.z);
  p.x += uBend.x * d * d;
  p.y -= uBend.y * d * d;
  return p;
}`;

const PROJECTION = `
vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = viewMatrix * courbe(modelMatrix * mvPosition);
gl_Position = projectionMatrix * mvPosition;`;

const estDroit = (m) => m.isShaderMaterial || m.isMeshDepthMaterial || m.userData.droit;

THREE.Material.prototype.onBeforeCompile = function (shader) {
  if (estDroit(this)) return;
  shader.uniforms.uBend = uBend;
  shader.vertexShader = GLSL_COURBE + "\n" + shader.vertexShader.replace('#include <project_vertex>', PROJECTION);
};
THREE.Material.prototype.customProgramCacheKey = function () {
  return estDroit(this) ? 'droit' : 'courbe';
};

export function courber(v) {
  const d = Math.max(0, -v.z);
  v.x += uBend.value.x * d * d;
  v.y -= uBend.value.y * d * d;
  return v;
}

// Virages : somme d'ondes, pour que le soleil revienne toujours devant nous
const A = 0.0011, LA = 130, B = 0.0007, LB = 57;
export const virage = (s) => A * Math.cos(s / LA) + B * Math.cos(s / LB);
export const cap = (s) => 2 * (A * LA * Math.sin(s / LA) + B * LB * Math.sin(s / LB));
