import { appendLogEntry } from './discoveryLog.js';
import { findBodyById } from './starCluster.js';
import { setCameraPose } from './starmapZoom.js';
import { prefillExhaustPlume } from './shipRenderer.js';
import { setCourseToBody } from './shipFlight.js';

export function readShotMode(search) {
  const params = new URLSearchParams(search);
  return {
    mode: params.get('shot') ?? '',
    seed: params.get('seed') ?? 'farlight-7',
  };
}

function placeShipNear(game, body, angleDegrees, distanceFactor, speed = 0) {
  const angle = (angleDegrees * Math.PI) / 180;
  const distance = body.scanRadius * distanceFactor;
  game.ship.x = body.x + Math.cos(angle) * distance;
  game.ship.y = body.y + Math.sin(angle) * distance;
  const tangent = angle + Math.PI / 2;
  game.ship.vx = Math.cos(tangent) * speed;
  game.ship.vy = Math.sin(tangent) * speed;
  game.ship.heading = tangent;
}

function primeRouteThrough(trail, points) {
  trail.points.length = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    const start = points[i];
    const end = points[i + 1];
    const steps = Math.max(3, Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) / 85));
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      trail.points.push({
        x: start.x + (end.x - start.x) * t,
        y: start.y + (end.y - start.y) * t,
      });
    }
  }
}

function scanSeveral(game, ids, scansPerBody = 1) {
  for (const id of ids) {
    const body = findBodyById(game.cluster, id);
    if (!body) continue;
    for (let i = 0; i < scansPerBody; i += 1) {
      if ((game.scan.completedByBody[body.id] ?? 0) < body.scanCap) {
        game.mission.day += 0.72 + (body.id.length % 4) * 0.19;
        game.completeScanForBody(body, { quiet: true });
      }
    }
  }
}

function activateStagedScan(game, body, progress) {
  game.scan.active = true;
  game.scan.targetId = body.id;
  game.scan.progress = progress;
  game.scan.duration = 2.4;
  game.scan.message = `Sweeping ${body.name}`;
}

function addOpeningLog(game) {
  appendLogEntry(game.log, 1, 'system', 'Charter accepted: chart the Farlight cluster and retire with a profitable survey.');
  appendLogEntry(game.log, 1, 'system', 'Haven Spur undocking complete. Guild traffic control wishes the skiff good hunting.');
}

function applyVoyageShot(game) {
  addOpeningLog(game);
  scanSeveral(game, ['cairnrock', 'brinehome', 'verdant-mote', 'threnody'], 1);
  game.mission.day = 7.2;
  game.mission.fuel = 61;
  game.mission.credits = 548;
  const cairn = findBodyById(game.cluster, 'cairnrock');
  const brine = findBodyById(game.cluster, 'brinehome');
  const threnody = findBodyById(game.cluster, 'threnody');
  game.ship.x = 730;
  game.ship.y = 720;
  game.ship.vx = 190;
  game.ship.vy = 42;
  game.ship.heading = Math.atan2(game.ship.vy, game.ship.vx);
  game.ship.thrustVisual = 0.82;
  setCourseToBody(game.ship, threnody);
  primeRouteThrough(game.trail, [
    { x: -900, y: 520 },
    { x: cairn.x, y: cairn.y },
    { x: brine.x, y: brine.y },
    { x: 730, y: 720 },
  ]);
  prefillExhaustPlume(game.plume, game.ship, 44);
  setCameraPose(game.camera, 0, -380, 0.142);
}

function applyScanShot(game) {
  addOpeningLog(game);
  scanSeveral(game, ['cairnrock', 'brinehome'], 1);
  const target = findBodyById(game.cluster, 'ringed-cress');
  placeShipNear(game, target, -24, 0.72, 72);
  game.ship.thrustVisual = 0.34;
  game.mission.day = 9.4;
  game.mission.fuel = 54;
  game.mission.credits = 492;
  primeRouteThrough(game.trail, [
    { x: -900, y: 520 },
    { x: -520, y: -720 },
    { x: target.x + 150, y: target.y + 120 },
    { x: game.ship.x, y: game.ship.y },
  ]);
  game.completeScanForBody(target, { quiet: false, keepCard: true });
  activateStagedScan(game, target, 0.58);
  prefillExhaustPlume(game.plume, game.ship, 24);
  setCameraPose(game.camera, game.ship.x - 90, game.ship.y + 30, 0.78);
}

function applyRimShot(game) {
  addOpeningLog(game);
  scanSeveral(game, ['cairnrock', 'threnody', 'icebound-vel', 'auric-maw'], 1);
  const radiant = findBodyById(game.cluster, 'radiant-spire');
  const maw = findBodyById(game.cluster, 'auric-maw');
  game.ship.x = 2500;
  game.ship.y = 100;
  game.ship.vx = 250;
  game.ship.vy = -92;
  game.ship.heading = Math.atan2(game.ship.vy, game.ship.vx);
  game.ship.thrustVisual = 0.9;
  game.mission.day = 7.7;
  game.mission.fuel = 18;
  game.mission.hull = 63;
  game.mission.credits = 704;
  setCourseToBody(game.ship, radiant);
  primeRouteThrough(game.trail, [
    { x: -900, y: 520 },
    { x: 500, y: 180 },
    { x: maw.x, y: maw.y },
    { x: game.ship.x, y: game.ship.y },
  ]);
  prefillExhaustPlume(game.plume, game.ship, 48);
  appendLogEntry(game.log, 10, 'hazard', 'Auric flare wash ahead: hull plating warm, fuel margins critical.');
  setCameraPose(game.camera, 2830, -650, 0.28);
}

function applyLogbookShot(game) {
  addOpeningLog(game);
  scanSeveral(game, ['cairnrock', 'brinehome', 'verdant-mote'], 1);
  scanSeveral(game, ['threnody', 'icebound-vel', 'ringed-cress'], 1);
  scanSeveral(game, ['auric-maw', 'night-bloom', 'cindersleeve', 'glasswake'], 1);
  scanSeveral(game, ['outer-pale'], 1);
  game.mission.day = 18.6;
  game.mission.fuel = 42;
  game.mission.hull = 78;
  game.mission.credits = 1088;
  game.ship.x = -260;
  game.ship.y = -1560;
  game.ship.vx = 80;
  game.ship.vy = 210;
  game.ship.heading = Math.atan2(game.ship.vy, game.ship.vx);
  game.ship.thrustVisual = 0.48;
  primeRouteThrough(game.trail, [
    { x: -900, y: 520 },
    { x: 820, y: 220 },
    { x: 405, y: 1110 },
    { x: -1130, y: -520 },
    { x: -720, y: -1970 },
    { x: 620, y: -3180 },
    { x: -260, y: -1560 },
  ]);
  prefillExhaustPlume(game.plume, game.ship, 34);
  appendLogEntry(game.log, 18, 'system', `Career projection updated: retirement score ${Math.round(game.mission.credits + game.mission.discoveries * 85)} and rising.`);
  setCameraPose(game.camera, -160, -620, 0.19);
}

export function applyShotMode(mode, game) {
  if (!mode) return false;
  if (mode === 'voyage') applyVoyageShot(game);
  else if (mode === 'scan') applyScanShot(game);
  else if (mode === 'rim') applyRimShot(game);
  else if (mode === 'log') applyLogbookShot(game);
  else return false;
  game.shotModeActive = true;
  return true;
}
