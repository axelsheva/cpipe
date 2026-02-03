import chalk from 'chalk';

export interface Logger {
  info(message: string): void;
  error(message: string): void;
  warn(message: string): void;
  debug(message: string): void;
  success(message: string): void;
}

export function createLogger(verbose: boolean = false): Logger {
  return {
    info(message: string) {
      if (verbose) {
        console.error(chalk.blue('ℹ'), message);
      }
    },
    error(message: string) {
      console.error(chalk.red('✖'), message);
    },
    warn(message: string) {
      console.error(chalk.yellow('⚠'), message);
    },
    debug(message: string) {
      if (verbose) {
        console.error(chalk.gray('⋯'), message);
      }
    },
    success(message: string) {
      if (verbose) {
        console.error(chalk.green('✔'), message);
      }
    },
  };
}
