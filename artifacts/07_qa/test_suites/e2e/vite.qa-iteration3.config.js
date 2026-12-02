// P07.1 (iteration 3) — Vite configuration of the QA browser suite for iteration 3: the project's client
// configuration plus an alias that replaces '@huggingface/transformers' with fake-transformers.js.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vite';
import base from '../../../../client/vite.config.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..', '..');

export default mergeConfig(base, defineConfig({
  resolve: { alias: { '@huggingface/transformers': join(here, 'fake-transformers.js') } },
  server: { fs: { allow: [root] } },
}));
