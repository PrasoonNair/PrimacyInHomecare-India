# Production Security Implementation Checklist
## Critical Security Fixes Required Before Go-Live

---

## 🔒 IMMEDIATE SECURITY IMPLEMENTATIONS

### 1. Rate Limiting Implementation
**Priority: CRITICAL - Implement within 24 hours**

```typescript
// server/routes.ts - Add rate limiting
import rateLimit from 'express-rate-limit';

// Authentication rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per window
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes  
  max: 100, // limit each IP to 100 requests per window
  message: 'Too many requests, please try again later',
});

// Apply to authentication routes
app.use('/api/auth', authLimiter);
app.use('/api', apiLimiter);
```

### 2. Security Headers Implementation
**Priority: CRITICAL - Implement within 24 hours**

```typescript
// server/routes.ts - Add security headers
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.stripe.com"],
      frameSrc: ["'self'", "https://js.stripe.com"]
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// Add additional security headers
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
```

### 3. Audit Logging System
**Priority: HIGH - Implement within 48 hours**

```typescript
// server/auditLog.ts - Create audit logging system
interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  resource?: string;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  success: boolean;
  details?: any;
}

// Add to database schema
export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id),
  action: varchar('action', { length: 100 }).notNull(),
  resource: varchar('resource', { length: 100 }),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  ipAddress: varchar('ip_address', { length: 45 }).notNull(),
  userAgent: text('user_agent'),
  success: boolean('success').notNull(),
  details: jsonb('details'),
});

// Audit middleware
export function auditMiddleware(action: string, resource?: string) {
  return (req: any, res: any, next: any) => {
    const originalSend = res.send;
    res.send = function(data: any) {
      // Log the action
      logAuditEvent({
        userId: req.user?.id,
        action,
        resource,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        success: res.statusCode < 400,
        details: { statusCode: res.statusCode }
      });
      originalSend.call(res, data);
    };
    next();
  };
}
```

### 4. Input Validation Enhancement
**Priority: HIGH - Implement within 48 hours**

```typescript
// server/validation.ts - Enhanced input validation
import { z } from 'zod';
import DOMPurify from 'dompurify';
import { JSDOM } from 'jsdom';

const window = new JSDOM('').window;
const purify = DOMPurify(window);

// Sanitize HTML input
export function sanitizeHtml(input: string): string {
  return purify.sanitize(input, { ALLOWED_TAGS: [] });
}

// Enhanced validation schemas
export const securePasswordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 
    'Password must contain uppercase, lowercase, number and special character');

export const secureEmailSchema = z.string()
  .email('Invalid email format')
  .max(255, 'Email too long')
  .transform(email => email.toLowerCase().trim());

// SQL injection prevention
export function validateSqlInput(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    /(--|\/\*|\*\/|;|'|")/,
    /(\b(OR|AND)\b.*=.*\b(OR|AND)\b)/i
  ];
  return !sqlPatterns.some(pattern => pattern.test(input));
}
```

---

## 💾 DATA PROTECTION IMPLEMENTATIONS

### 1. Database Encryption Configuration
**Priority: HIGH - Implement within 72 hours**

```sql
-- Enable encryption at rest for PostgreSQL
-- Add to database initialization
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Encrypt sensitive fields
CREATE OR REPLACE FUNCTION encrypt_pii(input_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN CASE 
    WHEN input_text IS NULL THEN NULL
    ELSE encode(encrypt(input_text::bytea, 'encryption_key', 'aes'), 'base64')
  END;
END;
$$ LANGUAGE plpgsql;

-- Decrypt function
CREATE OR REPLACE FUNCTION decrypt_pii(encrypted_text TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN CASE
    WHEN encrypted_text IS NULL THEN NULL
    ELSE convert_from(decrypt(decode(encrypted_text, 'base64'), 'encryption_key', 'aes'), 'UTF8')
  END;
END;
$$ LANGUAGE plpgsql;
```

### 2. Environment Variables Security
**Priority: CRITICAL - Implement immediately**

```bash
# .env.production - Secure environment configuration
NODE_ENV=production
PORT=5000

# Database
DATABASE_URL="postgresql://encrypted_connection_string"
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=true

# Session security
SESSION_SECRET="complex_random_256_bit_key"
SESSION_SECURE=true
SESSION_SAMESITE=strict
SESSION_MAXAGE=3600000

# API Keys (use secrets manager in production)
STRIPE_SECRET_KEY="sk_live_..."
SENDGRID_API_KEY="SG...."

# Security
BCRYPT_ROUNDS=12
JWT_SECRET="another_complex_256_bit_key"
ENCRYPTION_KEY="database_encryption_key"

# CORS
ALLOWED_ORIGINS="https://mycareteam.app,https://www.mycareteam.app"

# Rate limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=5
```

