#!/usr/bin/env node
/**
 * Production Deployment Readiness Check
 * Validates that the application is ready for deployment
 */

import { deploymentConfig, deploymentChecklist } from '../deploy.config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

class DeploymentChecker {
  constructor() {
    this.errors = [];
    this.warnings = [];
    this.passes = [];
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '✅';
    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  error(message) {
    this.errors.push(message);
    this.log(message, 'error');
  }

  warning(message) {
    this.warnings.push(message);
    this.log(message, 'warning');
  }

  pass(message) {
    this.passes.push(message);
    this.log(message, 'pass');
  }

  // Check required environment variables
  checkEnvironmentVariables() {
    this.log('\n📋 Checking Environment Variables...');
    
    const required = deploymentConfig.requiredEnvVars;
    const optional = deploymentConfig.optionalEnvVars;

    required.forEach(envVar => {
      if (process.env[envVar]) {
        this.pass(`Required environment variable ${envVar} is set`);
      } else {
        this.error(`Missing required environment variable: ${envVar}`);
      }
    });

    optional.forEach(envVar => {
      if (process.env[envVar]) {
        this.pass(`Optional environment variable ${envVar} is set`);
      } else {
        this.warning(`Optional environment variable ${envVar} is not set`);
      }
    });

    // Check NODE_ENV specifically
    if (process.env.NODE_ENV === 'production') {
      this.pass('NODE_ENV is set to production');
    } else {
      this.warning(`NODE_ENV is set to '${process.env.NODE_ENV}', expected 'production'`);
    }
  }

  // Check file structure and build artifacts
  checkFileStructure() {
    this.log('\n📁 Checking File Structure...');

    const requiredPaths = [
      'package.json',
      'server/index.ts',
      'client/src/App.tsx',
      'shared/schema.ts',
      'dist/public/index.html',
      'dist/index.js'
    ];

    requiredPaths.forEach(filePath => {
      const fullPath = path.resolve(rootDir, filePath);
      if (fs.existsSync(fullPath)) {
        this.pass(`Required file exists: ${filePath}`);
      } else {
        this.error(`Missing required file: ${filePath}`);
      }
    });

    // Check build artifacts
    const distDir = path.resolve(rootDir, 'dist');
    if (fs.existsSync(distDir)) {
      const stats = fs.statSync(distDir);
      if (stats.isDirectory()) {
        this.pass('Build artifacts directory exists');
        
        // Check build size
        const distSize = this.getDirectorySize(distDir);
        const sizeMB = distSize / (1024 * 1024);
        
        if (sizeMB < 50) {
          this.pass(`Build size is acceptable: ${sizeMB.toFixed(2)}MB`);
        } else {
          this.warning(`Build size is large: ${sizeMB.toFixed(2)}MB`);
        }
      }
    } else {
      this.error('Build artifacts missing - run "npm run build" first');
    }
  }

  // Check package.json configuration
  checkPackageConfiguration() {
    this.log('\n📦 Checking Package Configuration...');

    const packagePath = path.resolve(rootDir, 'package.json');
    if (fs.existsSync(packagePath)) {
      const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
      
      // Check required scripts
      const requiredScripts = ['start', 'build', 'dev'];
      requiredScripts.forEach(script => {
        if (packageJson.scripts && packageJson.scripts[script]) {
          this.pass(`Script '${script}' is defined`);
        } else {
          this.error(`Missing required script: ${script}`);
        }
      });

      // Check production start script
      if (packageJson.scripts.start && packageJson.scripts.start.includes('node dist/index.js')) {
        this.pass('Production start script is correctly configured');
      } else {
        this.error('Production start script should run "node dist/index.js"');
      }

      // Check dependencies
      const criticalDeps = ['express', 'react', 'react-dom'];
      criticalDeps.forEach(dep => {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
          this.pass(`Critical dependency '${dep}' is installed`);
        } else {
          this.error(`Missing critical dependency: ${dep}`);
        }
      });

    } else {
      this.error('package.json not found');
    }
  }

