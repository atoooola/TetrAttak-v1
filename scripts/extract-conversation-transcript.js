#!/usr/bin/env node

/**
 * Claude Code Conversation Transcript Extractor
 * 
 * This script extracts and converts Claude Code conversation transcripts from
 * the internal .jsonl format to readable Markdown files.
 * 
 * Usage:
 *   node extract-conversation-transcript.js [options]
 * 
 * Options:
 *   --clean        Generate clean version without technical metadata
 *   --days <n>     Extract conversations from last N days (default: 2)
 *   --project <p>  Specify project directory name
 *   --help         Show this help message
 */

const fs = require('fs');
const path = require('path');

// Configuration
const DEFAULT_DAYS = 2;
const CLAUDE_DIR = path.join(process.env.HOME || process.env.USERPROFILE, '.claude');
const PROJECTS_DIR = path.join(CLAUDE_DIR, 'projects');

function showHelp() {
  console.log(`
Claude Code Conversation Transcript Extractor
===========================================

Extracts Claude Code conversation transcripts from internal storage
and converts them to readable Markdown format.

Usage:
  node extract-conversation-transcript.js [options]

Options:
  --clean          Generate clean version without technical metadata
  --days <n>       Extract conversations from last N days (default: 2)
  --project <name> Specify project directory name (auto-detect if not provided)
  --help           Show this help message

Examples:
  node extract-conversation-transcript.js
  node extract-conversation-transcript.js --clean
  node extract-conversation-transcript.js --days 7 --clean
  node extract-conversation-transcript.js --project "My-Project"

Output:
  - Detailed: YYYYMMDD Claude conversation - Part X.md
  - Clean: YYYYMMDD-DD Claude Conversation - Clean.md
`);
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    clean: false,
    days: DEFAULT_DAYS,
    project: null,
    help: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--clean':
        options.clean = true;
        break;
      case '--days':
        if (i + 1 < args.length) {
          options.days = parseInt(args[i + 1]);
          i++;
        }
        break;
      case '--project':
        if (i + 1 < args.length) {
          options.project = args[i + 1];
          i++;
        }
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
    }
  }
  
  return options;
}

function findProjectDir(projectName = null) {
  if (!fs.existsSync(PROJECTS_DIR)) {
    throw new Error(`Claude projects directory not found: ${PROJECTS_DIR}`);
  }
  
  const projects = fs.readdirSync(PROJECTS_DIR);
  
  if (projectName) {
    const matchingProject = projects.find(p => p.includes(projectName));
    if (!matchingProject) {
      throw new Error(`Project not found: ${projectName}`);
    }
    return path.join(PROJECTS_DIR, matchingProject);
  }
  
  // Auto-detect current project based on current working directory
  const cwd = process.cwd();
  const currentDirName = path.basename(cwd);
  
  const matchingProject = projects.find(p => 
    p.includes(currentDirName.replace(/[^a-zA-Z0-9]/g, '-'))
  );
  
  if (matchingProject) {
    return path.join(PROJECTS_DIR, matchingProject);
  }
  
  // Fallback to most recent project
  const projectDirs = projects
    .map(p => path.join(PROJECTS_DIR, p))
    .filter(p => fs.statSync(p).isDirectory());
  
  if (projectDirs.length === 0) {
    throw new Error('No projects found');
  }
  
  // Sort by modification time, most recent first
  projectDirs.sort((a, b) => 
    fs.statSync(b).mtime.getTime() - fs.statSync(a).mtime.getTime()
  );
  
  return projectDirs[0];
}

function getRecentConversations(projectDir, days) {
  const files = fs.readdirSync(projectDir)
    .filter(f => f.endsWith('.jsonl'))
    .map(f => ({
      name: f,
      path: path.join(projectDir, f),
      mtime: fs.statSync(path.join(projectDir, f)).mtime
    }));
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return files
    .filter(f => f.mtime >= cutoffDate)
    .sort((a, b) => a.mtime.getTime() - b.mtime.getTime());
}

function parseJsonLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.trim().split('\n');
  return lines.map(line => JSON.parse(line));
}

