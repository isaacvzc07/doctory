#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Directories to process
const directories = [
  'server',
  'src'
];

// Files to skip
const skipFiles = [
  'node_modules',
  'dist',
  '.git',
  'logger.js'
];

// Import patterns to add
const serverLoggerImport = "import logger from './lib/logger.js';";
const clientLoggerImport = "import { logger } from '../lib/logger.js';";

function processFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;
    
    // Check if file already has logger import
    const hasLoggerImport = content.includes('import logger') || content.includes('from \'../lib/logger.js\'');
    
    // Add appropriate import if needed and there are console.log statements
    if (content.includes('console.log') && !hasLoggerImport) {
      if (filePath.startsWith('server/')) {
        content = serverLoggerImport + '\n' + content;
      } else {
        // Calculate relative path to lib/logger.js for client files
        const depth = filePath.split('/').length - 2; // Adjust for src/ structure
        const relativePath = '../'.repeat(depth) + 'lib/logger.js';
        const clientImport = `import { logger } from '${relativePath}';`;
        content = clientImport + '\n' + content;
      }
      modified = true;
    }
    
    // Replace console.log statements
    const consoleLogRegex = /console\.log\(([^)]+)\)/g;
    const replacements = [];
    
    content.replace(consoleLogRegex, (match, args) => {
      // Simple heuristic to determine log level
      const cleanArgs = args.trim();
      let loggerMethod = 'info';
      
      if (cleanArgs.includes('error') || cleanArgs.includes('Error')) {
        loggerMethod = 'error';
      } else if (cleanArgs.includes('warn') || cleanArgs.includes('Warning')) {
        loggerMethod = 'warn';
      } else if (cleanArgs.includes('debug') || cleanArgs.includes('Debug')) {
        loggerMethod = 'debug';
      }
      
      replacements.push({
        original: match,
        replacement: `logger.${loggerMethod}(${cleanArgs})`
      });
      return match;
    });
    
    // Apply replacements
    replacements.forEach(({ original, replacement }) => {
      content = content.replace(original, replacement);
      modified = true;
    });
    
    if (modified) {
      fs.writeFileSync(filePath, content);
      console.log(`✅ Updated: ${filePath}`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

function processDirectory(dir) {
  let processed = 0;
  
  function traverse(currentDir) {
    const items = fs.readdirSync(currentDir);
    
    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !skipFiles.includes(item)) {
        traverse(fullPath);
      } else if (stat.isFile() && (item.endsWith('.ts') || item.endsWith('.js') || item.endsWith('.jsx'))) {
        if (processFile(fullPath)) {
          processed++;
        }
      }
    }
  }
  
  traverse(dir);
  return processed;
}

// Create client-side logger utility
const clientLoggerContent = `// Client-side logger utility
const logger = {
  info: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('ℹ️', message, meta);
    }
  },
  warn: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️', message, meta);
    }
  },
  error: (message, meta = {}) => {
    console.error('❌', message, meta);
  },
  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug('🐛', message, meta);
    }
  }
};

export { logger };
`;

// Create client logger if it doesn't exist
const clientLoggerPath = 'src/lib/logger.js';
if (!fs.existsSync(clientLoggerPath)) {
  fs.writeFileSync(clientLoggerPath, clientLoggerContent);
  console.log('✅ Created client-side logger');
}

// Process all directories
let totalProcessed = 0;
directories.forEach(dir => {
  if (fs.existsSync(dir)) {
    const processed = processDirectory(dir);
    totalProcessed += processed;
    console.log(`📁 Processed ${dir}: ${processed} files updated`);
  } else {
    console.log(`⚠️ Directory ${dir} not found`);
  }
});

console.log(`\n🎉 Total files processed: ${totalProcessed}`);
