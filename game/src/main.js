import { createAudioSystem, ensureAudioStarted, playDiscoveryChime, playHazardAlarm, playScanChirp, setEngineThrust, toggleMute } from './ambientAudio.js';
import { createContractBoard, updateContractDeadlines, updateContractsAfterScan } from './contracts.js';
import { appendLogEntry, createDiscoveryLog } from './discoveryLog.js';
import { chooseDiscoveryForBody, discoveryCandidatesForBody, rewardForDiscovery } from './discoveryTable.js';
import { createMissionState, refuelAtStation, repairAtStation, skimFuelFromGasGiant, addCredits } from './fuelAndTime.js';
import { applyHazardEffects, hazardAtPoint } from './hazardZones.js';
import { collectHudElements, flashCenterNotice, hideTitleScreen, setMutedLabel, showDiscoveryCard, updateHudOverlay, announceStatus } from './hudOverlay.js';
import { createInputController } from './inputControls.js';
import { createNebulaBackdrop } from './nebulaBackdrop.js';
import { createScanState, beginScan, nearestScannableBody, updateScanSweep } from './scanning.js';
import { drawExplorationScene } from './sceneComposer.js';
import { createShipState, setCourseToBody, clearCourse, updateShipFlight } from './shipFlight.js';
import { createExhaustPlume, updateExhaustPlume } from './shipRenderer.js';
import { applyShotMode, readShotMode } from './shotModes.js';
import { generateStarCluster, findBodyById } from './starCluster.js';
import { createCamera, resizeCamera, screenToWorld, updateCamera, worldToScreen, zoomCamera } from './starmapZoom.js';
import { createRouteTrail, recordRoutePoint } from './routeTrail.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const hud = collectHudElements();
const shotRequest = readShotMode(window.location.search);
const cluster = generateStarCluster(shotRequest.seed);
const startStation = findBodyById(cluster, cluster.startBodyId);

const mission = createMissionState();
const ship = createShipState(startStation.x + 135, startStation.y + 55);
const scan = createScanState();
const board = createContractBoard(cluster, shotRequest.seed);
const trail = createRouteTrail();
const plume = createExhaustPlume();
const camera = createCamera(window.innerWidth, window.innerHeight, ship.x, ship.y, 0.42);
const backdrop = createNebulaBackdrop(shotRequest.seed);
const audio = createAudioSystem();

const game = {
  canvas,
  cluster,
  mission,
  ship,
  scan,
  board,
  trail,
  plume,
  camera,
  backdrop,
  log: null,
  time: 0,
  hazard: null,
  shotModeActive: false,
  completeScanForBody: null,
};

game.log = createDiscoveryLog();

let started = false;
let shotFreeze = false;
let lastFrame = performance.now();
let skimLogAt = -99;
let hazardAlarmAt = -99;

function resizeCanvasAndCamera() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  resizeCamera(camera, canvas.width, canvas.height);
}

function pickUniqueDiscovery(body, scanIndex) {
  body.usedDiscoveryIds = body.usedDiscoveryIds ?? [];
  for (let attempt = 0; attempt < 7; attempt += 1) {
    const candidate = chooseDiscoveryForBody(body, scanIndex + attempt, cluster.seedText);
    if (!body.usedDiscoveryIds.includes(candidate.id)) {
      body.usedDiscoveryIds.push(candidate.id);
      return candidate;
    }
  }
  const unused = discoveryCandidatesForBody(body).find((entry) => !body.usedDiscoveryIds.includes(entry.id));
  if (unused) body.usedDiscoveryIds.push(unused.id);
  return unused ?? chooseDiscoveryForBody(body, scanIndex, cluster.seedText);
}

