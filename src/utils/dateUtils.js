export const formatDate = (date) => date.toISOString().slice(0, 10);

export const parseDate = (value) => new Date(`${value}T00:00:00`);

export const isWeekend = (date) => date.getDay() === 0 || date.getDay() === 6;

const easterDate = (year) => {
  const f = Math.floor;
  const G = year % 19;
  const C = f(year / 100);
  const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
  const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
  const J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7;
  const L = I - J;
  const month = 3 + f((L + 40) / 44);
  const day = L + 28 - 31 * f(month / 4);
  return new Date(year, month - 1, day);
};

export const getSchleswigHolsteinHolidays = (year) => {
  const easter = easterDate(year);
  const plus = (d) => formatDate(new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + d));
  return new Set([
    `${year}-01-01`, `${year}-05-01`, `${year}-10-03`, `${year}-12-25`, `${year}-12-26`,
    plus(-2), // Karfreitag
    plus(1), // Ostermontag
    plus(39), // Christi Himmelfahrt
    plus(50) // Pfingstmontag
  ]);
};

export const eachDay = (start, end) => {
  const result = [];
  const current = parseDate(start);
  const final = parseDate(end);
  while (current <= final) {
    result.push(formatDate(current));
    current.setDate(current.getDate() + 1);
  }
  return result;
};

export const getWeekRange = (anchor) => {
  const date = parseDate(anchor);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  const start = formatDate(date);
  const endDate = new Date(date);
  endDate.setDate(endDate.getDate() + 6);
  return { start, end: formatDate(endDate), days: eachDay(start, formatDate(endDate)) };
};
