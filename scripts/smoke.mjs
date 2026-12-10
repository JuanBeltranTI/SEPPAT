import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const base = new URL(process.argv[2]);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'javascript' };
const files = readdirSync('site', { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && Object.hasOwn(types, extname(entry.name)));

for (const entry of files) {
  const file = join(entry.parentPath, entry.name);
  const path = file.replaceAll('\\', '/').replace(/^site\//, '').replace(/^index\.html$/, '');
  const url = new URL(path, base);
  const expected = readFileSync(file);
  let passed = false;
  for (let attempt = 0; attempt < 5 && !passed; attempt++) {
    try {
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
      const contentType = response.headers.get('content-type') ?? '';
      const body = Buffer.from(await response.arrayBuffer());
      passed = response.ok && contentType.includes(types[extname(file)]) && body.equals(expected);
    } catch (error) {
      console.warn(`${url}: ${error.message}`);
    }
    if (!passed && attempt < 4) await new Promise(resolve => setTimeout(resolve, 3000));
  }
  if (!passed) {
    console.error(`El contenido publicado no coincide con ${file}: ${url}`);
    process.exitCode = 1;
  }
}

if (!process.exitCode) console.log(`${files.length} archivos verificados en ${base.origin}`);
