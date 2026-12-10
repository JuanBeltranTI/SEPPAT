import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const expectedPages = ['index', 'nosotros', 'consultoria', 'educacion', 'arquitectura'];
const origin = 'https://seppat.invalid';
const allowedExtensions = new Set(['.html', '.css', '.js', '.json', '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.ico', '.woff', '.woff2', '.mp4', '.webm', '.pdf', '.txt']);
const legacyLinks = new Map([
  ['index.html', new Set(['/_webfiles/carousel.js'])],
  ['templates/footer.html', new Set(['/Sobre-nosotros', '/Consultoria', '/Educacion', '/Arquitectura'])],
]);
const errors = [];

for (const page of expectedPages) {
  if (!existsSync(`site/${page}.html`)) errors.push(`Falta site/${page}.html`);
}

for (const entry of readdirSync('site', { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory() && !entry.name.startsWith('.')) continue;
  const file = join(entry.parentPath, entry.name);
  const extension = extname(file).toLowerCase();
  if (!entry.isFile() || entry.name.startsWith('.') || !allowedExtensions.has(extension)) {
    errors.push(`Archivo inesperado en el directorio público: ${file}`);
    continue;
  }
  if (extension === '.js' && spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' }).status !== 0) {
    errors.push(`JavaScript inválido: ${file}`);
  }
  if (extension !== '.html') continue;

  const markup = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const page = file.replaceAll('\\', '/').replace(/^site\//, '');
  const base = page.startsWith('templates/') ? origin : `${origin}/${page}`;
  if (!/<[a-z][\s\S]*>/i.test(markup)) errors.push(`HTML vacío o inválido: ${file}`);
  for (const tag of markup.matchAll(/<[a-z][^>]*>/gi)) {
    for (const attr of tag[0].matchAll(/\s(?:href|src|poster|action)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
      const value = (attr[1] ?? attr[2] ?? attr[3]).trim();
      if (!value || value.startsWith('#') || value.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(value)) continue;
      const url = new URL(value, base);
      const path = decodeURIComponent(url.pathname);
      const target = `site${path}`;
      const candidates = [target, `${target}.html`, join(target, 'index.html')];
      if (candidates.some(candidate => existsSync(candidate) && statSync(candidate).isFile())) continue;
      if (legacyLinks.get(page)?.has(path)) {
        console.warn(`Referencia heredada pendiente en ${page}: ${path}`);
        continue;
      }
      errors.push(`Recurso local ausente en ${page}: ${value}`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Páginas, referencias locales y sintaxis JavaScript verificadas.');
}
