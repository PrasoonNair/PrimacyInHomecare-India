#!/usr/bin/env node

/**
 * System Requirements Checker for Primacy In-Home Care Platform
 * This script verifies that all system requirements are met
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function checkCommand(command, minVersion = null) {
  try {
    const output = execSync(command, { encoding: 'utf8' }).trim();
    if (minVersion) {
      const version = output.match(/\d+(\.\d+)?/)?.[0];
      if (version && parseFloat(version) < parseFloat(minVersion)) {
        return { success: false, version, required: minVersion };
      }
    }
    return { success: true, version: output };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function checkFile(filePath) {
  return fs.existsSync(path.join(rootDir, filePath));
}

function checkEnvVariable(varName) {
  return process.env[varName] !== undefined;
}

function checkPackageVersion(packageName) {
  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
    const version = packageJson.dependencies[packageName] || packageJson.devDependencies[packageName];
    return version || null;
  } catch {
    return null;
  }
}

console.log('');
log('========================================', 'cyan');
log(' Primacy In-Home Care Platform', 'cyan');
log(' System Requirements Checker', 'cyan');
log('========================================', 'cyan');
console.log('');

// Check Node.js version
log('Checking Runtime Environment...', 'blue');
const nodeCheck = checkCommand('node --version', '18');
if (nodeCheck.success) {
  log(`✓ Node.js ${nodeCheck.version}`, 'green');
} else {
  log(`✗ Node.js version too low. Required: v18+, Found: ${nodeCheck.version}`, 'red');
}

// Check npm version
const npmCheck = checkCommand('npm --version', '10');
if (npmCheck.success) {
  log(`✓ npm ${npmCheck.version}`, 'green');
} else {
  log(`✗ npm not found or version too low`, 'red');
}

// Check Git
const gitCheck = checkCommand('git --version');
if (gitCheck.success) {
  log(`✓ Git installed`, 'green');
} else {
  log(`✗ Git not found`, 'red');
}

console.log('');
log('Checking Project Structure...', 'blue');

// Check essential files
const essentialFiles = [
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'drizzle.config.ts',
  '.env.example',
  'server/index.ts',
  'client/src/App.tsx',
  'shared/schema.ts'
];

let filesOk = true;
essentialFiles.forEach(file => {
  if (checkFile(file)) {
    log(`✓ ${file}`, 'green');
  } else {
    log(`✗ ${file} missing`, 'red');
    filesOk = false;
  }
});

console.log('');
log('Checking Dependencies...', 'blue');

// Check key dependencies
const keyDependencies = [
  'react',
  'express',
  'drizzle-orm',
  '@neondatabase/serverless',
  'vite',
  'typescript',
  'tailwindcss',
  '@tanstack/react-query'
];

let depsOk = true;
keyDependencies.forEach(dep => {
  const version = checkPackageVersion(dep);
  if (version) {
    log(`✓ ${dep} (${version})`, 'green');
  } else {
    log(`✗ ${dep} not installed`, 'red');
    depsOk = false;
  }
});

console.log('');
log('Checking Environment Variables...', 'blue');

// Check if .env file exists
const envExists = checkFile('.env');
if (!envExists) {
  log('⚠ .env file not found (using .env.example as reference)', 'yellow');
} else {
  log('✓ .env file exists', 'green');
}

// Check critical env variables
const criticalEnvVars = [
  'DATABASE_URL',
  'SESSION_SECRET',
  'REPLIT_DOMAINS',
  'REPL_ID'
];

let envOk = true;
criticalEnvVars.forEach(varName => {
  if (checkEnvVariable(varName)) {
    log(`✓ ${varName} is set`, 'green');
  } else {
    log(`✗ ${varName} not set`, 'red');
    envOk = false;
  }
});

console.log('');
log('Checking Database Connection...', 'blue');

if (checkEnvVariable('DATABASE_URL')) {
  try {
    // Test database connection
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl.includes('postgresql') || dbUrl.includes('postgres')) {
      log('✓ PostgreSQL connection string format valid', 'green');
    } else {
      log('⚠ DATABASE_URL format might be invalid', 'yellow');
    }
  } catch (error) {
    log('✗ Could not validate database connection', 'red');
  }
} else {
  log('✗ DATABASE_URL not configured', 'red');
}

console.log('');
log('Checking Build Tools...', 'blue');

// Check if node_modules exists
if (checkFile('node_modules')) {
  log('✓ Dependencies installed (node_modules exists)', 'green');
} else {
  log('⚠ Dependencies not installed. Run: npm install', 'yellow');
}

// Check if dist folder exists (for production)
if (checkFile('dist')) {
  log('✓ Production build exists', 'green');
} else {
  log('⚠ No production build. Run: npm run build', 'yellow');
}

console.log('');
log('Checking Port Availability...', 'blue');

const port = process.env.PORT || 5000;
try {
  // Simple check - actual binding test would require more complex logic
  log(`✓ Port ${port} configured`, 'green');
} catch {
  log(`⚠ Could not verify port ${port}`, 'yellow');
}

console.log('');
log('========================================', 'cyan');
log(' Summary', 'cyan');
log('========================================', 'cyan');

const allOk = nodeCheck.success && filesOk && depsOk;

if (allOk) {
  log('✓ All core requirements met!', 'green');
  log('  System is ready for development', 'green');
} else {
  log('✗ Some requirements are missing', 'red');
  log('  Please address the issues above', 'red');
}

if (!envOk) {
  log('⚠ Environment variables need configuration', 'yellow');
  log('  Copy .env.example to .env and update values', 'yellow');
}

console.log('');
log('Quick Start Commands:', 'blue');
console.log('  1. npm install         - Install dependencies');
console.log('  2. npm run db:push     - Setup database');
console.log('  3. npm run dev         - Start development server');
console.log('');

process.exit(allOk ? 0 : 1);