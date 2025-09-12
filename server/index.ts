// Load environment variables from .env file
import * as dotenv from 'dotenv';
dotenv.config();

import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import compression from "compression";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { 
  securityHeaders, 
  corsOptions, 
  generalRateLimiter, 
  sanitizeInput, 
  preventSQLInjection,
  secureResponse,
  secureErrorHandler,
  globalCSRFProtection,
  validateProductionEnvironment
} from "./middleware/security";

const app = express();

// Trust proxy for accurate IP addresses (required for rate limiting)
app.set('trust proxy', 1);

// Apply security middleware in correct order
app.use(securityHeaders); // Security headers first
app.use(cors(corsOptions)); // CORS configuration
app.use(compression()); // Enable gzip/deflate compression
app.use(cookieParser()); // Cookie parsing
app.use(generalRateLimiter); // Rate limiting
app.use(express.json({ limit: '10mb' })); // JSON parsing with size limit
app.use(express.urlencoded({ extended: false, limit: '10mb' })); // URL encoding with size limit
app.use(sanitizeInput); // Input sanitization
app.use(preventSQLInjection); // SQL injection prevention
app.use(secureResponse); // Secure response handling

// CRITICAL: Apply global CSRF protection BEFORE routes are registered
// This ensures ALL unsafe HTTP methods are protected by default
// PRODUCTION SECURITY: This provides centralized enforcement for all state-changing endpoints
app.use(globalCSRFProtection);

// Validate production environment security requirements
validateProductionEnvironment();

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  // Use secure error handler
  app.use(secureErrorHandler);

  // Initialize WebSocket server for real-time updates
  try {
    const { initializeWebSocket } = await import("./websocket");
    initializeWebSocket(server);
    log("WebSocket server initialized");
  } catch (error) {
    log(`WebSocket initialization failed: ${error}`);
  }

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
