import { nearestContractDeadline, renderContractsPanel } from './contracts.js';
import { renderLogbookPanel } from './discoveryLog.js';
import { calculateCareerScore, isFuelCritical } from './fuelAndTime.js';
import { scanProgressRatio } from './scanning.js';
import { shipSpeed } from './shipFlight.js';
import { describeZoomMode } from './starmapZoom.js';
import { discoveryRarityLabel } from './discoveryTable.js';
import { formatMissionDay } from './spaceMath.js';

export function collectHudElements() {
  const byId = (id) => document.getElementById(id);
  return {
    fuelCell: byId('fuel-cell'),
    fuelValue: byId('fuel-value'),
    fuelBarFill: byId('fuel-bar-fill'),
    creditsValue: byId('credits-value'),
    dayValue: byId('day-value'),
    deadlineValue: byId('deadline-value'),
    discoveryCount: byId('discovery-count'),
    hullValue: byId('hull-value'),
    zoomMode: byId('zoom-mode'),
    speedValue: byId('speed-value'),
    nearestValue: byId('nearest-value'),
    courseValue: byId('course-value'),
    careerScoreInline: byId('career-score-inline'),
    careerScore: byId('career-score'),
    scanButton: byId('scan-button'),
    dockButton: byId('dock-button'),
    muteButton: byId('mute-button'),
    contractCount: byId('contract-count'),
    contractList: byId('contract-list'),
    logbookCount: byId('logbook-count'),
    logbookEntries: byId('logbook-entries'),
    scanStatus: byId('scan-status'),
    scanDetail: byId('scan-detail'),
    scanPanel: byId('scan-panel'),
    scanProgressFill: byId('scan-progress-fill'),
    discoveryCard: byId('discovery-card'),
    cardKicker: byId('card-kicker'),
    cardTitle: byId('card-title'),
    cardText: byId('card-text'),
    cardReward: byId('card-reward'),
    centerNotice: byId('center-notice'),
    titleScreen: byId('title-screen'),
    startButton: byId('start-button'),
    status: byId('status'),
    noticeUntil: 0,
    cardUntil: 0,
    lastLogRenderKey: '',
    lastContractRenderKey: '',
  };
}

function shortName(name, max = 14) {
  return name.length > max ? `${name.slice(0, max - 1)}…` : name;
}

