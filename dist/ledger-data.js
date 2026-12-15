// A month with saved work keeps its own price snapshot.
function ratesOn(ledger,date) {
  const month = Object.keys(ledger.monthlyRates).filter(m => m+'-01' <= date).sort().at(-1);
  const change = Object.keys(ledger.rateChanges).filter(d => d <= date && (!month || d >= month+'-01')).sort().at(-1);
  return change ? ledger.rateChanges[change] : month ? ledger.monthlyRates[month] : ledger.defaultRates;
}
function ratesForMonth(ledger,month) { return ratesOn(ledger,month+'-01'); }

function normalizeLedger(input) {
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const validMonth = value => /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && Number(value.slice(0,4)) > 0;
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && validMonth(value.slice(0,7)) &&
    Number(value.slice(8)) > 0 && Number(value.slice(8)) <= new Date(Number(value.slice(0,4)),Number(value.slice(5,7)),0).getDate();
  const validNumbers = (values, prices) => Array.isArray(values) && values.length === 5 && values.every(value =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= (prices ? 9999999 : 9999999.99) &&
    (prices ? Number.isInteger(value) : Math.abs(value*100-Math.round(value*100)) < 0.000001));
  if (!object(input) || !object(input.days) || (input.app !== undefined && input.app !== 'work-ledger')) throw new Error('Invalid backup');
  const legacy = input.version === undefined && Array.isArray(input.rates);
  if (!legacy && ![2,3].includes(input.version)) throw new Error('Unsupported backup version');
  const defaults = legacy ? input.rates : input.defaultRates;
  if (!validNumbers(defaults,true) || (!legacy && !object(input.monthlyRates))) throw new Error('Invalid rates');
  const ledger = {version:3,days:{},defaultRates:[...defaults],monthlyRates:{},rateChanges:{}};
  for (const [date,values] of Object.entries(input.days)) {
    if (!validDate(date) || !validNumbers(values,false)) throw new Error('Invalid record');
    ledger.days[date] = [...values];
  }
  for (const [month,rates] of Object.entries(legacy ? {} : input.monthlyRates)) {
    if (!validMonth(month) || !validNumbers(rates,true)) throw new Error('Invalid monthly rates');
    ledger.monthlyRates[month] = [...rates];
  }
  if (input.version === 3) {
    if (!object(input.rateChanges)) throw new Error('Invalid price history');
    for (const [date,rates] of Object.entries(input.rateChanges)) {
      if (!validDate(date) || !validNumbers(rates,true)) throw new Error('Invalid price change');
      ledger.rateChanges[date] = [...rates];
    }
  }
  for (const month of input.version === 3 ? [] : [...new Set(Object.keys(ledger.days).map(date => date.slice(0,7)))].sort()) {
    if (!Object.hasOwn(ledger.monthlyRates,month)) ledger.monthlyRates[month] = [...ratesForMonth(ledger,month)];
  }
  if (typeof input.lastMonth === 'string' && validMonth(input.lastMonth) &&
      Object.keys(ledger.days).some(day => day.startsWith(input.lastMonth))) {
    ledger.lastMonth = input.lastMonth;
  }
  return ledger;
}
