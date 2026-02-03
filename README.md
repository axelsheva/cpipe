# cpipe

CLI utility for pipeline text processing through Claude Code using Fabric patterns.

## Features

- Applies [Fabric patterns](https://github.com/danielmiessler/fabric) to text
- Supports pattern chaining (pipeline)
- Works through `claude` CLI — no separate API key required
- Unix-friendly: stdin/stdout, pipes

## Installation

```bash
cd cpipe
npm install
npm run build
npm link
```

## Usage

### Single pattern

```bash
# Via pipe
cat article.txt | cpipe summarize

# Via stdin
cpipe summarize < article.txt

# Via -i flag
cpipe summarize -i article.txt
```

### Pipeline (pattern chaining)

```bash
# Two patterns in one process
cat transcript.txt | cpipe -p analyze_meeting_extract,analyze_meeting_normalize

# Three patterns
cpipe -p summarize,extract_ideas,improve_writing < draft.txt
```

### Unix pipes

```bash
# Each pattern in a separate process
cat text.txt | cpipe summarize | cpipe extract_wisdom

# Combining with other utilities
curl -s https://example.com/article | cpipe summarize | tee summary.txt
```

### Model selection

```bash
# Default — sonnet
cpipe summarize < text.txt

# Faster — haiku
cpipe summarize -m haiku < text.txt

# More powerful — opus
cpipe summarize -m opus < text.txt
```

### Save to file

```bash
# Via stdout
cpipe summarize < input.txt > output.txt

# Via -o flag
cpipe summarize -i input.txt -o output.txt
```

## Utilities

```bash
# List all patterns
cpipe -l
cpipe --list

# Show pattern content
cpipe -s summarize
cpipe --show extract_wisdom

# Dry run — show plan without execution
cpipe --dry-run -p summarize,extract_ideas < text.txt
```

## Flags

| Flag | Description |
|------|-------------|
| `-p, --pipeline <p1,p2,...>` | Comma-separated pattern chain |
| `-m, --model <model>` | Model: `sonnet` (default), `opus`, `haiku` |
| `-i, --input <file>` | Input file (instead of stdin) |
| `-o, --output <file>` | Output file (instead of stdout) |
| `-l, --list` | List available patterns |
| `-s, --show <pattern>` | Show pattern content |
| `-v, --verbose` | Verbose output |
| `--dry-run` | Show plan without execution |
| `-h, --help` | Help |
| `-V, --version` | Version |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `FABRIC_PATTERNS_DIR` | Path to patterns | `~/.config/fabric/patterns` |
| `CPIPE_MODEL` | Default model | `sonnet` |
| `CPIPE_CLAUDE_BIN` | Path to claude CLI | `claude` |

## Examples

### Meeting analysis

```bash
# Quick analysis
cpipe analyze_meeting_quick < meeting.txt

# Two-pass analysis (for complex meetings)
cpipe -p analyze_meeting_extract,analyze_meeting_normalize < meeting.txt

# With JSON for Jira/Linear import
cpipe analyze_meeting_tasks < meeting.txt
```

### Working with text

```bash
# Article summary
curl -s https://example.com/article.html | cpipe summarize

# Extract ideas and improve text
cpipe -p extract_ideas,improve_writing < draft.txt

# Claims analysis
cpipe analyze_claims < news_article.txt
```

### Working with code

```bash
# Explain code
cpipe explain_code < script.py

# Code review
cpipe review_code < pull_request.diff
```

## Requirements

- Node.js >= 18
- [Claude Code CLI](https://claude.ai/claude-code) installed and authorized
- Fabric patterns in `~/.config/fabric/patterns/`

## License

MIT