### 3. HTTPS and SSL Configuration
**Priority: CRITICAL - Configure before deployment**

```typescript
// server/ssl.ts - SSL configuration
import https from 'https';
import fs from 'fs';

// SSL certificate configuration for production
if (process.env.NODE_ENV === 'production') {
  const options = {
    key: fs.readFileSync(process.env.SSL_PRIVATE_KEY_PATH!),
    cert: fs.readFileSync(process.env.SSL_CERTIFICATE_PATH!),
    ca: fs.readFileSync(process.env.SSL_CA_PATH!), // Certificate Authority
  };

  // Force HTTPS redirect
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      return res.redirect(301, `https://${req.header('host')}${req.url}`);
    }
    next();
  });

  // HTTPS server
  const httpsServer = https.createServer(options, app);
  httpsServer.listen(443, () => {
    console.log('HTTPS Server running on port 443');
  });
}
```

---

## 🔐 AUTHENTICATION HARDENING

### 1. Enhanced Password Security
**Priority: HIGH - Implement within 48 hours**

```typescript
// server/auth.ts - Enhanced password security
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Password complexity validation
export function validatePasswordStrength(password: string): {
  isValid: boolean;
  score: number;
  feedback: string[];
} {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score += 1;
  else feedback.push('Password must be at least 8 characters');

  if (/[a-z]/.test(password)) score += 1;
  else feedback.push('Include lowercase letters');

  if (/[A-Z]/.test(password)) score += 1;
  else feedback.push('Include uppercase letters');

  if (/\d/.test(password)) score += 1;
  else feedback.push('Include numbers');

  if (/[@$!%*?&]/.test(password)) score += 1;
  else feedback.push('Include special characters');

  if (password.length >= 12) score += 1;

  return {
    isValid: score >= 4,
    score,
    feedback
  };
}

// Secure password hashing
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '12');
  return bcrypt.hash(password, saltRounds);
}

