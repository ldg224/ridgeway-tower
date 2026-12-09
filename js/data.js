// Shared data: fictional airlines, aircraft types, and spoken-number helpers.

export const AIRLINES = [
  { tel: 'Falcon', code: 'FCN' },
  { tel: 'Summit', code: 'SMT' },
  { tel: 'Comet', code: 'CMT' },
  { tel: 'Harbor', code: 'HBR' },
  { tel: 'Orbit', code: 'ORB' },
  { tel: 'Cedar', code: 'CDR' },
];

export const TYPES = [
  { t: 'A320', span: 36, len: 38 },
  { t: 'B738', span: 36, len: 40 },
  { t: 'A321', span: 36, len: 45 },
  { t: 'E190', span: 29, len: 36 },
  { t: 'CRJ9', span: 25, len: 36 },
  { t: 'B752', span: 38, len: 47 },
];

export const DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'niner'];
export const LETTER_WORDS = { A: 'alpha', B: 'bravo', K: 'kilo', L: 'lima' };

const digits = (s) => s.split('').map((d) => DIGIT_WORDS[+d]).join(' ');

// Turn display text ("Falcon 123, holding point A5 runway 27") into what a pilot says
// ("Falcon one two three, holding point alpha five runway two seven").
export function toSpeech(s) {
  return s
    .replace(/(\d+)\.(\d+)/g, (m, a, b) => `${digits(a)} decimal ${digits(b)}`)
    .replace(/\b([ABKL])(\d?)\b/g, (m, l, d) => LETTER_WORDS[l] + (d ? ' ' + DIGIT_WORDS[+d] : ''))
    .replace(/\d+/g, (m) => digits(m));
}
