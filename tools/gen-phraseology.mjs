// Writes docs/PHRASEOLOGY.md from js/phraseology.js: node tools/gen-phraseology.mjs
import { writeFileSync } from 'node:fs';
import { PHRASEOLOGY } from '../js/phraseology.js';

const esc = (s) => s.replace(/\|/g, '\\|');
const live = PHRASEOLOGY.flatMap((s) => s.items).filter((i) => i.live).length;
const total = PHRASEOLOGY.flatMap((s) => s.items).length;
let md = `# Ridgeway Tower phraseology\n\nEvery call the game understands (${live} of ${total} below), plus what's planned. Mostly ICAO / UK CAP 413 wording. Start every call with the callsign; numbers can be digits or words.\n\nThis file is generated from \`js/phraseology.js\` (the same list as the in-game Phraseology page).\n`;
for (const sec of PHRASEOLOGY) {
  md += `\n## ${sec.section}\n\n${sec.note ? sec.note + '\n\n' : ''}| You say | Meaning | In game |\n|---|---|---|\n`;
  for (const it of sec.items) md += `| \`${esc(it.say)}\` | ${esc(it.means)} | ${it.live ? 'Yes' : 'Planned'} |\n`;
}
writeFileSync(new URL('../docs/PHRASEOLOGY.md', import.meta.url), md);
console.log(`docs/PHRASEOLOGY.md: ${live}/${total} live`);