// Password history tracking (prevent reuse)
export const passwordHistory = pgTable('password_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

### 2. Session Management Security
**Priority: HIGH - Implement within 48 hours**

```typescript
// server/session.ts - Secure session management
import session from 'express-session';
import connectPg from 'connect-pg-simple';

const PostgreSqlStore = connectPg(session);

export const sessionConfig = {
  store: new PostgreSqlStore({
    conObject: {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    },
    tableName: 'user_sessions',
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true, // Prevent XSS
    maxAge: parseInt(process.env.SESSION_MAXAGE || '3600000'), // 1 hour
    sameSite: 'strict' as const, // CSRF protection
  },
  name: 'sessionId', // Change default session name
};

// Session cleanup middleware
export function sessionCleanup() {
  return (req: any, res: any, next: any) => {
    // Regenerate session ID on privilege escalation
    if (req.user && req.session.privilegeEscalated) {
      req.session.regenerate((err: any) => {
        if (err) {
          console.error('Session regeneration failed:', err);
        }
        req.session.privilegeEscalated = false;
        next();
      });
    } else {
      next();
    }
  };
}
```

---

## 🛡️ API SECURITY MEASURES

### 1. API Authentication and Authorization
**Priority: CRITICAL - Implement within 24 hours**

```typescript
// server/apiAuth.ts - Enhanced API security
import jwt from 'jsonwebtoken';

// API key management
export const apiKeys = pgTable('api_keys', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  keyHash: varchar('key_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  permissions: jsonb('permissions').notNull(),
  lastUsed: timestamp('last_used'),
  expiresAt: timestamp('expires_at'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// JWT token validation with enhanced security
export async function validateJWT(token: string): Promise<any> {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!, {
      algorithms: ['HS256'],
      maxAge: '1h',
      issuer: 'mycareteam',
      audience: 'mycareteam-api'
    });
    
    // Check if token is in blacklist
    const isBlacklisted = await checkTokenBlacklist(token);
    if (isBlacklisted) {
      throw new Error('Token has been revoked');
    }
    
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

// API permission checking
export function requirePermission(permission: string) {
  return (req: any, res: any, next: any) => {
    const userPermissions = req.user?.permissions || [];
    if (!userPermissions.includes(permission)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}
```

### 2. CORS Configuration
**Priority: HIGH - Implement within 24 hours**

```typescript
// server/cors.ts - Secure CORS configuration
import cors from 'cors';

const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
  'http://localhost:3000', // Development
  'https://mycareteam.app', // Production
  'https://www.mycareteam.app' // Production with www
];

export const corsOptions = {
  origin: (origin: string | undefined, callback: Function) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow credentials (cookies, authorization headers)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'X-API-Key'
  ],
  maxAge: 86400 // 24 hours
};
```

---

## 🔍 MONITORING AND ALERTING

### 1. Security Monitoring Implementation
**Priority: HIGH - Implement within 72 hours**

```typescript
// server/securityMonitoring.ts - Security event monitoring
interface SecurityEvent {
  type: 'failed_login' | 'suspicious_activity' | 'privilege_escalation' | 'data_access';
  severity: 'low' | 'medium' | 'high' | 'critical';
  userId?: string;
  ipAddress: string;
  userAgent: string;
  details: any;
  timestamp: Date;
}

export async function logSecurityEvent(event: SecurityEvent) {
  // Log to database
  await db.insert(securityEvents).values(event);
  
  // Alert on critical events
  if (event.severity === 'critical') {
    await sendSecurityAlert(event);
  }
  
  // Check for patterns (multiple failed logins, etc.)
  await checkSecurityPatterns(event);
}

// Failed login tracking
export async function trackFailedLogin(ipAddress: string, username?: string) {
  const recentAttempts = await db
    .select()
    .from(securityEvents)
    .where(
      and(
        eq(securityEvents.type, 'failed_login'),
        eq(securityEvents.ipAddress, ipAddress),
        gte(securityEvents.timestamp, new Date(Date.now() - 15 * 60 * 1000))
      )
    );

  if (recentAttempts.length >= 5) {
    // Temporarily block IP
    await blockIP(ipAddress, 60); // Block for 60 minutes
    
    // Send alert
    await logSecurityEvent({
      type: 'suspicious_activity',
      severity: 'high',
      ipAddress,
      userAgent: '',
      details: { reason: 'Multiple failed login attempts', count: recentAttempts.length },
      timestamp: new Date()
    });
  }
}
```

### 2. Health Check and Monitoring Endpoints
**Priority: MEDIUM - Implement within 1 week**

```typescript
// server/monitoring.ts - Health and monitoring endpoints
app.get('/health', async (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
    environment: process.env.NODE_ENV,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    checks: {
      database: await checkDatabaseHealth(),
      redis: await checkRedisHealth(),
      externalAPIs: await checkExternalAPIs()
    }
  };

  const isHealthy = Object.values(health.checks).every(check => check.status === 'OK');
  res.status(isHealthy ? 200 : 503).json(health);
});

// Metrics endpoint for monitoring tools
app.get('/metrics', async (req, res) => {
  const metrics = {
    requests_total: await getRequestCount(),
    active_sessions: await getActiveSessionCount(),
    database_connections: await getDatabaseConnectionCount(),
    error_rate: await getErrorRate(),
    response_time_avg: await getAverageResponseTime()
  };
  
  res.json(metrics);
});
```

---

## ✅ SECURITY IMPLEMENTATION CHECKLIST

### Immediate (24 hours) ⚡
- [ ] Implement rate limiting on authentication endpoints
- [ ] Add security headers (Helmet.js)
- [ ] Configure CORS properly
- [ ] Set up HTTPS redirect
- [ ] Implement input sanitization

### High Priority (48-72 hours) 🔥
- [ ] Set up audit logging system
- [ ] Enhance password security validation
- [ ] Implement session security hardening
- [ ] Add API authentication improvements
- [ ] Configure database encryption

### Medium Priority (1 week) 📋
- [ ] Implement security monitoring
- [ ] Add health check endpoints
- [ ] Set up automated security scanning
- [ ] Configure backup encryption
- [ ] Implement IP blocking for suspicious activity

### Ongoing (Post-deployment) 🔄
- [ ] Regular security audits
- [ ] Penetration testing
- [ ] Dependency vulnerability scanning
- [ ] Security awareness training
- [ ] Incident response procedures

---

## 🚨 CRITICAL SECURITY REMINDER

**BEFORE GOING LIVE:**
1. **Change all default passwords and API keys**
2. **Review and update all environment variables**
3. **Ensure SSL certificates are properly configured**
4. **Test all security measures in staging environment**
5. **Conduct security audit/penetration testing**
6. **Set up monitoring and alerting**
7. **Prepare incident response plan**
8. **Train team on security protocols**

---

*Security Checklist Created: January 11, 2025*
*Review Required: Before Production Deployment*
*Next Update: Post-deployment + 30 days*