// Builds the Netlify site folder for the Lantern Hollow worksheets.
// Only learner files go in site/. The answer key (answers.html, answers.pdf) is left out on purpose,
// because anyone with the site's address can open every file on it.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'site');
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
cpSync(join(here, 'worksheets.html'), join(out, 'index.html'));
cpSync(join(here, 'worksheets.pdf'), join(out, 'worksheets.pdf'));
console.log('Built site/: index.html (the worksheets) and worksheets.pdf');