  // Check security configuration
  checkSecurity() {
    this.log('\n🔒 Checking Security Configuration...');

    // Check for sensitive files that shouldn't be deployed
    const sensitiveFiles = ['.env', '.env.local', '.env.production.local'];
    sensitiveFiles.forEach(file => {
      const filePath = path.resolve(rootDir, file);
      if (fs.existsSync(filePath)) {
        this.warning(`Sensitive file ${file} exists - ensure it's not deployed`);
      } else {
        this.pass(`Sensitive file ${file} not found (good)`);
      }
    });

    // Check gitignore
    const gitignorePath = path.resolve(rootDir, '.gitignore');
    if (fs.existsSync(gitignorePath)) {
      const gitignore = fs.readFileSync(gitignorePath, 'utf8');
      const requiredIgnores = ['node_modules', '.env', 'dist'];
      
      requiredIgnores.forEach(pattern => {
        if (gitignore.includes(pattern)) {
          this.pass(`Gitignore includes ${pattern}`);
        } else {
          this.warning(`Gitignore should include ${pattern}`);
        }
      });
    }

    // Check session secret
    if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32) {
      this.pass('Session secret is sufficiently long');
    } else {
      this.error('Session secret should be at least 32 characters long');
    }
  }

  // Check database connectivity
  async checkDatabase() {
    this.log('\n🗄️ Checking Database Configuration...');

    if (!process.env.DATABASE_URL) {
      this.error('DATABASE_URL environment variable is required');
      return;
    }

    try {
      // Basic URL validation
      new URL(process.env.DATABASE_URL);
      this.pass('Database URL format is valid');

      // Check if it's a production database (should use SSL)
      if (process.env.DATABASE_URL.includes('ssl=true') || 
          process.env.DATABASE_URL.includes('sslmode=require')) {
        this.pass('Database connection uses SSL');
      } else {
        this.warning('Database connection should use SSL in production');
      }

    } catch (error) {
      this.error(`Invalid DATABASE_URL format: ${error.message}`);
    }
  }

  // Get directory size recursively
  getDirectorySize(dirPath) {
    let totalSize = 0;
    
    if (fs.existsSync(dirPath)) {
      const files = fs.readdirSync(dirPath);
      
      files.forEach(file => {
        const filePath = path.join(dirPath, file);
        const stats = fs.statSync(filePath);
        
        if (stats.isDirectory()) {
          totalSize += this.getDirectorySize(filePath);
        } else {
          totalSize += stats.size;
        }
      });
    }
    
    return totalSize;
  }

  // Run all checks
  async runChecks() {
    this.log('🚀 Starting Deployment Readiness Check...\n');

    this.checkEnvironmentVariables();
    this.checkFileStructure();
    this.checkPackageConfiguration();
    this.checkSecurity();
    await this.checkDatabase();

    // Summary
    this.log('\n📊 DEPLOYMENT READINESS SUMMARY');
    this.log('='.repeat(50));
    this.log(`✅ Passed: ${this.passes.length}`);
    this.log(`⚠️  Warnings: ${this.warnings.length}`);
    this.log(`❌ Errors: ${this.errors.length}`);

    if (this.errors.length === 0) {
      this.log('\n🎉 APPLICATION IS READY FOR DEPLOYMENT!');
      this.log('\nNext steps:');
      this.log('1. Deploy to your chosen platform (Replit, Vercel, Railway, etc.)');
      this.log('2. Set up monitoring and logging');
      this.log('3. Configure domain and SSL certificates');
      this.log('4. Run post-deployment smoke tests');
      
      return true;
    } else {
      this.log('\n🛑 DEPLOYMENT BLOCKED - FIX ERRORS BEFORE DEPLOYING');
      this.log('\nErrors that must be fixed:');
      this.errors.forEach(error => this.log(`  - ${error}`));
      
      if (this.warnings.length > 0) {
        this.log('\nWarnings (recommended to fix):');
        this.warnings.forEach(warning => this.log(`  - ${warning}`));
      }
      
      return false;
    }
  }
}

// Run the deployment check
const checker = new DeploymentChecker();
checker.runChecks().then(ready => {
  process.exit(ready ? 0 : 1);
}).catch(error => {
  console.error('❌ Deployment check failed:', error);
  process.exit(1);
});