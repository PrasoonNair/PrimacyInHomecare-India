#!/usr/bin/env node

/**
 * Pre-deployment preparation script
 * Ensures database migrations are applied and all requirements are met
 */

import { execSync } from 'child_process';
import { Pool } from '@neondatabase/serverless';
import ws from 'ws';

// Configure neon for serverless environment
import { neonConfig } from '@neondatabase/serverless';
neonConfig.webSocketConstructor = ws;

console.log('🚀 Starting deployment preparation...');

async function checkDatabaseConnection() {
  console.log('📡 Checking database connection...');
  
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time');
    client.release();
    console.log('✅ Database connection successful');
    console.log(`   Connected at: ${result.rows[0].current_time}`);
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

async function checkRequiredTables() {
  console.log('🔍 Verifying required database tables...');
  
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  
  try {
    const client = await pool.connect();
    
    // Check for essential tables
    const requiredTables = [
      'sessions',      // Required for express-session
      'users',         // Core user management
      'clients',       // Client data
      'referrals',     // Referral management
      'care_plans',    // Care coordination
      'visits',        // Visit tracking
      'alerts',        // System alerts
      'invoices'       // Billing
    ];
    
    const tableQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = ANY($1)
    `;
    
    const result = await client.query(tableQuery, [requiredTables]);
    const existingTables = result.rows.map(row => row.table_name);
    
    console.log(`   Found ${existingTables.length}/${requiredTables.length} required tables`);
    
    const missingTables = requiredTables.filter(table => !existingTables.includes(table));
    
    if (missingTables.length > 0) {
      console.error('❌ Missing required tables:', missingTables.join(', '));
      throw new Error(`Missing required database tables: ${missingTables.join(', ')}`);
    }
    
    console.log('✅ All required tables exist');
    client.release();
    
  } catch (error) {
    console.error('❌ Table verification failed:', error.message);
    throw error;
  } finally {
    await pool.end();
  }
}

async function runDatabaseMigrations() {
  console.log('📋 Running database migrations...');
  
  try {
    execSync('npm run db:push', { 
      stdio: 'inherit',
      env: { ...process.env }
    });
    console.log('✅ Database migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  }
}

async function verifyBuildProcess() {
  console.log('🔨 Verifying build process...');
  
  try {
    // Check TypeScript compilation
    console.log('   Checking TypeScript compilation...');
    execSync('npm run check', { stdio: 'pipe' });
    console.log('   ✅ TypeScript compilation successful');
    
    // Test build process
    console.log('   Testing build process...');
    execSync('npm run build', { stdio: 'pipe' });
    console.log('   ✅ Build process successful');
    
    console.log('✅ Build verification completed');
  } catch (error) {
    console.error('❌ Build verification failed:', error.message);
    throw error;
  }
}

async function validateEnvironment() {
  console.log('🔧 Validating environment configuration...');
  
  const requiredEnvVars = ['DATABASE_URL'];
  const recommendedEnvVars = ['NODE_ENV', 'SESSION_SECRET'];
  
  // Check required variables
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      throw new Error(`Required environment variable ${envVar} is not set`);
    }
    console.log(`   ✅ ${envVar} is configured`);
  }
  
  // Check recommended variables
  for (const envVar of recommendedEnvVars) {
    if (!process.env[envVar]) {
      console.log(`   ⚠️  ${envVar} is not set (recommended for production)`);
    } else {
      console.log(`   ✅ ${envVar} is configured`);
    }
  }
  
  console.log('✅ Environment validation completed');
}

async function main() {
  try {
    await validateEnvironment();
    await checkDatabaseConnection();
    await runDatabaseMigrations();
    await checkRequiredTables();
    await verifyBuildProcess();
    
    console.log('\n🎉 Deployment preparation completed successfully!');
    console.log('\n📋 Pre-deployment Summary:');
    console.log('   ✅ Database connection verified');
    console.log('   ✅ Database migrations applied');
    console.log('   ✅ Required tables confirmed');
    console.log('   ✅ Build process validated');
    console.log('   ✅ Environment configuration checked');
    console.log('\n🚀 Ready for deployment!');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Deployment preparation failed:', error.message);
    console.error('\n🔧 Please fix the issues above before deploying.');
    process.exit(1);
  }
}

main();