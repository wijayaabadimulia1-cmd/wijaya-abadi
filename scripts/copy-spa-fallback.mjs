import { copyFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const outputDirectory = fileURLToPath(new URL('../dist/', import.meta.url));
const notFoundPage = path.join(outputDirectory, '404.html');

if (!existsSync(notFoundPage)) {
  copyFileSync(path.join(outputDirectory, 'index.html'), notFoundPage);
}
