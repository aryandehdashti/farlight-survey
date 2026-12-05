export function createDiscoveryLog() {
  return {
    entries: [],
    nextId: 1,
  };
}

export function appendLogEntry(log, day, category, text) {
  const entry = {
    id: log.nextId,
    day: Math.max(1, Math.floor(day)),
    category,
    text,
  };
  log.nextId += 1;
  log.entries.unshift(entry);
  if (log.entries.length > 90) log.entries.length = 90;
  return entry;
}

export function renderLogbookPanel(log, container, limit = 24) {
  container.textContent = '';
  const fragment = document.createDocumentFragment();
  for (const entry of log.entries.slice(0, limit)) {
    const row = document.createElement('div');
    row.className = `log-entry log-${entry.category}`;

    const stamp = document.createElement('span');
    stamp.className = 'log-day';
    stamp.textContent = `D${entry.day}`;

    const body = document.createElement('span');
    body.className = 'log-text';
    body.textContent = entry.text;

    row.append(stamp, body);
    fragment.append(row);
  }
  if (log.entries.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'log-entry';
    empty.textContent = 'No survey entries yet. Scan a world to begin the log.';
    fragment.append(empty);
  }
  container.append(fragment);
}

export function logbookSummary(log) {
  const scans = log.entries.filter((entry) => entry.category === 'scan').length;
  const contracts = log.entries.filter((entry) => entry.category === 'contract').length;
  const hazards = log.entries.filter((entry) => entry.category === 'hazard').length;
  return { scans, contracts, hazards, total: log.entries.length };
}
