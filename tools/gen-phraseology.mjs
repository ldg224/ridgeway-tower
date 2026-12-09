// Writes docs/PHRASEOLOGY.md from js/phraseology.js: node tools/gen-phraseology.mjs
import { writeFileSync } from 'node:fs';
import { PHRASEOLOGY } from '../js/phraseology.js';

const esc = (s) => s.replace(/\|/g, '\\|');
const all = PHRASEOLOGY.flatMap((s) => s.items);
const live = all.filter((i) => i.live === true).length;
const heard = all.filter((i) => i.live === 'heard').length;
const status = (it) => (it.live === true ? 'Yes' : it.live === 'heard' ? 'Understood' : 'Planned');
let md = `# Ridgeway Tower phraseology

${all.length} calls: ${live} the game acts on, ${heard} more the pilots understand and answer correctly (the sim doesn't model them yet), and the rest planned. Start every call with the callsign; numbers can be digits or words.

Wording follows ICAO Doc 4444 and Annex 10, UK CAP 413 (Ed 24), FAA JO 7110.65 and the Australian AIP / CASA radiotelephony manual; the Source column says which. The full research notes, with paragraph references, are in [docs/research](research/).

**Understood** means the pilot answers the way a real crew would ("holding", "wilco", a readback or "roger") instead of asking you to say again. Anything that is plainly ATC is handled that way, not only the calls listed here.

This file is generated from \`js/phraseology.js\` (the same list as the in-game Phraseology page).
`;
for (const sec of PHRASEOLOGY) {
  md += `\n## ${sec.section}\n\n${sec.note ? sec.note + '\n\n' : ''}| You say | Meaning | Source | In game |\n|---|---|---|---|\n`;
  for (const it of sec.items) md += `| \`${esc(it.say)}\` | ${esc(it.means)} | ${it.src || ''} | ${status(it)} |\n`;
}
writeFileSync(new URL('../docs/PHRASEOLOGY.md', import.meta.url), md);
console.log(`docs/PHRASEOLOGY.md: ${live} live, ${heard} understood, ${all.length} total`);