game.completeScanForBody = function completeScanForBody(body, options = {}) {
  const scanIndex = scan.completedByBody[body.id] ?? 0;
  if (scanIndex >= body.scanCap) return null;
  scan.completedByBody[body.id] = scanIndex + 1;
  body.scannedCount = scan.completedByBody[body.id];
  body.fullyScanned = body.scannedCount >= body.scanCap;

  const discovery = pickUniqueDiscovery(body, scanIndex);
  const reward = rewardForDiscovery(body, discovery);
  addCredits(mission, reward);
  mission.discoveries += 1;
  mission.scansCompleted += 1;
  if (discovery.rarity === 'rare') mission.rareDiscoveries += 1;

  appendLogEntry(
    game.log,
    mission.day,
    'scan',
    `${body.name}: ${discovery.title} — ${discovery.text}${discovery.hint ? ` ${discovery.hint}` : ''}`,
  );
  updateContractsAfterScan(board, body, discovery, mission, game.log);

  if (!options.quiet) {
    showDiscoveryCard(hud, body, discovery, reward, game.time);
    flashCenterNotice(hud, `${discovery.title} logged · ₡${reward}`, game.time, 3.8);
    playDiscoveryChime(audio, discovery.rarity === 'rare');
    announceStatus(hud, `Discovery logged at ${body.name}: ${discovery.title}`);
  }
  return { discovery, reward, scanIndex };
};

function attemptScan() {
  const result = beginScan(scan, cluster, ship);
  if (!result.ok) {
    flashCenterNotice(hud, result.reason, game.time, 2.4);
    return;
  }
  playScanChirp(audio);
  flashCenterNotice(hud, `Scanning ${result.body.name}`, game.time, 1.8);
}

function nearestStationInRange() {
  const nearest = nearestScannableBody(cluster, ship);
  if (nearest && nearest.body.station && nearest.distance <= nearest.body.scanRadius) return nearest.body;
  return null;
}

function attemptDock() {
  const station = nearestStationInRange();
  if (!station) {
    flashCenterNotice(hud, 'No Guild station inside docking range.', game.time, 2.4);
    return;
  }
  const refuel = refuelAtStation(mission, station);
  if (refuel.ok) {
    appendLogEntry(game.log, mission.day, 'system', `${station.name}: refuelled ${Math.round(refuel.units)} units for ₡${refuel.cost}.`);
    flashCenterNotice(hud, `Fuel replenished at ${station.name}`, game.time, 3);
    return;
  }
  const repair = repairAtStation(mission);
  if (repair.ok) {
    appendLogEntry(game.log, mission.day, 'system', `${station.name}: hull repaired ${Math.round(repair.units)}% for ₡${repair.cost}.`);
    flashCenterNotice(hud, `Hull repaired at ${station.name}`, game.time, 3);
    return;
  }
  flashCenterNotice(hud, refuel.reason, game.time, 2.5);
}

function pickBodyAtScreen(x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const body of cluster.bodies) {
    const screen = worldToScreen(camera, body);
    const radius = Math.max(20, body.radius * camera.zoom + 14);
    const distance = Math.hypot(screen.x - x, screen.y - y);
    if (distance < radius && distance < bestDistance) {
      best = body;
      bestDistance = distance;
    }
  }
  return best;
}

function handleCanvasClick(point) {
  ensureAudioStarted(audio);
  const body = pickBodyAtScreen(point.x, point.y);
  if (!body) {
    const world = screenToWorld(camera, point);
    flashCenterNotice(hud, `Empty chart point ${Math.round(world.x)}, ${Math.round(world.y)} — click a named body to set course.`, game.time, 2.2);
    return;
  }
  setCourseToBody(ship, body);
  flashCenterNotice(hud, `Autopilot plotted to ${body.name}`, game.time, 2.6);
  appendLogEntry(game.log, mission.day, 'system', `Course plotted for ${body.name}.`);
}

function handleMute() {
  ensureAudioStarted(audio);
  const muted = toggleMute(audio);
  setMutedLabel(hud, muted);
}

