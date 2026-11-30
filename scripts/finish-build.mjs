import { copyFile, rm, writeFile } from 'node:fs/promises';

// Only browsers/bundlers should handle a CSS import; keep Node's ESM/CJS entries loadable.
await writeFile('dist/index.browser.js', "import './index.css';\nexport * from './index.js';\n");
await copyFile('dist/.types/CountAnimate.client.d.ts', 'dist/index.d.ts');
await copyFile('dist/index.d.ts', 'dist/index.d.cts');
await rm('dist/.types', { recursive: true });
