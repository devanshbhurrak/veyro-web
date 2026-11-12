import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SPEC_PATH = resolve(import.meta.dirname, '../../backend/api/openapi.yaml');

function main() {
  try {
    readFileSync(SPEC_PATH, 'utf8');
  } catch {
    // No backend OpenAPI spec found; generated client is skipped.
  }
}

main();
