// Shared data: airlines (radio telephony, ICAO and IATA codes), aircraft types, spoken numbers.

// `say` is the telephony as spoken. Multi-word telephony is matched as a phrase.
// `w` weights how often the airline turns up (an Australian-leaning mix).
export const AIRLINES = [
  { tel: 'Qantas', code: 'QFA', iata: 'QF', w: 8 },
  { tel: 'Velocity', code: 'VOZ', iata: 'VA', w: 6 },
  { tel: 'Jetstar', code: 'JST', iata: 'JQ', w: 6 },
  { tel: 'Rex', code: 'RXA', iata: 'ZL', w: 3 },
  { tel: 'Q Link', code: 'QLK', iata: 'QF', w: 3 },
  { tel: 'Netlink', code: 'NWK', iata: 'QF', w: 2, say: 'net link' },
  { tel: 'New Zealand', code: 'ANZ', iata: 'NZ', w: 3 },
  { tel: 'Singapore', code: 'SIA', iata: 'SQ', w: 2 },
  { tel: 'Emirates', code: 'UAE', iata: 'EK', w: 2 },
  { tel: 'Cathay', code: 'CPA', iata: 'CX', w: 2 },
  { tel: 'Qatari', code: 'QTR', iata: 'QR', w: 2 },
  { tel: 'Etihad', code: 'ETD', iata: 'EY', w: 1 },
  { tel: 'Speedbird', code: 'BAW', iata: 'BA', w: 1, say: 'speed bird' },
  { tel: 'United', code: 'UAL', iata: 'UA', w: 1 },
  { tel: 'American', code: 'AAL', iata: 'AA', w: 1 },
  { tel: 'Delta', code: 'DAL', iata: 'DL', w: 1 },
  { tel: 'Japan Air', code: 'JAL', iata: 'JL', w: 1 },
  { tel: 'All Nippon', code: 'ANA', iata: 'NH', w: 1 },
  { tel: 'Korean Air', code: 'KAL', iata: 'KE', w: 1 },
  { tel: 'Air China', code: 'CCA', iata: 'CA', w: 1 },
  { tel: 'China Southern', code: 'CSN', iata: 'CZ', w: 1 },
  { tel: 'Air India', code: 'AIC', iata: 'AI', w: 1 },
  { tel: 'Thai', code: 'THA', iata: 'TG', w: 1 },
  { tel: 'Malaysian', code: 'MAS', iata: 'MH', w: 1 },
  { tel: 'Indonesia', code: 'GIA', iata: 'GA', w: 1 },
  { tel: 'Pacific', code: 'FJI', iata: 'FJ', w: 1 },
  { tel: 'Virgin', code: 'VIR', iata: 'VS', w: 1 },
  { tel: 'Fedex', code: 'FDX', iata: 'FX', w: 1 },
  { tel: 'Giant', code: 'GTI', iata: '5Y', w: 1 },
];
for (const a of AIRLINES) {
  a.say = a.say || a.tel.toLowerCase();
  a.key = a.say.replace(/ /g, ''); // one token in the parser: "newzealand", "speedbird"
}

export const TYPES = [
  { t: 'A320', span: 36, len: 38 },
  { t: 'B738', span: 36, len: 40 },
  { t: 'A321', span: 36, len: 45 },
  { t: 'E190', span: 29, len: 36 },
  { t: 'DH8D', span: 28, len: 33 },
  { t: 'A332', span: 60, len: 59 },
  { t: 'B789', span: 60, len: 63 },
  { t: 'B752', span: 38, len: 47 },
];

export const DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'niner'];
export const LETTER_WORDS = { A: 'alpha', B: 'bravo', K: 'kilo', L: 'lima' };

const UNIT = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEEN = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TEN = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function pair(n) {
  // 10..99 as words
  if (n < 20) return TEEN[n - 10];
  return TEN[Math.floor(n / 10)] + (n % 10 ? ' ' + UNIT[n % 10] : '');
}

// Airline flight numbers the way crews say them: 614 "six fourteen", 1234 "twelve thirty four",
// 604 "six zero four", 600 "six hundred", 45 "forty five", 7 "seven".
export function groupNumber(num) {
  const s = String(num);
  const n = parseInt(s, 10);
  if (s.length === 1) return UNIT[n];
  if (s[0] === '0') return s.split('').map((d) => UNIT[+d]).join(' ');
  if (s.length === 2) return pair(n);
  if (s.length === 3) {
    const rest = n % 100;
    if (rest === 0) return `${UNIT[Math.floor(n / 100)]} hundred`;
    if (rest < 10) return `${UNIT[Math.floor(n / 100)]} zero ${UNIT[rest]}`;
    return `${UNIT[Math.floor(n / 100)]} ${pair(rest)}`;
  }
  if (s.length === 4) {
    const hi = Math.floor(n / 100);
    const lo = n % 100;
    if (n % 1000 === 0) return `${UNIT[n / 1000]} thousand`;
    if (lo === 0) return `${pair(hi)} hundred`;
    if (lo < 10) return `${pair(hi)} zero ${UNIT[lo]}`;
    return `${pair(hi)} ${pair(lo)}`;
  }
  return s.split('').map((d) => UNIT[+d]).join(' ');
}

const digits = (s) => s.split('').map((d) => DIGIT_WORDS[+d]).join(' ');

// Turn display text ("Qantas 614, holding point A5 runway 27") into what a pilot says.
// Callsigns are replaced first (by the radio) so their numbers come out grouped.
export function toSpeech(s) {
  return s
    .replace(/(\d+)\.(\d+)/g, (m, a, b) => `${digits(a)} decimal ${digits(b)}`)
    .replace(/\b([ABKL])(\d?)\b/g, (m, l, d) => LETTER_WORDS[l] + (d ? ' ' + DIGIT_WORDS[+d] : ''))
    .replace(/\bQNH\b/g, 'Q N H')
    .replace(/\d+/g, (m) => digits(m));
}
