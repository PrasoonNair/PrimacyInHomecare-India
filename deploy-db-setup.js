#!/usr/bin/env node
/**
 * Database Setup for Deployment
 * Ensures all required tables including sessions table are created before deployment
 */

import { execSync } from 'child_process';
import { exit } from 'process';

console.log('🚀 Starting deployment database setup...');

try {
  // Step 1: Apply all database migrations
  console.log('📊 Applying database migrations...');
  execSync('npm run db:push', { stdio: 'inherit' });
  console.log('✅ Database migrations applied successfully');

  // Step 2: Verify TypeScript compilation 
  console.log('🏗️ Verifying TypeScript compilation...');
  execSync('npm run check', { stdio: 'inherit' });
  console.log('✅ TypeScript compilation successful');
  
  console.log('🎉 Database setup complete - ready for deployment!');
  
} catch (error) {
  console.error('❌ Database setup failed:', error.message);
  console.error('Fix required before deployment can proceed');
  exit(1);
}