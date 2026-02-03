import { Command } from 'commander';
import chalk from 'chalk';
import { writeFile } from 'node:fs/promises';
import { loadPattern, listPatterns } from './pattern/loader.js';
import { runPipeline, formatDryRun } from './executor/pipeline.js';
import { readInput } from './utils/stdin.js';
import { createLogger } from './utils/logger.js';
import { getConfig } from './config.js';

export interface CliOptions {
  pipeline?: string;
  model?: string;
  list?: boolean;
  show?: string;
  input?: string;
  output?: string;
  verbose?: boolean;
  dryRun?: boolean;
}

export function createCli(): Command {
  const program = new Command();

  program
    .name('cpipe')
    .description('CLI utility for pipeline processing through Claude Code with Fabric patterns')
    .version('1.0.0')
    .argument('[pattern]', 'Pattern to apply (or first pattern in pipeline)')
    .option('-p, --pipeline <patterns>', 'Comma-separated list of patterns to chain')
    .option('-m, --model <model>', 'Model to use (sonnet/opus/haiku)', 'sonnet')
    .option('-l, --list', 'List available patterns')
    .option('-s, --show <pattern>', 'Show pattern content')
    .option('-i, --input <file>', 'Input file (instead of stdin)')
    .option('-o, --output <file>', 'Output file (instead of stdout)')
    .option('-v, --verbose', 'Verbose output')
    .option('--dry-run', 'Show what would be executed without running')
    .action(async (pattern: string | undefined, options: CliOptions) => {
      const logger = createLogger(options.verbose);

      try {
        // Handle --list
        if (options.list) {
          await handleList();
          return;
        }

        // Handle --show
        if (options.show) {
          await handleShow(options.show);
          return;
        }

        // Determine patterns to run
        const patterns = getPatterns(pattern, options.pipeline);

        if (patterns.length === 0) {
          program.help();
          return;
        }

        // Read input
        const input = await readInput(options.input);

        if (!input.trim()) {
          logger.error('No input provided. Pipe text or use -i <file>');
          process.exit(1);
        }

        // Handle --dry-run
        if (options.dryRun) {
          console.log(formatDryRun(patterns, input));
          return;
        }

        // Run pipeline
        logger.info(`Running pipeline: ${patterns.join(' → ')}`);

        const result = await runPipeline({
          patterns,
          input,
          model: options.model,
          verbose: options.verbose,
          logger,
        });

        if (!result.success) {
          const lastStep = result.steps[result.steps.length - 1];
          logger.error(`Pipeline failed at ${lastStep?.pattern}: ${lastStep?.error}`);
          process.exit(1);
        }

        // Output result
        if (options.output) {
          await writeFile(options.output, result.output);
          logger.success(`Output written to ${options.output}`);
        } else {
          console.log(result.output);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        logger.error(message);
        process.exit(1);
      }
    });

  return program;
}

function getPatterns(pattern: string | undefined, pipeline: string | undefined): string[] {
  if (pipeline) {
    return pipeline.split(',').map((p) => p.trim()).filter(Boolean);
  }

  if (pattern) {
    return [pattern];
  }

  return [];
}

async function handleList(): Promise<void> {
  const patterns = await listPatterns();
  const config = getConfig();

  console.log(chalk.bold(`Available patterns (${patterns.length}):`));
  console.log(chalk.gray(`Location: ${config.patternsDir}`));
  console.log();

  for (const p of patterns) {
    console.log(`  ${p.name}`);
  }
}

async function handleShow(name: string): Promise<void> {
  const pattern = await loadPattern(name);

  console.log(chalk.bold(`Pattern: ${pattern.name}`));
  console.log(chalk.gray(`Path: ${pattern.path}`));
  console.log();
  console.log(pattern.content);
}
