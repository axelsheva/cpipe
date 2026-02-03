import { spawn } from 'node:child_process';
import { getConfig } from '../config.js';
import type { Logger } from '../utils/logger.js';

export interface ExecuteOptions {
  systemPrompt: string;
  input: string;
  model?: string;
  logger?: Logger;
}

export interface ExecuteResult {
  output: string;
  success: boolean;
  error?: string;
}

export async function executeWithClaude(options: ExecuteOptions): Promise<ExecuteResult> {
  const config = getConfig();
  const model = options.model || config.defaultModel;

  const args = [
    '--print',
    '--dangerously-skip-permissions',
    '--output-format', 'text',
    '--model', model,
    '--system-prompt', options.systemPrompt,
    '--tools', '',
  ];

  options.logger?.debug(`Executing: ${config.claudeBinary} ${args.join(' ').substring(0, 100)}...`);

  return new Promise((resolve) => {
    const proc = spawn(config.claudeBinary, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env },
    });

    let stdout = '';
    let stderr = '';

    // Write input to stdin and close it
    proc.stdin.write(options.input);
    proc.stdin.end();

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve({
          output: stdout.trim(),
          success: true,
        });
      } else {
        resolve({
          output: stdout.trim(),
          success: false,
          error: stderr || `Process exited with code ${code}`,
        });
      }
    });

    proc.on('error', (error) => {
      resolve({
        output: '',
        success: false,
        error: `Failed to spawn claude: ${error.message}`,
      });
    });
  });
}
