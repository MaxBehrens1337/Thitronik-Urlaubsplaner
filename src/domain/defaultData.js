import { AREA_MINIMUMS_DEFAULT, WEEKDAY_MINIMUM_PROFILES_DEFAULT } from '../constants/appConstants';

export const defaultEmployees = [
  { id: 'e1', lastName: 'Fehlau', firstName: 'Sascha', area: 'werkseinbau', role: 'Werkseinbau', isLead: true, tags: ['Werkseinbau', 'Leitung'] },
  { id: 'e2', lastName: 'Simon', firstName: 'Emmanuel', area: 'fr', role: 'Support', isLead: false, tags: ['Frankreich', 'Telefon'] },
  { id: 'e3', lastName: 'Marier', firstName: 'Julie', area: 'fr', role: 'Support', isLead: false, tags: ['Frankreich', 'E-Mail'] },
  { id: 'e4', lastName: 'Batliner', firstName: 'Miriam', area: 'fr', role: 'Support', isLead: true, tags: ['Frankreich', 'Leitung'] },
  { id: 'e5', lastName: 'Passaret', firstName: 'Delphine', area: 'fr', role: 'Support', isLead: false, tags: ['Frankreich', 'Backoffice'] },
  { id: 'e6', lastName: 'Behrendt', firstName: 'Dennis', area: 'de', role: 'Support', isLead: true, tags: ['Deutschland', 'Leitung'] },
  { id: 'e7', lastName: 'Havenstein', firstName: 'Marc', area: 'de', role: 'Support', isLead: false, tags: ['Deutschland', 'Telefon'] },
  { id: 'e8', lastName: 'Cassini', firstName: 'Jean-Michel', area: 'de', role: 'Support', isLead: false, tags: ['Deutschland', 'E-Mail'] },
  { id: 'e9', lastName: 'Muster', firstName: 'Alex', area: 'other', role: 'Backoffice', isLead: false, tags: ['Backoffice'] }
];

export const defaultState = {
  version: 3,
  employees: defaultEmployees,
  absences: [],
  areaMinimums: AREA_MINIMUMS_DEFAULT,
  weekdayMinimumProfiles: WEEKDAY_MINIMUM_PROFILES_DEFAULT,
  blockedPeriods: []
};
