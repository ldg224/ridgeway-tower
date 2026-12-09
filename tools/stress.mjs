// Feed every controller phrase from the research catalogues through the parser and list the
// ones it can't make anything of (the pilot would say "say again").
import { readFileSync, readdirSync } from 'fs';
import { parse } from '../js/parser.js';

const CS = /\b(BIGJET 347|G-ABCD|G-CD|G-BJCD|American Fifty-Two|Cessna Three Four Golf|QFA\d+|Qantas \d+|VOZ\d+|JST\d+|\(callsign\)|\(CS\)|CS|\(Callsign\))\b/g;
const fill = (s) => s
  .replace(/"/g, '').replace(/[“”]/g, '')
  .replace(/\(callsign\)|\(Callsign\)|\bCS\b|BIGJET 347|G-ABCD|G-CD|G-BJCD/g, 'Qantas 614')
  .replace(/\((?:number|n|x|rwy|runway|RWY)\)/gi, '27').replace(/\bRWY\b/g, '27')
  .replace(/\((?:freq|frequency)\)/gi, '124.5').replace(/\((?:time)\)/gi, '35')
  .replace(/\((?:twy|taxiway|HP|point|location|position)\)/gi, 'A4').replace(/\bHP\b/g, 'A4')
  .replace(/\((?:type|traffic|description|aircraft)\)/gi, 'A320').replace(/\(alt(?:itude)?\)/gi, '3000')
  .replace(/\(dir(?:ection)?\)/gi, 'left').replace(/\(reason[^)]*\)/gi, 'due traffic').replace(/\([^)]*\)/g, '');
const out = [];
let total = 0;
for (const f of readdirSync('docs/research')) {
  for (const line of readFileSync(`docs/research/${f}`, 'utf8').split('\n')) {
    if (!line.startsWith('|') || line.startsWith('|---') || /Controller says/i.test(line)) continue;
    let cell = line.split('|')[1].trim();
    if (!cell || /^\(?pilot/i.test(cell) || /^—$/.test(cell)) continue;
    for (const part of cell.split(/ \/ /)) {
      const text = fill(part).trim();
      if (!text || /^[^a-z]*$/i.test(text)) continue;
      total++;
      const call = /qantas/i.test(text) ? text : `Qantas 614 ${text}`;
      const p = parse(call);
      if (!p.cmds.length) out.push(`${f.padEnd(14)} ${call}`);
    }
  }
}
console.log(out.join('\n'));
console.log(`\n${out.length} of ${total} not understood`);
