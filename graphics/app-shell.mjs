/**
 * Berlin Mobil 2.0 – zentrale Menü-/Anwendungsarchitektur
 * Bewusst schlank: bestehende Simulationsmodule bleiben eigenständig und werden
 * über stabile Einstiegspunkte aufgerufen. Keine Fahrzeug- oder Weltlogik wird ersetzt.
 */
export const APP_VERSION = '2.0-phase2';
export const APP_CONFIG = Object.freeze({
  cityConcept: 'realistisches-berlin',
  cityExpansion: 'schrittweise-ganz-berlin',
  networkSchema: 2,
  networkModel: 'graphics/berlin-network.mjs',
  performanceTargets: Object.freeze(['mobile', 'tablet', 'desktop'])
});

const listeners = new Set();
const state = { screen: 'menu', busy: false };
export function getAppState() { return Object.freeze({ ...state }); }
export function subscribeAppState(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function setAppState(patch) {
  Object.assign(state, patch);
  const snapshot = getAppState();
  for (const fn of listeners) fn(snapshot);
  return snapshot;
}
export function navigateTo(screen) {
  const safe = typeof screen === 'string' && /^[a-z-]+$/.test(screen) ? screen : 'menu';
  setAppState({ screen: safe });
  const hash = safe === 'menu' ? '#menu' : `#mode-${safe}`;
  if (location.hash !== hash) location.hash = hash;
  return safe;
}
export function currentScreen() {
  const hash = location.hash || '#menu';
  return hash.startsWith('#mode-') ? hash.slice(6) : 'menu';
}
