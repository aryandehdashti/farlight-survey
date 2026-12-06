import { appendLogEntry } from './discoveryLog.js';
import { addCredits } from './fuelAndTime.js';
import { SeededRandom } from './seededRandom.js';
import { rareBodies } from './starCluster.js';

function makeContract(id, title, briefing, deadline, payout, matcher, target) {
  return {
    id,
    title,
    briefing,
    deadline,
    payout,
    matcher,
    target,
    progress: 0,
    status: 'active',
    countedBodyIds: [],
  };
}

export function createContractBoard(cluster, seedText) {
  const rng = new SeededRandom(`contracts:${seedText}`);
  const rare = rareBodies(cluster);
  const rarePick = rng.pick(rare);
  return {
    active: [
      makeContract(
        'inner-triad',
        'Chart three inner worlds',
        'Survey 3 different inner-belt worlds before the Guild convoy leaves.',
        8,
        180,
        'zone-count',
        { zone: 'inner', count: 3 },
      ),
      makeContract(
        'life-proof',
        'Confirm living systems',
        'Record 2 discoveries tagged as life anywhere in the cluster.',
        13,
        235,
        'tag-count',
        { tag: 'life', count: 2 },
      ),
      makeContract(
        'rim-proof',
        'Prove the rim pays',
        `Survey 2 rim or deep-rim sites; rumor says ${rarePick.name} hides a premium find.`,
        17,
        340,
        'rim-count',
        { count: 2 },
      ),
    ],
    completed: [],
    expired: [],
    sequence: 1,
    seedText,
  };
}

export function contractAppliesToBody(contract, body) {
  if (contract.matcher === 'zone-count') {
    return body.zone === contract.target.zone && !body.station;
  }
  if (contract.matcher === 'rim-count') {
    return (body.zone === 'rim' || body.zone === 'deep') && !body.station;
  }
  if (contract.matcher === 'specific-body') {
    return body.id === contract.target.bodyId;
  }
  return false;
}

export function contractDeadlineMarkers(board, cluster) {
  const markers = [];
  const claimed = new Set();
  for (const contract of board.active) {
    if (contract.status !== 'active') continue;
    for (const body of cluster.bodies) {
      if (claimed.has(body.id) || contract.countedBodyIds.includes(body.id) || body.fullyScanned) continue;
      if (!contractAppliesToBody(contract, body)) continue;
      claimed.add(body.id);
      markers.push({ contract, body });
    }
  }
  return markers.slice(0, 9);
}

function contractAcceptsScan(contract, body, discovery) {
  if (contract.matcher === 'zone-count') {
    return body.zone === contract.target.zone && !body.station && !contract.countedBodyIds.includes(body.id);
  }
  if (contract.matcher === 'tag-count') {
    return discovery.tags.includes(contract.target.tag);
  }
  if (contract.matcher === 'rim-count') {
    return (body.zone === 'rim' || body.zone === 'deep') && !contract.countedBodyIds.includes(body.id);
  }
  if (contract.matcher === 'specific-body') {
    return body.id === contract.target.bodyId;
  }
  if (contract.matcher === 'rare-discovery') {
    return discovery.rarity === 'rare';
  }
  return false;
}

export function updateContractsAfterScan(board, body, discovery, mission, log) {
  const events = [];
  for (const contract of board.active) {
    if (contract.status !== 'active' || !contractAcceptsScan(contract, body, discovery)) continue;
    contract.progress += 1;
    if (!contract.countedBodyIds.includes(body.id)) contract.countedBodyIds.push(body.id);
    if (contract.progress >= contract.target.count) {
      contract.status = 'complete';
      board.completed.push(contract);
      mission.contractsCompleted += 1;
      addCredits(mission, contract.payout);
      appendLogEntry(log, mission.day, 'contract', `Contract complete: ${contract.title}. Guild paid ₡${contract.payout}.`);
      events.push({ type: 'complete', contract });
    } else {
      appendLogEntry(log, mission.day, 'contract', `${contract.title}: progress ${contract.progress}/${contract.target.count}.`);
      events.push({ type: 'progress', contract });
    }
  }
  board.active = board.active.filter((contract) => contract.status === 'active');
  replenishContracts(board);
  return events;
}

export function updateContractDeadlines(board, mission, log) {
  const events = [];
  for (const contract of [...board.active]) {
    if (mission.day > contract.deadline) {
      contract.status = 'expired';
      board.expired.push(contract);
      board.active = board.active.filter((candidate) => candidate.id !== contract.id);
      appendLogEntry(log, mission.day, 'contract', `Contract expired: ${contract.title}.`);
      events.push({ type: 'expired', contract });
    }
  }
  if (events.length > 0) replenishContracts(board);
  return events;
}

function replenishContracts(board) {
  while (board.active.length < 3) {
    const serial = board.sequence;
    board.sequence += 1;
    const deadline = 10 + serial * 4;
    if (serial % 3 === 1) {
      board.active.push(makeContract(
        `rare-proof-${serial}`,
        'Bring back a rare find',
        'Log 1 rare discovery and prove the outer charts are worth the risk.',
        deadline + 3,
        285,
        'rare-discovery',
        { count: 1 },
      ));
    } else if (serial % 3 === 2) {
      board.active.push(makeContract(
        `deep-survey-${serial}`,
        'Deep rim cartography',
        'Survey 1 deep-rim site beyond the hazards.',
        deadline + 4,
        310,
        'rim-count',
        { count: 1 },
      ));
    } else {
      board.active.push(makeContract(
        `life-proof-${serial}`,
        'Xenobiology bonus',
        'Record 1 additional life discovery for the Guild xenobiologists.',
        deadline + 2,
        165,
        'tag-count',
        { tag: 'life', count: 1 },
      ));
    }
  }
}

export function nearestContractDeadline(board) {
  if (board.active.length === 0) return null;
  return Math.min(...board.active.map((contract) => contract.deadline));
}

export function renderContractsPanel(board, container) {
  container.textContent = '';
  const fragment = document.createDocumentFragment();
  for (const contract of board.active) {
    const card = document.createElement('div');
    card.className = 'contract-card';

    const title = document.createElement('div');
    title.className = 'contract-title';
    title.textContent = contract.title;

    const brief = document.createElement('div');
    brief.className = 'contract-brief';
    brief.textContent = contract.briefing;

    const meta = document.createElement('div');
    meta.className = 'contract-meta';
    meta.textContent = `${contract.progress}/${contract.target.count} · due D${contract.deadline} · ₡${contract.payout}`;

    card.append(title, brief, meta);
    fragment.append(card);
  }
  container.append(fragment);
}