function formatToolUse(toolUse) {
  const { name, input } = toolUse;
  let formatted = `**🔧 Tool: ${name}**\n`;
  
  if (input.description) {
    formatted += `*${input.description}*\n\n`;
  }
  
  if (input.command) {
    formatted += `\`\`\`bash\n${input.command}\n\`\`\`\n\n`;
  }
  
  if (input.file_path) {
    formatted += `📁 **File:** \`${input.file_path}\`\n\n`;
  }
  
  if (input.pattern) {
    formatted += `🔍 **Pattern:** \`${input.pattern}\`\n\n`;
  }
  
  if (input.content && input.content.length < 2000) {
    formatted += `**Content:**\n\`\`\`\n${input.content}\n\`\`\`\n\n`;
  } else if (input.content) {
    formatted += `**Content:** [${input.content.length} characters - truncated]\n\n`;
  }
  
  return formatted;
}

function formatToolResult(entry) {
  let result = `**📋 Tool Result**\n`;
  result += `**Status:** ${entry.is_error ? '❌ Error' : '✅ Success'}\n\n`;
  
  let content = '';
  if (entry.toolUseResult) {
    if (entry.toolUseResult.stdout) content += entry.toolUseResult.stdout;
    if (entry.toolUseResult.stderr) content += entry.toolUseResult.stderr;
  } else if (entry.content) {
    content = typeof entry.content === 'string' ? entry.content : JSON.stringify(entry.content, null, 2);
  }
  
  if (content) {
    if (content.length > 3000) {
      content = content.substring(0, 3000) + '...\n[Output truncated - ' + content.length + ' total characters]';
    }
    result += `\`\`\`\n${content}\n\`\`\`\n\n`;
  }
  
  return result;
}

function extractUserMessage(entry) {
  if (!entry.message || !entry.message.content) return null;
  
  let userText = '';
  
  if (Array.isArray(entry.message.content)) {
    for (const content of entry.message.content) {
      if (content.type === 'text') {
        userText += content.text;
      } else if (content.type === 'tool_result') {
        userText += `[Tool Result: ${content.content}]`;
      } else if (typeof content === 'string') {
        userText += content;
      }
    }
  } else if (typeof entry.message.content === 'string') {
    userText = entry.message.content;
  }
  
  return userText || null;
}

function extractAssistantMessage(entry) {
  if (!entry.message || !entry.message.content) return null;
  
  let assistantText = '';
  
  for (const content of entry.message.content) {
    if (content.type === 'text') {
      assistantText += content.text;
    }
  }
  
  return assistantText.trim() || null;
}

function convertToDetailedMarkdown(conversationFiles, outputDir) {
  const generatedFiles = [];
  
  for (let i = 0; i < conversationFiles.length; i++) {
    const file = conversationFiles[i];
    const date = file.mtime.toISOString().split('T')[0].replace(/-/g, '');
    const part = conversationFiles.length > 1 ? ` - Part ${i + 1}` : '';
    const outputFile = path.join(outputDir, `${date} Claude conversation${part}.md`);
    
    const entries = parseJsonLines(file.path);
    let markdown = `# Claude Code Conversation\n\n`;
    markdown += `**Source:** ${file.name}\n`;
    markdown += `**Date:** ${file.mtime.toLocaleDateString()}\n`;
    markdown += `**Generated:** ${new Date().toLocaleString()}\n\n`;
    markdown += `---\n\n`;
    
    let conversationIndex = 1;
    
    for (const entry of entries) {
      if (entry.type === 'user') {
        const userMessage = extractUserMessage(entry);
        if (userMessage) {
          markdown += `## ${conversationIndex}. 👤 User\n`;
          markdown += `**Time:** ${new Date(entry.timestamp).toLocaleString()}\n\n`;
          
          if (userMessage.length > 5000) {
            markdown += `${userMessage.substring(0, 5000)}...\n\n*[Message truncated - ${userMessage.length} total characters]*\n\n`;
          } else {
            markdown += `${userMessage}\n\n`;
          }
          
          markdown += `---\n\n`;
          conversationIndex++;
        }
      } else if (entry.type === 'assistant') {
        if (entry.message && entry.message.content) {
          markdown += `## ${conversationIndex}. 🤖 Claude\n`;
          markdown += `**Time:** ${new Date(entry.timestamp).toLocaleString()}\n`;
          markdown += `**Model:** ${entry.message.model || 'claude-sonnet-4'}\n\n`;
          
          for (const content of entry.message.content) {
            if (content.type === 'text') {
              markdown += `${content.text}\n\n`;
            } else if (content.type === 'tool_use') {
              markdown += `${formatToolUse(content)}`;
            }
          }
          
          markdown += `---\n\n`;
          conversationIndex++;
        }
      } else if (entry.type === 'user' && entry.toolUseResult) {
        markdown += `${formatToolResult(entry)}`;
      }
    }
    
    fs.writeFileSync(outputFile, markdown);
    generatedFiles.push(outputFile);
    console.log(`✅ Generated: ${path.basename(outputFile)} (${conversationIndex - 1} exchanges)`);
  }
  
  return generatedFiles;
}

