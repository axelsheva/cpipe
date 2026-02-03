# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm install          # Install dependencies
npm run build        # Compile TypeScript to dist/
npm run dev          # Run from source with tsx
npm run test         # Run tests: tsx --test tests/*.test.ts
npm link             # Make cpipe available globally
```

## Architecture

cpipe is a CLI tool that chains Fabric patterns through Claude Code CLI for text processing pipelines.

### Data Flow

```
Input (stdin/file) → Pattern Loader → Claude Executor → [next pattern...] → Output (stdout/file)
```

### Key Modules

- `src/cli.ts` - Commander-based CLI, handles all flags and orchestrates execution
- `src/executor/claude.ts` - Spawns `claude` CLI with `--print` mode, passing pattern as system prompt
- `src/executor/pipeline.ts` - Runs sequential pattern chain, passes output of each step as input to next
- `src/pattern/loader.ts` - Reads patterns from `~/.config/fabric/patterns/{name}/system.md`
- `src/config.ts` - Environment-based config (FABRIC_PATTERNS_DIR, CPIPE_MODEL, CPIPE_CLAUDE_BIN)

### Claude CLI Integration

The tool invokes `claude` CLI in non-interactive mode:
```
claude --print --dangerously-skip-permissions --output-format text --model <model> --system-prompt <pattern> --tools ''
```
Input is piped to stdin, output captured from stdout.

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| FABRIC_PATTERNS_DIR | ~/.config/fabric/patterns | Pattern location |
| CPIPE_MODEL | sonnet | Default model (sonnet/opus/haiku) |
| CPIPE_CLAUDE_BIN | claude | Claude CLI binary path |
