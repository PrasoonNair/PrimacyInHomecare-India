// Deployment Configuration for Primacy In-Home Care Platform
// Production-ready settings and optimizations

export const deploymentConfig = {
  // Application metadata
  app: {
    name: "Primacy In-Home Care",
    version: "1.0.0",
    description: "Comprehensive healthcare management platform for the Indian healthcare ecosystem",
    author: "Primacy Healthcare Systems",
    homepage: "https://primacyinhomecare.in"
  },

  // Production environment settings
  production: {
    nodeEnv: "production",
    port: process.env.PORT || 5000,
    host: "0.0.0.0", // Bind to all interfaces for cloud deployment
    
    // Database settings
    database: {
      url: process.env.DATABASE_URL,
      ssl: true,
      connectionLimit: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000
    },

    // Security settings
    security: {
      helmet: true,
      cors: {
        origin: process.env.ALLOWED_ORIGINS?.split(',') || ['https://primacyinhomecare.in'],
        credentials: true
      },
      rateLimit: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
        standardHeaders: true,
        legacyHeaders: false
      },
      session: {
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
          secure: true,
          httpOnly: true,
          maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
          sameSite: 'strict'
        }
      }
    },

    // Logging configuration
    logging: {
      level: "info",
      format: "combined",
      file: {
        enabled: true,
        filename: "logs/app.log",
        maxSize: "10m",
        maxFiles: "5"
      },
      console: {
        enabled: false // Disable console logs in production
      }
    },

    // Performance settings
    performance: {
      compression: true,
      staticCache: {
        maxAge: 31536000, // 1 year for static assets
        etag: true,
        lastModified: true
      },
      apiCache: {
        maxAge: 300, // 5 minutes for API responses
        staleWhileRevalidate: 3600 // 1 hour
      }
    }
  },

  // Health check endpoints
  healthCheck: {
    endpoints: [
      '/health',
      '/api/health',
      '/status'
    ],
    checks: [
      'database',
      'memory',
      'disk',
      'external-apis'
    ]
  },

  // Build optimization
  build: {
    target: "es2020",
    minify: true,
    sourcemap: false,
    treeshaking: true,
    codeSpliuing: true,
    bundleAnalyzer: false
  },

  // Required environment variables for production
  requiredEnvVars: [
    'DATABASE_URL',
    'SESSION_SECRET',
    'NODE_ENV'
  ],

  // Optional environment variables
  optionalEnvVars: [
    'SENDGRID_API_KEY',
    'STRIPE_SECRET_KEY',
    'VITE_STRIPE_PUBLIC_KEY',
    'OPENAI_API_KEY',
    'ALLOWED_ORIGINS',
    'SENTRY_DSN'
  ],

  // Monitoring and analytics
  monitoring: {
    errorTracking: {
      enabled: !!process.env.SENTRY_DSN,
      dsn: process.env.SENTRY_DSN
    },
    analytics: {
      enabled: true,
      anonymizeIp: true
    },
    performance: {
      enabled: true,
      sampleRate: 0.1 // Sample 10% of transactions
    }
  }
};

// Deployment checklist
export const deploymentChecklist = [
  {
    category: "Environment",
    items: [
      "✓ NODE_ENV set to 'production'",
      "✓ All required environment variables configured",
      "✓ Database connection string validated",
      "✓ SSL certificates installed and configured"
    ]
  },
  {
    category: "Security",
    items: [
      "✓ HTTPS enforced for all connections",
      "✓ Security headers configured (CSP, HSTS, etc.)",
      "✓ Rate limiting enabled",
      "✓ CORS properly configured",
      "✓ Session security hardened"
    ]
  },
  {
    category: "Performance",
    items: [
      "✓ Gzip compression enabled",
      "✓ Static assets optimized and cached",
      "✓ Database queries optimized",
      "✓ CDN configured for static assets",
      "✓ Bundle size optimized (<1MB gzipped)"
    ]
  },
  {
    category: "Monitoring",
    items: [
      "✓ Health check endpoints configured",
      "✓ Error tracking enabled",
      "✓ Performance monitoring active",
      "✓ Log aggregation configured",
      "✓ Uptime monitoring alerts set"
    ]
  },
  {
    category: "Functionality",
    items: [
      "✓ All critical user flows tested",
      "✓ Authentication system verified",
      "✓ Database migrations applied",
      "✓ File upload/download working",
      "✓ Email notifications functional"
    ]
  }
];

export default deploymentConfig;