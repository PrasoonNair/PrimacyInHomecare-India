import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import { authService } from "./authService";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: true,
    name: 'connect.sid',
    cookie: {
      httpOnly: false, // Allow JavaScript access for debugging
      secure: false, // Set to false for non-HTTPS environments
      maxAge: sessionTtl,
      sameSite: 'lax', // Use 'lax' for better compatibility in single-origin setup
      path: '/',
      domain: undefined // Let browser decide
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUserForOIDC(
  claims: any,
) {
  // For Replit Auth, we need to handle the user ID specially in upsertUser
  await storage.upsertUser({
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
    authMethod: "replit",
    replitUserId: claims["sub"],
    lastLogin: new Date(),
  }, claims["sub"]);
}

export async function setupMultiAuth(app: Express) {
  app.set("trust proxy", 1);
  
  // Essential CORS for session cookies to work properly
  app.use((req, res, next) => {
    // Log session info for debugging
    console.log(`${req.method} ${req.path} - Session ID: ${req.sessionID}`);
    console.log(`Cookies: ${req.headers.cookie || 'None'}`);
    
    // Set CORS headers for credentials - be more specific about origin
    const origin = req.headers.origin;
    const allowedOrigins = [
      'http://localhost:5000',
      'https://localhost:5000',
      process.env.REPLIT_DEV_DOMAIN,
      // Add any additional allowed origins from environment
      ...(process.env.REPLIT_DOMAINS ? process.env.REPLIT_DOMAINS.split(',').map(d => `https://${d}`) : [])
    ].filter(Boolean);
    
    if (origin && allowedOrigins.includes(origin)) {
      res.header('Access-Control-Allow-Origin', origin);
    } else {
      res.header('Access-Control-Allow-Origin', 'http://localhost:5000');
    }
    
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin,X-Requested-With,Content-Type,Accept,Authorization,Cache-Control,Pragma');
    
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });
  
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Setup Replit OIDC strategy
  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUserForOIDC(tokens.claims());
    verified(null, user);
  };

  for (const domain of process.env
    .REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }

  // Setup Local (password-based) strategy
  passport.use(new LocalStrategy({
    usernameField: 'username',
    passwordField: 'password',
    passReqToCallback: true
  }, async (req: any, username: string, password: string, done) => {
    try {
      const role = req.body.role;
      if (!role) {
        return done(null, false, { message: 'Role is required' });
      }

      const user = await authService.authenticateWithPassword(
        { username, password, role },
        req.ip,
        req.get('User-Agent')
      );

      if (user) {
        return done(null, { 
          id: user.id,
          username: user.username,
          role: user.role,
          authMethod: 'password',
          userInfo: user
        });
      } else {
        return done(null, false, { message: 'Invalid credentials' });
      }
    } catch (error) {
      return done(error);
    }
  }));

  passport.serializeUser((user: any, cb) => {
    console.log('Serializing user:', user);
    cb(null, user);
  });
  
  passport.deserializeUser((user: any, cb) => {
    console.log('Deserializing user:', user);
    cb(null, user);
  });

  // Authentication routes
  app.post('/api/auth/login', passport.authenticate('local'), (req, res) => {
    res.json({ 
      success: true, 
      user: req.user,
      message: 'Login successful'
    });
  });

  // Password-based login route (without role requirement)
  app.post('/api/auth/password-login', async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Username and password are required' 
        });
      }

      // Find credential and authenticate
      const user = await (authService as any).authenticateWithoutRole(username, password);
      
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: 'Invalid credentials' 
        });
      }

      // Log in the user manually and force session save
      const userSession = { 
        id: user.id,
        username: user.username,
        role: user.role,
        authMethod: 'password',
        userInfo: user
      };

      req.login(userSession, (err) => {
        if (err) {
          console.error('Login error:', err);
          return res.status(500).json({ 
            success: false, 
            message: 'Login failed' 
          });
        }
        
        // Manually save session and ensure cookie is set
        req.session.save((err) => {
          if (err) {
            console.error('Session save error:', err);
          } else {
            console.log('Session force-saved successfully with ID:', req.sessionID);
            console.log('User authenticated:', req.user);
          }
        });
        
        res.json({ 
          success: true, 
          user: {
            id: user.id,
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            district: user.district
          },
          sessionId: req.sessionID, // For debugging
          message: 'Login successful'
        });
      });
    } catch (error) {
      console.error('Password login error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Internal server error' 
      });
    }
  });

  app.get('/api/login', (req, res, next) => {
    const domain = req.get("host");
    const strategy = `replitauth:${domain}`;
    
    // Check if strategy exists by trying to authenticate
    try {
      passport.authenticate(strategy)(req, res, next);
    } catch (error) {
      res.status(400).json({ error: 'Authentication not configured for this domain' });
    }
  });

  app.get('/api/callback', (req, res, next) => {
    const domain = req.get("host");
    const strategy = `replitauth:${domain}`;
    
    // Check if strategy exists by trying to authenticate
    try {
      passport.authenticate(strategy)(req, res, next);
    } catch (error) {
      res.status(400).json({ error: 'Authentication not configured for this domain' });
    }
  }, (req, res) => {
    res.redirect('/');
  });

  app.get('/api/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error('Logout error:', err);
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.redirect('/');
    });
  });
}

export function isAuthenticated(req: any, res: any, next: any) {
  console.log('Auth check - Session ID:', req.sessionID);
  console.log('Auth check - User object:', req.user);
  console.log('Auth check - Is authenticated:', req.isAuthenticated());
  
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  // Ensure user ID is accessible for both auth methods
  if (!req.user.id && req.user.userInfo?.id) {
    req.user.id = req.user.userInfo.id;
  }
  
  next();
}

export function requireRole(allowedRoles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const userRole = req.user?.role || req.user?.userInfo?.role;
    
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: "Forbidden: Insufficient permissions" });
    }

    next();
  };
}