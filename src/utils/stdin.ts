import { readFile } from 'node:fs/promises';

export async function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';

    if (process.stdin.isTTY) {
      resolve('');
      return;
    }

    process.stdin.setEncoding('utf-8');

    process.stdin.on('data', (chunk) => {
      data += chunk;
    });

    process.stdin.on('end', () => {
      resolve(data);
    });

    process.stdin.on('error', (error) => {
      reject(error);
    });
  });
}

export async function readInput(filePath?: string): Promise<string> {
  if (filePath) {
    return readFile(filePath, 'utf-8');
  }
  return readStdin();
}
