#!/usr/bin/env node
/**
 * Deployment Readiness Verification
 * Comprehensive check to ensure deployment will succeed
 */

import { execSync } from 'child_process';
import { exit } from 'process';

console.log('🔍 Verifying deployment readiness...');

async function verifyDeployment() {
  try {
    // 1. Check environment variables
    console.log('🔧 Checking environment variables...');
    if (!process.env.DATABASE_URL) {
      throw new Error('DATABASE_URL environment variable not set');
    }
    console.log('✅ DATABASE_URL configured');

    // 2. Apply database migrations to ensure all tables exist
    console.log('📊 Applying database migrations...');
    execSync('npm run db:push', { stdio: 'inherit' });
    console.log('✅ Database migrations applied successfully');

    // 3. Test TypeScript compilation
    console.log('🏗️ Testing TypeScript compilation...');
    execSync('npm run check', { stdio: 'inherit' });
    console.log('✅ TypeScript compilation successful');
    
    console.log('\n🎉 DEPLOYMENT READY!');
    console.log('All checks passed. Your application is ready for deployment.');
    
  } catch (error) {
    console.error('\n❌ DEPLOYMENT NOT READY');
    console.error('Error:', error.message);
    console.error('\nPlease fix the above issues before attempting deployment.');
    exit(1);
  }
}

verifyDeployment();