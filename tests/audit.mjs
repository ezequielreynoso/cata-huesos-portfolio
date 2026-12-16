// Keep the full npm report visible. Only the exact moderate chain reviewed in 6.4 is tolerated.
import { spawnSync } from 'node:child_process';

const result = spawnSync(process.execPath, [process.env.npm_execpath, 'audit', '--json'], { encoding: 'utf8' });
if (result.error) throw result.error;
console.log(result.stdout);
if (result.stderr) console.error(result.stderr);
const report = JSON.parse(result.stdout);
if (report.error || !report.vulnerabilities || ![0, 1].includes(result.status)) throw Error('npm audit falló');

const known = new Map([
  ['astro', ['svgo']], ['svgo', ['css-select', 'css-what']], ['css-select', ['css-what']],
  ['css-what', ['GHSA-4x64-245j-54h4', 'GHSA-2xp8-p559-r942', 'GHSA-9j36-46c5-8qff']],
]);
for (const [name, alert] of Object.entries(report.vulnerabilities)) {
  const expected = known.get(name);
  const reviewed = expected && alert.severity === 'moderate' && alert.via.length &&
    alert.via.every(item => typeof item === 'string' ? expected.includes(item)
      : item.severity === 'moderate' && expected.includes(item.url.split('/').at(-1)));
  if (!reviewed) {
    console.error('Revisar nueva alerta o cambio de gravedad en', name);
    process.exitCode = 1;
  } else console.warn('Alerta moderada documentada en 6.4:', name);
}
