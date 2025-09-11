import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import cors from 'cors';
import crypto from 'crypto';

// Security Headers Middleware
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
});

// CORS Configuration - Fixed for proper development and production use
export const corsOptions: cors.CorsOptions = {
  origin: function (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    // In development, allow same-origin requests (no origin header) for Vite assets
    if (!origin) {
      return callback(null, true);
    }
    
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000', 
      'http://localhost:5000',
      'http://127.0.0.1:5000',
      'http://0.0.0.0:5000'
    ];
    
    // Allow Replit preview URLs in development
    if (process.env.NODE_ENV === 'development') {
      // Match Replit URLs like: https://18f9131a-8949-4f87-b514-93d689646037-00-1s5kywkwqqtra.riker.replit.dev
      const replitUrlPattern = /^https:\/\/[a-zA-Z0-9\-]+\.([a-zA-Z0-9\-]+\.)?replit\.dev$/;
      if (replitUrlPattern.test(origin)) {
        return callback(null, true);
      }
    }
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      // Log CORS violations for security monitoring
      logSecurityEvent('CORS_VIOLATION', {
        origin,
        allowedOrigins,
        timestamp: new Date().toISOString()
      });
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies for authentication
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'X-CSRF-Token',
    'X-Demo-Role'
  ]
};

// Rate Limiting Configurations
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

export const generalRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requests per minute
  message: 'Too many requests, please slow down',
  standardHeaders: true,
  legacyHeaders: false,
});

export const strictRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute for sensitive operations
  message: 'Rate limit exceeded for this operation',
  standardHeaders: true,
  legacyHeaders: false,
});

// CSRF Protection - Server-side session-based CSRF tokens
interface CsrfRequest extends Request {
  csrfToken?: () => string;
  user?: any;
}

// Use authenticated user ID as session identifier instead of client-controlled sessionId
const csrfTokens = new Map<string, { token: string; expires: number }>();

export const generateCSRFToken = (userId: string): string => {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = Date.now() + (60 * 60 * 1000); // 1 hour
  
  // Clean up expired tokens periodically
  cleanupExpiredTokens();
  
  csrfTokens.set(userId, { token, expires });
  return token;
};

// Clean up expired CSRF tokens to prevent memory leaks
const cleanupExpiredTokens = () => {
  const now = Date.now();
  for (const [userId, tokenData] of Array.from(csrfTokens.entries())) {
    if (tokenData.expires < now) {
      csrfTokens.delete(userId);
    }
  }
};

export const csrfProtection = (req: CsrfRequest, res: Response, next: NextFunction) => {
  // Skip CSRF for GET, HEAD, and OPTIONS requests (safe methods)
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  // CSRF protection requires authentication first
  if (!req.user || !req.user.id) {
    return res.status(401).json({ error: 'Authentication required for CSRF protection' });
  }

  const providedToken = req.headers['x-csrf-token'] as string;

  if (!providedToken) {
    return res.status(403).json({ error: 'CSRF token missing' });
  }

  const storedToken = csrfTokens.get(req.user.id);
  
  if (!storedToken || storedToken.expires < Date.now()) {
    csrfTokens.delete(req.user.id);
    return res.status(403).json({ error: 'CSRF token expired' });
  }

  // Use timing-safe comparison to prevent timing attacks
  if (!crypto.timingSafeEqual(Buffer.from(storedToken.token), Buffer.from(providedToken))) {
    logSecurityEvent('CSRF_ATTACK', {
      userId: req.user.id,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  next();
};

// Input Sanitization
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  const sanitize = (obj: any): any => {
    if (typeof obj === 'string') {
      // Remove potential XSS vectors
      return obj
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
        .trim();
    } else if (Array.isArray(obj)) {
      return obj.map(sanitize);
    } else if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        sanitized[key] = sanitize(obj[key]);
      }
      return sanitized;
    }
    return obj;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);
  
  next();
};

// SQL Injection Prevention
export const preventSQLInjection = (req: Request, res: Response, next: NextFunction) => {
  const hasSQLKeywords = (str: string): boolean => {
    const sqlKeywords = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|CREATE|ALTER|EXEC|EXECUTE|SCRIPT|JAVASCRIPT|EVAL)\b)/gi;
    return sqlKeywords.test(str);
  };

  const checkForInjection = (obj: any): boolean => {
    if (typeof obj === 'string') {
      return hasSQLKeywords(obj);
    } else if (Array.isArray(obj)) {
      return obj.some(checkForInjection);
    } else if (obj && typeof obj === 'object') {
      return Object.values(obj).some(checkForInjection);
    }
    return false;
  };

  if (checkForInjection(req.body) || checkForInjection(req.query) || checkForInjection(req.params)) {
    return res.status(400).json({ error: 'Invalid input detected' });
  }

  next();
};

// Security Event Logging
export const logSecurityEvent = (event: string, details: any) => {
  console.log(`[SECURITY] ${new Date().toISOString()} - ${event}:`, details);
  // In production, send to SIEM or logging service
};

// Response Data Filtering
export const filterSensitiveData = (data: any): any => {
  const sensitiveFields = ['password', 'passwordHash', 'ssn', 'creditCard', 'cvv', 'pin'];
  
  const filter = (obj: any): any => {
    if (Array.isArray(obj)) {
      return obj.map(filter);
    } else if (obj && typeof obj === 'object') {
      const filtered: any = {};
      for (const key in obj) {
        if (sensitiveFields.includes(key.toLowerCase())) {
          filtered[key] = '[REDACTED]';
        } else {
          filtered[key] = filter(obj[key]);
        }
      }
      return filtered;
    }
    return obj;
  };

  return filter(data);
};

// Secure JSON Response
export const secureResponse = (req: Request, res: Response, next: NextFunction) => {
  const originalJson = res.json;
  
  res.json = function(data: any) {
    // Filter sensitive data before sending
    const filteredData = filterSensitiveData(data);
    
    // Add security headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    
    return originalJson.call(this, filteredData);
  };
  
  next();
};

// Error Handler that doesn't leak information
export const secureErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  logSecurityEvent('ERROR', {
    path: req.path,
    method: req.method,
    ip: req.ip,
    error: err.message
  });

  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(500).json({
    error: isDevelopment ? err.message : 'An error occurred',
    ...(isDevelopment && { stack: err.stack })
  });
};