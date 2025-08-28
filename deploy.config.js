// Deployment Configuration for Replit
module.exports = {
  // Application Settings
  app: {
    name: "Primacy In-Home Care Platform",
    version: "1.0.0",
    description: "Comprehensive Healthcare CMS for Indian Healthcare Market"
  },
  
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    host: '0.0.0.0',
    cors: {
      origin: process.env.REPLIT_DOMAINS ? 
        `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : 
        'http://localhost:5000',
      credentials: true
    }
  },
  
  // Database Configuration
  database: {
    connectionString: process.env.DATABASE_URL,
    ssl: true,
    poolSize: 10,
    idleTimeoutMillis: 30000
  },
  
  // Session Configuration  
  session: {
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: true,
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    }
  },
  
  // Security Headers
  security: {
    helmet: true,
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100 // limit each IP to 100 requests
    },
    compression: true
  },
  
  // Feature Flags
  features: {
    authentication: true,
    multiLanguage: true,
    mobileOptimized: true,
    aiInsights: !!process.env.OPENAI_API_KEY,
    emailService: !!process.env.SENDGRID_API_KEY,
    paymentProcessing: !!process.env.STRIPE_SECRET_KEY
  },
  
  // Monitoring
  monitoring: {
    errorReporting: true,
    performanceTracking: true,
    healthCheck: '/api/health'
  }
};