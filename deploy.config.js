// Deployment configuration for production
export const deployConfig = {
  // Database migration check
  requireMigrations: true,
  
  // Environment checks
  requiredEnvVars: [
    'DATABASE_URL',
    'NODE_ENV'
  ],
  
  // Build configuration
  buildSteps: [
    'Database migrations',
    'Frontend build',
    'Backend build'
  ],
  
  // Health check endpoints
  healthChecks: [
    '/api/health',
    '/api/auth/status'
  ]
};