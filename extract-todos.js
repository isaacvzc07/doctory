#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Regex patterns for TODO comments
const todoPatterns = [
  /\/\/\s*TODO[:\s]+(.+?)(?=\n|$)/gi,
  /\/\*\s*TODO[:\s]+(.+?)\*\//gi,
  /#\s*TODO[:\s]+(.+?)(?=\n|$)/gi
];

const todos = [];
let fileCount = 0;
let todoCount = 0;

function extractTodosFromFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    todoPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const lineNumber = content.substring(0, match.index).split('\n').length;
        todos.push({
          file: path.relative(__dirname, filePath),
          line: lineNumber,
          text: match[1].trim(),
          priority: determinePriority(match[1])
        });
        todoCount++;
      }
    });
  } catch (err) {
    // Skip files that can't be read
  }
}

function determinePriority(text) {
  if (text.toLowerCase().includes('critical') || text.toLowerCase().includes('urgent')) {
    return 'critical';
  }
  if (text.toLowerCase().includes('high') || text.toLowerCase().includes('important')) {
    return 'high';
  }
  if (text.toLowerCase().includes('low') || text.toLowerCase().includes('optional')) {
    return 'low';
  }
  return 'medium';
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      // Skip node_modules and hidden directories
      if (!file.startsWith('.') && file !== 'node_modules' && file !== 'dist') {
        walkDir(filePath);
      }
    } else if (
      file.endsWith('.js') || 
      file.endsWith('.jsx') || 
      file.endsWith('.ts') || 
      file.endsWith('.tsx') ||
      file.endsWith('.py') ||
      file.endsWith('.sql')
    ) {
      extractTodosFromFile(filePath);
      fileCount++;
    }
  });
}

console.log('🔍 Extracting TODO comments...\n');

walkDir(__dirname);

// Sort by priority
const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
todos.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

// Group by priority
const grouped = {
  critical: todos.filter(t => t.priority === 'critical'),
  high: todos.filter(t => t.priority === 'high'),
  medium: todos.filter(t => t.priority === 'medium'),
  low: todos.filter(t => t.priority === 'low')
};

// Generate markdown
let markdown = `# TODO Items - Doctor.mx Codebase

**Total TODOs Found**: ${todoCount}
**Files Scanned**: ${fileCount}
**Generated**: ${new Date().toISOString()}

## Summary by Priority

- 🔴 Critical: ${grouped.critical.length}
- 🟠 High: ${grouped.high.length}
- 🟡 Medium: ${grouped.medium.length}
- 🟢 Low: ${grouped.low.length}

---

`;

// Add each priority section
Object.entries(grouped).forEach(([priority, items]) => {
  if (items.length === 0) return;
  
  const emoji = {
    critical: '🔴',
    high: '🟠',
    medium: '🟡',
    low: '🟢'
  }[priority];
  
  markdown += `## ${emoji} ${priority.charAt(0).toUpperCase() + priority.slice(1)} Priority (${items.length})\n\n`;
  
  items.forEach((todo, index) => {
    markdown += `### ${index + 1}. ${todo.text}\n`;
    markdown += `- **File**: \`${todo.file}\`\n`;
    markdown += `- **Line**: ${todo.line}\n`;
    markdown += `- **Priority**: ${priority}\n\n`;
  });
});

// Write to file
const outputPath = path.join(__dirname, 'TODO_ITEMS.md');
fs.writeFileSync(outputPath, markdown);

console.log(`✅ TODO extraction complete!`);
console.log(`   - Total TODOs: ${todoCount}`);
console.log(`   - Files scanned: ${fileCount}`);
console.log(`   - Output: ${outputPath}\n`);

console.log('📊 Breakdown by priority:');
console.log(`   🔴 Critical: ${grouped.critical.length}`);
console.log(`   🟠 High: ${grouped.high.length}`);
console.log(`   🟡 Medium: ${grouped.medium.length}`);
console.log(`   🟢 Low: ${grouped.low.length}\n`);

console.log('💡 Use this file to create GitHub issues for each TODO item.');
