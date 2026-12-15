import fs from 'node:fs';
import path from 'node:path';

if (process.env.CONTEXT !== 'production') {
  throw new Error('El índice solo se genera en el contexto de producción de Netlify.');
}
const origin = 'https://antenistacentro.com';
const groups = JSON.parse(fs.readFileSync(new URL('../content/indice-revisado.json', import.meta.url), 'utf8'));
const labels = ['general', 'madrid', 'toledo', 'guadalajara'];
const routes = new Set();
const dist = 'dist';
for (const label of labels) {
  if (!Array.isArray(groups[label]) || !groups[label].length) throw new Error('Grupo vacío: ' + label);
  for (const route of groups[label]) {
    if (!/^\/(?:[a-z0-9-]+\/)*$/.test(route) || routes.has(route) || route === '/privacidad/' ||
        (label !== 'general' && !route.startsWith('/zonas/' + label + '/')) ||
        (label === 'general' && /^\/zonas\/[^/]+\/[^/]+\/$/.test(route))) {
      throw new Error('Ruta inválida, repetida o en el grupo incorrecto: ' + route);
    }
    routes.add(route);
  }
}
function* htmlFiles(dir) {
  for (const ent of fs.readdirSync(dir, {withFileTypes:true})) {
    const file = path.join(dir, ent.name);
    if (ent.isDirectory()) yield* htmlFiles(file);
    else if (ent.isFile() && ent.name === 'index.html') yield file;
  }
}
const meta = '<meta name="robots" content="noindex,nofollow">';
const seen = new Set();
const changes = [];
for (const file of htmlFiles(dist)) {
  const relative = path.relative(dist, file).split(path.sep).join('/');
  const route = '/' + relative.slice(0, -'index.html'.length);
  const html = fs.readFileSync(file, 'utf8');
  if (html.split(meta).length !== 2 || /rel=["']canonical["']/i.test(html)) {
    throw new Error('La plantilla ha cambiado: ' + route);
  }
  if (routes.has(route)) {
    seen.add(route);
    changes.push([file, html.replace(meta, '<meta name="robots" content="index,follow"><link rel="canonical" href="' + origin + route + '">')]);
  } else {
    changes.push([file, html.replace(meta, '<meta name="robots" content="noindex,follow">')]);
  }
}
if (seen.size !== routes.size) throw new Error('Fichas no generadas: ' + [...routes].filter(r => !seen.has(r)).join(', '));
for (const [file, html] of changes) fs.writeFileSync(file, html);
const ns = ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
const xml = (tag, body) => '<?xml version="1.0" encoding="UTF-8"?>\n<' + tag + ns + '>\n' + body.join('\n') + '\n</' + tag + '>\n';
const loc = (tag, route) => '  <' + tag + '><loc>' + origin + route + '</loc></' + tag + '>';
const name = label => '/sitemap-' + label + '.xml';
for (const label of labels) fs.writeFileSync(path.join(dist, name(label)), xml('urlset', groups[label].map(r => loc('url', r))));
fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml('sitemapindex', labels.map(label => loc('sitemap', name(label)))));
fs.writeFileSync(path.join(dist, 'robots.txt'), 'User-agent: *\nDisallow:\nSitemap: ' + origin + '/sitemap.xml\n');
const aliases = path.join(dist, '_redirects');
const aliasRule = 'https://antenistacentro.netlify.app/* ' + origin + '/:splat 301!';
const existingAliases = fs.existsSync(aliases) ? fs.readFileSync(aliases,'utf8') : '';
const aliasLines = existingAliases.split(/\r?\n/).map(line=>line.trim()).filter(line=>line.split(/\s+/)[0]===aliasRule.split(' ')[0]);
if (aliasLines.some(line=>line!==aliasRule)) throw new Error('La redirección del dominio antiguo no coincide.');
if (!aliasLines.length) fs.writeFileSync(aliases, existingAliases.trimEnd()+(existingAliases.trim()?'\n':'')+aliasRule+'\n');
console.log('Índice de producción: ' + seen.size + ' URLs; fuera del índice: ' + (changes.length - seen.size));
