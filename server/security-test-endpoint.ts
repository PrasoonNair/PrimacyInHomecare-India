// Security Testing Endpoint for Production Readiness Validation
import type { Express } from "express";
import { securityAuditor } from './security-audit';
import { strictRateLimiter } from './middleware/security';
import { authenticateToken, authorize, demoModeGuard } from './middleware/auth';

export function registerSecurityTestEndpoint(app: Express) {
  // Security audit endpoint - CRITICAL for production validation
  app.get("/api/security/audit", 
    strictRateLimiter,
    authenticateToken, 
    authorize(["super-admin"]), 
    demoModeGuard,
    async (req, res) => {
      try {
        const auditResult = await securityAuditor.performComprehensiveAudit();
        
        // Generate detailed security report
        const report = await securityAuditor.generateSecurityReport();
        
        res.json({
          ...auditResult,
          detailedReport: report,
          timestamp: new Date().toISOString(),
          systemInfo: {
            nodeEnv: process.env.NODE_ENV,
            demoMode: process.env.DEMO_MODE
          }
        });
      } catch (error) {
        console.error('Security audit failed:', error);
        res.status(500).json({ 
          error: 'Security audit failed',
          details: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
  );

  // CSRF validation endpoint
  app.post("/api/security/test-csrf", 
    strictRateLimiter,
    authenticateToken,
    authorize(["super-admin"]),
    async (req, res) => {
      res.json({ 
        message: 'CSRF protection working',
        timestamp: new Date().toISOString()
      });
    }
  );
}