const input = createInputController(canvas, {
  scan: attemptScan,
  mute: handleMute,
  refuel: attemptDock,
  zoom: (deltaY) => {
    zoomCamera(camera, deltaY);
  },
  canvasClick: handleCanvasClick,
});

hud.scanButton.addEventListener('click', () => {
  ensureAudioStarted(audio);
  attemptScan();
});
hud.dockButton.addEventListener('click', () => {
  ensureAudioStarted(audio);
  attemptDock();
});
hud.muteButton.addEventListener('click', handleMute);
hud.startButton.addEventListener('click', () => {
  started = true;
  hideTitleScreen(hud);
  ensureAudioStarted(audio);
  appendLogEntry(game.log, mission.day, 'system', 'Survey begun. The Guild expects a profitable chart before day 30.');
  flashCenterNotice(hud, 'Survey begun — click a world to plot course', game.time, 4);
});

function updateSimulation(dt) {
  updateShipFlight(ship, input.readFlightInput(), mission, cluster, dt);
  updateExhaustPlume(plume, ship, dt);
  const scanResult = updateScanSweep(scan, dt, ship, cluster);
  if (scanResult?.completed) {
    game.completeScanForBody(scanResult.body);
  } else if (scanResult?.interrupted) {
    flashCenterNotice(hud, `Scan of ${scanResult.body.name} interrupted`, game.time, 2.4);
  }
  updateContractDeadlines(board, mission, game.log);

  const nearest = nearestScannableBody(cluster, ship);
  if (nearest && nearest.body.skimFuel && nearest.distance < nearest.body.scanRadius * 0.86) {
    const skim = skimFuelFromGasGiant(mission, dt, nearest.body.zone === 'rim' ? 1.5 : 0.35);
    if (skim.gained > 0 && game.time - skimLogAt > 5) {
      appendLogEntry(game.log, mission.day, 'system', `${nearest.body.name}: skimmed volatile gas into the fuel tanks.`);
      flashCenterNotice(hud, `Skimming fuel from ${nearest.body.name}`, game.time, 2.2);
      skimLogAt = game.time;
    }
  }

  game.hazard = applyHazardEffects(cluster.hazards, ship, mission, dt, game.log, game.time);
  if (game.hazard && game.time - hazardAlarmAt > 6) {
    playHazardAlarm(audio);
    hazardAlarmAt = game.time;
  }

  recordRoutePoint(trail, ship.x, ship.y, ship.lastDistanceStep);
  updateCamera(camera, ship, dt);
}

function activeScanBody() {
  if (!scan.active) return null;
  return findBodyById(cluster, scan.targetId);
}

function frame(now) {
  const dt = Math.min(0.055, Math.max(0.001, (now - lastFrame) / 1000));
  lastFrame = now;
  game.time += dt;

  if (started && !shotFreeze) updateSimulation(dt);

  const nearest = nearestScannableBody(cluster, ship);
  if (!started || shotFreeze) game.hazard = hazardAtPoint(cluster.hazards, ship);
  drawExplorationScene(ctx, {
    camera,
    cluster,
    backdrop,
    ship,
    trail,
    plume,
    scan,
    board,
    mission,
    hazard: game.hazard,
    time: game.time,
  });
  updateHudOverlay(hud, {
    mission,
    ship,
    scan,
    board,
    camera,
    nearest,
    activeScanBody: activeScanBody(),
    hazard: game.hazard,
    time: game.time,
    log: game.log,
  });
  setEngineThrust(audio, started ? ship.thrustVisual : 0);
  requestAnimationFrame(frame);
}

resizeCanvasAndCamera();
window.addEventListener('resize', resizeCanvasAndCamera);

if (applyShotMode(shotRequest.mode, game)) {
  hideTitleScreen(hud);
  shotFreeze = true;
  hud.cardUntil = 9999;
  hud.noticeUntil = 0;
}

appendLogEntry(game.log, mission.day, 'system', 'Haven Spur charter office opened the Farlight survey ledger.');
requestAnimationFrame(frame);