export function updateHudOverlay(hud, game) {
  const { mission, ship, scan, board, camera, nearest, activeScanBody, hazard, time } = game;
  const fuelRatio = mission.fuel / mission.maxFuel;
  hud.fuelValue.textContent = `${Math.round(mission.fuel)}`;
  hud.fuelValue.classList.toggle('warning', isFuelCritical(mission));
  hud.fuelCell.classList.toggle('critical', isFuelCritical(mission));
  hud.fuelBarFill.style.transform = `scaleX(${Math.max(0, Math.min(1, fuelRatio))})`;
  hud.creditsValue.textContent = `₡${Math.round(mission.credits)}`;
  hud.dayValue.textContent = formatMissionDay(mission.day);
  const deadline = nearestContractDeadline(board);
  hud.deadlineValue.textContent = deadline === null ? '—' : `D${deadline}`;
  hud.deadlineValue.classList.toggle('warning', deadline !== null && mission.day + 2 >= deadline);
  hud.discoveryCount.textContent = `${mission.discoveries}`;
  hud.hullValue.textContent = `${Math.round(mission.hull)}%`;
  hud.hullValue.classList.toggle('warning', mission.hull < 35);
  hud.zoomMode.textContent = describeZoomMode(camera);
  hud.speedValue.textContent = `${Math.round(shipSpeed(ship))} u/s`;
  hud.nearestValue.textContent = nearest ? shortName(nearest.body.name) : '—';
  hud.courseValue.textContent = ship.autopilot ? shortName(ship.autopilot.label, 11) : 'manual';
  const score = calculateCareerScore(mission);
  hud.careerScoreInline.textContent = `${score}`;
  hud.careerScore.textContent = `${score}`;
  hud.contractCount.textContent = `${board.active.length} open`;

  const scanRatio = scanProgressRatio(scan);
  hud.scanProgressFill.style.width = `${Math.round(scanRatio * 100)}%`;
  if (scan.active && activeScanBody) {
    hud.scanStatus.textContent = `SCANNING ${activeScanBody.name.toUpperCase()} · ${Math.round(scanRatio * 100)}%`;
    hud.scanDetail.textContent = 'Hold orbit while the sweep resolves; leaving the ring breaks the scan.';
  } else if (nearest && nearest.distance <= nearest.body.scanRadius) {
    hud.scanStatus.textContent = `IN ORBIT: press E to scan ${nearest.body.name}`;
    hud.scanDetail.textContent = nearest.body.station ? 'Station traffic can be scanned for rumors; press R or DOCK to refuel.' : 'A complete sweep pays first-discovery credit and writes the logbook.';
  } else if (hazard) {
    hud.scanStatus.textContent = `HAZARD: ${hazard.label}`;
    hud.scanDetail.textContent = 'Hull and fuel are being eroded. Leave the marked zone or pay for repairs later.';
  } else if (ship.autopilot) {
    hud.scanStatus.textContent = `Autopilot burn: ${ship.autopilot.label}`;
    hud.scanDetail.textContent = 'Fuel and mission time are being spent; brake manually with SPACE to cancel drift.';
  } else {
    hud.scanStatus.textContent = 'Click a planet to set course · enter its ring and press E';
    hud.scanDetail.textContent = 'Fuel and time shape every route; deep-rim scans pay more but contracts expire.';
  }

  hud.scanButton.disabled = scan.active || !nearest || nearest.distance > nearest.body.scanRadius;
  hud.dockButton.disabled = !nearest || !nearest.body.station || nearest.distance > nearest.body.scanRadius;

  const logKey = `${game.log.nextId}:${game.log.entries.length}:${mission.day}`;
  if (logKey !== hud.lastLogRenderKey) {
    renderLogbookPanel(game.log, hud.logbookEntries, 23);
    hud.logbookCount.textContent = `${game.log.entries.length} entries`;
    hud.lastLogRenderKey = logKey;
  }

  const contractKey = board.active.map((contract) => `${contract.id}:${contract.progress}`).join('|');
  if (contractKey !== hud.lastContractRenderKey) {
    renderContractsPanel(board, hud.contractList);
    hud.lastContractRenderKey = contractKey;
  }

  if (hud.noticeUntil && time > hud.noticeUntil) {
    hud.centerNotice.classList.remove('visible');
    hud.noticeUntil = 0;
  }
  if (hud.cardUntil && time > hud.cardUntil) {
    hud.discoveryCard.classList.remove('visible');
    if (hud.scanPanel) hud.scanPanel.classList.remove('raised');
    hud.cardUntil = 0;
  }
}

export function showDiscoveryCard(hud, body, discovery, reward, time) {
  hud.cardKicker.textContent = `${discoveryRarityLabel(discovery)} · ${body.name}`;
  hud.cardTitle.textContent = discovery.title;
  hud.cardText.textContent = discovery.hint ? `${discovery.text} ${discovery.hint}` : discovery.text;
  hud.cardReward.textContent = `₡${reward} first-discovery credit · ${discovery.rarity}`;
  hud.discoveryCard.classList.add('visible');
  if (hud.scanPanel) hud.scanPanel.classList.add('raised');
  hud.cardUntil = time + 7.5;
}

export function flashCenterNotice(hud, text, time, seconds = 3) {
  hud.centerNotice.textContent = text;
  hud.centerNotice.classList.add('visible');
  hud.noticeUntil = time + seconds;
}

export function setMutedLabel(hud, muted) {
  hud.muteButton.textContent = muted ? 'MUTED' : 'SOUND';
}

export function showTitleScreen(hud) {
  hud.titleScreen.classList.add('visible');
}

export function hideTitleScreen(hud) {
  hud.titleScreen.classList.remove('visible');
}

export function announceStatus(hud, text) {
  hud.status.textContent = text;
}
