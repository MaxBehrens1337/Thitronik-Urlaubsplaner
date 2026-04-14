const PRIMARY_KEY_SUFFIX = ':primary';
const BACKUP_KEY_SUFFIX = ':backup';
const HISTORY_KEY_SUFFIX = ':history';

const safeParse = (value) => {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const createChecksum = (payload) => {
  const input = JSON.stringify(payload);
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return String(hash);
};

const toEnvelope = (state) => {
  const payload = {
    schemaVersion: 1,
    savedAt: new Date().toISOString(),
    state
  };
  return {
    ...payload,
    checksum: createChecksum(payload)
  };
};

const isValidEnvelope = (envelope) => {
  if (!envelope || typeof envelope !== 'object') return false;
  const { checksum, ...payload } = envelope;
  return checksum === createChecksum(payload);
};

const keyFor = (baseKey, suffix) => `${baseKey}${suffix}`;

export const loadPersistentState = (baseKey) => {
  const primaryRaw = localStorage.getItem(keyFor(baseKey, PRIMARY_KEY_SUFFIX));
  const backupRaw = localStorage.getItem(keyFor(baseKey, BACKUP_KEY_SUFFIX));

  const primary = safeParse(primaryRaw);
  if (isValidEnvelope(primary)) return primary.state;

  const backup = safeParse(backupRaw);
  if (isValidEnvelope(backup)) return backup.state;

  return null;
};

export const savePersistentState = (baseKey, state) => {
  const envelope = toEnvelope(state);
  const primaryKey = keyFor(baseKey, PRIMARY_KEY_SUFFIX);
  const backupKey = keyFor(baseKey, BACKUP_KEY_SUFFIX);
  const historyKey = keyFor(baseKey, HISTORY_KEY_SUFFIX);

  const currentPrimary = localStorage.getItem(primaryKey);
  if (currentPrimary) {
    localStorage.setItem(backupKey, currentPrimary);
  }

  localStorage.setItem(primaryKey, JSON.stringify(envelope));

  const history = safeParse(localStorage.getItem(historyKey)) ?? [];
  const compactEntry = { savedAt: envelope.savedAt, checksum: envelope.checksum };
  const nextHistory = [compactEntry, ...history].slice(0, 25);
  localStorage.setItem(historyKey, JSON.stringify(nextHistory));
};

export const getStorageHealth = (baseKey) => {
  const primary = safeParse(localStorage.getItem(keyFor(baseKey, PRIMARY_KEY_SUFFIX)));
  const backup = safeParse(localStorage.getItem(keyFor(baseKey, BACKUP_KEY_SUFFIX)));
  const history = safeParse(localStorage.getItem(keyFor(baseKey, HISTORY_KEY_SUFFIX))) ?? [];

  return {
    primaryValid: isValidEnvelope(primary),
    backupValid: isValidEnvelope(backup),
    lastSavedAt: primary?.savedAt ?? null,
    historyCount: history.length
  };
};

export const restoreFromBackup = (baseKey) => {
  const backup = safeParse(localStorage.getItem(keyFor(baseKey, BACKUP_KEY_SUFFIX)));
  if (!isValidEnvelope(backup)) return null;
  localStorage.setItem(keyFor(baseKey, PRIMARY_KEY_SUFFIX), JSON.stringify(backup));
  return backup.state;
};
