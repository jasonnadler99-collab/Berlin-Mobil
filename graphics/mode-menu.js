import { navigateTo, currentScreen, setAppState } from './app-shell.mjs?v=2';

const $ = id => document.getElementById(id);
const modes = [
  ['timetable', 'Fahrplan', 'Dienstvorbereitung und Fahrzeugwahl'],
  ['scenarios', 'Szenarien', 'Besondere Aufgaben und Betriebssituationen'],
  ['free', 'Freies Fahren', 'Berlin erkunden oder die Teststrecke nutzen'],
  ['training', 'Training', 'Fahrzeugbedienung und Grundlagen kennenlernen'],
  ['profile', 'Fahrerprofil', 'Rang, XP und abgeschlossene Dienste'],
  ['settings', 'Einstellungen', 'Steuerung, Grafik und Menüoptionen'],
  ['economy', 'Wirtschaft', 'Bestehendes Wirtschaftssystem'],
  ['editor', 'Kreativmodus', 'Bestehender Testlinieneditor'],
  ['vehicles', 'Fahrzeuge', 'Fahrzeugvorschau und Grafikqualität'],
  ['map', 'Berlin-Karte', 'Startpunkt in Berlin auswählen']
];
const panels = {
  timetable: ['cityPanel', 'vehiclePanel', 'trainingPanel'],
  scenarios: [],
  free: ['cityPanel', 'vehiclePanel', 'trainingPanel'],
  training: ['trainingPanel', 'vehiclePanel'],
  profile: ['careerPanel'],
  settings: ['menuSettings', 'vehiclePanel'],
  economy: [],
  editor: [],
  vehicles: ['vehiclePanel'],
  map: ['berlinMap', 'cityPanel']
};
const extra = {
  scenarios: '<p>Die vorhandene Szenario- und Schichtsimulation bleibt erreichbar.</p><a class="button full" href="legacy.html?mode=Szenario">Szenario-Auswahl öffnen</a><a class="button full" href="legacy.html?mode=Schichtbetrieb">Schichtbetrieb öffnen</a>',
  training: '<p>Das interaktive Tutorial der bestehenden Simulation bleibt erhalten.</p><a class="button full" href="legacy.html?mode=Tutorial">Tutorial starten</a>',
  economy: '<p>Das bestehende Wirtschaftssystem wird weiterhin in der klassischen Simulation ausgeführt. Spielstände bleiben dort gespeichert.</p><a class="button full" href="legacy.html?mode=Freies%20Spiel">Wirtschaftssystem öffnen</a><a class="button full" href="legacy.html">Klassischen Spielstand laden</a>',
  editor: '<p>Der vorhandene Linieneditor bleibt Bestandteil des Projekts.</p><a class="button full" href="legacy.html?mode=Freies%20Spiel">Simulation mit Linieneditor öffnen</a>',
  vehicles: '<a class="button full" href="graphics-lab.html">3D-Modellwerkstätten öffnen</a>',
  free: '<p>Wähle zwischen der geografischen Berliner Stadtwelt und der separaten Teststrecke. Die freie Fahrzeugplatzierung im Depot folgt in einer späteren Phase.</p>'
};
const allPanels = [
  ...document.querySelectorAll('#modePanels > section'),
  $('berlinMap'),
  $('menuSettings')
].filter(Boolean);
const panelKey = panel => panel.id || [...panel.classList].find(name => name.endsWith('Panel'));

function show(screen) {
  const mode = modes.find(item => item[0] === screen);
  const active = Boolean(mode);
  $('modeHub').hidden = active;
  $('modeScreen').hidden = !active;
  document.querySelector('.hero').hidden = active && screen !== 'vehicles';
  document.querySelector('.oldNav').hidden = true;

  for (const panel of allPanels) {
    panel.hidden = !active || !(panels[screen] || []).includes(panelKey(panel));
  }
  $('modePanels').hidden = !active || !allPanels.some(panel =>
    !panel.hidden && panel.parentElement === $('modePanels')
  );
  if (mode) {
    $('modeTitle').textContent = mode[1];
    $('modeExtra').innerHTML = extra[screen] || '';
    $('modeTitle').focus({ preventScroll: true });
  }
  setAppState({ screen });
}

for (const button of document.querySelectorAll('[data-screen]')) {
  button.addEventListener('click', () => navigateTo(button.dataset.screen));
}
$('modeBack').addEventListener('click', () => navigateTo('menu'));
function syncRoute() {
  const screen = currentScreen();
  show(screen);
}
window.addEventListener('hashchange', syncRoute);
window.addEventListener('pageshow', syncRoute);
syncRoute();
