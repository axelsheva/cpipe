import { homedir } from 'node:os';
import { join } from 'node:path';

export interface Config {
  patternsDir: string;
  defaultModel: string;
  claudeBinary: string;
}

export function getConfig(): Config {
  return {
    patternsDir: process.env.FABRIC_PATTERNS_DIR || join(homedir(), '.config', 'fabric', 'patterns'),
    defaultModel: process.env.CPIPE_MODEL || 'sonnet',
    claudeBinary: process.env.CPIPE_CLAUDE_BIN || 'claude',
  };
}
