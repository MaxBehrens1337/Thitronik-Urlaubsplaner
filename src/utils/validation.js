const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

export const validatePlannerState = (candidate) => {
  const errors = [];

  if (!isObject(candidate)) {
    return { valid: false, errors: ['Import ist kein gültiges JSON-Objekt.'] };
  }

  if (!Array.isArray(candidate.employees)) errors.push('employees fehlt oder ist kein Array.');
  if (!Array.isArray(candidate.absences)) errors.push('absences fehlt oder ist kein Array.');
  if (!isObject(candidate.areaMinimums)) errors.push('areaMinimums fehlt oder ist kein Objekt.');

  if (Array.isArray(candidate.employees)) {
    candidate.employees.forEach((employee, index) => {
      if (!employee.id) errors.push(`employees[${index}] hat keine id.`);
      if (!employee.area) errors.push(`employees[${index}] hat keinen Bereich.`);
    });
  }

  if (Array.isArray(candidate.absences)) {
    candidate.absences.forEach((absence, index) => {
      if (!absence.employeeId) errors.push(`absences[${index}] hat keine employeeId.`);
      if (!absence.startDate || !absence.endDate) errors.push(`absences[${index}] hat kein gültiges Datumsintervall.`);
    });
  }

  return { valid: errors.length === 0, errors };
};
