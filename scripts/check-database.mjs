#!/usr/bin/env node

/**
 * Database Connection Checker for Primacy In-Home Care Platform
 * This script verifies database connectivity and schema
 */

import { Pool } from '@neondatabase/serverless';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Load environment variables
dotenv.config({ path: path.join(rootDir, '.env') });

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

async function checkDatabase() {
  console.log('');
  log('========================================', 'cyan');
  log(' Database Connection Checker', 'cyan');
  log('========================================', 'cyan');
  console.log('');

  // Check if DATABASE_URL is set
  if (!process.env.DATABASE_URL) {
    log('✗ DATABASE_URL not set in environment', 'red');
    log('  Please configure DATABASE_URL in your .env file', 'yellow');
    process.exit(1);
  }

  log('Checking PostgreSQL connection...', 'blue');
  
  const pool = new Pool({ 
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000
  });

  try {
    // Test connection
    const client = await pool.connect();
    log('✓ Connected to PostgreSQL database', 'green');

    // Check PostgreSQL version
    const versionResult = await client.query('SELECT version()');
    const version = versionResult.rows[0].version;
    log(`✓ PostgreSQL ${version.split(' ')[1]}`, 'green');

    // Check essential tables
    log('', 'reset');
    log('Checking database schema...', 'blue');

    const tables = [
      'users',
      'sessions',
      'clients',
      'referrals',
      'care_plans',
      'visits',
      'staff_members',
      'alerts',
      'invoices',
      'audit_logs'
    ];

    const tableCheckQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE';
    `;

    const result = await client.query(tableCheckQuery);
    const existingTables = result.rows.map(row => row.table_name);

    let missingTables = [];
    tables.forEach(table => {
      if (existingTables.includes(table)) {
        log(`✓ Table '${table}' exists`, 'green');
      } else {
        log(`⚠ Table '${table}' not found`, 'yellow');
        missingTables.push(table);
      }
    });

    // Check row counts for key tables
    log('', 'reset');
    log('Checking data statistics...', 'blue');

    const statsQueries = [
      { table: 'users', label: 'Users' },
      { table: 'clients', label: 'Clients' },
      { table: 'referrals', label: 'Referrals' },
      { table: 'staff_members', label: 'Staff Members' }
    ];

    for (const stat of statsQueries) {
      if (existingTables.includes(stat.table)) {
        try {
          const countResult = await client.query(`SELECT COUNT(*) FROM ${stat.table}`);
          const count = countResult.rows[0].count;
          log(`  ${stat.label}: ${count} records`, 'cyan');
        } catch (error) {
          log(`  ${stat.label}: Unable to count`, 'yellow');
        }
      }
    }

    // Check database size
    const sizeQuery = `
      SELECT pg_database_size(current_database()) as size;
    `;
    const sizeResult = await client.query(sizeQuery);
    const sizeInMB = (sizeResult.rows[0].size / (1024 * 1024)).toFixed(2);
    log(`  Database size: ${sizeInMB} MB`, 'cyan');

    // Check active connections
    const connectionQuery = `
      SELECT count(*) FROM pg_stat_activity 
      WHERE datname = current_database();
    `;
    const connectionResult = await client.query(connectionQuery);
    const activeConnections = connectionResult.rows[0].count;
    log(`  Active connections: ${activeConnections}`, 'cyan');

    client.release();
    
    log('', 'reset');
    log('========================================', 'cyan');
    log(' Summary', 'cyan');
    log('========================================', 'cyan');

    if (missingTables.length === 0) {
      log('✓ Database is properly configured!', 'green');
      log('  All essential tables exist', 'green');
    } else {
      log('⚠ Some tables are missing', 'yellow');
      log('  Run: npm run db:push to create schema', 'yellow');
    }

    await pool.end();
    process.exit(0);

  } catch (error) {
    log('✗ Database connection failed', 'red');
    log(`  Error: ${error.message}`, 'red');
    
    if (error.message.includes('timeout')) {
      log('  Check if database server is running', 'yellow');
      log('  Verify network connectivity', 'yellow');
    } else if (error.message.includes('authentication')) {
      log('  Check database credentials', 'yellow');
      log('  Verify PGUSER and PGPASSWORD', 'yellow');
    } else if (error.message.includes('database')) {
      log('  Check if database exists', 'yellow');
      log('  Verify PGDATABASE setting', 'yellow');
    }

    await pool.end();
    process.exit(1);
  }
}

// Run the checker
checkDatabase().catch(error => {
  log('Unexpected error:', 'red');
  log(error.stack, 'red');
  process.exit(1);
});