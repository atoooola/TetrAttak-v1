# Scripts Directory

This directory contains utility scripts for the Tetris-GPT project.

## 📝 extract-conversation-transcript.js

Extracts Claude Code conversation transcripts from internal storage and converts them to readable Markdown format.

### Features

- **Detailed Mode**: Full transcripts with timestamps, tool usage, and technical details
- **Clean Mode**: Readable conversation flow without technical metadata
- **Auto-detection**: Automatically finds your current project's conversations
- **Date filtering**: Extract conversations from last N days
- **Multiple formats**: Supports both technical and clean output formats

### Usage

#### Basic Usage
```bash
# Extract last 2 days of conversations (detailed format)
node scripts/extract-conversation-transcript.js

# Extract clean conversation format
node scripts/extract-conversation-transcript.js --clean

# Extract last 7 days
node scripts/extract-conversation-transcript.js --days 7

# Extract clean format for last 3 days
node scripts/extract-conversation-transcript.js --clean --days 3
```

#### Advanced Usage
```bash
# Specify project name if auto-detection fails
node scripts/extract-conversation-transcript.js --project "Tetris-Gpt"

# Show help
node scripts/extract-conversation-transcript.js --help
```

### Output Files

**Detailed Format:**
- `YYYYMMDD Claude conversation - Part X.md` - Full transcripts with metadata
- Includes timestamps, tool usage, command details
- Useful for debugging and technical reference

**Clean Format:**
- `YYYYMMDD-DD Claude Conversation - Clean.md` - Readable conversation
- Only actual dialogue between you and Claude
- Perfect for reviewing conversation flow

### Claude Command

This script is also available as a Claude Code command:

```
/conversation-transcript
/conversation-transcript clean
/conversation-transcript days=7
/conversation-transcript clean days=3
```

### Requirements

- Node.js (built into Claude Code)
- Access to `~/.claude/projects/` directory
- At least one Claude Code conversation in the specified time range

### Technical Details

The script:
1. Locates your Claude Code project directory
2. Finds recent `.jsonl` conversation files
3. Parses the JSON Lines format used by Claude Code
4. Extracts user messages and Claude responses
5. Formats as readable Markdown with proper structure
6. Handles large messages with truncation
7. Provides both detailed and clean output options

### Troubleshooting

**"No conversations found"**
- Check if you're in the correct project directory
- Increase the `--days` parameter
- Verify conversations exist in `~/.claude/projects/YOUR_PROJECT/`

**"No Claude project found"**
- Use `--project` to specify the project name
- Check if `~/.claude/projects/` directory exists
- Ensure Claude Code has been used in this directory

**Permission errors**
- Ensure read access to `~/.claude/` directory
- Check file permissions on conversation files

### Examples

```bash
# Quick extraction for review
node scripts/extract-conversation-transcript.js --clean

# Full technical transcript for debugging
node scripts/extract-conversation-transcript.js --days 1

# Weekly conversation archive
node scripts/extract-conversation-transcript.js --days 7 --clean
```

The script automatically handles:
- Project detection based on current directory
- Date-based filtering of conversations
- JSON Lines parsing and error handling
- Markdown formatting and structure
- File naming with proper date formats