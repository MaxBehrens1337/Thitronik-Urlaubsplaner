export const STORAGE_KEY = 'thitronik-urlaubsplaner-v2';

export const AREAS = {
  werkseinbau: 'Werkseinbau',
  fr: 'Support Frankreich',
  de: 'Support Deutschland',
  other: 'Weitere'
};

export const AREA_MINIMUMS_DEFAULT = {
  werkseinbau: 2,
  fr: 2,
  de: 2,
  team: 6
};

export const WEEKDAY_MINIMUM_PROFILES_DEFAULT = {
  1: { werkseinbau: 2, fr: 2, de: 2, team: 6 }, // Montag
  2: { werkseinbau: 2, fr: 2, de: 2, team: 6 },
  3: { werkseinbau: 2, fr: 2, de: 2, team: 6 },
  4: { werkseinbau: 2, fr: 2, de: 2, team: 6 },
  5: { werkseinbau: 2, fr: 2, de: 2, team: 6 }  // Freitag
};

export const APP_VIEWS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'leitungsmodus', label: 'Leitungsmodus' },
  { key: 'besetzung', label: 'Besetzung' },
  { key: 'antraege', label: 'Anträge' },
  { key: 'team', label: 'Team' },
  { key: 'jahresplan', label: 'Jahresplan' },
  { key: 'einstellungen', label: 'Export/Import' }
];

export const TAG_OPTIONS = ['Werkseinbau', 'Frankreich', 'Deutschland', 'Eskalation', 'Leitung', 'Telefon', 'E-Mail', 'Backoffice'];