function convertToCleanMarkdown(conversationFiles, outputDir) {
  const firstDate = conversationFiles[0].mtime.toISOString().split('T')[0].replace(/-/g, '');
  const lastDate = conversationFiles[conversationFiles.length - 1].mtime.toISOString().split('T')[0].replace(/-/g, '');
  const dateRange = firstDate === lastDate ? firstDate : `${firstDate}-${lastDate.slice(-2)}`;
  
  const outputFile = path.join(outputDir, `${dateRange} Claude Conversation - Clean.md`);
  
  let markdown = `# Claude Code Conversation - Clean Version\n\n`;
  markdown += `**Period:** ${conversationFiles[0].mtime.toLocaleDateString()}`;
  if (conversationFiles.length > 1) {
    markdown += ` - ${conversationFiles[conversationFiles.length - 1].mtime.toLocaleDateString()}`;
  }
  markdown += `\n**Generated:** ${new Date().toLocaleString()}\n\n`;
  markdown += `This is a clean version focused on the actual conversation without technical metadata.\n\n`;
  markdown += `---\n\n`;
  
  for (let i = 0; i < conversationFiles.length; i++) {
    const file = conversationFiles[i];
    const part = conversationFiles.length > 1 ? ` - Part ${i + 1}` : '';
    
    markdown += `# ${file.mtime.toLocaleDateString()}${part}\n\n`;
    
    const entries = parseJsonLines(file.path);
    let messageCount = 0;
    
    for (const entry of entries) {
      if (entry.type === 'user') {
        const userMessage = extractUserMessage(entry);
        if (userMessage) {
          messageCount++;
          markdown += `**You:**\n${userMessage}\n\n`;
        }
      } else if (entry.type === 'assistant') {
        const assistantMessage = extractAssistantMessage(entry);
        if (assistantMessage) {
          markdown += `**Claude:**\n${assistantMessage}\n\n`;
          markdown += `---\n\n`;
        }
      }
    }
    
    console.log(`   📚 ${file.mtime.toLocaleDateString()}${part}: ${messageCount} user messages`);
  }
  
  fs.writeFileSync(outputFile, markdown);
  console.log(`✅ Generated clean conversation: ${path.basename(outputFile)}`);
  
  return outputFile;
}

function main() {
  const options = parseArgs();
  
  if (options.help) {
    showHelp();
    return;
  }
  
  try {
    console.log('🔍 Finding Claude Code conversations...\n');
    
    const projectDir = findProjectDir(options.project);
    console.log(`📁 Project: ${path.basename(projectDir)}`);
    
    const conversations = getRecentConversations(projectDir, options.days);
    if (conversations.length === 0) {
      console.log(`❌ No conversations found in the last ${options.days} days`);
      return;
    }
    
    console.log(`📅 Found ${conversations.length} conversations from last ${options.days} days\n`);
    
    const outputDir = process.cwd();
    
    if (options.clean) {
      convertToCleanMarkdown(conversations, outputDir);
    } else {
      convertToDetailedMarkdown(conversations, outputDir);
    }
    
    console.log('\n✅ Transcript extraction complete!');
    
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  main,
  convertToDetailedMarkdown,
  convertToCleanMarkdown,
  findProjectDir,
  getRecentConversations
};