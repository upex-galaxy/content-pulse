#!/usr/bin/env bun
import { readdirSync, rmSync } from 'node:fs';

const DISPOSABLE = ['.next', 'node_modules/.cache', 'coverage', 'test-results', 'playwright-report', '.turbo', 'tmp', 'tsconfig.tsbuildinfo'];

for (const path of DISPOSABLE) {
  rmSync(path, { recursive: true, force: true });
}
for (const file of readdirSync('.')) {
  if (file.endsWith('.log') || file.endsWith('.tsbuildinfo')) {
    rmSync(file, { force: true });
  }
}
console.log(`clean: removed ${DISPOSABLE.join(', ')}, root *.log and *.tsbuildinfo`);
