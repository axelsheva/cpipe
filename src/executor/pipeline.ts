import ora from 'ora';
import { loadPattern } from '../pattern/loader.js';
import { executeWithClaude } from './claude.js';
import type { Logger } from '../utils/logger.js';

export interface PipelineOptions {
  patterns: string[];
  input: string;
  model?: string;
  verbose?: boolean;
  logger?: Logger;
}

export interface PipelineResult {
  output: string;
  success: boolean;
  steps: StepResult[];
}

export interface StepResult {
  pattern: string;
  success: boolean;
  output: string;
  error?: string;
}

export async function runPipeline(options: PipelineOptions): Promise<PipelineResult> {
  const { patterns, model, logger } = options;
  let currentInput = options.input;
  const steps: StepResult[] = [];

  for (let i = 0; i < patterns.length; i++) {
    const patternName = patterns[i];
    const stepLabel = patterns.length > 1
      ? `[${i + 1}/${patterns.length}] ${patternName}`
      : patternName;

    const spinner = ora({
      text: `Processing with ${stepLabel}...`,
      stream: process.stderr,
    }).start();

    try {
      const pattern = await loadPattern(patternName);
      logger?.debug(`Loaded pattern: ${pattern.path}`);

      const result = await executeWithClaude({
        systemPrompt: pattern.content,
        input: currentInput,
        model,
        logger,
      });

      if (!result.success) {
        spinner.fail(`Failed: ${stepLabel}`);
        steps.push({
          pattern: patternName,
          success: false,
          output: result.output,
          error: result.error,
        });

        return {
          output: result.output,
          success: false,
          steps,
        };
      }

      spinner.succeed(`Completed: ${stepLabel}`);
      steps.push({
        pattern: patternName,
        success: true,
        output: result.output,
      });

      currentInput = result.output;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      spinner.fail(`Failed: ${stepLabel}`);
      steps.push({
        pattern: patternName,
        success: false,
        output: '',
        error: errorMessage,
      });

      return {
        output: '',
        success: false,
        steps,
      };
    }
  }

  return {
    output: currentInput,
    success: true,
    steps,
  };
}

export function formatDryRun(patterns: string[], input: string): string {
  const lines: string[] = [
    'Dry run - would execute:',
    '',
    `Input: ${input.length} characters`,
    '',
    'Pipeline:',
  ];

  for (let i = 0; i < patterns.length; i++) {
    const arrow = i === 0 ? '→' : '↓';
    lines.push(`  ${arrow} [${i + 1}] ${patterns[i]}`);
  }

  lines.push('');
  lines.push('→ Output to stdout');

  return lines.join('\n');
}
