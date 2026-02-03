import { readFile, readdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { getConfig } from '../config.js';
import type { Pattern, PatternInfo } from './types.js';

export async function loadPattern(name: string): Promise<Pattern> {
  const config = getConfig();
  const patternPath = join(config.patternsDir, name, 'system.md');

  try {
    const content = await readFile(patternPath, 'utf-8');
    return {
      name,
      content,
      path: patternPath,
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`Pattern "${name}" not found at ${patternPath}`);
    }
    throw error;
  }
}

export async function listPatterns(): Promise<PatternInfo[]> {
  const config = getConfig();

  try {
    const entries = await readdir(config.patternsDir, { withFileTypes: true });
    const patterns: PatternInfo[] = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const systemPath = join(config.patternsDir, entry.name, 'system.md');
        let exists = false;

        try {
          await access(systemPath);
          exists = true;
        } catch {
          exists = false;
        }

        if (exists) {
          patterns.push({
            name: entry.name,
            path: systemPath,
            exists: true,
          });
        }
      }
    }

    return patterns.sort((a, b) => a.name.localeCompare(b.name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`Patterns directory not found: ${config.patternsDir}`);
    }
    throw error;
  }
}

export async function patternExists(name: string): Promise<boolean> {
  const config = getConfig();
  const patternPath = join(config.patternsDir, name, 'system.md');

  try {
    await access(patternPath);
    return true;
  } catch {
    return false;
  }
}
