import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import sqlite from '@prisma/orm-sqlite/runtime';
import { contractFromJson } from '@prisma/orm-sqlite/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

const dbPath = process.env['DATABASE_URL'] ?? './dev.db';

if (dbPath.startsWith('/tmp/') && !fs.existsSync(/*turbopackIgnore: true*/ dbPath)) {
  const templatePath = path.join(process.cwd(), 'src', 'prisma', 'template.db');
  if (fs.existsSync(/*turbopackIgnore: true*/ templatePath)) {
    fs.copyFileSync(/*turbopackIgnore: true*/ templatePath, dbPath);
  }
}

export const contract = contractFromJson<Contract>(contractJson);

export const db = sqlite({
  contract,
  path: dbPath,
});