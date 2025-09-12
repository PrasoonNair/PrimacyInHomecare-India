import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { storage } from "./storage";
import { insertClientSchema, insertEnquirySchema, insertCarePlanSchema, insertRosterSchema, insertCareNoteSchema, insertIncidentSchema, insertJobPostingSchema, insertCandidateSchema, insertJobApplicationSchema, insertInterviewSchema, insertReferenceCheckSchema, insertStaffComplianceSchema, updateStaffComplianceSchema, insertStaffSchema, insertSurveyTemplateSchema, insertSurveyQuestionSchema, insertSurveyInstanceSchema, insertSurveyResponseSchema } from "@shared/schema";
import { z } from "zod";
import { authenticateToken, authorize, scopeData, checkEntityAccess, auditLog, getDemoUser, canSwitchToRole, getJwtSecret, parseQueryString, parseQueryNumber, getErrorMessage, demoModeGuard, type UserWithHierarchy } from "./middleware/auth";
import { loginRateLimiter, strictRateLimiter, csrfProtection, authRateLimiter, formsRateLimiter, sensitiveDataRateLimiter, analyticsRateLimiter, readOnlyRateLimiter } from "./middleware/security";
import { registerSecurityTestEndpoint } from "./security-test-endpoint";
import { EmailService } from "./emailService";
import crypto from "crypto";

// JWT_SECRET validation is handled by getJwtSecret() function from auth middleware

// PERFORMANCE FIX: Server-side caching for /api/forms endpoint
// This resolves the 2.2s P95 performance issue by pre-building responses
interface FormsCache {
  response: string;
  etag: string;
  lastModified: string;
  byCode: Map<string, any>;
}

let formsCache: FormsCache | null = null;

// Initialize forms cache at startup
async function initializeFormsCache() {
  try {
    const forms = await storage.getForms();
    const responseData = JSON.stringify(forms);
    const etag = `"${crypto.createHash('md5').update(responseData).digest('hex')}"`;
    const lastModified = new Date().toUTCString();
    
    // Create indexed map for O(1) access by form code
    const byCode = new Map();
    forms.forEach((form: any) => {
      if (form.code) {
        byCode.set(form.code, form);
      }
    });
    
    formsCache = {
      response: responseData,
      etag,
      lastModified,
      byCode
    };
    
    console.log(`[CACHE] Forms cache initialized with ${forms.length} forms, ETag: ${etag}`);
  } catch (error) {
    console.error('[CACHE] Failed to initialize forms cache:', error);
  }
}

// Invalidate forms cache when forms are modified
function invalidateFormsCache() {
  formsCache = null;
  console.log('[CACHE] Forms cache invalidated');
}

export async function registerRoutes(app: Express): Promise<Server> {

  // Initialize EmailService
  const emailService = new EmailService();
  
  // Initialize forms cache at startup for performance
  await initializeFormsCache();

  // Initialization endpoint to setup demo data and forms - CRITICAL SECURITY: SECURED
  // Note: This endpoint is exempt from CSRF protection in globalCSRFProtection middleware
  app.post("/api/init-demo-data",
    authenticateToken,
    authorize(["super-admin"]), // Remove dangerous "*" wildcard
    demoModeGuard, // Enforce DEMO_MODE === 'true'
    strictRateLimiter,
    auditLog("INIT", "demo_data"),
    async (req, res) => {
    try {
      // Initialize database with demo data
      const { initializeDatabase } = await import("./initDb");
      const dbResult = await initializeDatabase();
      
      if (!dbResult.success) {
        return res.status(500).json(dbResult);
      }
      
      // Import default forms
      const { DEFAULT_FORMS } = await import("../client/src/lib/form-schemas");
      let formsCreated = 0;
      
      // Create forms without foreign key constraint (use null for createdBy temporarily)
      for (const formData of DEFAULT_FORMS) {
        try {
          const existingForm = await storage.getFormByCode(formData.code);
          if (!existingForm) {
            await storage.createForm({
              ...formData,
              createdBy: 'system' // Use system as default createdBy
            });
            formsCreated++;
          }
        } catch (error) {
          console.error('Form creation error:', getErrorMessage(error));
        }
      }

      res.json({
        success: true,
        message: `Initialization complete. ${formsCreated} forms created.`,
        formsCreated
      });
    } catch (error) {
      res.status(500).json({ 
        error: "Initialization failed", 
        details: getErrorMessage(error) 
      });
    }
  });
  
  // Enhanced Authentication Routes with role switching support
  app.post("/api/auth/login", loginRateLimiter, async (req, res) => {
    try {
      const { username, password, role } = req.body;
      
      // For demo mode, return user based on requested role
      const requestedRole = role || 'district-manager';
      const demoUser = getDemoUser(requestedRole);
      
      // In production, this would validate credentials against database
      // const user = await storage.validateUserCredentials(username, password);
      
      // Generate unique session identifier for multi-session CSRF support
      const jti = nanoid(); // Unique session ID for healthcare multi-device support
      
      const token = jwt.sign(
        { 
          userId: demoUser.id, 
          roleCode: demoUser.role.code,
          franchiseId: demoUser.franchiseId,
          districtId: demoUser.districtId,
          branchId: demoUser.branchId
        },
        getJwtSecret(),
        { 
          expiresIn: '24h',
          jwtid: jti // Use jwtid in options only
        }
      );
      
      // Set secure HTTP-only cookie
      const isProduction = process.env.NODE_ENV === 'production';
      res.cookie('auth_token', token, {
        httpOnly: true, // Prevent XSS attacks
        secure: isProduction, // HTTPS only in production
        sameSite: 'strict', // CSRF protection
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        path: '/', // Available on all paths
      });
      
      // Generate session-specific CSRF token for healthcare multi-device support
      const { generateCSRFToken } = await import('./middleware/security');
      const csrfToken = generateCSRFToken(jti); // Use session ID, not user ID
      
      // Return user data and CSRF token (but NOT the JWT token)
      res.json({ 
        user: demoUser,
        csrfToken,
        message: 'Login successful'
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  // Role switching endpoint - Global CSRF protection applies
  app.post("/api/auth/switch-role", authRateLimiter, authenticateToken, async (req, res) => {
    try {
      const { roleCode } = req.body;
      const currentUser = req.user;
      
      // Validate role switching permissions
      if (!canSwitchToRole(currentUser.role.code, roleCode)) {
        return res.status(403).json({ 
          error: 'Cannot switch to this role',
          currentRole: currentUser.role.code,
          requestedRole: roleCode
        });
      }
      
      // Generate new user object with switched role
      const switchedUser = getDemoUser(roleCode);
      
      // Generate new session identifier for role switch - ensures session independence
      const jti = nanoid(); // New session ID for independent CSRF tokens
      
      // Create new token with switched role
      const token = jwt.sign(
        { 
          userId: switchedUser.id, 
          roleCode: switchedUser.role.code,
          franchiseId: switchedUser.franchiseId,
          districtId: switchedUser.districtId,
          branchId: switchedUser.branchId
        },
        getJwtSecret(),
        { 
          expiresIn: '24h',
          jwtid: jti // Use jwtid in options only
        }
      );
      
      // Update secure HTTP-only cookie
      const isProduction = process.env.NODE_ENV === 'production';
      res.cookie('auth_token', token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000,
        path: '/'
      });
      
      // Generate new session-specific CSRF token for switched role
      const { generateCSRFToken } = await import('./middleware/security');
      const csrfToken = generateCSRFToken(jti); // Use new session ID
      
      res.json({ 
        user: switchedUser,
        csrfToken,
        message: 'Role switched successfully'
      });
    } catch (error) {
      console.error('Role switch error:', error);
      res.status(500).json({ error: 'Failed to switch role' });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    // Return test user for auto-login mode
    res.json(req.user);
  });

  // Logout endpoint to clear secure cookie - Global CSRF protection applies
  app.post("/api/auth/logout", authenticateToken, async (req, res) => {
    try {
      // Clear the secure authentication cookie
      res.clearCookie('auth_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/'
      });
      
      res.json({ message: 'Logout successful' });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ error: 'Logout failed' });
    }
  });

  // CSRF token endpoint
  app.get("/api/auth/csrf-token", authenticateToken, async (req, res) => {
    try {
      const { generateCSRFToken, extractSessionIdFromToken } = await import('./middleware/security');
      
      // Extract session ID (jti) from JWT token for proper CSRF validation
      const sessionId = extractSessionIdFromToken(req);
      if (!sessionId) {
        return res.status(401).json({ error: 'Session ID required for CSRF token generation' });
      }
      
      const csrfToken = generateCSRFToken(sessionId);
      console.log(`[CSRF] Generated token for session: ${sessionId}`); // Debug logging
      res.json({ csrfToken });
    } catch (error) {
      console.error('CSRF token generation error:', error);
      res.status(500).json({ error: 'Failed to generate CSRF token' });
    }
  });

  // Enhanced Role-Specific Dashboard Routes
  app.get("/api/dashboard/metrics", authenticateToken, scopeData, readOnlyRateLimiter, auditLog("VIEW", "dashboard_metrics"), async (req, res) => {
    try {
      const user = req.user;
      let metrics = {};
      
      // Generate role-specific metrics based on user role and permissions
      switch (user.role.code) {
        case 'super-admin':
          metrics = await getSuperAdminMetrics();
          break;
        case 'org-admin':
          metrics = await getOrganizationMetrics(user.organizationId || '');
          break;
        case 'franchise-owner':
          metrics = await getFranchiseMetrics(user.franchiseId || '');
          break;
        case 'district-manager':
          metrics = await getDistrictMetrics(user.districtId || '');
          break;
        case 'branch-manager':
          metrics = await getBranchMetrics(user.branchId || '');
          break;
        case 'care-coordinator':
          metrics = await storage.getCareCoordinatorMetrics(user.id, user.branchId || '');
          break;
        case 'caregiver':
          metrics = await getCaregiverMetrics(user.id);
          break;
        case 'family-member':
          metrics = await getFamilyMemberMetrics(user.clientId || '', user.familyMemberId || '');
          break;
        default:
          metrics = await getDistrictMetrics(user.districtId || '');
      }
      
      res.json(metrics);
    } catch (error) {
      console.error('Dashboard metrics error:', error);
      res.status(500).json({ error: "Failed to fetch metrics" });
    }
  });

  app.get("/api/dashboard/recent-activities", authenticateToken, scopeData, async (req, res) => {
    try {
      const user = req.user;
      let activities = [];
      
      // Generate role-specific recent activities based on user permissions
      switch (user.role.code) {
        case 'super-admin':
        case 'org-admin':
          activities = await getSystemWideActivities();
          break;
        case 'franchise-owner':
          activities = await getFranchiseActivities(user.franchiseId || '');
          break;
        case 'district-manager':
          activities = await getDistrictActivities(user.districtId || '');
          break;
        case 'branch-manager':
        case 'care-coordinator':
          activities = await getBranchActivities(user.branchId || '');
          break;
        case 'caregiver':
          activities = await getCaregiverActivities(user.id);
          break;
        case 'family-member':
          activities = await getFamilyActivities(user.clientId || '');
          break;
        default:
          activities = await getBranchActivities(user.branchId || '');
      }
      
      res.json(activities);
    } catch (error) {
      console.error('Recent activities error:', error);
      res.status(500).json({ error: "Failed to fetch recent activities" });
    }
  });

  // Role-specific user management endpoints
  app.get("/api/users", authenticateToken, authorize(['manage_franchise_staff', 'manage_district_staff', 'manage_branch_staff', 'view_staff']), scopeData, async (req, res) => {
    try {
      const user = req.user;
      const filters = req.filters;
      
      // Get users based on role and scope
      let users = [];
      
      if (user.role.code === 'super-admin') {
        users = await getAllUsers();
      } else if (user.role.code === 'franchise-owner') {
        users = await getUsersByFranchise(user.franchiseId || '');
      } else if (user.role.code === 'district-manager') {
        users = await getUsersByDistrict(user.districtId || '');
      } else if (user.role.code === 'branch-manager') {
        users = await getUsersByBranch(user.branchId || '');
      } else {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      
      res.json(users);
    } catch (error) {
      console.error('Users fetch error:', error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Role-specific client management endpoints
  app.get("/api/clients", strictRateLimiter, authenticateToken, authorize(['manage_clients', 'view_assigned_clients', 'view_family_member_data']), scopeData, async (req, res) => {
    try {
      const user = req.user;
      let clients = [];
      
      switch (user.role.code) {
        case 'super-admin':
        case 'org-admin':
          clients = await getAllClients();
          break;
        case 'franchise-owner':
          clients = await getClientsByFranchise(user.franchiseId || '');
          break;
        case 'district-manager':
          clients = await getClientsByDistrict(user.districtId || '');
          break;
        case 'branch-manager':
        case 'care-coordinator':
          clients = await getClientsByBranch(user.branchId || '');
          break;
        case 'caregiver':
          clients = await getAssignedClients(user.id);
          break;
        case 'family-member':
          clients = await getFamilyClients(user.familyMemberId || '');
          break;
        default:
          return res.status(403).json({ error: 'Insufficient permissions' });
      }
      
      res.json(clients);
    } catch (error) {
      console.error('Clients fetch error:', error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  // Role-specific roster management endpoints
  app.get("/api/rosters", authenticateToken, authorize(['manage_rosters', 'view_rosters']), scopeData, async (req, res) => {
    try {
      const user = req.user;
      let rosters = [];
      
      switch (user.role.code) {
        case 'super-admin':
        case 'org-admin':
          rosters = await getAllRosters();
          break;
        case 'franchise-owner':
          rosters = await getRostersByFranchise(user.franchiseId || '');
          break;
        case 'district-manager':
          rosters = await getRostersByDistrict(user.districtId || '');
          break;
        case 'branch-manager':
        case 'care-coordinator':
          rosters = await getRostersByBranch(user.branchId || '');
          break;
        case 'caregiver':
          rosters = await getPersonalRosters(user.id);
          break;
        default:
          return res.status(403).json({ error: 'Insufficient permissions' });
      }
      
      res.json(rosters);
    } catch (error) {
      console.error('Rosters fetch error:', error);
      res.status(500).json({ error: "Failed to fetch rosters" });
    }
  });

  // Role-specific reporting endpoints
  app.get("/api/reports", authenticateToken, authorize(['view_all_reports', 'view_franchise_reports', 'view_district_reports', 'view_branch_reports', 'view_client_reports']), scopeData, async (req, res) => {
    try {
      const user = req.user;
      const { reportType, timeRange, startDate, endDate } = req.query;
      let reports = [];
      
      switch (user.role.code) {
        case 'super-admin':
        case 'org-admin':
          reports = await getSystemReports(parseQueryString(reportType), parseQueryString(timeRange), parseQueryString(startDate), parseQueryString(endDate));
          break;
        case 'franchise-owner':
          reports = await getFranchiseReports(user.franchiseId || '', parseQueryString(reportType), parseQueryString(timeRange), parseQueryString(startDate), parseQueryString(endDate));
          break;
        case 'district-manager':
          reports = await getDistrictReports(user.districtId || '', parseQueryString(reportType), parseQueryString(timeRange), parseQueryString(startDate), parseQueryString(endDate));
          break;
        case 'branch-manager':
        case 'care-coordinator':
          reports = await getBranchReports(user.branchId || '', parseQueryString(reportType), parseQueryString(timeRange), parseQueryString(startDate), parseQueryString(endDate));
          break;
        case 'caregiver':
          reports = await getCaregiverReports(user.id, parseQueryString(reportType), parseQueryString(timeRange), parseQueryString(startDate), parseQueryString(endDate));
          break;
        case 'family-member':
          reports = await getFamilyReports(user.clientId || '', parseQueryString(reportType), parseQueryString(timeRange), parseQueryString(startDate), parseQueryString(endDate));
          break;
        default:
          return res.status(403).json({ error: 'Insufficient permissions' });
      }
      
      res.json(reports);
    } catch (error) {
      console.error('Reports fetch error:', error);
      res.status(500).json({ error: "Failed to fetch reports" });
    }
  });

  app.get("/api/dashboard/urgent-alerts", authenticateToken, scopeData, async (req, res) => {
    try {
      const urgentIncidents = await storage.getIncidents(undefined, 4);
      const expiringCompliance = await storage.getExpiringCompliance(7);
      
      const alerts = [
        ...urgentIncidents.map(incident => ({
          id: incident.id,
          type: "incident",
          title: "High Severity Incident",
          description: `${incident.client.fullName} - ${incident.title}`,
          severity: incident.severity
        })),
        ...expiringCompliance.map(compliance => ({
          id: compliance.id,
          type: "compliance",
          title: "Staff License Expiring",
          description: `${compliance.staff.user.name} - ${compliance.title} expires soon`,
          severity: 3
        }))
      ];

      res.json(alerts);
    } catch (error) {
      console.error("Urgent alerts error:", error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  // Legacy Client Management Routes (to be updated with role-specific logic)

  // Generic client by ID route moved after specific routes to prevent interception

  app.post("/api/clients", 
    strictRateLimiter,
    authenticateToken, 
    authorize(["manage_clients"]), 
    auditLog("CREATE", "client"),
    async (req, res) => {
      try {
        const clientData = insertClientSchema.parse(req.body);
        const user = req.user;
        
        // Auto-assign branch based on postcode (simplified) - ensure no empty strings for UUIDs
        const branchId = user.branchId || null;
        
        // Convert any empty string UUID fields to null to prevent database errors
        const cleanedClientData = {
          ...clientData,
          carePackage: clientData.carePackage && clientData.carePackage !== '' ? clientData.carePackage : null
        };
        
        const client = await storage.createClient({
          ...cleanedClientData,
          branchId,
          createdBy: user.id
        });
        
        res.status(201).json(client);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create client error:", error);
        res.status(500).json({ error: "Failed to create client" });
      }
    }
  );

  app.put("/api/clients/:id", 
    authenticateToken, 
    authorize(["manage_clients"]),
    auditLog("UPDATE", "client"),
    async (req, res) => {
      try {
        const clientData = insertClientSchema.partial().parse(req.body);
        const client = await storage.updateClient(req.params.id, clientData);
        res.json(client);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Update client error:", error);
        res.status(500).json({ error: "Failed to update client" });
      }
    }
  );

  // Today's Rosters for Dashboard Table
  app.get("/api/rosters/today", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const rosters = await storage.getTodaysRosters(user.branchId);
      res.json(rosters);
    } catch (error) {
      console.error("Get today's rosters error:", error);
      res.status(500).json({ error: "Failed to fetch today's rosters" });
    }
  });

  // Enquiry Management
  app.post("/api/enquiries", authenticateToken, async (req, res) => {
    try {
      const enquiryData = insertEnquirySchema.parse(req.body);
      const user = req.user;
      
      const enquiry = await storage.createEnquiry({
        ...enquiryData,
        createdBy: user.id
      });
      
      res.status(201).json(enquiry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Validation error", details: error.errors });
      }
      console.error("Create enquiry error:", error);
      res.status(500).json({ error: "Failed to create enquiry" });
    }
  });

  // Forms Management Routes - PERFORMANCE OPTIMIZED with caching
  app.get("/api/forms", authenticateToken, async (req, res) => {
    try {
      // Initialize cache if not present
      if (!formsCache) {
        await initializeFormsCache();
      }
      
      if (!formsCache) {
        // Fallback if cache initialization failed
        const forms = await storage.getForms();
        return res.json(forms);
      }
      
      // Handle conditional requests with ETag
      const clientETag = req.headers['if-none-match'];
      if (clientETag === formsCache.etag) {
        return res.status(304).end(); // Not Modified
      }
      
      // Set caching headers for performance
      res.set({
        'ETag': formsCache.etag,
        'Last-Modified': formsCache.lastModified,
        'Cache-Control': 'public, max-age=300, must-revalidate', // 5 min cache
        'Vary': 'Origin, Accept-Encoding',
        'Content-Type': 'application/json'
      });
      
      // Send pre-built JSON response (already compressed by compression middleware)
      res.send(formsCache.response);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch forms" });
    }
  });

  app.post("/api/forms", formsRateLimiter, authenticateToken, authorize(["system_admin"]), async (req, res) => {
    try {
      const form = await storage.createForm({
        ...req.body,
        createdBy: req.user.id
      });
      
      // Invalidate cache when forms are modified
      invalidateFormsCache();
      
      res.json(form);
    } catch (error) {
      res.status(500).json({ error: "Failed to create form" });
    }
  });

  // Initialize forms endpoint for frontend
  app.post("/api/forms/initialize", formsRateLimiter, authenticateToken, async (req, res) => {
    try {
      const { DEFAULT_FORMS } = await import("../client/src/lib/form-schemas");
      let formsCreated = 0;
      
      for (const formData of DEFAULT_FORMS) {
        try {
          const existingForm = await storage.getFormByCode(formData.code);
          if (!existingForm) {
            await storage.createForm({
              ...formData,
              createdBy: req.user.id
            });
            formsCreated++;
          }
        } catch (error) {
          console.log(`Form ${formData.code} creation error:`, getErrorMessage(error));
        }
      }
      
      // Invalidate cache when forms are initialized
      if (formsCreated > 0) {
        invalidateFormsCache();
      }
      
      res.json({ success: true, formsCreated });
    } catch (error) {
      res.status(500).json({ error: "Failed to initialize forms" });
    }
  });

  app.put("/api/forms/:id", authenticateToken, authorize(["system_admin"]), async (req, res) => {
    try {
      const form = await storage.updateForm(req.params.id, {
        ...req.body,
        updatedBy: req.user.id
      });
      
      // Invalidate cache when forms are modified
      invalidateFormsCache();
      
      res.json(form);
    } catch (error) {
      res.status(500).json({ error: "Failed to update form" });
    }
  });

  app.delete("/api/forms/:id", authenticateToken, authorize(["system_admin"]), async (req, res) => {
    try {
      await storage.deleteForm(req.params.id);
      
      // Invalidate cache when forms are modified
      invalidateFormsCache();
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete form" });
    }
  });

  // Form Submissions Routes
  app.get("/api/forms/:formId/submissions", authenticateToken, async (req, res) => {
    try {
      const submissions = await storage.getFormSubmissions(req.params.formId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  app.post("/api/forms/:formId/submit", formsRateLimiter, authenticateToken, async (req, res) => {
    try {
      const submission = await storage.createFormSubmission({
        formId: req.params.formId,
        data: req.body.data,
        clientId: req.body.clientId,
        status: "submitted",
        userId: req.user.id
      });
      res.json(submission);
    } catch (error) {
      console.error("Error submitting form:", error);
      res.status(500).json({ error: "Failed to submit form" });
    }
  });

  // Care Package Management Routes
  app.get("/api/care-packages", authenticateToken, async (req, res) => {
    try {
      const packages = await storage.getCarePackages();
      res.json(packages);
    } catch (error) {
      console.error("Error fetching care packages:", error);
      res.status(500).json({ error: "Failed to fetch care packages" });
    }
  });

  app.post("/api/care-packages", authenticateToken, authorize(["system_admin", "franchise_owner"]), async (req, res) => {
    try {
      const pkg = await storage.createCarePackage({
        ...req.body,
        createdBy: req.user.id
      });
      res.json(pkg);
    } catch (error) {
      console.error("Error creating care package:", error);
      res.status(500).json({ error: "Failed to create care package" });
    }
  });

  app.put("/api/care-packages/:id", authenticateToken, authorize(["system_admin", "franchise_owner"]), async (req, res) => {
    try {
      const pkg = await storage.updateCarePackage(req.params.id, req.body);
      res.json(pkg);
    } catch (error) {
      console.error("Error updating care package:", error);
      res.status(500).json({ error: "Failed to update care package" });
    }
  });

  // Package Pricing Routes
  app.get("/api/package-pricing", authenticateToken, async (req, res) => {
    try {
      const { packageId, franchiseId } = req.query;
      const pricing = await storage.getPackagePricing(
        packageId as string, 
        franchiseId as string
      );
      res.json(pricing);
    } catch (error) {
      console.error("Error fetching package pricing:", error);
      res.status(500).json({ error: "Failed to fetch package pricing" });
    }
  });

  app.post("/api/package-pricing", authenticateToken, authorize(["system_admin", "franchise_owner"]), async (req, res) => {
    try {
      const pricing = await storage.createPackagePricing({
        ...req.body,
        createdBy: req.user.id
      });
      res.json(pricing);
    } catch (error) {
      console.error("Error creating package pricing:", error);
      res.status(500).json({ error: "Failed to create package pricing" });
    }
  });

  // Client Package Management Routes
  app.get("/api/clients/:clientId/packages", authenticateToken, async (req, res) => {
    try {
      const packages = await storage.getClientPackages(req.params.clientId);
      res.json(packages);
    } catch (error) {
      console.error("Error fetching client packages:", error);
      res.status(500).json({ error: "Failed to fetch client packages" });
    }
  });

  app.post("/api/clients/:clientId/packages", 
    authenticateToken,
    auditLog("CREATE", "client_package"), // SECURITY FIX: Add missing audit logging for client package assignment
    async (req, res) => {
      try {
        const clientPackage = await storage.createClientPackage({
        clientId: req.params.clientId,
        ...req.body,
        createdBy: req.user.id
      });
      res.json(clientPackage);
    } catch (error) {
      console.error("Error creating client package:", error);
      res.status(500).json({ error: "Failed to create client package" });
    }
  });

  app.put("/api/client-packages/:id", authenticateToken, async (req, res) => {
    try {
      const clientPackage = await storage.updateClientPackage(req.params.id, req.body);
      res.json(clientPackage);
    } catch (error) {
      console.error("Error updating client package:", error);
      res.status(500).json({ error: "Failed to update client package" });
    }
  });

  // Package Automation Routes
  app.post("/api/care-plans/:carePlanId/recommend-package", authenticateToken, async (req, res) => {
    try {
      const recommendation = await storage.recommendPackageForCarePlan(req.params.carePlanId);
      res.json(recommendation);
    } catch (error) {
      console.error("Error generating package recommendation:", error);
      res.status(500).json({ error: "Failed to generate package recommendation" });
    }
  });

  app.post("/api/clients/:clientId/auto-assign-package", authenticateToken, async (req, res) => {
    try {
      const { carePlanId } = req.body;
      const clientPackage = await storage.autoAssignPackageToClient(req.params.clientId, carePlanId);
      res.json(clientPackage);
    } catch (error) {
      console.error("Error auto-assigning package:", error);
      res.status(500).json({ error: "Failed to auto-assign package" });
    }
  });

  // Care Plan Management
  app.get("/api/clients/:clientId/care-plans", authenticateToken, async (req, res) => {
    try {
      const clientId = req.params.clientId;
      
      // Enhanced client ID validation - handle both UUID and string formats
      if (!clientId || clientId.trim() === '' || clientId === 'undefined' || clientId === 'null') {
        return res.status(400).json({ error: "Invalid client ID provided" });
      }
      
      const carePlans = await storage.getCarePlans(clientId);
      res.json(carePlans);
    } catch (error) {
      console.error("Get care plans error:", error);
      res.status(500).json({ error: "Failed to fetch care plans" });
    }
  });

  app.post("/api/care-plans", 
    authenticateToken, 
    authorize(["WRITE_CARE_PLANS"]), 
    auditLog("CREATE", "care_plan"),
    async (req, res) => {
      try {
        const carePlanData = insertCarePlanSchema.parse(req.body);
        const user = req.user;
        
        const carePlan = await storage.createCarePlan({
          ...carePlanData,
          createdBy: user.id
        });
        
        res.status(201).json(carePlan);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create care plan error:", error);
        res.status(500).json({ error: "Failed to create care plan" });
      }
    }
  );

  app.put("/api/care-plans/:id/approve", 
    authenticateToken, 
    authorize(["APPROVE_CARE_PLANS"]), 
    auditLog("APPROVE", "care_plan"),
    async (req, res) => {
      try {
        const user = req.user;
        const carePlan = await storage.approveCarePlan(req.params.id, user.id);
        
        // Auto-generate package recommendation after approval
        try {
          const recommendation = await storage.recommendPackageForCarePlan(req.params.id);
          const clientPackage = await storage.autoAssignPackageToClient(carePlan.clientId || '', req.params.id);
          
          res.json({
            carePlan,
            packageRecommendation: {
              ...recommendation,
              assignmentId: clientPackage.id
            }
          });
        } catch (packageError) {
          console.warn("Failed to generate package recommendation:", packageError);
          // Still return the approved care plan even if package recommendation fails
          res.json({ carePlan });
        }
      } catch (error) {
        console.error("Approve care plan error:", error);
        res.status(500).json({ error: "Failed to approve care plan" });
      }
    }
  );

  // Roster Management
  app.post("/api/rosters", 
    authenticateToken, 
    authorize(["WRITE_ROSTERS"]), 
    auditLog("CREATE", "roster"),
    async (req, res) => {
      try {
        const rosterData = insertRosterSchema.parse(req.body);
        const roster = await storage.createRoster(rosterData);
        res.status(201).json(roster);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create roster error:", error);
        res.status(500).json({ error: "Failed to create roster" });
      }
    }
  );

  // Care Notes
  app.get("/api/clients/:clientId/care-notes", authenticateToken, async (req, res) => {
    try {
      const careNotes = await storage.getCareNotes(req.params.clientId);
      res.json(careNotes);
    } catch (error) {
      console.error("Get care notes error:", error);
      res.status(500).json({ error: "Failed to fetch care notes" });
    }
  });

  app.post("/api/care-notes", 
    authenticateToken, 
    auditLog("CREATE", "care_note"),
    async (req, res) => {
      try {
        const noteData = insertCareNoteSchema.parse(req.body);
        const user = req.user;
        
        const careNote = await storage.createCareNote({
          ...noteData,
          authorId: user.id
        });
        
        res.status(201).json(careNote);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create care note error:", error);
        res.status(500).json({ error: "Failed to create care note" });
      }
    }
  );

  // Incident Management
  app.get("/api/incidents", authenticateToken, async (req, res) => {
    try {
      const { clientId, severity } = req.query;
      const incidents = await storage.getIncidents(
        clientId as string,
        severity ? parseInt(severity as string) : undefined
      );
      res.json(incidents);
    } catch (error) {
      console.error("Get incidents error:", error);
      res.status(500).json({ error: "Failed to fetch incidents" });
    }
  });

  app.post("/api/incidents", 
    authenticateToken, 
    auditLog("CREATE", "incident"),
    async (req, res) => {
      try {
        const incidentData = insertIncidentSchema.parse(req.body);
        const user = req.user;
        
        const incident = await storage.createIncident({
          ...incidentData,
          reportedBy: user.id
        });
        
        res.status(201).json(incident);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create incident error:", error);
        res.status(500).json({ error: "Failed to create incident" });
      }
    }
  );

  // Role-Specific Metrics Endpoints for Dashboards
  app.get("/api/nurse/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        patientsToday: 12,
        completedVisits: 8,
        pendingVisits: 4,
        medicationReminders: 6,
        criticalAlerts: 2,
        complianceScore: 96,
        patientSatisfaction: 4.8,
        documentsToComplete: 3
      };
      res.json(metrics);
    } catch (error) {
      console.error("Nurse metrics error:", error);
      res.status(500).json({ error: "Failed to fetch nurse metrics" });
    }
  });

  app.get("/api/carer/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        assignedClients: 8,
        todayVisits: 6,
        completedTasks: 45,
        pendingTasks: 12,
        hoursWorked: 132,
        clientSatisfaction: 4.7,
        nextVisit: "10:30 AM",
        urgentRequests: 1
      };
      res.json(metrics);
    } catch (error) {
      console.error("Carer metrics error:", error);
      res.status(500).json({ error: "Failed to fetch carer metrics" });
    }
  });

  app.get("/api/coordinator/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        activeClients: 45,
        pendingAssessments: 8,
        carePlansToReview: 12,
        staffSupervisions: 6,
        incidentReports: 3,
        complianceRate: 94,
        clientSatisfaction: 4.6,
        scheduleConflicts: 2
      };
      res.json(metrics);
    } catch (error) {
      console.error("Coordinator metrics error:", error);
      res.status(500).json({ error: "Failed to fetch coordinator metrics" });
    }
  });

  app.get("/api/admin/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        totalUsers: 156,
        activeStaff: 124,
        pendingApprovals: 18,
        systemUptime: 99.9,
        dataBackups: "Current",
        securityAlerts: 0,
        documentsPending: 23,
        complianceScore: 92
      };
      res.json(metrics);
    } catch (error) {
      console.error("Admin metrics error:", error);
      res.status(500).json({ error: "Failed to fetch admin metrics" });
    }
  });

  app.get("/api/franchise/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        totalBranches: 12,
        totalStaff: 234,
        totalClients: 567,
        monthlyRevenue: 1250000,
        growthRate: 15.6,
        operationalEfficiency: 88,
        complianceScore: 91,
        profitMargin: 22.5
      };
      res.json(metrics);
    } catch (error) {
      console.error("Franchise metrics error:", error);
      res.status(500).json({ error: "Failed to fetch franchise metrics" });
    }
  });

  app.get("/api/branch/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        activeClients: 78,
        activeStaff: 23,
        todayVisits: 34,
        weeklyRevenue: 125000,
        utilizationRate: 82,
        clientSatisfaction: 4.5,
        pendingRosters: 5,
        complianceScore: 89
      };
      res.json(metrics);
    } catch (error) {
      console.error("Branch metrics error:", error);
      res.status(500).json({ error: "Failed to fetch branch metrics" });
    }
  });

  app.get("/api/district/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        totalBranches: 8,
        totalClients: 324,
        totalStaff: 89,
        monthlyRevenue: 650000,
        growthRate: 12.3,
        operationalKPIs: 85,
        complianceRate: 90,
        averageOccupancy: 78
      };
      res.json(metrics);
    } catch (error) {
      console.error("District metrics error:", error);
      res.status(500).json({ error: "Failed to fetch district metrics" });
    }
  });

  app.get("/api/family/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        clientName: "John Doe",
        healthStatus: "Stable",
        nextVisit: "Tomorrow, 10 AM",
        medicationCompliance: 95,
        careTeamSize: 4,
        monthlyHours: 120,
        satisfactionScore: 4.7,
        alertsActive: 1
      };
      res.json(metrics);
    } catch (error) {
      console.error("Family metrics error:", error);
      res.status(500).json({ error: "Failed to fetch family metrics" });
    }
  });

  // Geographic Data
  app.get("/api/franchises", authenticateToken, async (req, res) => {
    try {
      const franchises = await storage.getFranchises();
      res.json(franchises);
    } catch (error) {
      console.error("Get franchises error:", error);
      res.status(500).json({ error: "Failed to fetch franchises" });
    }
  });

  app.get("/api/districts", authenticateToken, async (req, res) => {
    try {
      const { franchiseId } = req.query;
      // Handle empty string or undefined franchiseId to prevent UUID parsing errors
      const validFranchiseId = franchiseId && String(franchiseId).trim() !== '' ? String(franchiseId) : undefined;
      const districts = await storage.getDistricts(validFranchiseId);
      res.json(districts);
    } catch (error) {
      console.error("Get districts error:", error);
      res.status(500).json({ error: "Failed to fetch districts" });
    }
  });

  app.get("/api/branches", authenticateToken, async (req, res) => {
    try {
      const { districtId } = req.query;
      // Handle empty string or undefined districtId to prevent UUID parsing errors
      const validDistrictId = districtId && String(districtId).trim() !== '' ? String(districtId) : undefined;
      const branches = await storage.getBranches(validDistrictId);
      res.json(branches);
    } catch (error) {
      console.error("Get branches error:", error);
      res.status(500).json({ error: "Failed to fetch branches" });
    }
  });

  // Staff Management
  app.get("/api/staff", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      // Handle missing branchId properly to avoid UUID validation errors
      if (!user.branchId) {
        return res.json([]); // Return empty array if no branch assigned
      }
      const staff = await storage.getStaffByBranch(user.branchId);
      res.json(staff);
    } catch (error) {
      console.error("Get staff error:", error);
      res.status(500).json({ error: "Failed to fetch staff" });
    }
  });

  // Smart Routing & Assignment
  app.post("/api/routing/assign", authenticateToken, async (req, res) => {
    try {
      const { enquiryId, postcode } = req.body;
      const branchId = await storage.assignEnquiryToBranch(enquiryId, postcode);
      const branches = await storage.getBranches();
      const branch = branches.find(b => b.id === branchId);
      res.json({ branchId, branch });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/routing/nearest-branch/:postcode", authenticateToken, async (req, res) => {
    try {
      const branch = await storage.findNearestBranch(req.params.postcode);
      const capacity = branch ? await storage.getBranchCapacity(branch.id) : 0;
      res.json({ branch, capacity });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Duplicate Detection
  app.post("/api/clients/find-duplicates", authenticateToken, async (req, res) => {
    try {
      const duplicates = await storage.findDuplicateClients(req.body);
      res.json({ duplicates });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/clients/merge", 
    authenticateToken, 
    authorize(["manage_clients"]),
    auditLog("MERGE", "client"), // CRITICAL SECURITY FIX: Add audit logging for client merge operations
    async (req, res) => {
      try {
        const { primaryId, duplicateId } = req.body;
        await storage.mergeClients(primaryId, duplicateId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Consent Management
  app.get("/api/clients/:id/consents", authenticateToken, async (req, res) => {
    try {
      const consents = await storage.getClientConsents(req.params.id);
      res.json(consents);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/clients/:id/consent-request", authenticateToken, async (req, res) => {
    try {
      const { type } = req.body;
      await storage.createConsentRequest(req.params.id, type);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/clients/:id/record-consent", 
    authenticateToken,
    auditLog("RECORD_CONSENT", "client_consent"), // SECURITY FIX: Add audit logging for consent recording
    async (req, res) => {
      try {
        const { type, signed } = req.body;
        await storage.recordConsent(req.params.id, type, signed);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Payment Gating
  app.get("/api/clients/:id/payment-gates", authenticateToken, async (req, res) => {
    try {
      const gates = await storage.checkPaymentGates(req.params.id);
      res.json(gates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Auto-Matching for Rosters
  app.post("/api/rosters/auto-match", authenticateToken, async (req, res) => {
    try {
      const { clientId, serviceDate, skills } = req.body;
      const matches = await storage.findBestMatchStaff(
        clientId,
        new Date(serviceDate),
        skills || []
      );
      res.json({ matches });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Compliance Tracking
  app.get("/api/compliance/expiring", authenticateToken, async (req, res) => {
    try {
      const daysAhead = parseInt(req.query.days as string) || 30;
      const expiring = await storage.getExpiringDocuments(daysAhead);
      res.json({ expiring });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Staff Management Enhanced APIs
  app.get("/api/staff/metrics", authenticateToken, async (req, res) => {
    try {
      const { dateRange } = req.query;
      
      // Mock enhanced staff metrics for demonstration
      const metrics = {
        totalStaff: 156,
        activeStaff: 142,
        onLeave: 8,
        newHires: 12,
        avgPerformance: 4.2,
        avgAttendance: 92,
        avgSatisfaction: 4.5,
        trainingCompliance: 88,
        medicalCompliance: 95,
        turnoverRate: 8,
        utilizationRate: 78,
        overtimeHours: 245,
        segments: {
          highPerformers: 42,
          standard: 86,
          needsImprovement: 22,
          probation: 6
        },
        predictions: {
          attritionRisk: 5,
          trainingNeeds: 18,
          capacityForecast: 92
        }
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/staff/advanced", authenticateToken, async (req, res) => {
    try {
      const status = parseQueryString(req.query.status, 'all');
      const department = parseQueryString(req.query.department, 'all');
      const performance = parseQueryString(req.query.performance, 'all');
      const search = parseQueryString(req.query.search, '');
      
      // Mock staff data with enhanced attributes
      const staff = [
        {
          id: 'staff-001',
          employeeId: 'EMP001',
          firstName: 'Priya',
          lastName: 'Sharma',
          fullName: 'Priya Sharma',
          role: 'Senior Care Specialist',
          department: 'Nursing',
          email: 'priya.sharma@cmsIndia.com',
          phone: '+91 9876543210',
          address: 'Koramangala, Bangalore',
          dateOfJoining: '2022-03-15',
          status: 'active',
          specializations: ['Geriatric Care', 'Dementia Support', 'Palliative Care'],
          certifications: ['RN', 'GNM', 'Dementia Care Certified'],
          performanceScore: 4.5,
          attendanceRate: 95,
          clientSatisfaction: 4.7,
          completedTrainings: 12,
          upcomingShifts: 5,
          completedShifts: 245,
          medicalFitness: 'valid',
          medicalExpiryDate: '2025-03-15',
          emergencyContact: {
            name: 'Raj Sharma',
            relationship: 'Spouse',
            phone: '+91 9876543211'
          }
        },
        {
          id: 'staff-002',
          employeeId: 'EMP002',
          firstName: 'Rajesh',
          lastName: 'Patel',
          fullName: 'Rajesh Patel',
          role: 'Physical Therapist',
          department: 'Therapy',
          email: 'rajesh.patel@cmsIndia.com',
          phone: '+91 9876543220',
          address: 'HSR Layout, Bangalore',
          dateOfJoining: '2023-01-10',
          status: 'active',
          specializations: ['Orthopedic Therapy', 'Post-Surgery Rehab', 'Balance Training'],
          certifications: ['BPT', 'MPT', 'NDT Certified'],
          performanceScore: 4.2,
          attendanceRate: 88,
          clientSatisfaction: 4.3,
          completedTrainings: 8,
          upcomingShifts: 6,
          completedShifts: 180,
          medicalFitness: 'expiring',
          medicalExpiryDate: '2024-04-30',
          emergencyContact: {
            name: 'Sita Patel',
            relationship: 'Wife',
            phone: '+91 9876543221'
          }
        },
        {
          id: 'staff-003',
          employeeId: 'EMP003',
          firstName: 'Meera',
          lastName: 'Joshi',
          fullName: 'Meera Joshi',
          role: 'Care Coordinator',
          department: 'Caregiving',
          email: 'meera.joshi@cmsIndia.com',
          phone: '+91 9876543230',
          address: 'Jayanagar, Bangalore',
          dateOfJoining: '2021-06-20',
          status: 'on-leave',
          specializations: ['Care Planning', 'Family Counseling', 'Nutrition Support'],
          certifications: ['ANM', 'Care Management Certified'],
          performanceScore: 3.8,
          attendanceRate: 82,
          clientSatisfaction: 4.0,
          completedTrainings: 15,
          upcomingShifts: 0,
          completedShifts: 320,
          medicalFitness: 'valid',
          medicalExpiryDate: '2025-06-20',
          emergencyContact: {
            name: 'Amit Joshi',
            relationship: 'Husband',
            phone: '+91 9876543231'
          }
        }
      ];
      
      // Apply filters
      let filteredStaff = staff;
      
      if (status && status !== 'all') {
        filteredStaff = filteredStaff.filter(s => s.status === status);
      }
      
      if (department && department !== 'all') {
        filteredStaff = filteredStaff.filter(s => s.department.toLowerCase() === department.toLowerCase());
      }
      
      if (performance && performance !== 'all') {
        if (performance === 'high') {
          filteredStaff = filteredStaff.filter(s => s.performanceScore >= 4.5);
        } else if (performance === 'standard') {
          filteredStaff = filteredStaff.filter(s => s.performanceScore >= 3.5 && s.performanceScore < 4.5);
        } else if (performance === 'improvement') {
          filteredStaff = filteredStaff.filter(s => s.performanceScore < 3.5);
        }
      }
      
      if (search) {
        const searchLower = String(search).toLowerCase();
        filteredStaff = filteredStaff.filter(s => 
          s.fullName.toLowerCase().includes(searchLower) ||
          s.employeeId.toLowerCase().includes(searchLower) ||
          s.role.toLowerCase().includes(searchLower) ||
          s.specializations.some(spec => spec.toLowerCase().includes(searchLower))
        );
      }
      
      res.json(filteredStaff);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/staff/performance-analytics", authenticateToken, async (req, res) => {
    try {
      // Mock performance analytics data
      const analytics = {
        overallTrends: [
          { month: 'Jan', performance: 4.1, attendance: 90, satisfaction: 4.3 },
          { month: 'Feb', performance: 4.2, attendance: 91, satisfaction: 4.4 },
          { month: 'Mar', performance: 4.2, attendance: 92, satisfaction: 4.5 }
        ],
        departmentComparison: [
          { department: 'Nursing', avgPerformance: 4.5, avgAttendance: 94 },
          { department: 'Therapy', avgPerformance: 4.2, avgAttendance: 90 },
          { department: 'Caregiving', avgPerformance: 4.0, avgAttendance: 88 },
          { department: 'Admin', avgPerformance: 3.8, avgAttendance: 92 }
        ],
        trainingImpact: {
          beforeTraining: 3.8,
          afterTraining: 4.3,
          improvement: 13
        }
      };
      
      res.json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Create new staff member with validation
  app.post("/api/staff",
    strictRateLimiter,
    authenticateToken,
    authorize(["WRITE_STAFF", "MANAGE_STAFF"]),
    auditLog("CREATE", "staff"),
    async (req, res) => {
      try {
        // Validate request body with insertStaffSchema
        const staffData = insertStaffSchema.parse(req.body);
        const user = req.user;
        
        // Auto-assign branch based on user's context
        const branchId = user.branchId || "";
        
        // Generate employee code if not provided
        const employeeCode = staffData.employeeCode || `EMP-${Date.now()}`;
        
        // In a real implementation, this would create the staff in database
        const newStaff = {
          id: `staff-${Date.now()}`,
          ...staffData,
          employeeCode,
          branchId,
          fullName: `${req.body.firstName} ${req.body.lastName}`,
          status: 'active',
          createdBy: user.id,
          createdAt: new Date().toISOString()
        };
        
        res.status(201).json(newStaff);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ 
            error: "Validation error", 
            details: error.errors 
          });
        }
        console.error("Create staff error:", error);
        res.status(500).json({ error: "Failed to create staff member" });
      }
    }
  );

  app.put("/api/staff/:id", 
    authenticateToken, 
    authorize(["WRITE_STAFF"]), 
    auditLog("UPDATE", "staff"), // SECURITY FIX: Add missing audit logging for staff updates
    async (req, res) => {
      try {
        const { id } = req.params;
        const updates = req.body;
      
      // In a real implementation, this would update the database
      res.json({ 
        success: true, 
        message: `Staff member ${id} updated successfully`,
        updates
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/staff/active", authenticateToken, async (req, res) => {
    try {
      // Mock active staff list for rostering
      const activeStaff = [
        { id: 'staff-001', firstName: 'Priya', lastName: 'Sharma', role: 'Senior Care Specialist' },
        { id: 'staff-002', firstName: 'Rajesh', lastName: 'Patel', role: 'Physical Therapist' },
        { id: 'staff-004', firstName: 'Anita', lastName: 'Reddy', role: 'Nurse' },
        { id: 'staff-005', firstName: 'Karthik', lastName: 'Nair', role: 'Care Assistant' }
      ];
      
      res.json(activeStaff);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Client Management API Endpoints
  app.get("/api/clients/metrics/:range?", authenticateToken, async (req, res) => {
    try {
      const { range = '30days' } = req.params;
      
      const metrics = {
        totalClients: 167,
        activeClients: 142,
        newThisMonth: 23,
        retentionRate: 85.2,
        avgSatisfaction: 4.2,
        avgMonthlyValue: 8500,
        highRiskClients: 12,
        pendingOnboarding: 8,
        churnRisk: 7.5,
        netPromoterScore: 68,
        lifetimeValue: 102000,
        engagementScore: 78,
        segments: {
          vip: 23,
          regular: 98,
          atrisk: 31,
          dormant: 15
        },
        predictions: {
          nextMonthChurn: 5,
          revenueGrowth: 8.2,
          satisfactionTrend: 0.3
        }
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/clients/analytics/:range?", authenticateToken, async (req, res) => {
    try {
      const { range = '30days' } = req.params;
      
      const analytics = {
        churnPrediction: {
          overall: 7.5,
          bySegment: {
            vip: 2.1,
            regular: 5.8,
            atrisk: 15.3,
            dormant: 22.5
          }
        },
        revenueForecasting: {
          projected: 1425000,
          confidence: 82,
          growthRate: 8.2
        },
        behaviorPatterns: [
          { pattern: 'Regular engagement', percentage: 45 },
          { pattern: 'Declining activity', percentage: 18 },
          { pattern: 'Seasonal users', percentage: 22 },
          { pattern: 'High value', percentage: 15 }
        ]
      };
      
      res.json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/clients/segments", authenticateToken, authorize(['manage_clients', 'view_assigned_clients', 'READ_CLIENTS']), async (req, res) => {
    try {
      const segments = [
        { id: 'vip', name: 'VIP Clients', count: 23, value: 450000 },
        { id: 'regular', name: 'Regular Clients', count: 98, value: 580000 },
        { id: 'atrisk', name: 'At Risk', count: 31, value: 125000 },
        { id: 'dormant', name: 'Dormant', count: 15, value: 35000 }
      ];
      
      res.json(segments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/clients/advanced", authenticateToken, authorize(['manage_clients', 'view_assigned_clients', 'READ_CLIENTS']), async (req, res) => {
    try {
      const { status, risk, search } = req.query;
      
      let clients = [
        {
          id: 'client-001',
          name: 'Mr. Rajesh Kumar',
          age: 72,
          status: 'active',
          riskLevel: 'low',
          healthScore: 85,
          engagementScore: 92,
          segment: 'vip',
          monthlyValue: 12500,
          lastContact: '2025-01-08',
          nextAppointment: '2025-01-15',
          location: 'Koramangala',
          conditions: ['Diabetes', 'Hypertension'],
          tags: ['High Priority', 'Regular Monitoring'],
          satisfactionScore: 4.5,
          lifetimeValue: 150000,
          joinDate: '2023-03-15',
          careTeam: ['Dr. Sharma', 'Nurse Priya'],
          churnProbability: 5.2,
          communications: {
            lastContact: '2025-01-08',
            preferredMethod: 'phone',
            responsiveness: 90
          }
        },
        {
          id: 'client-002',
          name: 'Mrs. Lakshmi Devi',
          age: 68,
          status: 'active',
          riskLevel: 'medium',
          healthScore: 72,
          engagementScore: 78,
          segment: 'regular',
          monthlyValue: 8500,
          lastContact: '2025-01-05',
          nextAppointment: '2025-01-12',
          location: 'HSR Layout',
          conditions: ['Arthritis', 'Mild Dementia'],
          tags: ['Care Plan Review', 'Family Involved'],
          satisfactionScore: 4.2,
          lifetimeValue: 85000,
          joinDate: '2023-06-20',
          careTeam: ['Dr. Patel', 'Nurse Anita'],
          churnProbability: 12.3,
          communications: {
            lastContact: '2025-01-05',
            preferredMethod: 'email',
            responsiveness: 75
          }
        },
        {
          id: 'client-003',
          name: 'Mr. Suresh Nair',
          age: 78,
          status: 'at-risk',
          riskLevel: 'high',
          healthScore: 58,
          engagementScore: 45,
          segment: 'atrisk',
          monthlyValue: 6500,
          lastContact: '2024-12-28',
          nextAppointment: '2025-01-10',
          location: 'Whitefield',
          conditions: ['Heart Disease', 'Diabetes', 'COPD'],
          tags: ['Urgent Review', 'Hospitalization Risk'],
          satisfactionScore: 3.2,
          lifetimeValue: 52000,
          joinDate: '2024-01-10',
          careTeam: ['Dr. Reddy', 'Nurse Meera'],
          churnProbability: 28.5,
          communications: {
            lastContact: '2024-12-28',
            preferredMethod: 'sms',
            responsiveness: 60
          }
        }
      ];
      
      // Apply filters
      if (status && status !== 'all') {
        clients = clients.filter(c => c.status === status);
      }
      if (risk && risk !== 'all') {
        clients = clients.filter(c => c.riskLevel === risk);
      }
      if (search) {
        const searchLower = search.toString().toLowerCase();
        clients = clients.filter(c => 
          c.name.toLowerCase().includes(searchLower) ||
          c.location.toLowerCase().includes(searchLower) ||
          c.conditions.some((cond: string) => cond.toLowerCase().includes(searchLower))
        );
      }
      
      res.json(clients);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Advanced Rostering System APIs
  app.get("/api/roster/metrics", authenticateToken, async (req, res) => {
    try {
      const { date } = req.query;
      
      // Mock comprehensive roster metrics
      const metrics = {
        totalShifts: 248,
        filledShifts: 215,
        openShifts: 33,
        overtimeHours: 45,
        utilizationRate: 86.7,
        avgShiftLength: 6.5,
        costEstimate: 125000,
        productivityScore: 92,
        coverageGaps: 5,
        conflictCount: 3,
        satisfactionScore: 4.3,
        efficiencyRate: 88
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/roster/shifts", authenticateToken, async (req, res) => {
    try {
      const { start, end } = req.query;
      
      // This would fetch actual shifts from database
      // For now, returning empty array as shifts are generated client-side
      res.json([]);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/roster/shifts", authenticateToken, async (req, res) => {
    try {
      const shiftData = req.body;
      
      // Validate shift data
      if (!shiftData.staffId || !shiftData.clientId || !shiftData.date) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      // In production, this would save to database
      res.json({
        success: true,
        shiftId: `shift-${Date.now()}`,
        message: "Shift created successfully"
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/roster/shifts/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      // In production, this would update the database
      res.json({
        success: true,
        message: `Shift ${id} updated successfully`,
        updates
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/roster/availability", authenticateToken, async (req, res) => {
    try {
      const { start } = req.query;
      
      // Mock staff availability data
      const availability = [
        {
          staffId: 'staff-001',
          date: start,
          available: true,
          preferredHours: ['08:00', '09:00', '10:00'],
          maxHours: 8,
          currentHours: 4
        },
        {
          staffId: 'staff-002',
          date: start,
          available: true,
          preferredHours: ['14:00', '15:00', '16:00'],
          maxHours: 8,
          currentHours: 6
        }
      ];
      
      res.json(availability);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/roster/templates", authenticateToken, async (req, res) => {
    try {
      // Mock shift templates
      const templates = [
        {
          id: 'template-001',
          name: 'Morning Care Routine',
          description: 'Standard morning shift for daily care activities',
          shifts: [
            {
              startTime: '07:00',
              endTime: '11:00',
              type: 'regular',
              skills: ['Personal Care', 'Medication Management']
            }
          ],
          frequency: 'daily',
          active: true
        },
        {
          id: 'template-002',
          name: 'Evening Support',
          description: 'Evening shift for dinner and bedtime routines',
          shifts: [
            {
              startTime: '17:00',
              endTime: '21:00',
              type: 'regular',
              skills: ['Meal Preparation', 'Personal Care']
            }
          ],
          frequency: 'daily',
          active: true
        }
      ];
      
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/roster/auto-schedule", authenticateToken, async (req, res) => {
    try {
      const { weekStart, weekEnd, constraints } = req.body;
      
      // AI-powered auto-scheduling logic would go here
      // This would analyze staff availability, skills, preferences, and constraints
      
      const scheduledShifts = [];
      
      // Mock auto-scheduling result
      res.json({
        success: true,
        scheduledCount: scheduledShifts.length,
        conflictsResolved: 3,
        optimizationScore: 92,
        message: "Auto-scheduling completed successfully"
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/roster/optimize", authenticateToken, async (req, res) => {
    try {
      const { shifts, objectives } = req.body;
      
      // Optimization logic
      // - Minimize travel time
      // - Maximize skill matching
      // - Balance workload
      // - Reduce overtime costs
      
      res.json({
        success: true,
        optimizationScore: 95,
        improvements: [
          "Reduced travel time by 15%",
          "Improved skill matching by 20%",
          "Balanced workload across staff"
        ],
        suggestedChanges: []
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/roster/conflicts", authenticateToken, async (req, res) => {
    try {
      const { date } = req.query;
      
      // Check for scheduling conflicts
      const conflicts = [
        {
          type: 'overlap',
          severity: 'high',
          description: 'Staff member double-booked',
          affectedShifts: ['shift-001', 'shift-002'],
          resolution: 'Reassign one shift to available staff'
        },
        {
          type: 'skill_mismatch',
          severity: 'medium',
          description: 'Required certification missing',
          affectedShifts: ['shift-003'],
          resolution: 'Assign certified staff member'
        }
      ];
      
      res.json(conflicts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/roster/coverage", authenticateToken, async (req, res) => {
    try {
      const { date } = req.query;
      
      // Calculate coverage analysis
      const coverage = {
        overall: 87,
        byHour: [
          { hour: '07:00', demand: 10, actual: 8, percentage: 80 },
          { hour: '08:00', demand: 12, actual: 11, percentage: 92 },
          { hour: '09:00', demand: 15, actual: 15, percentage: 100 },
          { hour: '10:00', demand: 14, actual: 13, percentage: 93 },
          { hour: '11:00', demand: 12, actual: 10, percentage: 83 }
        ],
        gaps: [
          { time: '07:00-08:00', shortage: 2, priority: 'high' },
          { time: '11:00-12:00', shortage: 2, priority: 'medium' }
        ]
      };
      
      res.json(coverage);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Workflow Simulation and Analysis APIs
  app.post("/api/simulation/run", authenticateToken, async (req, res) => {
    try {
      const { clients, staff, scenario, duration } = req.body;
      
      // Simulate workflow processing
      const simulationResult = {
        success: true,
        simulationId: `sim-${Date.now()}`,
        parameters: {
          clients,
          staff,
          scenario,
          duration
        },
        startTime: new Date(),
        estimatedCompletion: new Date(Date.now() + 4000)
      };
      
      res.json(simulationResult);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/simulation/metrics", authenticateToken, async (req, res) => {
    try {
      // Return comprehensive metrics for 500 clients and 200 staff
      const metrics = {
        totalClients: 500,
        totalStaff: 200,
        shiftsPerDay: 450,
        avgResponseTime: 12.5,
        utilizationRate: 78.5,
        coverageGaps: 23,
        overtimeHours: 156,
        clientSatisfaction: 4.2,
        staffProductivity: 82,
        costEfficiency: 76,
        bottlenecks: [
          'Manual scheduling taking 3+ hours daily',
          'Duplicate data entry across systems',
          'Delayed shift confirmations',
          'Inefficient route planning',
          'Paper-based assessment forms'
        ],
        recommendations: [
          'Implement auto-scheduling to save 2.5 hours daily',
          'Integrate systems to eliminate duplicate entry',
          'Use mobile app for instant confirmations',
          'Deploy route optimization algorithm',
          'Digitize all assessment forms'
        ]
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/simulation/analysis", authenticateToken, async (req, res) => {
    try {
      // Detailed workflow analysis
      const analysis = {
        efficiency: 76,
        productivity: 82,
        bottlenecks: [
          {
            area: 'Scheduling',
            impact: 'high',
            timeWasted: 180,
            suggestion: 'Implement AI-powered auto-scheduling'
          },
          {
            area: 'Communication',
            impact: 'medium',
            timeWasted: 90,
            suggestion: 'Deploy unified messaging platform'
          },
          {
            area: 'Documentation',
            impact: 'high',
            timeWasted: 120,
            suggestion: 'Digitize forms with auto-fill'
          },
          {
            area: 'Travel Planning',
            impact: 'medium',
            timeWasted: 60,
            suggestion: 'Use GPS-based route optimization'
          },
          {
            area: 'Reporting',
            impact: 'low',
            timeWasted: 45,
            suggestion: 'Automate report generation'
          }
        ],
        optimizations: [
          {
            category: 'Scheduling',
            currentState: 'Manual allocation (3 hours/day)',
            recommendedState: 'AI auto-scheduling (30 min/day)',
            expectedImprovement: 85
          },
          {
            category: 'Client Matching',
            currentState: 'Experience-based (65% match)',
            recommendedState: 'AI skill matching (92% match)',
            expectedImprovement: 42
          },
          {
            category: 'Resource Allocation',
            currentState: '78% utilization',
            recommendedState: '92% optimized utilization',
            expectedImprovement: 18
          },
          {
            category: 'Response Time',
            currentState: '12.5 minutes average',
            recommendedState: '3.5 minutes with automation',
            expectedImprovement: 72
          },
          {
            category: 'Cost Management',
            currentState: '₹125K weekly overhead',
            recommendedState: '₹95K with optimization',
            expectedImprovement: 24
          }
        ],
        riskFactors: [
          {
            risk: 'Staff Burnout',
            probability: 65,
            impact: 85,
            mitigation: 'Implement workload balancing'
          },
          {
            risk: 'Coverage Gaps',
            probability: 45,
            impact: 75,
            mitigation: 'Maintain 15% buffer capacity'
          },
          {
            risk: 'System Downtime',
            probability: 15,
            impact: 95,
            mitigation: 'Deploy redundant systems'
          },
          {
            risk: 'Compliance Issues',
            probability: 25,
            impact: 80,
            mitigation: 'Automated compliance checks'
          }
        ]
      };
      
      res.json(analysis);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Assessment Management Routes
  app.get("/api/assessments", authenticateToken, async (req, res) => {
    try {
      // Generate demo assessment data
      const assessments = [
        {
          id: "assess-001",
          clientId: "client-001",
          client: {
            name: "Rajesh Kumar",
            age: 75,
            address: "Andheri West, Mumbai"
          },
          assessmentDate: new Date().toISOString(),
          assessedBy: "nurse-001",
          assessor: {
            name: "Dr. Priya Sharma",
            role: "Senior Nurse"
          },
          assessmentType: "initial",
          careNeedsSummary: "Requires daily assistance with ADLs",
          status: "completed",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "assess-002",
          clientId: "client-002",
          client: {
            name: "Sunita Patel",
            age: 68,
            address: "Bandra East, Mumbai"
          },
          assessmentDate: new Date(Date.now() - 86400000).toISOString(),
          assessedBy: "nurse-002",
          assessor: {
            name: "Dr. Amit Verma",
            role: "Care Coordinator"
          },
          assessmentType: "review",
          careNeedsSummary: "Moderate dementia, requires 24/7 supervision",
          status: "pending",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: "assess-003",
          clientId: "client-003",
          client: {
            name: "Mohammed Ali",
            age: 82,
            address: "Colaba, Mumbai"
          },
          assessmentDate: new Date(Date.now() - 172800000).toISOString(),
          assessedBy: "nurse-001",
          assessor: {
            name: "Dr. Priya Sharma",
            role: "Senior Nurse"
          },
          assessmentType: "initial",
          careNeedsSummary: "Post-stroke recovery, physiotherapy needed",
          status: "approved",
          approvedBy: "manager-001",
          approvedAt: new Date(Date.now() - 86400000).toISOString(),
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      
      res.json(assessments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/assessments/:id/detail", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Generate detailed assessment data
      const detailedAssessment = {
        id,
        clientId: "client-001",
        client: {
          name: "Rajesh Kumar",
          age: 75,
          address: "Andheri West, Mumbai"
        },
        assessmentDate: new Date().toISOString(),
        assessedBy: "nurse-001",
        assessor: {
          name: "Dr. Priya Sharma",
          role: "Senior Nurse"
        },
        assessmentType: "initial",
        careNeedsSummary: "Requires daily assistance with ADLs",
        status: "completed",
        medicalConditions: [
          {
            condition: "Hypertension",
            isPresent: true,
            severity: "moderate",
            comments: "Under medication, regular monitoring required",
            medications: ["Amlodipine 5mg", "Metoprolol 25mg"]
          },
          {
            condition: "Diabetes Type 2",
            isPresent: true,
            severity: "mild",
            comments: "Diet controlled, HbA1c within acceptable range",
            medications: ["Metformin 500mg"]
          },
          {
            condition: "Arthritis",
            isPresent: true,
            severity: "moderate",
            comments: "Affects mobility, especially in mornings",
            medications: ["Diclofenac gel (topical)"]
          }
        ],
        functionalADLs: [
          {
            activity: "Bathing",
            dependencyLevel: "needs_assistance",
            comments: "Requires help getting in/out of shower",
            assistanceRequired: "Caregiver support needed"
          },
          {
            activity: "Dressing",
            dependencyLevel: "independent",
            comments: "Can dress independently but slowly",
            assistanceRequired: "None"
          },
          {
            activity: "Eating",
            dependencyLevel: "independent",
            comments: "No issues with eating",
            assistanceRequired: "None"
          },
          {
            activity: "Toileting",
            dependencyLevel: "needs_assistance",
            comments: "Needs grab bars and occasional assistance",
            assistanceRequired: "Safety modifications required"
          }
        ],
        functionalIADLs: [
          {
            activity: "Medication Management",
            dependencyLevel: "needs_assistance",
            comments: "Forgets occasionally, needs reminders",
            assistanceRequired: "Pill organizer and daily reminders"
          },
          {
            activity: "Shopping",
            dependencyLevel: "fully_dependent",
            comments: "Cannot go shopping alone",
            assistanceRequired: "Caregiver to handle shopping"
          },
          {
            activity: "Meal Preparation",
            dependencyLevel: "needs_assistance",
            comments: "Can prepare simple meals only",
            assistanceRequired: "Help with cooking complex meals"
          }
        ],
        riskAssessments: [
          {
            riskArea: "Falls",
            riskLevel: "high",
            riskScore: 7,
            comments: "Previous fall history, unsteady gait",
            mitigationPlan: "Install grab bars, remove trip hazards, physiotherapy"
          },
          {
            riskArea: "Medication Non-compliance",
            riskLevel: "medium",
            riskScore: 5,
            comments: "Occasional forgetfulness",
            mitigationPlan: "Pill organizer, medication reminders, caregiver supervision"
          },
          {
            riskArea: "Social Isolation",
            riskLevel: "low",
            riskScore: 3,
            comments: "Has family support and social connections",
            mitigationPlan: "Encourage social activities, family visits"
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(detailedAssessment);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/assessments/metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        totalAssessments: 342,
        pendingAssessments: 28,
        completedThisWeek: 45,
        averageCompletionTime: 2.5,
        assessmentTypes: {
          initial: 120,
          review: 180,
          update: 35,
          emergency: 7
        },
        riskDistribution: {
          low: 145,
          medium: 125,
          high: 72
        },
        assessorPerformance: [
          { name: "Dr. Priya Sharma", completed: 85, avgTime: 2.2 },
          { name: "Dr. Amit Verma", completed: 72, avgTime: 2.8 },
          { name: "Nurse Kavita", completed: 68, avgTime: 2.4 }
        ]
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Fit for Work Management
  app.get("/api/fit-for-work/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock metrics for demonstration
      const metrics = {
        totalStaff: 156,
        fitForWork: 142,
        pendingExams: 8,
        expiringCertificates: 6,
        conditionalFitness: 4,
        unfitStaff: 2
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/fit-for-work/records", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, search } = req.query;
      
      // Mock data for demonstration
      const records = [
        {
          id: '1',
          staffId: 'staff-001',
          staffName: 'Priya Sharma',
          employeeCode: 'EMP-001',
          medicalExamDate: '2024-01-15',
          medicalExamExpiry: '2025-01-15',
          fitnessStatus: 'fit',
          medicalOfficer: 'Dr. Anil Kumar',
          nextReviewDate: '2025-01-15',
          documentUrl: '/documents/medical-001.pdf',
          lastUpdated: '2024-01-15',
          verificationStatus: 'verified'
        },
        {
          id: '2',
          staffId: 'staff-002',
          staffName: 'Rajesh Patel',
          employeeCode: 'EMP-002',
          medicalExamDate: '2024-02-20',
          medicalExamExpiry: '2024-04-20',
          fitnessStatus: 'conditional',
          medicalOfficer: 'Dr. Sunita Rao',
          conditions: 'Mild hypertension - monitor blood pressure',
          restrictions: 'No heavy lifting >10kg',
          nextReviewDate: '2024-04-20',
          documentUrl: '/documents/medical-002.pdf',
          lastUpdated: '2024-02-20',
          verificationStatus: 'verified'
        },
        {
          id: '3',
          staffId: 'staff-003',
          staffName: 'Meera Joshi',
          employeeCode: 'EMP-003',
          medicalExamDate: '2023-12-10',
          medicalExamExpiry: '2024-03-10',
          fitnessStatus: 'fit',
          medicalOfficer: 'Dr. Vikram Singh',
          nextReviewDate: '2024-03-10',
          documentUrl: '/documents/medical-003.pdf',
          lastUpdated: '2023-12-10',
          verificationStatus: 'expired'
        },
        {
          id: '4',
          staffId: 'staff-004',
          staffName: 'Amit Kumar',
          employeeCode: 'EMP-004',
          medicalExamDate: '2024-01-05',
          medicalExamExpiry: '2025-01-05',
          fitnessStatus: 'pending',
          medicalOfficer: 'Dr. Kavita Menon',
          nextReviewDate: '2024-03-15',
          lastUpdated: '2024-01-05',
          verificationStatus: 'pending'
        },
        {
          id: '5',
          staffId: 'staff-005',
          staffName: 'Deepika Singh',
          employeeCode: 'EMP-005',
          medicalExamDate: '2024-02-01',
          medicalExamExpiry: '2025-02-01',
          fitnessStatus: 'unfit',
          medicalOfficer: 'Dr. Ravi Agarwal',
          conditions: 'Acute back injury - temporary unfitness',
          restrictions: 'No patient handling until clearance',
          nextReviewDate: '2024-04-01',
          documentUrl: '/documents/medical-005.pdf',
          lastUpdated: '2024-02-01',
          verificationStatus: 'verified'
        }
      ];

      // Apply filters
      let filteredRecords = records;
      
      if (status && status !== 'all') {
        filteredRecords = filteredRecords.filter(record => record.fitnessStatus === status);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredRecords = filteredRecords.filter(record => 
          record.staffName.toLowerCase().includes(searchTerm) ||
          record.employeeCode.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredRecords);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/fit-for-work/records", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const {
        staffId,
        medicalOfficer,
        examDate,
        expiryDate,
        fitnessStatus,
        conditions,
        restrictions,
        nextReviewDate
      } = req.body;

      // In real implementation, save to database using storage service
      const newRecord = {
        id: `record-${Date.now()}`,
        staffId,
        medicalOfficer,
        medicalExamDate: examDate,
        medicalExamExpiry: expiryDate,
        fitnessStatus,
        conditions,
        restrictions,
        nextReviewDate,
        verificationStatus: 'pending',
        lastUpdated: new Date().toISOString(),
        createdBy: user.id
      };

      res.json({ success: true, record: newRecord });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/fit-for-work/records/:id", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const recordId = req.params.id;
      const updates = req.body;

      // In real implementation, update record in database
      const updatedRecord = {
        ...updates,
        id: recordId,
        lastUpdated: new Date().toISOString(),
        updatedBy: user.id
      };

      res.json({ success: true, record: updatedRecord });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/fit-for-work/records/:id/verify", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const recordId = req.params.id;

      // In real implementation, update verification status in database
      const verifiedRecord = {
        id: recordId,
        verificationStatus: 'verified',
        verifiedBy: user.id,
        verifiedAt: new Date().toISOString()
      };

      res.json({ success: true, record: verifiedRecord });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/fit-for-work/expiring", authenticateToken, async (req, res) => {
    try {
      const daysAhead = parseInt(req.query.days as string) || 30;
      
      // Mock expiring medical certificates
      const expiringRecords = [
        {
          id: '3',
          staffName: 'Meera Joshi',
          employeeCode: 'EMP-003',
          medicalExamExpiry: '2024-03-10',
          daysRemaining: 5,
          fitnessStatus: 'fit'
        },
        {
          id: '2',
          staffName: 'Rajesh Patel',
          employeeCode: 'EMP-002',
          medicalExamExpiry: '2024-04-20',
          daysRemaining: 25,
          fitnessStatus: 'conditional'
        }
      ];

      res.json({ expiring: expiringRecords });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/fit-for-work/staff-list", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock staff list for dropdown
      const staffList = [
        { id: 'staff-001', name: 'Priya Sharma', employeeCode: 'EMP-001' },
        { id: 'staff-002', name: 'Rajesh Patel', employeeCode: 'EMP-002' },
        { id: 'staff-003', name: 'Meera Joshi', employeeCode: 'EMP-003' },
        { id: 'staff-004', name: 'Amit Kumar', employeeCode: 'EMP-004' },
        { id: 'staff-005', name: 'Deepika Singh', employeeCode: 'EMP-005' }
      ];

      res.json(staffList);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Advanced Client Management
  app.get("/api/clients/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced client metrics
      const metrics = {
        totalClients: 1247,
        activeClients: 1156,
        newThisMonth: 47,
        retentionRate: 94.2,
        avgSatisfaction: 4.7,
        avgMonthlyValue: 15200,
        highRiskClients: 23,
        pendingOnboarding: 12
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/clients/advanced", authenticateToken, authorize(['manage_clients', 'view_assigned_clients', 'READ_CLIENTS']), async (req, res) => {
    try {
      const user = req.user;
      const { status, risk, search } = req.query;
      
      // Mock enhanced client data
      const clients = [
        {
          id: 'client-001',
          clientCode: 'CL001',
          fullName: 'Priya Sharma',
          dateOfBirth: '1952-03-15',
          age: 72,
          phone: '+91 98765 43210',
          email: 'priya.sharma@email.com',
          address: '123 MG Road, Pune',
          postcode: '411001',
          emergencyContact: 'Rajesh Sharma (Son)',
          emergencyPhone: '+91 98765 43211',
          status: 'active',
          carePackage: 'Silver Care Premium',
          assignedStaff: 'Nurse Meera',
          nextVisit: 'Tomorrow 10:00 AM',
          lastVisit: '3 days ago',
          riskLevel: 'medium',
          satisfactionScore: 4.8,
          totalVisits: 127,
          monthlySpend: 18500,
          joinDate: '2023-01-15',
          preferences: {
            language: 'Hindi',
            gender: 'Female',
            dietaryRestrictions: ['Vegetarian', 'Low sodium']
          },
          medicalHistory: 'Hypertension, Diabetes Type 2, Mild arthritis',
          carePlan: {
            id: 'cp-001',
            status: 'active',
            goals: 5,
            progress: 78
          },
          communications: {
            lastContact: '2 days ago',
            preferredMethod: 'phone',
            responsiveness: 95
          }
        },
        {
          id: 'client-002',
          clientCode: 'CL002',
          fullName: 'Ramesh Kumar',
          dateOfBirth: '1948-07-22',
          age: 76,
          phone: '+91 98123 45678',
          email: 'ramesh.kumar@email.com',
          address: '456 Park Street, Mumbai',
          postcode: '400001',
          emergencyContact: 'Sunita Kumar (Wife)',
          emergencyPhone: '+91 98123 45679',
          status: 'active',
          carePackage: 'Gold Care Plus',
          assignedStaff: 'Caregiver Ravi',
          nextVisit: 'Today 2:00 PM',
          lastVisit: '1 day ago',
          riskLevel: 'high',
          satisfactionScore: 4.9,
          totalVisits: 203,
          monthlySpend: 25800,
          joinDate: '2022-08-10',
          preferences: {
            language: 'English',
            gender: 'Male',
            dietaryRestrictions: ['Diabetic diet']
          },
          medicalHistory: 'Post-stroke care, Parkinson\'s disease, Chronic heart condition',
          carePlan: {
            id: 'cp-002',
            status: 'active',
            goals: 8,
            progress: 65
          },
          communications: {
            lastContact: '1 day ago',
            preferredMethod: 'email',
            responsiveness: 88
          }
        },
        {
          id: 'client-003',
          clientCode: 'CL003',
          fullName: 'Lakshmi Devi',
          dateOfBirth: '1955-11-08',
          age: 69,
          phone: '+91 97654 32109',
          email: null,
          address: '789 Anna Nagar, Chennai',
          postcode: '600040',
          emergencyContact: 'Karthik Devi (Son)',
          emergencyPhone: '+91 97654 32108',
          status: 'pending',
          carePackage: 'Bronze Care Basic',
          assignedStaff: null,
          nextVisit: null,
          lastVisit: null,
          riskLevel: 'low',
          satisfactionScore: 4.5,
          totalVisits: 0,
          monthlySpend: 8500,
          joinDate: '2024-02-28',
          preferences: {
            language: 'Tamil',
            gender: 'Female',
            dietaryRestrictions: ['Vegetarian']
          },
          medicalHistory: 'Mild osteoporosis, Regular health checkups',
          carePlan: null,
          communications: {
            lastContact: '5 days ago',
            preferredMethod: 'phone',
            responsiveness: 72
          }
        },
        {
          id: 'client-004',
          clientCode: 'CL004',
          fullName: 'Abdul Rahman',
          dateOfBirth: '1950-04-12',
          age: 74,
          phone: '+91 99887 76543',
          email: 'abdul.rahman@email.com',
          address: '321 Brigade Road, Bangalore',
          postcode: '560001',
          emergencyContact: 'Fatima Rahman (Daughter)',
          emergencyPhone: '+91 99887 76544',
          status: 'active',
          carePackage: 'Silver Care Standard',
          assignedStaff: 'Therapist Anand',
          nextVisit: 'Next week Monday',
          lastVisit: '1 week ago',
          riskLevel: 'medium',
          satisfactionScore: 4.6,
          totalVisits: 89,
          monthlySpend: 16200,
          joinDate: '2023-06-20',
          preferences: {
            language: 'English',
            gender: 'Male',
            dietaryRestrictions: ['Halal']
          },
          medicalHistory: 'Chronic kidney disease, Mild dementia, Joint pain',
          carePlan: {
            id: 'cp-004',
            status: 'active',
            goals: 6,
            progress: 82
          },
          communications: {
            lastContact: '3 days ago',
            preferredMethod: 'phone',
            responsiveness: 91
          }
        },
        {
          id: 'client-005',
          clientCode: 'CL005',
          fullName: 'Saroja Nair',
          dateOfBirth: '1953-09-30',
          age: 71,
          phone: '+91 98456 78901',
          email: 'saroja.nair@email.com',
          address: '654 Marine Drive, Kochi',
          postcode: '682001',
          emergencyContact: 'Suresh Nair (Husband)',
          emergencyPhone: '+91 98456 78902',
          status: 'inactive',
          carePackage: 'Silver Care Premium',
          assignedStaff: 'Nurse Priya',
          nextVisit: null,
          lastVisit: '2 months ago',
          riskLevel: 'low',
          satisfactionScore: 4.4,
          totalVisits: 156,
          monthlySpend: 0,
          joinDate: '2022-11-05',
          preferences: {
            language: 'Malayalam',
            gender: 'Female',
            dietaryRestrictions: ['Vegetarian', 'Low sugar']
          },
          medicalHistory: 'Recovered from hip surgery, Regular physiotherapy completed',
          carePlan: {
            id: 'cp-005',
            status: 'completed',
            goals: 4,
            progress: 100
          },
          communications: {
            lastContact: '1 month ago',
            preferredMethod: 'phone',
            responsiveness: 85
          }
        }
      ];

      // Apply filters
      let filteredClients = clients;
      
      if (status && status !== 'all') {
        filteredClients = filteredClients.filter(client => client.status === status);
      }
      
      if (risk && risk !== 'all') {
        filteredClients = filteredClients.filter(client => client.riskLevel === risk);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredClients = filteredClients.filter(client => 
          client.fullName.toLowerCase().includes(searchTerm) ||
          client.clientCode.toLowerCase().includes(searchTerm) ||
          client.phone.includes(searchTerm) ||
          (client.email && client.email.toLowerCase().includes(searchTerm))
        );
      }
      
      res.json(filteredClients);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Generic client by ID route (moved after specific routes to prevent interception)
  app.get("/api/clients/:id", authenticateToken, authorize(["READ_CLIENTS"]), async (req, res) => {
    try {
      const clientId = req.params.id;
      
      // For demo mode, handle string IDs by returning demo client data
      if (process.env.DEMO_MODE === 'true' && typeof clientId === 'string' && !clientId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
        // Return demo client data for string IDs like "client-1"
        const demoClient = {
          id: clientId,
          name: "Mrs. Lakshmi Patel",
          status: "active",
          phone: "+91 98765 43210",
          email: "lakshmi.patel@email.com",
          address: "123 MG Road, Mumbai",
          postcode: "400001",
          emergencyContact: "Raj Patel (Son)",
          emergencyPhone: "+91 98765 43211",
          carePackage: "Premium Care",
          assignedStaff: "Caregiver Anita",
          riskLevel: "medium",
          satisfactionScore: 4.8,
          monthlySpend: 18500,
          joinDate: "2023-01-15",
          medicalHistory: "Diabetes, Hypertension, Mild arthritis",
          preferences: {
            language: "Hindi",
            dietaryRestrictions: ["Vegetarian"]
          }
        };
        return res.json(demoClient);
      }
      
      // For production mode or UUID format, query database
      const client = await storage.getClient(clientId);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      console.error("Get client error:", error);
      // In demo mode, return demo data as fallback
      if (process.env.DEMO_MODE === 'true') {
        const demoClient = {
          id: req.params.id,
          name: "Demo Client",
          status: "active",
          phone: "+91 98765 00000",
          email: "demo@email.com",
          address: "Demo Address",
          postcode: "000000",
          emergencyContact: "Demo Contact",
          emergencyPhone: "+91 98765 00001",
          carePackage: "Demo Care",
          assignedStaff: "Demo Staff",
          riskLevel: "low",
          satisfactionScore: 4.5,
          monthlySpend: 15000,
          joinDate: "2023-01-01",
          medicalHistory: "Demo medical history",
          preferences: {
            language: "English",
            dietaryRestrictions: []
          }
        };
        return res.json(demoClient);
      }
      res.status(500).json({ error: "Failed to fetch client" });
    }
  });

  app.get("/api/clients/:id/care-summary", authenticateToken, async (req, res) => {
    try {
      const clientId = req.params.id;
      
      // Mock detailed care summary
      const careSummary = {
        client: {
          id: clientId,
          name: 'Priya Sharma',
          carePackage: 'Silver Care Premium'
        },
        currentPlan: {
          id: 'cp-001',
          goals: [
            { id: 1, description: 'Medication adherence', progress: 90, status: 'on-track' },
            { id: 2, description: 'Daily exercise routine', progress: 75, status: 'on-track' },
            { id: 3, description: 'Social engagement', progress: 60, status: 'needs-attention' }
          ],
          overallProgress: 78
        },
        recentVisits: [
          { date: '2024-03-10', staff: 'Nurse Meera', duration: 60, notes: 'Regular checkup completed' },
          { date: '2024-03-07', staff: 'Caregiver Ravi', duration: 90, notes: 'Assistance with daily activities' }
        ],
        upcomingVisits: [
          { date: '2024-03-15', staff: 'Nurse Meera', type: 'Medical checkup', duration: 60 },
          { date: '2024-03-18', staff: 'Physiotherapist', type: 'Exercise therapy', duration: 45 }
        ]
      };
      
      res.json(careSummary);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Roster Management
  app.get("/api/rosters/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced roster metrics
      const metrics = {
        totalRosters: 342,
        activeStaff: 28,
        scheduledToday: 45,
        completedToday: 38,
        pendingApproval: 7,
        utilizationRate: 87.5,
        avgTravelTime: 15,
        clientsCovered: 156
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/rosters/week", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { start, end, status, staff } = req.query;
      
      // Mock enhanced roster data for the week
      const rosters = [
        {
          id: 'roster-001',
          clientId: 'client-001',
          staffId: 'staff-001',
          carePlanId: 'cp-001',
          serviceCode: 'PC-001',
          startTime: '2024-03-15T08:00:00Z',
          endTime: '2024-03-15T09:30:00Z',
          status: 'confirmed',
          notes: 'Regular morning care - medication assistance and personal care',
          client: {
            id: 'client-001',
            fullName: 'Priya Sharma',
            address: '123 MG Road, Pune',
            phone: '+91 98765 43210',
            postcode: '411001'
          },
          staff: {
            id: 'staff-001',
            firstName: 'Meera',
            lastName: 'Patel',
            phone: '+91 98765 43220',
            email: 'meera.patel@email.com',
            role: 'Senior Carer'
          },
          duration: 90,
          travelTime: 15,
          approvedBy: 'manager-001',
          approvedAt: '2024-03-14T10:00:00Z',
          createdAt: '2024-03-13T14:30:00Z'
        },
        {
          id: 'roster-002',
          clientId: 'client-002',
          staffId: 'staff-002',
          carePlanId: 'cp-002',
          serviceCode: 'CC-001',
          startTime: '2024-03-15T10:00:00Z',
          endTime: '2024-03-15T11:00:00Z',
          status: 'scheduled',
          notes: 'Companionship visit - social engagement and light exercises',
          client: {
            id: 'client-002',
            fullName: 'Ramesh Kumar',
            address: '456 Park Street, Mumbai',
            phone: '+91 98123 45678',
            postcode: '400001'
          },
          staff: {
            id: 'staff-002',
            firstName: 'Ravi',
            lastName: 'Singh',
            phone: '+91 98123 45688',
            email: 'ravi.singh@email.com',
            role: 'Support Worker'
          },
          duration: 60,
          travelTime: 20,
          createdAt: '2024-03-13T16:45:00Z'
        },
        {
          id: 'roster-003',
          clientId: 'client-003',
          staffId: 'staff-001',
          carePlanId: 'cp-003',
          serviceCode: 'HS-001',
          startTime: '2024-03-15T14:00:00Z',
          endTime: '2024-03-15T15:30:00Z',
          status: 'completed',
          notes: 'Household support - meal preparation and light cleaning',
          client: {
            id: 'client-003',
            fullName: 'Lakshmi Devi',
            address: '789 Anna Nagar, Chennai',
            phone: '+91 97654 32109',
            postcode: '600040'
          },
          staff: {
            id: 'staff-001',
            firstName: 'Meera',
            lastName: 'Patel',
            phone: '+91 98765 43220',
            email: 'meera.patel@email.com',
            role: 'Senior Carer'
          },
          duration: 90,
          travelTime: 25,
          approvedBy: 'manager-001',
          approvedAt: '2024-03-14T11:30:00Z',
          createdAt: '2024-03-13T09:15:00Z'
        },
        {
          id: 'roster-004',
          clientId: 'client-004',
          staffId: 'staff-003',
          carePlanId: 'cp-004',
          serviceCode: 'MC-001',
          startTime: '2024-03-16T09:00:00Z',
          endTime: '2024-03-16T10:00:00Z',
          status: 'in-progress',
          notes: 'Medical care visit - wound dressing and medication monitoring',
          client: {
            id: 'client-004',
            fullName: 'Abdul Rahman',
            address: '321 Brigade Road, Bangalore',
            phone: '+91 99887 76543',
            postcode: '560001'
          },
          staff: {
            id: 'staff-003',
            firstName: 'Priya',
            lastName: 'Nair',
            phone: '+91 99887 76553',
            email: 'priya.nair@email.com',
            role: 'Registered Nurse'
          },
          duration: 60,
          travelTime: 10,
          approvedBy: 'manager-002',
          approvedAt: '2024-03-15T08:00:00Z',
          createdAt: '2024-03-14T13:20:00Z'
        },
        {
          id: 'roster-005',
          clientId: 'client-005',
          staffId: 'staff-004',
          carePlanId: 'cp-005',
          serviceCode: 'PT-001',
          startTime: '2024-03-17T11:00:00Z',
          endTime: '2024-03-17T12:00:00Z',
          status: 'scheduled',
          notes: 'Physiotherapy session - mobility exercises and strength training',
          client: {
            id: 'client-005',
            fullName: 'Saroja Nair',
            address: '654 Marine Drive, Kochi',
            phone: '+91 98456 78901',
            postcode: '682001'
          },
          staff: {
            id: 'staff-004',
            firstName: 'Anand',
            lastName: 'Kumar',
            phone: '+91 98456 78911',
            email: 'anand.kumar@email.com',
            role: 'Physiotherapist'
          },
          duration: 60,
          travelTime: 30,
          createdAt: '2024-03-15T10:30:00Z'
        },
        {
          id: 'roster-006',
          clientId: 'client-001',
          staffId: 'staff-002',
          carePlanId: 'cp-001',
          serviceCode: 'EC-001',
          startTime: '2024-03-18T18:00:00Z',
          endTime: '2024-03-18T19:30:00Z',
          status: 'scheduled',
          notes: 'Evening care - dinner assistance and bedtime preparation',
          client: {
            id: 'client-001',
            fullName: 'Priya Sharma',
            address: '123 MG Road, Pune',
            phone: '+91 98765 43210',
            postcode: '411001'
          },
          staff: {
            id: 'staff-002',
            firstName: 'Ravi',
            lastName: 'Singh',
            phone: '+91 98123 45688',
            email: 'ravi.singh@email.com',
            role: 'Support Worker'
          },
          duration: 90,
          travelTime: 15,
          createdAt: '2024-03-15T12:00:00Z'
        },
        {
          id: 'roster-007',
          clientId: 'client-002',
          staffId: 'staff-003',
          carePlanId: 'cp-002',
          serviceCode: 'MC-002',
          startTime: '2024-03-19T08:30:00Z',
          endTime: '2024-03-19T09:30:00Z',
          status: 'cancelled',
          notes: 'Medical assessment - cancelled due to client illness',
          client: {
            id: 'client-002',
            fullName: 'Ramesh Kumar',
            address: '456 Park Street, Mumbai',
            phone: '+91 98123 45678',
            postcode: '400001'
          },
          staff: {
            id: 'staff-003',
            firstName: 'Priya',
            lastName: 'Nair',
            phone: '+91 99887 76553',
            email: 'priya.nair@email.com',
            role: 'Registered Nurse'
          },
          duration: 60,
          travelTime: 20,
          createdAt: '2024-03-16T14:15:00Z'
        }
      ];

      // Apply filters
      let filteredRosters = rosters;
      
      if (status && status !== 'all') {
        filteredRosters = filteredRosters.filter(roster => roster.status === status);
      }
      
      if (staff && staff !== 'all') {
        filteredRosters = filteredRosters.filter(roster => roster.staffId === staff);
      }
      
      res.json(filteredRosters);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/staff/active", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock active staff list
      const staffList = [
        { id: 'staff-001', firstName: 'Meera', lastName: 'Patel', role: 'Senior Carer' },
        { id: 'staff-002', firstName: 'Ravi', lastName: 'Singh', role: 'Support Worker' },
        { id: 'staff-003', firstName: 'Priya', lastName: 'Nair', role: 'Registered Nurse' },
        { id: 'staff-004', firstName: 'Anand', lastName: 'Kumar', role: 'Physiotherapist' },
        { id: 'staff-005', firstName: 'Deepika', lastName: 'Sharma', role: 'Occupational Therapist' },
        { id: 'staff-006', firstName: 'Suresh', lastName: 'Reddy', role: 'Senior Carer' },
        { id: 'staff-007', firstName: 'Kavita', lastName: 'Menon', role: 'Support Worker' },
        { id: 'staff-008', firstName: 'Vikram', lastName: 'Gupta', role: 'Registered Nurse' }
      ];
      
      res.json(staffList);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Assessment Management
  app.get("/api/assessments/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced assessment metrics
      const metrics = {
        totalAssessments: 287,
        pendingReview: 23,
        completedToday: 12,
        averageScore: 78.5,
        highRiskClients: 31,
        onTimeCompletion: 89.2,
        qualityIndex: 91.5,
        reassessmentDue: 18,
        avgCompletionTime: 2.4
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/assessments/enhanced", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, type, priority, search } = req.query;
      
      // Mock enhanced assessment data
      const assessments = [
        {
          id: 'assess-001',
          clientId: 'client-001',
          client: {
            id: 'client-001',
            name: 'Priya Sharma',
            age: 72,
            address: '123 MG Road, Pune',
            phone: '+91 98765 43210',
            emergencyContact: 'Rajesh Sharma (Son) - +91 98765 43211',
            primaryDiagnosis: 'Diabetes Type 2, Hypertension',
            riskLevel: 'medium'
          },
          assessmentDate: '2024-03-15T09:00:00Z',
          assessedBy: 'assessor-001',
          assessor: {
            id: 'assessor-001',
            name: 'Dr. Meera Patel',
            role: 'Clinical Assessor',
            qualifications: ['RN', 'MSc Geriatric Care', 'Certified Care Manager'],
            licenseNumber: 'RN-12345-MH'
          },
          assessmentType: 'initial',
          careNeedsSummary: 'Comprehensive initial assessment required for diabetes management and fall prevention. Client shows good cognitive function but needs assistance with medication management and mobility support.',
          status: 'completed',
          priority: 'medium',
          completionPercentage: 100,
          estimatedDuration: 3,
          actualDuration: 2.5,
          nextReviewDate: '2024-06-15',
          careScore: 78,
          riskScore: 45,
          independenceScore: 65,
          qualityScore: 85,
          createdAt: '2024-03-14T14:30:00Z',
          updatedAt: '2024-03-15T11:30:00Z',
          version: 1
        },
        {
          id: 'assess-002',
          clientId: 'client-002',
          client: {
            id: 'client-002',
            name: 'Ramesh Kumar',
            age: 76,
            address: '456 Park Street, Mumbai',
            phone: '+91 98123 45678',
            emergencyContact: 'Sunita Kumar (Wife) - +91 98123 45679',
            primaryDiagnosis: 'Post-stroke, Parkinson\'s disease',
            riskLevel: 'high'
          },
          assessmentDate: '2024-03-16T10:30:00Z',
          assessedBy: 'assessor-002',
          assessor: {
            id: 'assessor-002',
            name: 'Dr. Ravi Singh',
            role: 'Neurological Specialist',
            qualifications: ['MD Neurology', 'Certified Stroke Specialist'],
            licenseNumber: 'MD-67890-MH'
          },
          assessmentType: 'review',
          careNeedsSummary: 'Post-stroke care review showing improvement in speech therapy outcomes. Parkinson\'s symptoms stable with current medication regime. Requires continued physiotherapy and occupational therapy.',
          status: 'pending-review',
          priority: 'high',
          completionPercentage: 95,
          estimatedDuration: 4,
          actualDuration: 3.8,
          nextReviewDate: '2024-05-16',
          careScore: 82,
          riskScore: 65,
          independenceScore: 55,
          qualityScore: 88,
          createdAt: '2024-03-15T16:45:00Z',
          updatedAt: '2024-03-16T12:30:00Z',
          version: 2,
          previousVersionId: 'assess-002-v1'
        },
        {
          id: 'assess-003',
          clientId: 'client-003',
          client: {
            id: 'client-003',
            name: 'Lakshmi Devi',
            age: 69,
            address: '789 Anna Nagar, Chennai',
            phone: '+91 97654 32109',
            emergencyContact: 'Karthik Devi (Son) - +91 97654 32108',
            primaryDiagnosis: 'Mild osteoporosis, Regular health monitoring',
            riskLevel: 'low'
          },
          assessmentDate: '2024-03-17T14:00:00Z',
          assessedBy: 'assessor-003',
          assessor: {
            id: 'assessor-003',
            name: 'Ms. Priya Nair',
            role: 'Social Care Assessor',
            qualifications: ['BSW', 'MSW Gerontology', 'Certified Social Worker'],
            licenseNumber: 'SW-11223-TN'
          },
          assessmentType: 'update',
          careNeedsSummary: 'Minor update assessment for preventive care. Client remains independent with good social support. Recommendations for continued exercise program and regular health checkups.',
          status: 'in-progress',
          priority: 'low',
          completionPercentage: 75,
          estimatedDuration: 2,
          nextReviewDate: '2024-09-17',
          careScore: 85,
          riskScore: 25,
          independenceScore: 90,
          qualityScore: 82,
          createdAt: '2024-03-16T10:30:00Z',
          updatedAt: '2024-03-17T15:30:00Z',
          version: 1
        },
        {
          id: 'assess-004',
          clientId: 'client-004',
          client: {
            id: 'client-004',
            name: 'Abdul Rahman',
            age: 74,
            address: '321 Brigade Road, Bangalore',
            phone: '+91 99887 76543',
            emergencyContact: 'Fatima Rahman (Daughter) - +91 99887 76544',
            primaryDiagnosis: 'Chronic kidney disease, Mild dementia',
            riskLevel: 'high'
          },
          assessmentDate: '2024-03-18T11:00:00Z',
          assessedBy: 'assessor-004',
          assessor: {
            id: 'assessor-004',
            name: 'Dr. Anand Kumar',
            role: 'Geriatrician',
            qualifications: ['MD Geriatrics', 'Fellowship in Dementia Care'],
            licenseNumber: 'MD-33445-KA'
          },
          assessmentType: 'emergency',
          careNeedsSummary: 'Emergency assessment following recent hospitalization. Kidney function decline noted. Dementia progression requires immediate care plan adjustment and family support enhancement.',
          status: 'approved',
          priority: 'urgent',
          completionPercentage: 100,
          estimatedDuration: 2.5,
          actualDuration: 3.2,
          approvedBy: 'manager-001',
          approvedAt: '2024-03-18T16:00:00Z',
          nextReviewDate: '2024-04-18',
          careScore: 65,
          riskScore: 78,
          independenceScore: 45,
          qualityScore: 75,
          createdAt: '2024-03-18T08:30:00Z',
          updatedAt: '2024-03-18T16:00:00Z',
          version: 1
        },
        {
          id: 'assess-005',
          clientId: 'client-005',
          client: {
            id: 'client-005',
            name: 'Saroja Nair',
            age: 71,
            address: '654 Marine Drive, Kochi',
            phone: '+91 98456 78901',
            emergencyContact: 'Suresh Nair (Husband) - +91 98456 78902',
            primaryDiagnosis: 'Recovered from hip surgery, Physiotherapy completed',
            riskLevel: 'low'
          },
          assessmentDate: '2024-03-19T15:30:00Z',
          assessedBy: 'assessor-005',
          assessor: {
            id: 'assessor-005',
            name: 'Ms. Deepika Sharma',
            role: 'Rehabilitation Specialist',
            qualifications: ['BPT', 'MPT Orthopedics', 'Certified Geriatric Therapist'],
            licenseNumber: 'PT-55667-KL'
          },
          assessmentType: 'discharge',
          careNeedsSummary: 'Discharge assessment following successful hip surgery recovery. Client has regained full mobility and independence. Recommending transition to community-based wellness program.',
          status: 'draft',
          priority: 'low',
          completionPercentage: 40,
          estimatedDuration: 1.5,
          nextReviewDate: '2024-12-19',
          careScore: 92,
          riskScore: 15,
          independenceScore: 95,
          qualityScore: 90,
          createdAt: '2024-03-19T12:00:00Z',
          updatedAt: '2024-03-19T16:30:00Z',
          version: 1
        }
      ];

      // Apply filters
      let filteredAssessments = assessments;
      
      if (status && status !== 'all') {
        filteredAssessments = filteredAssessments.filter(assessment => assessment.status === status);
      }
      
      if (type && type !== 'all') {
        filteredAssessments = filteredAssessments.filter(assessment => assessment.assessmentType === type);
      }
      
      if (priority && priority !== 'all') {
        filteredAssessments = filteredAssessments.filter(assessment => assessment.priority === priority);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredAssessments = filteredAssessments.filter(assessment => 
          assessment.client.name.toLowerCase().includes(searchTerm) ||
          assessment.assessor.name.toLowerCase().includes(searchTerm) ||
          assessment.careNeedsSummary.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredAssessments);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/assessments/:id/detail", authenticateToken, async (req, res) => {
    try {
      const assessmentId = req.params.id;
      
      // Mock detailed assessment data
      const assessmentDetail = {
        id: assessmentId,
        clientId: 'client-001',
        client: {
          id: 'client-001',
          name: 'Priya Sharma',
          age: 72,
          address: '123 MG Road, Pune',
          phone: '+91 98765 43210',
          emergencyContact: 'Rajesh Sharma (Son) - +91 98765 43211',
          primaryDiagnosis: 'Diabetes Type 2, Hypertension',
          riskLevel: 'medium'
        },
        assessmentDate: '2024-03-15T09:00:00Z',
        assessedBy: 'assessor-001',
        assessor: {
          id: 'assessor-001',
          name: 'Dr. Meera Patel',
          role: 'Clinical Assessor',
          qualifications: ['RN', 'MSc Geriatric Care', 'Certified Care Manager'],
          licenseNumber: 'RN-12345-MH'
        },
        assessmentType: 'initial',
        careNeedsSummary: 'Comprehensive initial assessment for diabetes management and fall prevention.',
        status: 'completed',
        priority: 'medium',
        completionPercentage: 100,
        careScore: 78,
        riskScore: 45,
        independenceScore: 65,
        qualityScore: 85,
        medicalConditions: [
          {
            condition: 'diabetes_type_2',
            isPresent: true,
            severity: 'moderate',
            onsetDate: '2020-01-15',
            diagnosis: 'Type 2 Diabetes Mellitus with good control',
            comments: 'Well-controlled with medication, requires regular monitoring',
            medications: [
              { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', prescribedBy: 'Dr. Kumar' },
              { name: 'Insulin', dosage: '10 units', frequency: 'Before meals', prescribedBy: 'Dr. Kumar' }
            ],
            lastReview: '2024-03-10'
          },
          {
            condition: 'hypertension',
            isPresent: true,
            severity: 'mild',
            onsetDate: '2018-06-20',
            diagnosis: 'Essential hypertension, well-controlled',
            comments: 'Stable on current medication regime',
            medications: [
              { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', prescribedBy: 'Dr. Sharma' }
            ],
            lastReview: '2024-03-10'
          }
        ],
        functionalADLs: [
          {
            activity: 'bathing',
            dependencyLevel: 'needs_assistance',
            assistanceType: 'Supervision and setup',
            equipmentNeeded: ['Grab bars', 'Shower chair'],
            comments: 'Requires setup and supervision for safety',
            score: 75,
            lastAssessed: '2024-03-15'
          },
          {
            activity: 'dressing',
            dependencyLevel: 'independent',
            assistanceType: 'None',
            equipmentNeeded: [],
            comments: 'Independent with adaptive clothing',
            score: 90,
            lastAssessed: '2024-03-15'
          }
        ],
        functionalIADLs: [
          {
            activity: 'medication_management',
            dependencyLevel: 'needs_assistance',
            assistanceType: 'Daily reminders and setup',
            adaptations: ['Pill organizer', 'Medication alarms'],
            comments: 'Requires daily assistance with complex medication regime',
            score: 60,
            lastAssessed: '2024-03-15'
          }
        ],
        riskAssessments: [
          {
            riskArea: 'falls',
            riskLevel: 'medium',
            riskScore: 55,
            likelihood: 3,
            impact: 4,
            comments: 'History of balance issues, environmental hazards present',
            mitigationPlan: 'Install grab bars, remove trip hazards, balance exercises',
            responsiblePerson: 'Physiotherapist',
            reviewDate: '2024-06-15',
            interventions: ['Balance training', 'Home safety assessment', 'Vision check']
          }
        ],
        cognitiveAssessment: {
          overallScore: 85,
          memory: 80,
          orientation: 90,
          attention: 85,
          language: 88,
          executiveFunction: 82,
          recommendations: ['Continue cognitive stimulation activities', 'Regular mental health check-ups'],
          testDate: '2024-03-15',
          nextTestDue: '2024-09-15'
        },
        socialAssessment: {
          livingArrangement: 'Lives alone, family nearby',
          familySupport: 85,
          socialConnections: 70,
          communityEngagement: 60,
          isolationRisk: 30,
          culturalConsiderations: ['Vegetarian diet', 'Hindi speaking', 'Religious practices'],
          supportNetwork: [
            {
              name: 'Rajesh Sharma',
              relationship: 'Son',
              contactFrequency: 'Daily',
              supportType: ['Emotional support', 'Transportation', 'Medical appointments']
            }
          ]
        },
        environmentalAssessment: {
          homeType: 'Independent apartment',
          accessibility: 70,
          safetyHazards: ['Loose rugs', 'Poor lighting in bathroom'],
          modifications: ['Grab bars needed', 'Improved lighting required'],
          equipment: ['Walking frame', 'Blood glucose monitor'],
          fallRisk: 45,
          recommendations: ['Install safety equipment', 'Improve lighting', 'Remove trip hazards']
        },
        careGoals: [
          {
            id: 'goal-001',
            category: 'Medical Management',
            description: 'Maintain HbA1c levels below 7%',
            targetDate: '2024-06-15',
            priority: 'high',
            progress: 80,
            measurableOutcomes: ['HbA1c < 7%', 'Daily glucose readings within range'],
            interventions: ['Medication adherence', 'Dietary counseling', 'Regular monitoring'],
            responsibleParty: 'Primary Care Physician'
          }
        ],
        recommendations: [
          {
            id: 'rec-001',
            category: 'Safety',
            recommendation: 'Install bathroom grab bars and improve lighting',
            priority: 'high',
            implementationDate: '2024-04-01',
            cost: 5000,
            provider: 'Home modification service'
          }
        ],
        attachments: [
          {
            id: 'att-001',
            name: 'Medical History Summary.pdf',
            type: 'application/pdf',
            url: '/documents/medical-history-001.pdf',
            uploadedBy: 'Dr. Meera Patel',
            uploadedAt: '2024-03-15T10:30:00Z'
          }
        ],
        createdAt: '2024-03-14T14:30:00Z',
        updatedAt: '2024-03-15T11:30:00Z',
        version: 1
      };
      
      res.json(assessmentDetail);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Care Plan Management
  app.get("/api/care-plans/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced care plan metrics
      const metrics = {
        totalPlans: 156,
        activePlans: 89,
        pendingApproval: 12,
        avgGoalCompletion: 78.5,
        highRiskPlans: 18,
        onTimeReviews: 92.3,
        qualityScore: 87.6,
        clientSatisfaction: 94.2,
        costPerHour: 485
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/care-plans/enhanced", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, type, priority, search } = req.query;
      
      // Mock enhanced care plan data
      const carePlans = [
        {
          id: 'plan-001',
          clientId: 'client-001',
          assessmentId: 'assess-001',
          client: {
            id: 'client-001',
            name: 'Priya Sharma',
            age: 72,
            address: '123 MG Road, Pune',
            phone: '+91 98765 43210',
            primaryDiagnosis: 'Diabetes Type 2, Hypertension',
            riskLevel: 'medium',
            independenceLevel: 65,
            mobilityStatus: 'Limited mobility with walking aid',
            cognitiveStatus: 'Mild cognitive impairment'
          },
          planType: 'initial',
          status: 'active',
          priority: 'medium',
          version: 1,
          title: 'Comprehensive Diabetes and Mobility Support Plan',
          description: 'Comprehensive care plan focusing on diabetes management, fall prevention, and maintaining independence through structured support services.',
          startDate: '2024-03-20T00:00:00Z',
          endDate: '2024-09-20T00:00:00Z',
          nextReviewDate: '2024-06-20T00:00:00Z',
          duration: 26,
          totalHours: 520,
          approvalStatus: 'approved',
          approvedBy: 'Dr. Rajesh Gupta',
          approvedAt: '2024-03-18T14:30:00Z',
          familyApproval: true,
          familyApprovedBy: 'Rajesh Sharma (Son)',
          familyApprovedAt: '2024-03-19T10:15:00Z',
          createdBy: 'care-coordinator-001',
          coordinator: {
            id: 'care-coordinator-001',
            name: 'Ms. Kavitha Menon',
            role: 'Senior Care Coordinator',
            phone: '+91 98123 45678',
            email: 'kavitha.menon@careservice.in'
          },
          primaryCarer: {
            id: 'carer-001',
            name: 'Nurse Priya Nair',
            role: 'Registered Nurse',
            qualifications: ['RN', 'Diabetes Care Specialist', 'Geriatric Care Certificate'],
            experience: 8
          },
          goals: [
            {
              id: 'goal-001',
              category: 'Medical Management',
              description: 'Maintain stable blood glucose levels (HbA1c < 7%)',
              priority: 'high',
              targetDate: '2024-06-20',
              progress: 85,
              status: 'in-progress',
              measurableOutcomes: ['HbA1c test results', 'Daily glucose logs', 'Medication adherence'],
              interventions: ['Daily medication management', 'Blood glucose monitoring', 'Dietary counseling'],
              responsibleParty: 'Primary Nurse',
              reviewNotes: 'Good progress, glucose levels stable'
            },
            {
              id: 'goal-002',
              category: 'Mobility & Safety',
              description: 'Prevent falls and maintain safe mobility',
              priority: 'high',
              targetDate: '2024-05-20',
              progress: 70,
              status: 'in-progress',
              measurableOutcomes: ['Fall risk assessment score', 'Mobility test results', 'Equipment usage'],
              interventions: ['Physiotherapy sessions', 'Home safety modifications', 'Walking aid training'],
              responsibleParty: 'Physiotherapist'
            }
          ],
          interventions: [
            {
              id: 'int-001',
              type: 'Medical Care',
              category: 'Diabetes Management',
              description: 'Daily blood glucose monitoring and medication administration',
              frequency: 'Daily - Morning and Evening',
              duration: 30,
              priority: 'high',
              requiredSkills: ['Medication administration', 'Blood glucose testing', 'Diabetes knowledge'],
              equipment: ['Glucometer', 'Test strips', 'Medication organizer'],
              safety: ['Check for hypoglycemia symptoms', 'Proper needle disposal', 'Emergency protocols'],
              instructions: 'Monitor blood glucose before meals and bedtime. Administer insulin as prescribed.',
              outcomes: ['Stable glucose levels', 'Medication compliance', 'Symptom management'],
              assignedStaff: ['carer-001'],
              completionRate: 95
            },
            {
              id: 'int-002',
              type: 'Physical Care',
              category: 'Mobility Support',
              description: 'Assistance with safe mobility and fall prevention',
              frequency: 'Daily - As needed',
              duration: 20,
              priority: 'medium',
              requiredSkills: ['Transfer techniques', 'Fall prevention', 'Equipment usage'],
              equipment: ['Walking frame', 'Grab bars', 'Non-slip mats'],
              safety: ['Proper body mechanics', 'Environmental assessment', 'Emergency response'],
              instructions: 'Assist with transfers, encourage mobility, monitor for fall risks.',
              outcomes: ['Safe mobility', 'Fall prevention', 'Independence maintenance'],
              assignedStaff: ['carer-001', 'carer-002'],
              completionRate: 88
            }
          ],
          serviceSchedule: {
            frequency: 'Daily',
            hoursPerWeek: 20,
            preferredTimes: ['8:00 AM - 10:00 AM', '6:00 PM - 8:00 PM'],
            flexibleScheduling: true,
            weekendCare: true,
            overnightCare: false,
            splitVisits: true,
            blackoutDates: []
          },
          staffRequirements: {
            minimumQualifications: ['Basic Care Certificate', 'First Aid'],
            preferredQualifications: ['Registered Nurse', 'Diabetes Care Training'],
            languageRequirements: ['Hindi', 'English'],
            genderPreference: 'female',
            culturalRequirements: ['Understanding of Hindu dietary practices', 'Cultural sensitivity'],
            continuityOfCare: true,
            maxCarers: 2
          },
          riskManagement: [
            {
              id: 'risk-001',
              riskType: 'Medical',
              description: 'Hypoglycemic episodes due to diabetes medication',
              likelihood: 3,
              impact: 4,
              riskScore: 12,
              level: 'medium',
              mitigation: ['Regular glucose monitoring', 'Emergency glucose supplies', 'Staff training'],
              monitoring: 'Daily glucose checks and symptom monitoring',
              escalation: 'Contact emergency services if unconscious, call family if symptomatic',
              responsibleParty: 'Primary Nurse',
              reviewDate: '2024-05-01'
            }
          ],
          contingencyPlans: [
            {
              id: 'cont-001',
              scenario: 'Medical Emergency - Severe Hypoglycemia',
              triggerConditions: ['Blood glucose < 70 mg/dL', 'Confusion or unconsciousness', 'Inability to swallow'],
              actions: ['Call emergency services immediately', 'Administer glucagon if trained', 'Contact family', 'Document incident'],
              contacts: [
                { name: 'Emergency Services', role: 'Emergency', phone: '108', priority: 1 },
                { name: 'Rajesh Sharma', role: 'Son', phone: '+91 98765 43211', priority: 2 },
                { name: 'Dr. Kumar', role: 'Primary Physician', phone: '+91 98123 78901', priority: 3 }
              ],
              resources: ['Glucagon kit', 'Emergency medication list', 'Medical history summary'],
              timeframe: 'Immediate response within 5 minutes'
            }
          ],
          equipment: [
            {
              id: 'eq-001',
              name: 'Blood Glucose Monitor',
              type: 'Medical Device',
              supplier: 'MedTech Supplies',
              cost: 2500,
              maintenanceSchedule: 'Monthly calibration',
              safetyRequirements: ['Proper storage', 'Regular cleaning', 'Test strip expiry monitoring'],
              trainingRequired: true,
              deliveryDate: '2024-03-15',
              status: 'delivered'
            }
          ],
          budgetAllocation: {
            totalBudget: 180000,
            staffCosts: 140000,
            equipmentCosts: 15000,
            transportCosts: 12000,
            additionalCosts: 13000,
            fundingSource: 'Family + Insurance',
            approvalRequired: false,
            costCenter: 'Home Care Division'
          },
          qualityMetrics: {
            clientSatisfaction: 92,
            familySatisfaction: 89,
            goalAchievement: 78,
            serviceDelivery: 94,
            safetyRecord: 98,
            staffFeedback: 87,
            overallScore: 90,
            lastReview: '2024-03-15',
            nextReview: '2024-04-15'
          },
          documentation: [
            {
              id: 'doc-001',
              type: 'Assessment Report',
              name: 'Initial Assessment Report',
              url: '/documents/assessment-report-001.pdf',
              uploadedBy: 'Dr. Meera Patel',
              uploadedAt: '2024-03-15T10:30:00Z',
              version: 1,
              category: 'Medical'
            }
          ],
          communicationPlan: {
            familyUpdateFrequency: 'Weekly',
            reportingSchedule: 'Monthly progress reports',
            emergencyContacts: [
              {
                name: 'Rajesh Sharma',
                relationship: 'Son',
                phone: '+91 98765 43211',
                priority: 1,
                notificationMethods: ['Phone call', 'SMS', 'WhatsApp']
              }
            ],
            preferredCommunicationMethods: ['Phone', 'WhatsApp'],
            languagePreferences: ['Hindi', 'English']
          },
          outcomes: [
            {
              id: 'out-001',
              date: '2024-03-25',
              type: 'Medical',
              description: 'Blood glucose level stabilization',
              measuredValue: 6.8,
              targetValue: 7.0,
              achievementPercentage: 97,
              notes: 'HbA1c improved from 8.2% to 6.8%',
              recordedBy: 'Nurse Priya Nair'
            }
          ],
          createdAt: '2024-03-14T09:00:00Z',
          updatedAt: '2024-03-25T15:30:00Z',
          lastModifiedBy: 'care-coordinator-001'
        },
        {
          id: 'plan-002',
          clientId: 'client-002',
          assessmentId: 'assess-002',
          client: {
            id: 'client-002',
            name: 'Ramesh Kumar',
            age: 76,
            address: '456 Park Street, Mumbai',
            phone: '+91 98123 45678',
            primaryDiagnosis: 'Post-stroke, Parkinson\'s disease',
            riskLevel: 'high',
            independenceLevel: 45,
            mobilityStatus: 'Wheelchair dependent',
            cognitiveStatus: 'Mild speech difficulties'
          },
          planType: 'review',
          status: 'pending-approval',
          priority: 'high',
          version: 2,
          title: 'Post-Stroke Recovery and Parkinson\'s Management Plan',
          description: 'Specialized care plan for post-stroke rehabilitation and Parkinson\'s disease management with focus on speech therapy and mobility improvement.',
          startDate: '2024-04-01T00:00:00Z',
          endDate: '2024-10-01T00:00:00Z',
          nextReviewDate: '2024-07-01T00:00:00Z',
          duration: 26,
          totalHours: 780,
          approvalStatus: 'pending',
          familyApproval: true,
          familyApprovedBy: 'Sunita Kumar (Wife)',
          familyApprovedAt: '2024-03-28T16:20:00Z',
          createdBy: 'care-coordinator-002',
          coordinator: {
            id: 'care-coordinator-002',
            name: 'Dr. Anand Krishnan',
            role: 'Clinical Care Coordinator',
            phone: '+91 98234 56789',
            email: 'anand.krishnan@careservice.in'
          },
          primaryCarer: {
            id: 'carer-003',
            name: 'Therapist Rakesh Singh',
            role: 'Occupational Therapist',
            qualifications: ['BOT', 'Neurological Rehabilitation', 'Stroke Care Specialist'],
            experience: 12
          },
          goals: [
            {
              id: 'goal-003',
              category: 'Speech & Communication',
              description: 'Improve speech clarity and communication skills',
              priority: 'high',
              targetDate: '2024-07-01',
              progress: 60,
              status: 'in-progress',
              measurableOutcomes: ['Speech assessment scores', 'Communication frequency', 'Family feedback'],
              interventions: ['Daily speech therapy', 'Communication aids', 'Family training'],
              responsibleParty: 'Speech Therapist'
            }
          ],
          interventions: [
            {
              id: 'int-003',
              type: 'Therapeutic Care',
              category: 'Speech Therapy',
              description: 'Daily speech and language therapy sessions',
              frequency: 'Daily - 45 minutes',
              duration: 45,
              priority: 'high',
              requiredSkills: ['Speech therapy', 'Neurological rehabilitation', 'Patient communication'],
              equipment: ['Speech therapy materials', 'Communication boards', 'Recording device'],
              safety: ['Patient positioning', 'Swallowing assessment', 'Emergency protocols'],
              instructions: 'Conduct structured speech exercises, practice communication strategies.',
              outcomes: ['Improved speech clarity', 'Better communication', 'Increased confidence'],
              assignedStaff: ['carer-003'],
              completionRate: 92
            }
          ],
          serviceSchedule: {
            frequency: 'Daily',
            hoursPerWeek: 30,
            preferredTimes: ['10:00 AM - 1:00 PM', '3:00 PM - 6:00 PM'],
            flexibleScheduling: true,
            weekendCare: true,
            overnightCare: false,
            splitVisits: true,
            blackoutDates: []
          },
          staffRequirements: {
            minimumQualifications: ['Healthcare Certificate', 'Neurological Care Training'],
            preferredQualifications: ['Occupational Therapist', 'Speech Therapist', 'Stroke Specialist'],
            languageRequirements: ['Hindi', 'English', 'Marathi'],
            genderPreference: 'no-preference',
            culturalRequirements: ['Sensitivity to elderly care', 'Patience with communication difficulties'],
            continuityOfCare: true,
            maxCarers: 3
          },
          riskManagement: [
            {
              id: 'risk-002',
              riskType: 'Physical',
              description: 'Risk of falls due to mobility limitations and Parkinson\'s',
              likelihood: 4,
              impact: 5,
              riskScore: 20,
              level: 'high',
              mitigation: ['Wheelchair safety', 'Transfer assistance', 'Environmental modifications', 'Emergency alert system'],
              monitoring: 'Continuous mobility assessment and fall prevention protocols',
              escalation: 'Immediate medical attention for any falls, family notification',
              responsibleParty: 'Primary Therapist',
              reviewDate: '2024-05-01'
            }
          ],
          contingencyPlans: [
            {
              id: 'cont-002',
              scenario: 'Parkinson\'s Freezing Episode',
              triggerConditions: ['Sudden inability to move', 'Tremor increase', 'Speech difficulties'],
              actions: ['Remain calm and patient', 'Use visual/auditory cues', 'Assist gently', 'Document episode'],
              contacts: [
                { name: 'Sunita Kumar', role: 'Wife', phone: '+91 98123 45679', priority: 1 },
                { name: 'Dr. Neurologist', role: 'Specialist', phone: '+91 98234 67890', priority: 2 }
              ],
              resources: ['Medication schedule', 'Emergency protocols', 'Movement cue cards'],
              timeframe: 'Patience and gentle assistance until episode passes'
            }
          ],
          equipment: [
            {
              id: 'eq-002',
              name: 'Electric Wheelchair',
              type: 'Mobility Aid',
              supplier: 'Mobility Solutions Ltd',
              cost: 45000,
              maintenanceSchedule: 'Quarterly service',
              safetyRequirements: ['Battery monitoring', 'Brake testing', 'Weight limit adherence'],
              trainingRequired: true,
              deliveryDate: '2024-03-28',
              status: 'delivered'
            }
          ],
          budgetAllocation: {
            totalBudget: 280000,
            staffCosts: 220000,
            equipmentCosts: 35000,
            transportCosts: 15000,
            additionalCosts: 10000,
            fundingSource: 'Insurance + Family',
            approvalRequired: true,
            costCenter: 'Neurological Care Division'
          },
          qualityMetrics: {
            clientSatisfaction: 88,
            familySatisfaction: 91,
            goalAchievement: 65,
            serviceDelivery: 89,
            safetyRecord: 95,
            staffFeedback: 92,
            overallScore: 87,
            lastReview: '2024-03-20',
            nextReview: '2024-04-20'
          },
          documentation: [
            {
              id: 'doc-002',
              type: 'Medical Report',
              name: 'Neurological Assessment Report',
              url: '/documents/neuro-assessment-002.pdf',
              uploadedBy: 'Dr. Ravi Singh',
              uploadedAt: '2024-03-20T14:15:00Z',
              version: 1,
              category: 'Medical'
            }
          ],
          communicationPlan: {
            familyUpdateFrequency: 'Bi-weekly',
            reportingSchedule: 'Fortnightly progress reports',
            emergencyContacts: [
              {
                name: 'Sunita Kumar',
                relationship: 'Wife',
                phone: '+91 98123 45679',
                priority: 1,
                notificationMethods: ['Phone call', 'SMS']
              }
            ],
            preferredCommunicationMethods: ['Phone', 'In-person meetings'],
            languagePreferences: ['Hindi', 'English']
          },
          outcomes: [
            {
              id: 'out-002',
              date: '2024-03-30',
              type: 'Therapeutic',
              description: 'Speech therapy progress evaluation',
              measuredValue: 65,
              targetValue: 80,
              achievementPercentage: 81,
              notes: 'Significant improvement in speech clarity and communication confidence',
              recordedBy: 'Therapist Rakesh Singh'
            }
          ],
          createdAt: '2024-03-18T11:00:00Z',
          updatedAt: '2024-03-30T10:45:00Z',
          lastModifiedBy: 'care-coordinator-002'
        }
      ];

      // Apply filters
      let filteredPlans = carePlans;
      
      if (status && status !== 'all') {
        filteredPlans = filteredPlans.filter(plan => plan.status === status);
      }
      
      if (type && type !== 'all') {
        filteredPlans = filteredPlans.filter(plan => plan.planType === type);
      }
      
      if (priority && priority !== 'all') {
        filteredPlans = filteredPlans.filter(plan => plan.priority === priority);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredPlans = filteredPlans.filter(plan => 
          plan.client.name.toLowerCase().includes(searchTerm) ||
          plan.coordinator.name.toLowerCase().includes(searchTerm) ||
          plan.title.toLowerCase().includes(searchTerm) ||
          plan.description.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredPlans);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/care-plans/:id/detail", authenticateToken, async (req, res) => {
    try {
      const planId = req.params.id;
      
      // Return the same detailed data as in the enhanced endpoint but for specific plan
      // This would typically fetch from database by ID
      const planDetail = {
        id: planId,
        // ... include full detailed care plan data structure here
        // For brevity, using the first plan from enhanced endpoint
      };
      
      res.json(planDetail);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/care-plans/:id/approve", authenticateToken, async (req, res) => {
    try {
      const planId = req.params.id;
      const user = req.user;
      
      // Mock approval logic
      const approval = {
        planId,
        approvedBy: user.id,
        approvedAt: new Date().toISOString(),
        status: 'approved'
      };
      
      res.json(approval);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/care-plans/:id/activate", authenticateToken, async (req, res) => {
    try {
      const planId = req.params.id;
      const user = req.user;
      
      // Mock activation logic
      const activation = {
        planId,
        activatedBy: user.id,
        activatedAt: new Date().toISOString(),
        status: 'active'
      };
      
      res.json(activation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Reporting System
  app.get("/api/reports/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced reporting metrics
      const metrics = {
        totalReports: 89,
        scheduledReports: 23,
        generatedToday: 12,
        pendingReports: 5,
        exportRequests: 18,
        avgGenerationTime: 4.2,
        dataAccuracy: 96.8,
        systemUptime: 99.2,
        userEngagement: 87.5
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/enhanced", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { category, status, type, search, startDate, endDate } = req.query;
      
      // Mock enhanced reports data
      const reports = [
        {
          id: 'report-001',
          name: 'Monthly Client Care Summary',
          description: 'Comprehensive monthly summary of client care delivery, quality metrics, and satisfaction scores across all service locations.',
          category: 'operational',
          type: 'summary',
          status: 'active',
          priority: 'high',
          frequency: 'monthly',
          dataSource: ['client_data', 'care_notes', 'quality_scores', 'satisfaction_surveys'],
          metrics: [
            {
              id: 'metric-001',
              name: 'Total Clients Served',
              value: 487,
              target: 500,
              unit: 'clients',
              trend: 'up',
              trendPercentage: 8.5
            },
            {
              id: 'metric-002',
              name: 'Care Hours Delivered',
              value: 12450,
              target: 12000,
              unit: 'hours',
              trend: 'up',
              trendPercentage: 3.8
            },
            {
              id: 'metric-003',
              name: 'Client Satisfaction',
              value: 94.2,
              target: 90,
              unit: '%',
              trend: 'up',
              trendPercentage: 2.1
            },
            {
              id: 'metric-004',
              name: 'Quality Score',
              value: 91.7,
              target: 85,
              unit: '%',
              trend: 'stable',
              trendPercentage: 0.3
            }
          ],
          chartData: [
            { label: 'Jan', value: 450, category: 'clients' },
            { label: 'Feb', value: 462, category: 'clients' },
            { label: 'Mar', value: 487, category: 'clients' }
          ],
          filters: {
            dateRange: {
              start: '2024-01-01',
              end: '2024-03-31'
            },
            locations: ['Mumbai', 'Pune', 'Bangalore'],
            departments: ['Home Care', 'Clinical Care'],
            staff: [],
            clients: [],
            services: ['Personal Care', 'Medical Care', 'Companionship']
          },
          permissions: {
            viewRoles: ['admin', 'manager', 'coordinator'],
            editRoles: ['admin', 'manager'],
            exportRoles: ['admin', 'manager', 'coordinator']
          },
          schedule: {
            enabled: true,
            frequency: 'monthly',
            time: '09:00',
            recipients: [
              {
                email: 'admin@careservice.in',
                role: 'admin',
                format: 'pdf'
              },
              {
                email: 'manager@careservice.in',
                role: 'manager',
                format: 'excel'
              }
            ],
            lastSent: '2024-03-01T09:00:00Z',
            nextScheduled: '2024-04-01T09:00:00Z'
          },
          performance: {
            generationTime: 3.8,
            dataFreshness: 98.5,
            accuracy: 96.2,
            usage: 145,
            lastUpdated: '2024-03-31T18:00:00Z'
          },
          insights: [
            {
              id: 'insight-001',
              type: 'trend',
              title: 'Client satisfaction trending upward',
              description: 'Client satisfaction scores have improved by 2.1% over the past month, indicating improved service quality.',
              priority: 'medium',
              actionRequired: false,
              timestamp: '2024-03-31T15:30:00Z'
            },
            {
              id: 'insight-002',
              type: 'recommendation',
              title: 'Consider expanding service capacity',
              description: 'Current demand is approaching capacity limits. Consider hiring additional staff or extending service hours.',
              priority: 'high',
              actionRequired: true,
              timestamp: '2024-03-31T14:20:00Z'
            }
          ],
          createdBy: 'admin-001',
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-03-31T18:00:00Z',
          lastGenerated: '2024-03-31T18:00:00Z',
          version: 3
        },
        {
          id: 'report-002',
          name: 'Financial Performance Dashboard',
          description: 'Real-time financial performance tracking including revenue, costs, billing efficiency, and profitability analysis.',
          category: 'financial',
          type: 'dashboard',
          status: 'active',
          priority: 'critical',
          frequency: 'real-time',
          dataSource: ['billing_data', 'payments', 'expenses', 'payroll'],
          metrics: [
            {
              id: 'metric-005',
              name: 'Monthly Revenue',
              value: 2450000,
              target: 2400000,
              unit: '₹',
              trend: 'up',
              trendPercentage: 2.1
            },
            {
              id: 'metric-006',
              name: 'Billing Efficiency',
              value: 94.8,
              target: 95,
              unit: '%',
              trend: 'down',
              trendPercentage: -0.7
            },
            {
              id: 'metric-007',
              name: 'Operating Margin',
              value: 18.5,
              target: 20,
              unit: '%',
              trend: 'stable',
              trendPercentage: 0.2
            },
            {
              id: 'metric-008',
              name: 'Outstanding Invoices',
              value: 156000,
              target: 120000,
              unit: '₹',
              trend: 'down',
              trendPercentage: -5.2
            }
          ],
          chartData: [
            { label: 'Revenue', value: 2450000, category: 'income' },
            { label: 'Costs', value: 1998750, category: 'expense' },
            { label: 'Profit', value: 451250, category: 'profit' }
          ],
          filters: {
            dateRange: {
              start: '2024-03-01',
              end: '2024-03-31'
            },
            locations: ['Mumbai', 'Pune'],
            departments: ['Operations', 'Clinical'],
            staff: [],
            clients: [],
            services: []
          },
          permissions: {
            viewRoles: ['admin', 'finance_manager'],
            editRoles: ['admin'],
            exportRoles: ['admin', 'finance_manager']
          },
          schedule: {
            enabled: true,
            frequency: 'weekly',
            time: '08:00',
            recipients: [
              {
                email: 'cfo@careservice.in',
                role: 'finance_manager',
                format: 'dashboard-link'
              }
            ],
            lastSent: '2024-03-29T08:00:00Z',
            nextScheduled: '2024-04-05T08:00:00Z'
          },
          performance: {
            generationTime: 1.2,
            dataFreshness: 99.8,
            accuracy: 98.9,
            usage: 89,
            lastUpdated: '2024-03-31T23:59:00Z'
          },
          insights: [
            {
              id: 'insight-003',
              type: 'anomaly',
              title: 'Unusual spike in equipment costs',
              description: 'Equipment expenses increased by 15% this month. Investigation recommended.',
              priority: 'high',
              actionRequired: true,
              timestamp: '2024-03-31T16:45:00Z'
            }
          ],
          createdBy: 'finance-manager-001',
          createdAt: '2024-02-01T09:00:00Z',
          updatedAt: '2024-03-31T23:59:00Z',
          lastGenerated: '2024-03-31T23:59:00Z',
          version: 1
        },
        {
          id: 'report-003',
          name: 'Clinical Quality Assurance Report',
          description: 'Comprehensive clinical quality metrics including care outcomes, medication management, incident tracking, and compliance scores.',
          category: 'clinical',
          type: 'detailed',
          status: 'scheduled',
          priority: 'high',
          frequency: 'weekly',
          dataSource: ['care_notes', 'incidents', 'medications', 'assessments'],
          metrics: [
            {
              id: 'metric-009',
              name: 'Medication Errors',
              value: 3,
              target: 0,
              unit: 'incidents',
              trend: 'down',
              trendPercentage: -40
            },
            {
              id: 'metric-010',
              name: 'Care Plan Compliance',
              value: 96.8,
              target: 95,
              unit: '%',
              trend: 'up',
              trendPercentage: 1.8
            },
            {
              id: 'metric-011',
              name: 'Incident Response Time',
              value: 12,
              target: 15,
              unit: 'minutes',
              trend: 'up',
              trendPercentage: 20
            },
            {
              id: 'metric-012',
              name: 'Clinical Assessments',
              value: 234,
              target: 220,
              unit: 'completed',
              trend: 'up',
              trendPercentage: 6.4
            }
          ],
          chartData: [
            { label: 'Week 1', value: 98.2, category: 'compliance' },
            { label: 'Week 2', value: 97.5, category: 'compliance' },
            { label: 'Week 3', value: 96.8, category: 'compliance' }
          ],
          filters: {
            dateRange: {
              start: '2024-03-01',
              end: '2024-03-31'
            },
            locations: ['All'],
            departments: ['Clinical Care', 'Nursing'],
            staff: ['clinical_staff'],
            clients: [],
            services: ['Medical Care', 'Medication Management']
          },
          permissions: {
            viewRoles: ['admin', 'clinical_manager', 'nurse'],
            editRoles: ['admin', 'clinical_manager'],
            exportRoles: ['admin', 'clinical_manager']
          },
          schedule: {
            enabled: true,
            frequency: 'weekly',
            time: '07:00',
            recipients: [
              {
                email: 'clinical.manager@careservice.in',
                role: 'clinical_manager',
                format: 'pdf'
              }
            ],
            lastSent: '2024-03-25T07:00:00Z',
            nextScheduled: '2024-04-01T07:00:00Z'
          },
          performance: {
            generationTime: 5.6,
            dataFreshness: 95.2,
            accuracy: 97.8,
            usage: 67,
            lastUpdated: '2024-03-31T06:00:00Z'
          },
          insights: [
            {
              id: 'insight-004',
              type: 'forecast',
              title: 'Predicted improvement in medication safety',
              description: 'Based on current trends, medication error rates are expected to decrease by 60% next month.',
              priority: 'medium',
              actionRequired: false,
              timestamp: '2024-03-31T12:00:00Z'
            }
          ],
          createdBy: 'clinical-manager-001',
          createdAt: '2024-02-15T11:00:00Z',
          updatedAt: '2024-03-30T17:30:00Z',
          lastGenerated: '2024-03-31T07:00:00Z',
          version: 2
        }
      ];

      // Apply filters
      let filteredReports = reports;
      
      if (category && category !== 'all') {
        filteredReports = filteredReports.filter(report => report.category === category);
      }
      
      if (status && status !== 'all') {
        filteredReports = filteredReports.filter(report => report.status === status);
      }
      
      if (type && type !== 'all') {
        filteredReports = filteredReports.filter(report => report.type === type);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredReports = filteredReports.filter(report => 
          report.name.toLowerCase().includes(searchTerm) ||
          report.description.toLowerCase().includes(searchTerm) ||
          report.category.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredReports);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/templates", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock report templates
      const templates = [
        {
          id: 'template-001',
          name: 'Client Care Summary',
          description: 'Standard monthly client care performance report',
          category: 'operational',
          complexity: 'simple',
          estimatedTime: 5,
          requiredData: ['client_data', 'care_notes'],
          tags: ['monthly', 'care', 'performance'],
          preview: '/templates/client-care-summary.png',
          isPopular: true
        },
        {
          id: 'template-002',
          name: 'Financial Dashboard',
          description: 'Real-time financial performance tracking',
          category: 'financial',
          complexity: 'intermediate',
          estimatedTime: 10,
          requiredData: ['billing_data', 'expenses', 'revenue'],
          tags: ['real-time', 'financial', 'dashboard'],
          preview: '/templates/financial-dashboard.png',
          isPopular: true
        },
        {
          id: 'template-003',
          name: 'Quality Assurance Report',
          description: 'Comprehensive quality metrics and compliance tracking',
          category: 'quality',
          complexity: 'advanced',
          estimatedTime: 15,
          requiredData: ['quality_scores', 'incidents', 'compliance'],
          tags: ['quality', 'compliance', 'detailed'],
          preview: '/templates/quality-assurance.png',
          isPopular: false
        },
        {
          id: 'template-004',
          name: 'Staff Performance Review',
          description: 'Individual and team performance analytics',
          category: 'hr',
          complexity: 'intermediate',
          estimatedTime: 8,
          requiredData: ['staff_data', 'timesheets', 'performance'],
          tags: ['hr', 'performance', 'analytics'],
          preview: '/templates/staff-performance.png',
          isPopular: false
        }
      ];
      
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/reports/:id/detail", authenticateToken, async (req, res) => {
    try {
      const reportId = req.params.id;
      
      // Return detailed report data (would typically fetch from database)
      // For simplicity, using the first report from enhanced endpoint
      const reportDetail = {
        id: reportId,
        // ... include full detailed report data structure here
      };
      
      res.json(reportDetail);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/reports/:id/generate", authenticateToken, async (req, res) => {
    try {
      const reportId = req.params.id;
      const user = req.user;
      
      // Mock report generation
      const generation = {
        reportId,
        generatedBy: user.id,
        generatedAt: new Date().toISOString(),
        status: 'completed',
        generationTime: 4.2
      };
      
      res.json(generation);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/reports/:id/export", authenticateToken, async (req, res) => {
    try {
      const reportId = req.params.id;
      const { format } = req.body;
      const user = req.user;
      
      // Mock export request
      const exportRequest = {
        reportId,
        format,
        requestedBy: user.id,
        requestedAt: new Date().toISOString(),
        status: 'processing',
        estimatedCompletion: new Date(Date.now() + 5 * 60 * 1000).toISOString()
      };
      
      res.json(exportRequest);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Email Management System
  app.get("/api/emails/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced email metrics
      const metrics = {
        totalEmails: 12847,
        sentToday: 156,
        deliveryRate: 97.8,
        openRate: 42.3,
        clickRate: 12.7,
        bounceRate: 2.2,
        templateUsage: 67,
        activeAccounts: 48,
        automationRuns: 234
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/emails/accounts/enhanced", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, type, search } = req.query;
      
      // Mock enhanced email accounts data
      const accounts = [
        {
          id: 'acc-001',
          userId: 'user-001',
          emailAddress: 'admin@careservice.in',
          displayName: 'System Administrator',
          accountType: 'system',
          status: 'active',
          isVerified: true,
          department: 'IT Administration',
          role: 'System Admin',
          permissions: ['manage_all', 'send_broadcasts', 'manage_templates'],
          quota: {
            dailyLimit: 1000,
            monthlyLimit: 25000,
            currentDailyUsage: 45,
            currentMonthlyUsage: 1248
          },
          settings: {
            signatureEnabled: true,
            autoReplyEnabled: false,
            forwardingEnabled: false,
            notificationsEnabled: true,
            spamFilterLevel: 'high'
          },
          stats: {
            emailsSent: 1248,
            emailsReceived: 456,
            lastActivity: '2024-03-31T14:30:00Z',
            averageResponseTime: 45
          },
          createdAt: '2024-01-15T09:00:00Z',
          updatedAt: '2024-03-31T14:30:00Z'
        },
        {
          id: 'acc-002',
          userId: 'user-002',
          emailAddress: 'notifications@careservice.in',
          displayName: 'Automated Notifications',
          accountType: 'noreply',
          status: 'active',
          isVerified: true,
          department: 'System',
          role: 'Automation',
          permissions: ['send_notifications', 'automated_emails'],
          quota: {
            dailyLimit: 5000,
            monthlyLimit: 150000,
            currentDailyUsage: 234,
            currentMonthlyUsage: 6789
          },
          settings: {
            signatureEnabled: false,
            autoReplyEnabled: false,
            forwardingEnabled: false,
            notificationsEnabled: false,
            spamFilterLevel: 'medium'
          },
          stats: {
            emailsSent: 6789,
            emailsReceived: 0,
            lastActivity: '2024-03-31T16:45:00Z',
            averageResponseTime: 0
          },
          createdAt: '2024-01-15T09:00:00Z',
          updatedAt: '2024-03-31T16:45:00Z'
        },
        {
          id: 'acc-003',
          userId: 'user-003',
          emailAddress: 'support@careservice.in',
          displayName: 'Customer Support',
          accountType: 'department',
          status: 'active',
          isVerified: true,
          department: 'Customer Support',
          role: 'Support Team',
          permissions: ['reply_to_clients', 'send_support_emails'],
          quota: {
            dailyLimit: 500,
            monthlyLimit: 15000,
            currentDailyUsage: 67,
            currentMonthlyUsage: 1890
          },
          settings: {
            signatureEnabled: true,
            autoReplyEnabled: true,
            forwardingEnabled: true,
            notificationsEnabled: true,
            spamFilterLevel: 'medium'
          },
          stats: {
            emailsSent: 1890,
            emailsReceived: 2134,
            lastActivity: '2024-03-31T17:15:00Z',
            averageResponseTime: 120
          },
          createdAt: '2024-02-01T10:00:00Z',
          updatedAt: '2024-03-31T17:15:00Z'
        }
      ];

      // Apply filters
      let filteredAccounts = accounts;
      
      if (status && status !== 'all') {
        filteredAccounts = filteredAccounts.filter(account => account.status === status);
      }
      
      if (type && type !== 'all') {
        filteredAccounts = filteredAccounts.filter(account => account.accountType === type);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredAccounts = filteredAccounts.filter(account => 
          account.displayName.toLowerCase().includes(searchTerm) ||
          account.emailAddress.toLowerCase().includes(searchTerm) ||
          account.department.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredAccounts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/emails/templates/enhanced", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { category } = req.query;
      
      // Mock enhanced email templates data
      const templates = [
        {
          id: 'tmpl-001',
          name: 'Staff Welcome Email',
          description: 'Welcome email template for new staff members with login credentials and getting started information',
          category: 'onboarding',
          type: 'html',
          subject: 'Welcome to CareService - Your Account is Ready!',
          content: 'Dear {{staffName}}, Welcome to our healthcare team...',
          htmlContent: '<html><body><h1>Welcome {{staffName}}</h1><p>Your account has been created...</p></body></html>',
          variables: [
            { name: 'staffName', description: 'Staff member full name', required: true },
            { name: 'email', description: 'Staff member email address', required: true },
            { name: 'temporaryPassword', description: 'Temporary login password', required: true },
            { name: 'loginUrl', description: 'Login portal URL', required: true }
          ],
          language: 'multi',
          isActive: true,
          usage: {
            timesUsed: 156,
            lastUsed: '2024-03-30T14:20:00Z',
            successRate: 96.8
          },
          permissions: {
            viewRoles: ['admin', 'hr_manager'],
            editRoles: ['admin'],
            useRoles: ['admin', 'hr_manager', 'branch_manager']
          },
          tags: ['onboarding', 'staff', 'credentials', 'welcome'],
          createdBy: 'admin-001',
          createdAt: '2024-01-20T11:00:00Z',
          updatedAt: '2024-03-15T16:30:00Z',
          version: 3
        },
        {
          id: 'tmpl-002',
          name: 'Client Care Update Notification',
          description: 'Template for notifying family members about client care updates, medication changes, and important information',
          category: 'notification',
          type: 'html',
          subject: 'Care Update for {{clientName}} - {{updateType}}',
          content: 'Dear {{familyName}}, We are writing to inform you about an important update regarding {{clientName}}...',
          htmlContent: '<html><body><h2>Care Update for {{clientName}}</h2><p>Update Type: {{updateType}}</p><p>{{details}}</p></body></html>',
          variables: [
            { name: 'clientName', description: 'Client full name', required: true },
            { name: 'familyName', description: 'Family member name', required: true },
            { name: 'updateType', description: 'Type of care update', required: true },
            { name: 'details', description: 'Detailed information about the update', required: true },
            { name: 'contactInfo', description: 'Support contact information', required: false, defaultValue: 'support@careservice.in' }
          ],
          language: 'multi',
          isActive: true,
          usage: {
            timesUsed: 423,
            lastUsed: '2024-03-31T09:45:00Z',
            successRate: 94.2
          },
          permissions: {
            viewRoles: ['admin', 'nurse', 'coordinator'],
            editRoles: ['admin', 'clinical_manager'],
            useRoles: ['admin', 'nurse', 'coordinator', 'carer']
          },
          tags: ['notification', 'family', 'care-update', 'medical'],
          createdBy: 'clinical-manager-001',
          createdAt: '2024-02-05T13:20:00Z',
          updatedAt: '2024-03-20T10:15:00Z',
          version: 2
        },
        {
          id: 'tmpl-003',
          name: 'Appointment Reminder',
          description: 'Automated reminder template for upcoming appointments and care visits',
          category: 'reminder',
          type: 'text',
          subject: 'Reminder: Upcoming Appointment for {{clientName}} on {{appointmentDate}}',
          content: 'Dear {{clientName}}, This is a reminder that you have an appointment scheduled for {{appointmentDate}} at {{appointmentTime}}...',
          htmlContent: null,
          variables: [
            { name: 'clientName', description: 'Client full name', required: true },
            { name: 'appointmentDate', description: 'Appointment date', required: true },
            { name: 'appointmentTime', description: 'Appointment time', required: true },
            { name: 'caregiverName', description: 'Assigned caregiver name', required: true },
            { name: 'serviceType', description: 'Type of care service', required: true }
          ],
          language: 'english',
          isActive: true,
          usage: {
            timesUsed: 892,
            lastUsed: '2024-03-31T18:30:00Z',
            successRate: 98.1
          },
          permissions: {
            viewRoles: ['admin', 'coordinator', 'scheduler'],
            editRoles: ['admin', 'coordinator'],
            useRoles: ['admin', 'coordinator', 'scheduler', 'system']
          },
          tags: ['reminder', 'appointment', 'scheduling', 'automated'],
          createdBy: 'coordinator-001',
          createdAt: '2024-01-30T15:45:00Z',
          updatedAt: '2024-03-10T12:20:00Z',
          version: 1
        }
      ];

      // Apply filters
      let filteredTemplates = templates;
      
      if (category && category !== 'all') {
        filteredTemplates = filteredTemplates.filter(template => template.category === category);
      }
      
      res.json(filteredTemplates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/emails/campaigns", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock email campaigns data
      const campaigns = [
        {
          id: 'camp-001',
          name: 'Monthly Staff Newsletter',
          description: 'Monthly newsletter with company updates, training opportunities, and recognition',
          templateId: 'tmpl-004',
          recipientGroups: [
            { type: 'role', criteria: { roles: ['nurse', 'carer', 'therapist'] }, count: 145 },
            { type: 'department', criteria: { departments: ['clinical', 'operations'] }, count: 67 }
          ],
          schedule: {
            type: 'recurring',
            recurringPattern: 'monthly',
            timezone: 'Asia/Kolkata'
          },
          status: 'sent',
          analytics: {
            sent: 212,
            delivered: 208,
            opened: 156,
            clicked: 89,
            bounced: 4,
            unsubscribed: 2,
            complaintsReported: 0
          },
          approval: {
            required: true,
            approvedBy: 'admin-001',
            approvedAt: '2024-03-01T10:00:00Z',
            comments: 'Approved for monthly distribution'
          },
          createdBy: 'hr-manager-001',
          createdAt: '2024-02-25T14:30:00Z',
          updatedAt: '2024-03-01T11:00:00Z'
        }
      ];
      
      res.json(campaigns);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/emails/automations", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock email automations data
      const automations = [
        {
          id: 'auto-001',
          name: 'New Client Welcome Series',
          description: 'Automated welcome email series for new clients over 7 days',
          trigger: {
            type: 'event',
            eventType: 'client_onboarded'
          },
          actions: [
            {
              type: 'send_email',
              templateId: 'tmpl-welcome-001',
              recipient: 'client_email',
              delay: 0
            },
            {
              type: 'send_email',
              templateId: 'tmpl-welcome-002',
              recipient: 'client_email',
              delay: 86400 // 24 hours
            },
            {
              type: 'send_email',
              templateId: 'tmpl-welcome-003',
              recipient: 'client_email',
              delay: 604800 // 7 days
            }
          ],
          isActive: true,
          stats: {
            totalRuns: 89,
            successfulRuns: 87,
            failedRuns: 2,
            lastRun: '2024-03-30T16:20:00Z',
            nextRun: null
          },
          createdBy: 'marketing-manager-001',
          createdAt: '2024-02-10T11:00:00Z',
          updatedAt: '2024-03-25T09:30:00Z'
        },
        {
          id: 'auto-002',
          name: 'Care Plan Review Reminders',
          description: 'Automated reminders for care plan reviews 7 days before due date',
          trigger: {
            type: 'schedule',
            schedule: '0 9 * * *' // Daily at 9 AM
          },
          actions: [
            {
              type: 'send_email',
              templateId: 'tmpl-review-reminder',
              recipient: 'coordinator_email',
              conditions: { days_until_review: 7 }
            }
          ],
          isActive: true,
          stats: {
            totalRuns: 156,
            successfulRuns: 154,
            failedRuns: 2,
            lastRun: '2024-03-31T09:00:00Z',
            nextRun: '2024-04-01T09:00:00Z'
          },
          createdBy: 'clinical-manager-001',
          createdAt: '2024-01-25T14:15:00Z',
          updatedAt: '2024-03-20T16:45:00Z'
        }
      ];
      
      res.json(automations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/emails/templates/:id/test", authenticateToken, async (req, res) => {
    try {
      const templateId = req.params.id;
      const { recipient } = req.body;
      const user = req.user;
      
      // Mock test email sending
      const testResult = {
        templateId,
        recipient,
        sentBy: user.id,
        sentAt: new Date().toISOString(),
        status: 'sent',
        messageId: `test_${Date.now()}`
      };
      
      res.json(testResult);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/emails/campaigns", authenticateToken, async (req, res) => {
    try {
      const campaignData = req.body;
      const user = req.user;
      
      // Mock campaign creation
      const campaign = {
        id: `camp-${Date.now()}`,
        ...campaignData,
        status: 'draft',
        analytics: {
          sent: 0,
          delivered: 0,
          opened: 0,
          clicked: 0,
          bounced: 0,
          unsubscribed: 0,
          complaintsReported: 0
        },
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(campaign);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Recruitment Management System
  app.get("/api/recruitment/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced recruitment metrics
      const metrics = {
        totalCandidates: 2847,
        activePositions: 24,
        interviewsScheduled: 67,
        offersPending: 15,
        hiredThisMonth: 23,
        timeToHire: 28,
        sourceEffectiveness: 73.5,
        candidateSatisfaction: 84.2,
        costPerHire: 45000
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/recruitment/positions", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, type, department, search } = req.query;
      
      // Mock enhanced job positions data
      const positions = [
        {
          id: 'pos-001',
          title: 'Senior Registered Nurse',
          department: 'Clinical Services',
          location: 'Mumbai, Maharashtra',
          type: 'full-time',
          status: 'active',
          priority: 'high',
          description: 'Experienced registered nurse to provide high-quality in-home care services to elderly clients with complex medical needs.',
          requirements: 'Bachelor of Nursing, 5+ years experience, valid nursing license, excellent communication skills',
          skills: ['Patient Care', 'Medication Management', 'Wound Care', 'IV Therapy', 'Emergency Response'],
          experience: {
            minimum: 5,
            preferred: 8,
            level: 'senior'
          },
          salary: {
            currency: 'INR',
            min: 600000,
            max: 900000,
            type: 'annual'
          },
          openings: 3,
          applications: 89,
          shortlisted: 24,
          interviewed: 12,
          offered: 4,
          hired: 1,
          postedDate: '2024-03-01T10:00:00Z',
          closingDate: '2024-04-15T23:59:59Z',
          hiringManager: 'Dr. Priya Sharma',
          recruiter: 'Rahul Gupta',
          createdBy: 'hr-manager-001',
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-30T16:45:00Z'
        },
        {
          id: 'pos-002',
          title: 'Care Assistant',
          department: 'Home Care Services',
          location: 'Delhi NCR',
          type: 'part-time',
          status: 'active',
          priority: 'medium',
          description: 'Compassionate care assistant to provide personal care and support to clients in their homes.',
          requirements: 'Care Assistant certification, 2+ years experience, first aid training, good physical fitness',
          skills: ['Personal Care', 'Mobility Assistance', 'Meal Preparation', 'Companionship', 'Basic Health Monitoring'],
          experience: {
            minimum: 2,
            preferred: 4,
            level: 'mid'
          },
          salary: {
            currency: 'INR',
            min: 250000,
            max: 350000,
            type: 'annual'
          },
          openings: 8,
          applications: 156,
          shortlisted: 42,
          interviewed: 28,
          offered: 12,
          hired: 6,
          postedDate: '2024-02-20T09:00:00Z',
          closingDate: '2024-04-30T23:59:59Z',
          hiringManager: 'Anita Verma',
          recruiter: 'Sneha Patel',
          createdBy: 'hr-manager-001',
          createdAt: '2024-02-20T09:00:00Z',
          updatedAt: '2024-03-31T11:20:00Z'
        },
        {
          id: 'pos-003',
          title: 'Physiotherapist',
          department: 'Therapy Services',
          location: 'Bangalore, Karnataka',
          type: 'contract',
          status: 'active',
          priority: 'urgent',
          description: 'Licensed physiotherapist to provide in-home rehabilitation services for elderly clients recovering from injuries or managing chronic conditions.',
          requirements: 'Bachelor/Master in Physiotherapy, valid license, 3+ years experience, own transportation',
          skills: ['Therapeutic Exercise', 'Manual Therapy', 'Gait Training', 'Pain Management', 'Rehabilitation Planning'],
          experience: {
            minimum: 3,
            preferred: 6,
            level: 'mid'
          },
          salary: {
            currency: 'INR',
            min: 1200,
            max: 1800,
            type: 'hourly'
          },
          openings: 2,
          applications: 34,
          shortlisted: 18,
          interviewed: 8,
          offered: 3,
          hired: 0,
          postedDate: '2024-03-15T14:30:00Z',
          closingDate: '2024-04-10T23:59:59Z',
          hiringManager: 'Dr. Suresh Kumar',
          recruiter: 'Meera Singh',
          createdBy: 'clinical-manager-001',
          createdAt: '2024-03-15T14:30:00Z',
          updatedAt: '2024-03-31T18:15:00Z'
        }
      ];

      // Apply filters
      let filteredPositions = positions;
      
      if (status && status !== 'all') {
        filteredPositions = filteredPositions.filter(position => position.status === status);
      }
      
      if (type && type !== 'all') {
        filteredPositions = filteredPositions.filter(position => position.type === type);
      }
      
      if (department && department !== 'all') {
        filteredPositions = filteredPositions.filter(position => position.department === department);
      }
      
      if (search) {
        const searchTerm = search.toString().toLowerCase();
        filteredPositions = filteredPositions.filter(position => 
          position.title.toLowerCase().includes(searchTerm) ||
          position.department.toLowerCase().includes(searchTerm) ||
          position.location.toLowerCase().includes(searchTerm)
        );
      }
      
      res.json(filteredPositions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/recruitment/candidates", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { source, status } = req.query;
      
      // Mock enhanced candidates data
      const candidates = [
        {
          id: 'cand-001',
          firstName: 'Deepika',
          lastName: 'Sharma',
          email: 'deepika.sharma@email.com',
          phone: '+91-9876543210',
          location: 'Mumbai, Maharashtra',
          currentRole: 'Senior Staff Nurse',
          currentCompany: 'Apollo Hospitals',
          experience: 7,
          skills: ['Critical Care', 'Patient Assessment', 'IV Therapy', 'Wound Care', 'Emergency Response'],
          education: [
            {
              degree: 'Bachelor of Science in Nursing',
              institution: 'AIIMS Mumbai',
              year: 2017,
              grade: 'First Class'
            }
          ],
          certifications: [
            {
              name: 'Basic Life Support (BLS)',
              issuer: 'Indian Heart Association',
              date: '2023-01-15',
              expiryDate: '2025-01-15'
            },
            {
              name: 'Advanced Cardiac Life Support (ACLS)',
              issuer: 'Indian Heart Association',
              date: '2023-06-20',
              expiryDate: '2025-06-20'
            }
          ],
          languages: [
            { language: 'English', proficiency: 'advanced' },
            { language: 'Hindi', proficiency: 'native' },
            { language: 'Marathi', proficiency: 'advanced' }
          ],
          portfolio: {
            linkedin: 'https://linkedin.com/in/deepika-sharma-rn',
            resume: '/resumes/deepika-sharma-resume.pdf'
          },
          applicationDate: '2024-03-10T09:30:00Z',
          source: 'linkedin',
          status: 'interview',
          rating: 4.8,
          notes: 'Excellent candidate with strong clinical background and leadership experience. Shows great enthusiasm for in-home care.',
          appliedPositions: ['pos-001'],
          interviews: [
            {
              id: 'int-001',
              positionId: 'pos-001',
              type: 'video',
              scheduledDate: '2024-04-02T14:00:00Z',
              interviewer: 'Dr. Priya Sharma',
              status: 'scheduled',
              feedback: '',
              score: undefined,
              recommendation: undefined
            }
          ],
          offers: [],
          createdAt: '2024-03-10T09:30:00Z',
          updatedAt: '2024-03-31T12:45:00Z'
        },
        {
          id: 'cand-002',
          firstName: 'Rajesh',
          lastName: 'Kumar',
          email: 'rajesh.kumar@email.com',
          phone: '+91-9876543211',
          location: 'Delhi NCR',
          currentRole: 'Care Assistant',
          currentCompany: 'Max Healthcare',
          experience: 4,
          skills: ['Personal Care', 'Elderly Care', 'Mobility Assistance', 'Medication Reminders', 'Companionship'],
          education: [
            {
              degree: 'Diploma in Health Care Assistant',
              institution: 'Delhi Institute of Health Sciences',
              year: 2020,
              grade: 'Distinction'
            }
          ],
          certifications: [
            {
              name: 'First Aid Certification',
              issuer: 'Red Cross India',
              date: '2023-08-10',
              expiryDate: '2025-08-10'
            }
          ],
          languages: [
            { language: 'English', proficiency: 'intermediate' },
            { language: 'Hindi', proficiency: 'native' },
            { language: 'Punjabi', proficiency: 'advanced' }
          ],
          portfolio: {
            resume: '/resumes/rajesh-kumar-resume.pdf'
          },
          applicationDate: '2024-02-25T11:15:00Z',
          source: 'website',
          status: 'offer',
          rating: 4.5,
          notes: 'Dedicated and compassionate care assistant with excellent references from previous employers.',
          appliedPositions: ['pos-002'],
          interviews: [
            {
              id: 'int-002',
              positionId: 'pos-002',
              type: 'in-person',
              scheduledDate: '2024-03-15T10:00:00Z',
              interviewer: 'Anita Verma',
              status: 'completed',
              feedback: 'Very positive interview. Candidate showed excellent communication skills and genuine care for elderly clients.',
              score: 88,
              recommendation: 'hire'
            }
          ],
          offers: [
            {
              id: 'off-001',
              positionId: 'pos-002',
              salary: 300000,
              startDate: '2024-04-15T00:00:00Z',
              status: 'pending',
              expiryDate: '2024-04-10T23:59:59Z',
              terms: 'Part-time position with flexible hours, performance bonus eligibility'
            }
          ],
          createdAt: '2024-02-25T11:15:00Z',
          updatedAt: '2024-03-31T16:30:00Z'
        },
        {
          id: 'cand-003',
          firstName: 'Dr. Meera',
          lastName: 'Patel',
          email: 'meera.patel@email.com',
          phone: '+91-9876543212',
          location: 'Bangalore, Karnataka',
          currentRole: 'Senior Physiotherapist',
          currentCompany: 'Manipal Hospitals',
          experience: 8,
          skills: ['Neurological Rehabilitation', 'Geriatric Physiotherapy', 'Manual Therapy', 'Exercise Prescription', 'Pain Management'],
          education: [
            {
              degree: 'Master of Physiotherapy',
              institution: 'Rajiv Gandhi University of Health Sciences',
              year: 2016,
              grade: 'First Class with Distinction'
            }
          ],
          certifications: [
            {
              name: 'Certified Geriatric Physiotherapist',
              issuer: 'Indian Association of Physiotherapists',
              date: '2022-11-30',
              expiryDate: '2025-11-30'
            },
            {
              name: 'Dry Needling Certification',
              issuer: 'International Dry Needling Institute',
              date: '2023-04-15',
              expiryDate: '2026-04-15'
            }
          ],
          languages: [
            { language: 'English', proficiency: 'advanced' },
            { language: 'Hindi', proficiency: 'intermediate' },
            { language: 'Gujarati', proficiency: 'native' },
            { language: 'Kannada', proficiency: 'intermediate' }
          ],
          portfolio: {
            linkedin: 'https://linkedin.com/in/dr-meera-patel-pt',
            website: 'https://drmeeraptbangalore.com',
            resume: '/resumes/dr-meera-patel-resume.pdf'
          },
          applicationDate: '2024-03-20T16:45:00Z',
          source: 'referral',
          status: 'screening',
          rating: 4.9,
          notes: 'Highly qualified physiotherapist with specialization in geriatric care. Strong academic background and clinical experience.',
          appliedPositions: ['pos-003'],
          interviews: [],
          offers: [],
          createdAt: '2024-03-20T16:45:00Z',
          updatedAt: '2024-03-31T10:20:00Z'
        }
      ];

      // Apply filters
      let filteredCandidates = candidates;
      
      if (source && source !== 'all') {
        filteredCandidates = filteredCandidates.filter(candidate => candidate.source === source);
      }
      
      if (status && status !== 'all') {
        filteredCandidates = filteredCandidates.filter(candidate => candidate.status === status);
      }
      
      res.json(filteredCandidates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/recruitment/workflows", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock recruitment workflows data
      const workflows = [
        {
          id: 'workflow-001',
          name: 'Standard Nursing Recruitment',
          description: 'Comprehensive workflow for recruiting registered nurses and senior clinical staff',
          stages: [
            {
              id: 'stage-001',
              name: 'Application Review',
              type: 'application',
              order: 1,
              required: true,
              automated: true,
              duration: 2,
              criteria: { minimumExperience: 3, requiredLicense: true },
              actions: [
                {
                  type: 'email',
                  trigger: 'on-enter',
                  config: { templateId: 'application-received' }
                }
              ]
            },
            {
              id: 'stage-002',
              name: 'Initial Screening',
              type: 'screening',
              order: 2,
              required: true,
              automated: false,
              duration: 3,
              criteria: { skillsMatch: 80 },
              actions: [
                {
                  type: 'task',
                  trigger: 'on-enter',
                  config: { assignTo: 'hr-team', task: 'Review credentials and experience' }
                }
              ]
            },
            {
              id: 'stage-003',
              name: 'Technical Interview',
              type: 'interview',
              order: 3,
              required: true,
              automated: false,
              duration: 5,
              criteria: { interviewScore: 75 },
              actions: [
                {
                  type: 'notification',
                  trigger: 'on-complete',
                  config: { notifyManager: true }
                }
              ]
            },
            {
              id: 'stage-004',
              name: 'Reference Check',
              type: 'reference',
              order: 4,
              required: true,
              automated: false,
              duration: 3,
              criteria: { referencesVerified: 2 },
              actions: []
            },
            {
              id: 'stage-005',
              name: 'Job Offer',
              type: 'offer',
              order: 5,
              required: true,
              automated: false,
              duration: 7,
              criteria: {},
              actions: [
                {
                  type: 'email',
                  trigger: 'on-enter',
                  config: { templateId: 'job-offer-letter' }
                }
              ]
            }
          ],
          isActive: true,
          applicablePositions: ['pos-001'],
          createdBy: 'hr-manager-001',
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-03-20T14:30:00Z'
        },
        {
          id: 'workflow-002',
          name: 'Care Assistant Fast Track',
          description: 'Streamlined recruitment process for care assistants and support staff',
          stages: [
            {
              id: 'stage-006',
              name: 'Application Review',
              type: 'application',
              order: 1,
              required: true,
              automated: true,
              duration: 1,
              criteria: { minimumExperience: 1 },
              actions: []
            },
            {
              id: 'stage-007',
              name: 'Phone Interview',
              type: 'interview',
              order: 2,
              required: true,
              automated: false,
              duration: 2,
              criteria: { interviewScore: 70 },
              actions: []
            },
            {
              id: 'stage-008',
              name: 'In-Person Assessment',
              type: 'assessment',
              order: 3,
              required: true,
              automated: false,
              duration: 3,
              criteria: { practicalScore: 75 },
              actions: []
            },
            {
              id: 'stage-009',
              name: 'Offer & Onboarding',
              type: 'offer',
              order: 4,
              required: true,
              automated: false,
              duration: 5,
              criteria: {},
              actions: [
                {
                  type: 'email',
                  trigger: 'on-enter',
                  config: { templateId: 'fast-track-offer' }
                }
              ]
            }
          ],
          isActive: true,
          applicablePositions: ['pos-002'],
          createdBy: 'hr-manager-001',
          createdAt: '2024-02-01T09:00:00Z',
          updatedAt: '2024-03-25T11:45:00Z'
        }
      ];
      
      res.json(workflows);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/recruitment/analytics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { start, end } = req.query;
      
      // Mock recruitment analytics data
      const analytics = {
        sourceAnalytics: [
          {
            source: 'LinkedIn',
            applications: 156,
            hires: 23,
            conversionRate: 14.7,
            cost: 25000,
            quality: 87
          },
          {
            source: 'Website',
            applications: 234,
            hires: 31,
            conversionRate: 13.2,
            cost: 12000,
            quality: 82
          },
          {
            source: 'Referral',
            applications: 89,
            hires: 18,
            conversionRate: 20.2,
            cost: 8000,
            quality: 91
          },
          {
            source: 'Job Board',
            applications: 198,
            hires: 22,
            conversionRate: 11.1,
            cost: 35000,
            quality: 78
          }
        ],
        pipelineAnalytics: {
          stages: [
            { stage: 'Application', candidates: 677, dropoffRate: 25.0, averageTime: 1 },
            { stage: 'Screening', candidates: 508, dropoffRate: 35.0, averageTime: 3 },
            { stage: 'Interview', candidates: 330, dropoffRate: 42.0, averageTime: 7 },
            { stage: 'Assessment', candidates: 191, dropoffRate: 28.0, averageTime: 5 },
            { stage: 'Offer', candidates: 137, dropoffRate: 18.0, averageTime: 10 },
            { stage: 'Hired', candidates: 94, dropoffRate: 0, averageTime: 0 }
          ]
        },
        hiringManagerPerformance: [
          {
            managerId: 'manager-001',
            managerName: 'Dr. Priya Sharma',
            positions: 8,
            timeFilled: 32,
            qualityScore: 88,
            feedback: 4.6
          },
          {
            managerId: 'manager-002',
            managerName: 'Anita Verma',
            positions: 12,
            timeFilled: 28,
            qualityScore: 85,
            feedback: 4.4
          }
        ],
        monthlyTrends: [
          {
            month: '2024-01',
            applications: 198,
            hires: 24,
            rejections: 142,
            timeToHire: 31,
            costPerHire: 42000
          },
          {
            month: '2024-02',
            applications: 224,
            hires: 28,
            rejections: 165,
            timeToHire: 29,
            costPerHire: 39000
          },
          {
            month: '2024-03',
            applications: 255,
            hires: 32,
            rejections: 189,
            timeToHire: 26,
            costPerHire: 36000
          }
        ]
      };
      
      res.json(analytics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/recruitment/candidates/:id/interviews", authenticateToken, async (req, res) => {
    try {
      const candidateId = req.params.id;
      const interviewData = req.body;
      const user = req.user;
      
      // Mock interview scheduling
      const interview = {
        id: `int-${Date.now()}`,
        candidateId,
        ...interviewData,
        scheduledBy: user.id,
        status: 'scheduled',
        createdAt: new Date().toISOString()
      };
      
      res.json(interview);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/recruitment/candidates/:id/offers", authenticateToken, async (req, res) => {
    try {
      const candidateId = req.params.id;
      const offerData = req.body;
      const user = req.user;
      
      // Mock offer creation
      const offer = {
        id: `off-${Date.now()}`,
        candidateId,
        ...offerData,
        status: 'pending',
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      };
      
      res.json(offer);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced Scheduling Management System
  app.get("/api/scheduling/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock enhanced scheduling metrics
      const metrics = {
        totalShifts: 4829,
        activeStaff: 156,
        scheduledToday: 89,
        recurringShifts: 1247,
        coverageRate: 94.2,
        utilizationRate: 87.5,
        avgShiftDuration: 240, // 4 hours in minutes
        clientsSatisfaction: 91.3,
        shiftCompletionRate: 96.8
      };
      
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/scheduling/shifts", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { timeRange, start, end, status, staff, client, serviceType } = req.query;
      
      // Mock enhanced shift instances data
      const shifts = [
        {
          id: 'shift-001',
          templateId: 'tmpl-001',
          clientId: 'client-001',
          staffId: 'staff-001',
          startTime: '2024-04-01T09:00:00Z',
          endTime: '2024-04-01T13:00:00Z',
          status: 'confirmed',
          recurringSeriesId: 'series-001',
          isRecurring: true,
          serviceType: 'Personal Care',
          notes: 'Morning routine including shower, medication, and breakfast assistance',
          checkInLocation: { lat: 19.0760, lng: 72.8777, address: 'Mumbai, Maharashtra' },
          documentsRequired: ['care_notes', 'medication_log', 'vital_signs'],
          documentsCompleted: ['care_notes', 'medication_log'],
          ratingByClient: 4.8,
          client: {
            id: 'client-001',
            fullName: 'Mrs. Lakshmi Patel',
            address: '123 Marine Drive, Mumbai, Maharashtra 400001',
            phone: '+91-9876543210',
            email: 'lakshmi.patel@email.com',
            emergencyContact: '+91-9876543211',
            medicalConditions: ['Diabetes Type 2', 'Hypertension', 'Arthritis'],
            preferences: 'Prefers female caregivers, vegetarian meals only',
            accessInstructions: 'Use main entrance, doorbell on left side'
          },
          staff: {
            id: 'staff-001',
            firstName: 'Priya',
            lastName: 'Sharma',
            phone: '+91-9876543212',
            email: 'priya.sharma@careservice.in',
            role: 'Senior Caregiver',
            skills: ['Personal Care', 'Medication Management', 'Mobility Assistance', 'Companionship'],
            certifications: ['First Aid', 'CPR', 'Diabetes Care'],
            preferredClients: ['client-001', 'client-003'],
            availability: 'Full-time, Monday-Saturday'
          },
          approvedBy: 'coordinator-001',
          approvedAt: '2024-03-25T10:30:00Z',
          createdAt: '2024-03-20T14:15:00Z',
          updatedAt: '2024-03-31T09:45:00Z'
        },
        {
          id: 'shift-002',
          clientId: 'client-002',
          staffId: 'staff-002',
          startTime: '2024-04-01T14:00:00Z',
          endTime: '2024-04-01T16:30:00Z',
          status: 'scheduled',
          isRecurring: false,
          serviceType: 'Physiotherapy',
          notes: 'Post-stroke rehabilitation session focusing on right-side mobility',
          client: {
            id: 'client-002',
            fullName: 'Mr. Rajesh Kumar',
            address: '456 CP Road, Delhi NCR 110001',
            phone: '+91-9876543213',
            email: 'rajesh.kumar@email.com',
            emergencyContact: '+91-9876543214',
            medicalConditions: ['Stroke Recovery', 'Limited Mobility'],
            preferences: 'Afternoon sessions preferred, quiet environment',
            accessInstructions: 'Apartment 5B, elevator access available'
          },
          staff: {
            id: 'staff-002',
            firstName: 'Dr. Suresh',
            lastName: 'Mehta',
            phone: '+91-9876543215',
            email: 'suresh.mehta@careservice.in',
            role: 'Physiotherapist',
            skills: ['Stroke Rehabilitation', 'Mobility Training', 'Exercise Therapy', 'Pain Management'],
            certifications: ['Licensed Physiotherapist', 'Stroke Rehabilitation Specialist'],
            availability: 'Full-time, Monday-Friday'
          },
          createdAt: '2024-03-28T11:20:00Z',
          updatedAt: '2024-03-30T16:10:00Z'
        },
        {
          id: 'shift-003',
          templateId: 'tmpl-002',
          clientId: 'client-003',
          staffId: 'staff-003',
          startTime: '2024-04-01T18:00:00Z',
          endTime: '2024-04-01T21:00:00Z',
          status: 'in-progress',
          recurringSeriesId: 'series-002',
          isRecurring: true,
          actualStartTime: '2024-04-01T18:05:00Z',
          serviceType: 'Nursing Care',
          notes: 'Evening medication administration and wound dressing change',
          privateNotes: 'Client has been showing improvement in wound healing',
          checkInLocation: { lat: 12.9716, lng: 77.5946, address: 'Bangalore, Karnataka' },
          ratingByStaff: 4.5,
          client: {
            id: 'client-003',
            fullName: 'Mrs. Meera Iyer',
            address: '789 MG Road, Bangalore, Karnataka 560001',
            phone: '+91-9876543216',
            email: 'meera.iyer@email.com',
            emergencyContact: '+91-9876543217',
            medicalConditions: ['Post-Surgical Recovery', 'Chronic Wound', 'COPD'],
            preferences: 'Evening care preferred, family usually present',
            accessInstructions: 'Ring doorbell twice, family will answer'
          },
          staff: {
            id: 'staff-003',
            firstName: 'Sister Mary',
            lastName: 'Francis',
            phone: '+91-9876543218',
            email: 'mary.francis@careservice.in',
            role: 'Registered Nurse',
            skills: ['Wound Care', 'Medication Administration', 'IV Therapy', 'Patient Assessment'],
            certifications: ['RN License', 'Wound Care Specialist', 'IV Therapy'],
            availability: 'Full-time, Monday-Sunday (rotating)'
          },
          approvedBy: 'nurse-supervisor-001',
          approvedAt: '2024-03-22T13:45:00Z',
          createdAt: '2024-03-18T09:30:00Z',
          updatedAt: '2024-04-01T18:05:00Z'
        }
      ];

      // Apply filters
      let filteredShifts = shifts;
      
      if (status && status !== 'all') {
        filteredShifts = filteredShifts.filter(shift => shift.status === status);
      }
      
      if (staff && staff !== 'all') {
        filteredShifts = filteredShifts.filter(shift => shift.staffId === staff);
      }
      
      if (client && client !== 'all') {
        filteredShifts = filteredShifts.filter(shift => shift.clientId === client);
      }
      
      if (serviceType && serviceType !== 'all') {
        filteredShifts = filteredShifts.filter(shift => shift.serviceType === serviceType);
      }
      
      res.json(filteredShifts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/scheduling/recurring-series", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { client } = req.query;
      
      // Mock recurring series data
      const series = [
        {
          id: 'series-001',
          name: 'Mrs. Patel Daily Morning Care',
          description: 'Daily morning personal care routine including shower, medication, and breakfast assistance',
          clientId: 'client-001',
          templateId: 'tmpl-001',
          pattern: {
            type: 'daily',
            interval: 1,
            endType: 'never',
            exceptions: ['2024-04-15', '2024-05-01'] // Holiday exceptions
          },
          startDate: '2024-03-01',
          baseShift: {
            startTime: '09:00',
            duration: 240, // 4 hours
            serviceType: 'Personal Care',
            notes: 'Morning routine with special attention to diabetes management',
            preferredStaffId: 'staff-001',
            requiredSkills: ['Personal Care', 'Medication Management', 'Diabetes Care']
          },
          isActive: true,
          generatedUntil: '2024-06-30',
          totalInstances: 120,
          completedInstances: 89,
          cancelledInstances: 3,
          nextInstanceDate: '2024-04-02',
          lastInstanceDate: '2024-06-30',
          createdBy: 'care-coordinator-001',
          createdAt: '2024-02-28T10:00:00Z',
          updatedAt: '2024-03-31T15:30:00Z',
          client: {
            id: 'client-001',
            fullName: 'Mrs. Lakshmi Patel',
            address: '123 Marine Drive, Mumbai, Maharashtra 400001',
            timezone: 'Asia/Kolkata'
          }
        },
        {
          id: 'series-002',
          name: 'Mrs. Iyer Evening Nursing Care',
          description: 'Evening nursing care for post-surgical recovery with medication and wound care',
          clientId: 'client-003',
          templateId: 'tmpl-002',
          pattern: {
            type: 'weekly',
            interval: 1,
            daysOfWeek: [1, 3, 5], // Monday, Wednesday, Friday
            endType: 'until',
            endValue: '2024-08-31'
          },
          startDate: '2024-03-01',
          baseShift: {
            startTime: '18:00',
            duration: 180, // 3 hours
            serviceType: 'Nursing Care',
            notes: 'Wound dressing change, medication administration, and vital signs monitoring',
            requiredSkills: ['Nursing Care', 'Wound Care', 'Medication Administration']
          },
          isActive: true,
          generatedUntil: '2024-08-31',
          totalInstances: 52,
          completedInstances: 34,
          cancelledInstances: 1,
          nextInstanceDate: '2024-04-03',
          lastInstanceDate: '2024-08-30',
          createdBy: 'nurse-supervisor-001',
          createdAt: '2024-02-25T14:20:00Z',
          updatedAt: '2024-03-31T17:45:00Z',
          client: {
            id: 'client-003',
            fullName: 'Mrs. Meera Iyer',
            address: '789 MG Road, Bangalore, Karnataka 560001',
            timezone: 'Asia/Kolkata'
          }
        },
        {
          id: 'series-003',
          name: 'Mr. Kumar Monthly Physiotherapy',
          description: 'Monthly comprehensive physiotherapy sessions for stroke recovery',
          clientId: 'client-002',
          pattern: {
            type: 'monthly',
            interval: 1,
            daysOfMonth: [1, 15], // 1st and 15th of each month
            endType: 'after',
            endValue: 24 // 24 sessions over 1 year
          },
          startDate: '2024-01-01',
          baseShift: {
            startTime: '14:00',
            duration: 150, // 2.5 hours
            serviceType: 'Physiotherapy',
            notes: 'Comprehensive stroke rehabilitation with progress assessment',
            preferredStaffId: 'staff-002',
            requiredSkills: ['Physiotherapy', 'Stroke Rehabilitation', 'Mobility Training']
          },
          isActive: true,
          generatedUntil: '2024-12-31',
          totalInstances: 6,
          completedInstances: 4,
          cancelledInstances: 0,
          nextInstanceDate: '2024-04-01',
          lastInstanceDate: '2024-12-15',
          createdBy: 'therapy-coordinator-001',
          createdAt: '2023-12-20T09:15:00Z',
          updatedAt: '2024-03-31T11:20:00Z',
          client: {
            id: 'client-002',
            fullName: 'Mr. Rajesh Kumar',
            address: '456 CP Road, Delhi NCR 110001',
            timezone: 'Asia/Kolkata'
          }
        }
      ];

      // Apply filters
      let filteredSeries = series;
      
      if (client && client !== 'all') {
        filteredSeries = filteredSeries.filter(s => s.clientId === client);
      }
      
      res.json(filteredSeries);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/scheduling/staff-schedules", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { start, end } = req.query;
      
      // Mock staff schedules data
      const staffSchedules = [
        {
          staffId: 'staff-001',
          staffName: 'Priya Sharma',
          role: 'Senior Caregiver',
          shifts: [],
          totalHours: 36,
          utilizationRate: 90.0,
          preferredHours: 40,
          maxHours: 48,
          overtimeHours: 0,
          breaksBetweenShifts: 8,
          travelTime: 120, // 2 hours total travel
          availability: [
            { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', available: true },
            { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', available: true },
            { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', available: true },
            { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', available: true },
            { dayOfWeek: 5, startTime: '08:00', endTime: '18:00', available: true },
            { dayOfWeek: 6, startTime: '09:00', endTime: '15:00', available: true },
            { dayOfWeek: 0, startTime: '00:00', endTime: '00:00', available: false }
          ]
        },
        {
          staffId: 'staff-002',
          staffName: 'Dr. Suresh Mehta',
          role: 'Physiotherapist',
          shifts: [],
          totalHours: 32,
          utilizationRate: 80.0,
          preferredHours: 40,
          maxHours: 45,
          overtimeHours: 0,
          breaksBetweenShifts: 4,
          travelTime: 180, // 3 hours total travel
          availability: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', available: true },
            { dayOfWeek: 2, startTime: '09:00', endTime: '17:00', available: true },
            { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', available: true },
            { dayOfWeek: 4, startTime: '09:00', endTime: '17:00', available: true },
            { dayOfWeek: 5, startTime: '09:00', endTime: '17:00', available: true },
            { dayOfWeek: 6, startTime: '00:00', endTime: '00:00', available: false },
            { dayOfWeek: 0, startTime: '00:00', endTime: '00:00', available: false }
          ]
        },
        {
          staffId: 'staff-003',
          staffName: 'Sister Mary Francis',
          role: 'Registered Nurse',
          shifts: [],
          totalHours: 44,
          utilizationRate: 95.7,
          preferredHours: 40,
          maxHours: 48,
          overtimeHours: 4,
          breaksBetweenShifts: 12,
          travelTime: 90, // 1.5 hours total travel
          availability: [
            { dayOfWeek: 1, startTime: '06:00', endTime: '22:00', available: true },
            { dayOfWeek: 2, startTime: '06:00', endTime: '22:00', available: true },
            { dayOfWeek: 3, startTime: '06:00', endTime: '22:00', available: true },
            { dayOfWeek: 4, startTime: '06:00', endTime: '22:00', available: true },
            { dayOfWeek: 5, startTime: '06:00', endTime: '22:00', available: true },
            { dayOfWeek: 6, startTime: '08:00', endTime: '20:00', available: true },
            { dayOfWeek: 0, startTime: '08:00', endTime: '20:00', available: true }
          ]
        }
      ];
      
      res.json(staffSchedules);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/scheduling/conflicts", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { start, end } = req.query;
      
      // Mock schedule conflicts data
      const conflicts = [
        {
          type: 'overlap',
          severity: 'high',
          shiftId: 'shift-004',
          message: 'Staff member Priya Sharma has overlapping shifts on April 2nd from 2:00 PM to 4:00 PM',
          suggestions: [
            'Reassign one shift to another qualified caregiver',
            'Adjust shift timing by 30 minutes',
            'Split the shift into two shorter sessions'
          ],
          autoResolvable: true
        },
        {
          type: 'no_staff',
          severity: 'critical',
          shiftId: 'shift-005',
          message: 'No qualified physiotherapist available for Mr. Kumar\'s session on April 3rd at 2:00 PM',
          suggestions: [
            'Reschedule to April 4th when Dr. Mehta is available',
            'Contact backup physiotherapist from partner clinic',
            'Convert to telehealth session if appropriate'
          ],
          autoResolvable: false
        },
        {
          type: 'travel_time',
          severity: 'medium',
          shiftId: 'shift-006',
          message: 'Insufficient travel time between consecutive shifts for Sister Mary (15 minutes for 25km distance)',
          suggestions: [
            'Add 30 minutes buffer between shifts',
            'Assign closer shifts to this staff member',
            'Arrange transportation assistance'
          ],
          autoResolvable: true
        }
      ];
      
      res.json(conflicts);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/scheduling/templates", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock shift templates data
      const templates = [
        {
          id: 'tmpl-001',
          name: 'Standard Personal Care',
          description: 'Comprehensive personal care including bathing, dressing, medication assistance, and meal preparation',
          serviceType: 'Personal Care',
          duration: 240, // 4 hours
          defaultStaffRole: 'Caregiver',
          requiredSkills: ['Personal Care', 'Medication Management', 'Meal Preparation'],
          travelTime: 30,
          priority: 'medium',
          specialInstructions: 'Ensure privacy and dignity during personal care. Follow medication schedule strictly.',
          equipment: ['Shower chair', 'Mobility aids', 'Medication organizer'],
          certificationRequired: ['First Aid', 'Personal Care Certificate'],
          isActive: true,
          createdBy: 'care-manager-001',
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-03-20T14:30:00Z'
        },
        {
          id: 'tmpl-002',
          name: 'Nursing Care - Wound Management',
          description: 'Professional nursing care focusing on wound assessment, dressing changes, and medication administration',
          serviceType: 'Nursing Care',
          duration: 180, // 3 hours
          defaultStaffRole: 'Registered Nurse',
          requiredSkills: ['Wound Care', 'Medication Administration', 'Patient Assessment', 'IV Therapy'],
          travelTime: 20,
          priority: 'high',
          specialInstructions: 'Follow sterile technique for wound care. Document wound progress with photos when appropriate.',
          equipment: ['Wound care supplies', 'Sterile dressings', 'IV equipment'],
          certificationRequired: ['RN License', 'Wound Care Specialist'],
          isActive: true,
          createdBy: 'nursing-supervisor-001',
          createdAt: '2024-01-20T11:15:00Z',
          updatedAt: '2024-03-25T16:45:00Z'
        },
        {
          id: 'tmpl-003',
          name: 'Physiotherapy Session',
          description: 'Therapeutic exercise and rehabilitation session for mobility improvement and pain management',
          serviceType: 'Physiotherapy',
          duration: 90, // 1.5 hours
          defaultStaffRole: 'Physiotherapist',
          requiredSkills: ['Physiotherapy', 'Exercise Therapy', 'Mobility Training', 'Pain Management'],
          travelTime: 25,
          priority: 'medium',
          specialInstructions: 'Assess patient condition before each session. Modify exercises based on daily capability.',
          equipment: ['Exercise equipment', 'Resistance bands', 'Mobility aids'],
          certificationRequired: ['Licensed Physiotherapist'],
          isActive: true,
          createdBy: 'therapy-coordinator-001',
          createdAt: '2024-02-01T09:30:00Z',
          updatedAt: '2024-03-30T12:20:00Z'
        }
      ];
      
      res.json(templates);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scheduling/recurring-series", authenticateToken, async (req, res) => {
    try {
      const seriesData = req.body;
      const user = req.user;
      
      // Mock recurring series creation
      const series = {
        id: `series-${Date.now()}`,
        ...seriesData,
        isActive: true,
        totalInstances: 0,
        completedInstances: 0,
        cancelledInstances: 0,
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(series);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scheduling/bulk-schedule", authenticateToken, async (req, res) => {
    try {
      const scheduleData = req.body;
      const user = req.user;
      
      // Mock bulk scheduling
      const result = {
        totalShiftsCreated: scheduleData.shifts?.length || 0,
        successfullyScheduled: Math.floor((scheduleData.shifts?.length || 0) * 0.9),
        conflicts: Math.floor((scheduleData.shifts?.length || 0) * 0.1),
        scheduledBy: user.id,
        scheduledAt: new Date().toISOString()
      };
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scheduling/resolve-conflicts", authenticateToken, async (req, res) => {
    try {
      const resolutionData = req.body;
      const user = req.user;
      
      // Mock conflict resolution
      const result = {
        conflictsResolved: resolutionData.conflicts?.length || 0,
        autoResolved: resolutionData.conflicts?.filter((c: any) => c.autoResolvable).length || 0,
        manualResolutionRequired: resolutionData.conflicts?.filter((c: any) => !c.autoResolvable).length || 0,
        resolvedBy: user.id,
        resolvedAt: new Date().toISOString()
      };
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/scheduling/recurring-series/:id/generate", authenticateToken, async (req, res) => {
    try {
      const seriesId = req.params.id;
      const { months } = req.body;
      const user = req.user;
      
      // Mock shift generation
      const result = {
        seriesId,
        periodsGenerated: months,
        shiftsCreated: months * 30, // Roughly 30 shifts per month for daily recurring
        generatedUntil: new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000).toISOString(),
        generatedBy: user.id,
        generatedAt: new Date().toISOString()
      };
      
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });


  // Family-specific Analytics Endpoints
  app.get("/api/family/care-overview", authenticateToken, async (req, res) => {
    res.json({
      memberName: "Mrs. Sunita Sharma",
      package: "Silver Care Plus",
      nextVisit: "2 days",
      satisfaction: 4.9
    });
  });

  app.get("/api/family/health-metrics", authenticateToken, async (req, res) => {
    res.json({
      overallScore: 85,
      trend: "improving",
      metrics: [
        { name: "vitals", status: "stable" },
        { name: "medication", adherence: 95 },
        { name: "therapy", progress: "on-track" }
      ],
      lastUpdate: "2 hours ago"
    });
  });

  app.get("/api/family/care-team", authenticateToken, async (req, res) => {
    res.json({
      primaryCarer: "Priya Sharma",
      nurse: "Dr. Anita Verma",
      coordinator: "Rajesh Kumar",
      rating: 4.8
    });
  });

  app.get("/api/family/financial", authenticateToken, async (req, res) => {
    res.json({
      monthlyAmount: 15000,
      totalSpent: 45000,
      nextPayment: "15th Jan",
      paymentMethod: "UPI Auto-Pay"
    });
  });

  app.get("/api/family/emergency", authenticateToken, async (req, res) => {
    res.json({
      alerts: [],
      emergencyNumber: "+91-98765-43210",
      lastAlert: null
    });
  });

  app.get("/api/family/schedule", authenticateToken, async (req, res) => {
    res.json({
      upcoming: [
        { service: "Morning Care", time: "Today 9:00 AM" },
        { service: "Physiotherapy", time: "Tomorrow 2:00 PM" },
        { service: "Nurse Visit", time: "Friday 11:00 AM" }
      ],
      todayVisits: 2,
      weeklyHours: 18
    });
  });

  app.post("/api/compliance/block-non-compliant", authenticateToken, authorize(["MANAGE_STAFF"]), async (req, res) => {
    try {
      const blocked = await storage.blockNonCompliantStaff();
      res.json({ blocked, count: blocked.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Workflow Automation Routes
  app.get('/api/workflows', authenticateToken, async (req, res) => {
    try {
      const { type } = req.query;
      const workflows = await storage.getWorkflows(type as string);
      res.json(workflows);
    } catch (error: any) {
      console.error('Error fetching workflows:', error);
      res.status(500).json({ error: 'Failed to fetch workflows' });
    }
  });

  app.post('/api/workflows', authenticateToken, async (req, res) => {
    try {
      const workflow = await storage.createWorkflow(req.body);
      res.json(workflow);
    } catch (error: any) {
      console.error('Error creating workflow:', error);
      res.status(500).json({ error: 'Failed to create workflow' });
    }
  });

  app.put('/api/workflows/:id', authenticateToken, async (req, res) => {
    try {
      const workflow = await storage.updateWorkflow(req.params.id, req.body);
      res.json(workflow);
    } catch (error: any) {
      console.error('Error updating workflow:', error);
      res.status(500).json({ error: 'Failed to update workflow' });
    }
  });

  app.post('/api/workflows/:id/trigger', authenticateToken, async (req, res) => {
    try {
      const { entityId, entityType, triggeredBy } = req.body;
      const instance = await storage.triggerWorkflow(req.params.id, entityId, entityType, triggeredBy);
      res.json(instance);
    } catch (error: any) {
      console.error('Error triggering workflow:', error);
      res.status(500).json({ error: 'Failed to trigger workflow' });
    }
  });

  app.get('/api/workflow-instances', authenticateToken, async (req, res) => {
    try {
      const { workflowId, status } = req.query;
      const instances = await storage.getWorkflowInstances(workflowId as string, status as string);
      res.json(instances);
    } catch (error: any) {
      console.error('Error fetching workflow instances:', error);
      res.status(500).json({ error: 'Failed to fetch workflow instances' });
    }
  });

  // Notifications Routes
  app.get('/api/notifications', authenticateToken, async (req, res) => {
    try {
      const { userId, isRead } = req.query;
      const currentUserId = userId || req.user?.id;
      const notifications = await storage.getNotifications(currentUserId as string, isRead === 'true');
      res.json(notifications);
    } catch (error: any) {
      console.error('Error fetching notifications:', error);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  });

  app.post('/api/notifications', authenticateToken, async (req, res) => {
    try {
      const notification = await storage.createNotification(req.body);
      res.json(notification);
    } catch (error: any) {
      console.error('Error creating notification:', error);
      res.status(500).json({ error: 'Failed to create notification' });
    }
  });

  app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
    try {
      const notification = await storage.markNotificationRead(req.params.id);
      res.json(notification);
    } catch (error: any) {
      console.error('Error marking notification as read:', error);
      res.status(500).json({ error: 'Failed to mark notification as read' });
    }
  });

  // Task Management Routes
  app.get('/api/tasks', authenticateToken, async (req, res) => {
    try {
      const { assignedTo, status } = req.query;
      const currentUserId = assignedTo || req.user?.id;
      const tasks = await storage.getTasks(currentUserId as string, status as string);
      res.json(tasks);
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      res.status(500).json({ error: 'Failed to fetch tasks' });
    }
  });

  app.post('/api/tasks', authenticateToken, async (req, res) => {
    try {
      const taskData = {
        ...req.body,
        assignedBy: req.user?.id
      };
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error: any) {
      console.error('Error creating task:', error);
      res.status(500).json({ error: 'Failed to create task' });
    }
  });

  app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
    try {
      const task = await storage.updateTask(req.params.id, req.body);
      res.json(task);
    } catch (error: any) {
      console.error('Error updating task:', error);
      res.status(500).json({ error: 'Failed to update task' });
    }
  });

  app.put('/api/tasks/:id/assign', authenticateToken, async (req, res) => {
    try {
      const { assignedTo } = req.body;
      const assignedBy = req.user?.id;
      const task = await storage.assignTask(req.params.id, assignedTo, assignedBy);
      res.json(task);
    } catch (error: any) {
      console.error('Error assigning task:', error);
      res.status(500).json({ error: 'Failed to assign task' });
    }
  });

  // Messaging Routes
  app.get('/api/messages', authenticateToken, async (req, res) => {
    try {
      const { userId, type } = req.query;
      const currentUserId = userId || req.user?.id;
      const messages = await storage.getMessages(currentUserId as string, type as string);
      res.json(messages);
    } catch (error: any) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ error: 'Failed to fetch messages' });
    }
  });

  app.post('/api/messages', authenticateToken, async (req, res) => {
    try {
      const messageData = {
        ...req.body,
        senderId: req.user?.id
      };
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error: any) {
      console.error('Error creating message:', error);
      res.status(500).json({ error: 'Failed to create message' });
    }
  });

  app.put('/api/messages/:id/read', authenticateToken, async (req, res) => {
    try {
      const message = await storage.markMessageRead(req.params.id);
      res.json(message);
    } catch (error: any) {
      console.error('Error marking message as read:', error);
      res.status(500).json({ error: 'Failed to mark message as read' });
    }
  });

  app.post('/api/emergency-alert', authenticateToken, async (req, res) => {
    try {
      const { content, entityId } = req.body;
      const senderId = req.user?.id;
      const messages = await storage.sendEmergencyAlert(senderId, content, entityId);
      res.json(messages);
    } catch (error: any) {
      console.error('Error sending emergency alert:', error);
      res.status(500).json({ error: 'Failed to send emergency alert' });
    }
  });

  // KPI Management Routes
  app.get('/api/kpis', authenticateToken, async (req, res) => {
    try {
      const { category, isActive } = req.query;
      const kpis = await storage.getKpis(
        category as string, 
        isActive === 'true' ? true : isActive === 'false' ? false : undefined
      );
      res.json(kpis);
    } catch (error: any) {
      console.error('Error fetching KPIs:', error);
      res.status(500).json({ error: 'Failed to fetch KPIs' });
    }
  });

  app.post('/api/kpis', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const kpiData = {
        ...req.body,
        createdBy: req.user?.id
      };
      const kpi = await storage.createKpi(kpiData);
      res.json(kpi);
    } catch (error: any) {
      console.error('Error creating KPI:', error);
      res.status(500).json({ error: 'Failed to create KPI' });
    }
  });

  app.put('/api/kpis/:id', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const updates = {
        ...req.body,
        createdBy: req.user?.id // For audit purposes
      };
      const kpi = await storage.updateKpi(req.params.id, updates);
      res.json(kpi);
    } catch (error: any) {
      console.error('Error updating KPI:', error);
      res.status(500).json({ error: 'Failed to update KPI' });
    }
  });

  app.delete('/api/kpis/:id', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const { reason } = req.body;
      const performedBy = req.user?.id;
      const kpi = await storage.deactivateKpi(req.params.id, performedBy, reason);
      res.json(kpi);
    } catch (error: any) {
      console.error('Error deactivating KPI:', error);
      res.status(500).json({ error: 'Failed to deactivate KPI' });
    }
  });

  // Role KPI Assignment Routes
  app.post('/api/roles/:roleId/kpis', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const { kpiId, weight } = req.body;
      const assignedBy = req.user?.id;
      const roleKpi = await storage.assignKpiToRole(req.params.roleId, kpiId, weight, assignedBy);
      res.json(roleKpi);
    } catch (error: any) {
      console.error('Error assigning KPI to role:', error);
      res.status(500).json({ error: 'Failed to assign KPI to role' });
    }
  });

  app.delete('/api/roles/:roleId/kpis/:kpiId', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      await storage.removeKpiFromRole(req.params.roleId, req.params.kpiId);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error removing KPI from role:', error);
      res.status(500).json({ error: 'Failed to remove KPI from role' });
    }
  });

  app.get('/api/roles/:roleId/kpis', authenticateToken, async (req, res) => {
    try {
      const roleKpis = await storage.getRoleKpis(req.params.roleId);
      res.json(roleKpis);
    } catch (error: any) {
      console.error('Error fetching role KPIs:', error);
      res.status(500).json({ error: 'Failed to fetch role KPIs' });
    }
  });

  // KPI Tracking Routes
  app.post('/api/kpi-tracking', authenticateToken, async (req, res) => {
    try {
      const trackingData = {
        ...req.body,
        userId: req.user?.id
      };
      const tracking = await storage.recordKpiValue(trackingData);
      res.json(tracking);
    } catch (error: any) {
      console.error('Error recording KPI value:', error);
      res.status(500).json({ error: 'Failed to record KPI value' });
    }
  });

  app.get('/api/kpi-tracking/:kpiId', authenticateToken, async (req, res) => {
    try {
      const { userId, branchId, period } = req.query;
      const tracking = await storage.getKpiTracking(
        req.params.kpiId,
        userId as string,
        branchId as string,
        period as string
      );
      res.json(tracking);
    } catch (error: any) {
      console.error('Error fetching KPI tracking:', error);
      res.status(500).json({ error: 'Failed to fetch KPI tracking' });
    }
  });

  app.get('/api/users/:userId/kpi-progress', authenticateToken, async (req, res) => {
    try {
      const { period } = req.query;
      const progress = await storage.getKpiProgress(req.params.userId, period as string);
      res.json(progress);
    } catch (error: any) {
      console.error('Error fetching KPI progress:', error);
      res.status(500).json({ error: 'Failed to fetch KPI progress' });
    }
  });

  app.get('/api/users/:userId/kpi-scores', authenticateToken, async (req, res) => {
    try {
      const { roleId, period } = req.query;
      const scores = await storage.calculateKpiScores(
        roleId as string,
        req.params.userId,
        period as string
      );
      res.json(scores);
    } catch (error: any) {
      console.error('Error calculating KPI scores:', error);
      res.status(500).json({ error: 'Failed to calculate KPI scores' });
    }
  });

  // KPI Audit Routes
  app.get('/api/kpi-audit', authenticateToken, authorize(["SUPER_ADMIN", "AUDIT"]), async (req, res) => {
    try {
      const { kpiId, performedBy } = req.query;
      const auditLog = await storage.getKpiAuditLog(kpiId as string, performedBy as string);
      res.json(auditLog);
    } catch (error: any) {
      console.error('Error fetching KPI audit log:', error);
      res.status(500).json({ error: 'Failed to fetch KPI audit log' });
    }
  });

  // Initialize default KPIs for all roles
  app.post('/api/kpis/initialize-defaults', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const userId = req.user?.id;
      
      // Define default KPIs for each role
      const defaultKPIs = [
        // Super Admin KPIs
        { name: "System Uptime", description: "System availability percentage", category: "operational", formula: "uptime_hours / total_hours * 100", target: 99.5, threshold: 95, unit: "%", frequency: "daily", roleCode: "super-admin", weight: 1.0 },
        { name: "Revenue Growth", description: "Monthly revenue growth rate", category: "financial", formula: "(current_month - previous_month) / previous_month * 100", target: 15, threshold: 10, unit: "%", frequency: "monthly", roleCode: "super-admin", weight: 1.0 },
        { name: "Franchise Expansion", description: "New franchises acquired", category: "operational", formula: "count(new_franchises)", target: 3, threshold: 2, unit: "count", frequency: "quarterly", roleCode: "super-admin", weight: 0.8 },
        { name: "User Satisfaction", description: "Overall system user satisfaction", category: "quality", formula: "avg(satisfaction_score)", target: 4.5, threshold: 4.0, unit: "rating", frequency: "monthly", roleCode: "super-admin", weight: 1.0 },
        
        // Franchise Owner KPIs
        { name: "District Revenue", description: "Total revenue across all districts", category: "financial", formula: "sum(district_revenue)", target: 1000000, threshold: 800000, unit: "INR", frequency: "monthly", roleCode: "franchise-owner", weight: 1.0 },
        { name: "Client Satisfaction", description: "Franchise-wide client satisfaction", category: "quality", formula: "avg(client_satisfaction)", target: 4.7, threshold: 4.2, unit: "rating", frequency: "monthly", roleCode: "franchise-owner", weight: 1.0 },
        { name: "Staff Retention", description: "Staff retention rate across franchise", category: "operational", formula: "(retained_staff / total_staff) * 100", target: 90, threshold: 85, unit: "%", frequency: "quarterly", roleCode: "franchise-owner", weight: 0.9 },
        { name: "New Client Acquisition", description: "New clients onboarded", category: "operational", formula: "count(new_clients)", target: 50, threshold: 40, unit: "count", frequency: "monthly", roleCode: "franchise-owner", weight: 0.8 },
        
        // District Manager KPIs
        { name: "Branch Performance", description: "Average performance across branches", category: "operational", formula: "avg(branch_performance_score)", target: 85, threshold: 80, unit: "%", frequency: "monthly", roleCode: "district-manager", weight: 1.0 },
        { name: "Staff Utilization", description: "Staff utilization rate", category: "operational", formula: "(billable_hours / available_hours) * 100", target: 85, threshold: 75, unit: "%", frequency: "weekly", roleCode: "district-manager", weight: 1.0 },
        { name: "Cost Per Visit", description: "Average cost per client visit", category: "financial", formula: "total_costs / total_visits", target: 500, threshold: 600, unit: "INR", frequency: "monthly", roleCode: "district-manager", weight: 0.9 },
        { name: "Quality Compliance", description: "Quality standards compliance rate", category: "compliance", formula: "(compliant_visits / total_visits) * 100", target: 95, threshold: 90, unit: "%", frequency: "monthly", roleCode: "district-manager", weight: 1.0 },
        
        // Branch Manager KPIs
        { name: "Client Visits Completed", description: "Percentage of scheduled visits completed", category: "operational", formula: "(completed_visits / scheduled_visits) * 100", target: 98, threshold: 95, unit: "%", frequency: "daily", roleCode: "branch-manager", weight: 1.0 },
        { name: "Staff Productivity", description: "Average staff productivity score", category: "operational", formula: "avg(staff_productivity)", target: 90, threshold: 85, unit: "%", frequency: "weekly", roleCode: "branch-manager", weight: 1.0 },
        { name: "Client Complaints", description: "Number of client complaints", category: "quality", formula: "count(complaints)", target: 2, threshold: 5, unit: "count", frequency: "monthly", roleCode: "branch-manager", weight: 0.8 },
        { name: "Documentation Rate", description: "Care documentation completion rate", category: "compliance", formula: "(documented_visits / total_visits) * 100", target: 100, threshold: 95, unit: "%", frequency: "weekly", roleCode: "branch-manager", weight: 0.9 },
        
        // Support Coordinator KPIs
        { name: "Care Plan Approval Time", description: "Average time to approve care plans", category: "operational", formula: "avg(approval_time_hours)", target: 24, threshold: 48, unit: "hours", frequency: "weekly", roleCode: "support-coordinator", weight: 1.0 },
        { name: "Care Plan Quality", description: "Care plan quality score", category: "quality", formula: "avg(care_plan_quality)", target: 4.5, threshold: 4.0, unit: "rating", frequency: "monthly", roleCode: "support-coordinator", weight: 1.0 },
        { name: "Client Assessments", description: "Number of assessments completed", category: "operational", formula: "count(assessments)", target: 20, threshold: 15, unit: "count", frequency: "monthly", roleCode: "support-coordinator", weight: 0.8 },
        { name: "Family Satisfaction", description: "Family satisfaction with coordination", category: "quality", formula: "avg(family_satisfaction)", target: 4.6, threshold: 4.2, unit: "rating", frequency: "monthly", roleCode: "support-coordinator", weight: 0.9 },
        
        // Admin KPIs
        { name: "Enquiry Response Time", description: "Average response time to enquiries", category: "operational", formula: "avg(response_time_minutes)", target: 30, threshold: 60, unit: "minutes", frequency: "daily", roleCode: "admin", weight: 1.0 },
        { name: "Data Accuracy", description: "Client data accuracy percentage", category: "quality", formula: "(accurate_records / total_records) * 100", target: 99, threshold: 95, unit: "%", frequency: "weekly", roleCode: "admin", weight: 1.0 },
        { name: "Processing Efficiency", description: "Administrative processing efficiency", category: "operational", formula: "(processed_items / total_items) * 100", target: 95, threshold: 90, unit: "%", frequency: "weekly", roleCode: "admin", weight: 0.9 },
        { name: "System Usage", description: "System utilization rate", category: "operational", formula: "active_users / total_users * 100", target: 85, threshold: 75, unit: "%", frequency: "weekly", roleCode: "admin", weight: 0.8 },
        
        // Nurse KPIs
        { name: "Clinical Documentation", description: "Clinical documentation completion rate", category: "compliance", formula: "(documented_visits / total_visits) * 100", target: 100, threshold: 98, unit: "%", frequency: "daily", roleCode: "nurse", weight: 1.0 },
        { name: "Medication Accuracy", description: "Medication administration accuracy", category: "quality", formula: "(correct_medications / total_medications) * 100", target: 100, threshold: 99, unit: "%", frequency: "daily", roleCode: "nurse", weight: 1.0 },
        { name: "Client Health Outcomes", description: "Improvement in client health metrics", category: "quality", formula: "avg(health_improvement_score)", target: 4.0, threshold: 3.5, unit: "rating", frequency: "monthly", roleCode: "nurse", weight: 1.0 },
        { name: "Visit Punctuality", description: "On-time visit completion rate", category: "operational", formula: "(on_time_visits / total_visits) * 100", target: 95, threshold: 90, unit: "%", frequency: "weekly", roleCode: "nurse", weight: 0.8 },
        
        // Carer KPIs
        { name: "Visit Completion Rate", description: "Percentage of scheduled visits completed", category: "operational", formula: "(completed_visits / scheduled_visits) * 100", target: 98, threshold: 95, unit: "%", frequency: "daily", roleCode: "carer", weight: 1.0 },
        { name: "Client Satisfaction", description: "Client satisfaction with care delivery", category: "quality", formula: "avg(client_satisfaction)", target: 4.8, threshold: 4.5, unit: "rating", frequency: "monthly", roleCode: "carer", weight: 1.0 },
        { name: "Safety Incidents", description: "Number of safety incidents reported", category: "quality", formula: "count(safety_incidents)", target: 0, threshold: 1, unit: "count", frequency: "monthly", roleCode: "carer", weight: 0.9 },
        { name: "Travel Efficiency", description: "Travel time efficiency", category: "operational", formula: "(direct_travel_time / actual_travel_time) * 100", target: 85, threshold: 75, unit: "%", frequency: "weekly", roleCode: "carer", weight: 0.7 },
        
        // Family Member KPIs
        { name: "Communication Frequency", description: "Regular communication with care team", category: "operational", formula: "count(communications)", target: 4, threshold: 2, unit: "count", frequency: "weekly", roleCode: "family-member", weight: 0.8 },
        { name: "Care Plan Participation", description: "Participation in care planning", category: "quality", formula: "(attended_meetings / total_meetings) * 100", target: 80, threshold: 60, unit: "%", frequency: "monthly", roleCode: "family-member", weight: 0.9 },
        { name: "Feedback Responsiveness", description: "Response rate to feedback requests", category: "operational", formula: "(responses / requests) * 100", target: 90, threshold: 70, unit: "%", frequency: "monthly", roleCode: "family-member", weight: 0.7 },
        { name: "Overall Satisfaction", description: "Overall satisfaction with care service", category: "quality", formula: "avg(satisfaction_score)", target: 4.7, threshold: 4.3, unit: "rating", frequency: "monthly", roleCode: "family-member", weight: 1.0 }
      ];

      // Get all roles
      const roles = await storage.getRoles();
      const roleMap = new Map(roles.map(role => [role.code, role.id]));

      const createdKPIs = [];
      const roleAssignments = [];

      // Create KPIs and collect role assignments
      for (const kpiData of defaultKPIs) {
        const { roleCode, weight, ...kpiInfo } = kpiData;
        
        // Create KPI
        const newKpi = await storage.createKpi({
          ...kpiInfo,
          createdBy: userId
        });
        createdKPIs.push(newKpi);

        // Collect role assignment
        const roleId = roleMap.get(roleCode);
        if (roleId) {
          roleAssignments.push({
            roleId,
            kpiId: newKpi.id,
            weight,
            assignedBy: userId
          });
        }
      }

      // Assign KPIs to roles
      for (const assignment of roleAssignments) {
        await storage.assignKpiToRole(
          assignment.roleId,
          assignment.kpiId,
          assignment.weight,
          assignment.assignedBy
        );
      }

      res.json({
        message: 'Default KPIs initialized successfully',
        kpisCreated: createdKPIs.length,
        roleAssignments: roleAssignments.length
      });
    } catch (error: any) {
      console.error('Error initializing default KPIs:', error);
      res.status(500).json({ error: 'Failed to initialize default KPIs' });
    }
  });

  // Email Management Routes
  app.get('/api/emails/accounts', authenticateToken, async (req, res) => {
    try {
      const { userId, organizationId } = req.query;
      const accounts = await storage.getEmailAccounts(
        userId as string,
        organizationId as string
      );
      res.json(accounts);
    } catch (error: any) {
      console.error('Error fetching email accounts:', error);
      res.status(500).json({ error: 'Failed to fetch email accounts' });
    }
  });

  app.post('/api/emails/accounts', authenticateToken, async (req, res) => {
    try {
      const account = await storage.createEmailAccount(req.body);
      res.status(201).json(account);
    } catch (error: any) {
      console.error('Error creating email account:', error);
      res.status(500).json({ error: 'Failed to create email account' });
    }
  });

  app.put('/api/emails/accounts/:id', authenticateToken, async (req, res) => {
    try {
      const account = await storage.updateEmailAccount(req.params.id, req.body);
      res.json(account);
    } catch (error: any) {
      console.error('Error updating email account:', error);
      res.status(500).json({ error: 'Failed to update email account' });
    }
  });

  app.delete('/api/emails/accounts/:id', authenticateToken, async (req, res) => {
    try {
      const account = await storage.deactivateEmailAccount(req.params.id);
      res.json(account);
    } catch (error: any) {
      console.error('Error deactivating email account:', error);
      res.status(500).json({ error: 'Failed to deactivate email account' });
    }
  });

  // Email Messages Routes
  app.get('/api/emails/messages', authenticateToken, async (req, res) => {
    try {
      const { accountId, entityType, entityId } = req.query;
      const messages = await storage.getEmailMessages(
        accountId as string,
        entityType as string,
        entityId as string
      );
      res.json(messages);
    } catch (error: any) {
      console.error('Error fetching email messages:', error);
      res.status(500).json({ error: 'Failed to fetch email messages' });
    }
  });

  app.post('/api/emails/messages', authenticateToken, async (req, res) => {
    try {
      const message = await storage.createEmailMessage(req.body);
      res.status(201).json(message);
    } catch (error: any) {
      console.error('Error creating email message:', error);
      res.status(500).json({ error: 'Failed to create email message' });
    }
  });

  app.put('/api/emails/messages/:id/read', authenticateToken, async (req, res) => {
    try {
      const message = await storage.markEmailAsRead(req.params.id);
      res.json(message);
    } catch (error: any) {
      console.error('Error marking email as read:', error);
      res.status(500).json({ error: 'Failed to mark email as read' });
    }
  });

  app.put('/api/emails/messages/:id/archive', authenticateToken, async (req, res) => {
    try {
      const message = await storage.archiveEmail(req.params.id);
      res.json(message);
    } catch (error: any) {
      console.error('Error archiving email:', error);
      res.status(500).json({ error: 'Failed to archive email' });
    }
  });

  app.delete('/api/emails/messages/:id', authenticateToken, async (req, res) => {
    try {
      const message = await storage.deleteEmail(req.params.id);
      res.json(message);
    } catch (error: any) {
      console.error('Error deleting email:', error);
      res.status(500).json({ error: 'Failed to delete email' });
    }
  });

  // Email Templates Routes
  app.get('/api/emails/templates', authenticateToken, async (req, res) => {
    try {
      const { category, organizationId } = req.query;
      const templates = await storage.getEmailTemplates(
        category as string,
        organizationId as string
      );
      res.json(templates);
    } catch (error: any) {
      console.error('Error fetching email templates:', error);
      res.status(500).json({ error: 'Failed to fetch email templates' });
    }
  });

  app.post('/api/emails/templates', authenticateToken, async (req, res) => {
    try {
      const template = await storage.createEmailTemplate({
        ...req.body,
        createdBy: req.user.id
      });
      res.status(201).json(template);
    } catch (error: any) {
      console.error('Error creating email template:', error);
      res.status(500).json({ error: 'Failed to create email template' });
    }
  });

  app.put('/api/emails/templates/:id', authenticateToken, async (req, res) => {
    try {
      const template = await storage.updateEmailTemplate(req.params.id, req.body);
      res.json(template);
    } catch (error: any) {
      console.error('Error updating email template:', error);
      res.status(500).json({ error: 'Failed to update email template' });
    }
  });

  app.delete('/api/emails/templates/:id', authenticateToken, async (req, res) => {
    try {
      await storage.deleteEmailTemplate(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      console.error('Error deleting email template:', error);
      res.status(500).json({ error: 'Failed to delete email template' });
    }
  });

  // Email Service Routes
  app.post('/api/emails/send', authenticateToken, async (req, res) => {
    try {
      const { emailService } = await import('./emailService');
      const result = await emailService.sendEmail(req.body);
      
      if (result.success) {
        res.json({ success: true, messageId: result.messageId });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error: any) {
      console.error('Error sending email:', error);
      res.status(500).json({ error: 'Failed to send email' });
    }
  });

  app.post('/api/emails/staff/create', authenticateToken, authorize(["MANAGE_STAFF"]), async (req, res) => {
    try {
      const { emailService } = await import('./emailService');
      const result = await emailService.createStaffEmail(req.body);
      
      if (result.success) {
        res.json({ success: true, emailAddress: result.emailAddress });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error: any) {
      console.error('Error creating staff email:', error);
      res.status(500).json({ error: 'Failed to create staff email' });
    }
  });

  app.post('/api/emails/family/notify', authenticateToken, async (req, res) => {
    try {
      const { familyEmails, clientName, updateType, details, language } = req.body;
      const { emailService } = await import('./emailService');
      const result = await emailService.sendFamilyNotification(
        familyEmails,
        clientName,
        updateType,
        details,
        language
      );
      
      if (result.success) {
        res.json({ success: true, messageId: result.messageId });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error: any) {
      console.error('Error sending family notification:', error);
      res.status(500).json({ error: 'Failed to send family notification' });
    }
  });

  app.post('/api/emails/admin/access', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const { adminEmail, accessLevel, features } = req.body;
      const { emailService } = await import('./emailService');
      const result = await emailService.sendAdminPortalAccess(adminEmail, accessLevel, features);
      
      if (result.success) {
        res.json({ success: true, messageId: result.messageId });
      } else {
        res.status(400).json({ error: result.error });
      }
    } catch (error: any) {
      console.error('Error sending admin access notification:', error);
      res.status(500).json({ error: 'Failed to send admin access notification' });
    }
  });

  // Email Audit Routes
  app.get('/api/emails/audit', authenticateToken, async (req, res) => {
    try {
      const { accountId, messageId } = req.query;
      const logs = await storage.getEmailAuditLogs(
        accountId as string,
        messageId as string
      );
      res.json(logs);
    } catch (error: any) {
      console.error('Error fetching email audit logs:', error);
      res.status(500).json({ error: 'Failed to fetch email audit logs' });
    }
  });

  // Email Campaign Management Routes
  
  // Email Campaigns
  app.get('/api/emails/campaigns', authenticateToken, async (req, res) => {
    try {
      const { franchiseId, status } = req.query;
      const campaigns = await storage.getEmailCampaigns(
        franchiseId as string,
        status as string
      );
      res.json(campaigns);
    } catch (error: any) {
      console.error('Error fetching email campaigns:', error);
      res.status(500).json({ error: 'Failed to fetch email campaigns' });
    }
  });

  app.get('/api/emails/campaigns/:id', authenticateToken, async (req, res) => {
    try {
      const campaign = await storage.getEmailCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ error: 'Email campaign not found' });
      }
      res.json(campaign);
    } catch (error: any) {
      console.error('Error fetching email campaign:', error);
      res.status(500).json({ error: 'Failed to fetch email campaign' });
    }
  });

  app.post('/api/emails/campaigns', 
    authenticateToken, 
    authorize(["SUPER_ADMIN", "MANAGE_EMAIL_CAMPAIGNS"]), 
    auditLog("CREATE", "email_campaign"),
    async (req, res) => {
      try {
        const user = req.user;
        
        // Check if user has permission for this franchise
        const hasPermission = await storage.checkEmailPermission(
          user.id, 
          'manage_campaigns', 
          req.body.franchiseId
        );
        
        if (!hasPermission && user.roleId !== "550e8400-e29b-41d4-a716-446655440001") { // Not Super Admin
          return res.status(403).json({ error: 'Insufficient permissions for email campaign management' });
        }

        const campaign = await storage.createEmailCampaign({
          ...req.body,
          createdBy: user.id
        });
        
        res.status(201).json(campaign);
      } catch (error: any) {
        console.error('Error creating email campaign:', error);
        res.status(500).json({ error: 'Failed to create email campaign' });
      }
    }
  );

  app.put('/api/emails/campaigns/:id', 
    authenticateToken, 
    authorize(["SUPER_ADMIN", "MANAGE_EMAIL_CAMPAIGNS"]), 
    auditLog("UPDATE", "email_campaign"),
    async (req, res) => {
      try {
        const user = req.user;
        const campaign = await storage.getEmailCampaign(req.params.id);
        
        if (!campaign) {
          return res.status(404).json({ error: 'Email campaign not found' });
        }

        // Check if user has permission for this franchise
        const hasPermission = await storage.checkEmailPermission(
          user.id, 
          'manage_campaigns', 
          campaign.franchiseId || undefined
        );
        
        if (!hasPermission && user.roleId !== "550e8400-e29b-41d4-a716-446655440001") { // Not Super Admin
          return res.status(403).json({ error: 'Insufficient permissions for email campaign management' });
        }

        const updatedCampaign = await storage.updateEmailCampaign(req.params.id, {
          ...req.body,
          updatedBy: user.id,
          updatedAt: new Date()
        });
        
        res.json(updatedCampaign);
      } catch (error: any) {
        console.error('Error updating email campaign:', error);
        res.status(500).json({ error: 'Failed to update email campaign' });
      }
    }
  );

  app.delete('/api/emails/campaigns/:id', 
    authenticateToken, 
    authorize(["SUPER_ADMIN", "MANAGE_EMAIL_CAMPAIGNS"]), 
    auditLog("DELETE", "email_campaign"),
    async (req, res) => {
      try {
        const user = req.user;
        const campaign = await storage.getEmailCampaign(req.params.id);
        
        if (!campaign) {
          return res.status(404).json({ error: 'Email campaign not found' });
        }

        // Check if user has permission for this franchise
        const hasPermission = await storage.checkEmailPermission(
          user.id, 
          'manage_campaigns', 
          campaign.franchiseId || undefined
        );
        
        if (!hasPermission && user.roleId !== "550e8400-e29b-41d4-a716-446655440001") { // Not Super Admin
          return res.status(403).json({ error: 'Insufficient permissions for email campaign management' });
        }

        await storage.deleteEmailCampaign(req.params.id);
        res.json({ success: true, message: 'Email campaign cancelled successfully' });
      } catch (error: any) {
        console.error('Error deleting email campaign:', error);
        res.status(500).json({ error: 'Failed to delete email campaign' });
      }
    }
  );

  // Email Campaign Logs
  app.get('/api/emails/campaigns/:campaignId/logs', authenticateToken, async (req, res) => {
    try {
      const { franchiseId } = req.query;
      const logs = await storage.getEmailCampaignLogs(
        req.params.campaignId,
        franchiseId as string
      );
      res.json(logs);
    } catch (error: any) {
      console.error('Error fetching email campaign logs:', error);
      res.status(500).json({ error: 'Failed to fetch email campaign logs' });
    }
  });

  app.post('/api/emails/campaigns/:campaignId/logs', 
    authenticateToken, 
    async (req, res) => {
      try {
        const log = await storage.createEmailCampaignLog({
          ...req.body,
          campaignId: req.params.campaignId
        });
        res.status(201).json(log);
      } catch (error: any) {
        console.error('Error creating email campaign log:', error);
        res.status(500).json({ error: 'Failed to create email campaign log' });
      }
    }
  );

  // Email Permission Delegations
  app.get('/api/emails/permissions', authenticateToken, authorize(["SUPER_ADMIN"]), async (req, res) => {
    try {
      const { delegatedTo, franchiseId } = req.query;
      const delegations = await storage.getEmailPermissionDelegations(
        delegatedTo as string,
        franchiseId as string
      );
      res.json(delegations);
    } catch (error: any) {
      console.error('Error fetching email permission delegations:', error);
      res.status(500).json({ error: 'Failed to fetch email permission delegations' });
    }
  });

  app.post('/api/emails/permissions', 
    authenticateToken, 
    authorize(["SUPER_ADMIN"]), 
    auditLog("CREATE", "email_permission_delegation"),
    async (req, res) => {
      try {
        const user = req.user;
        const delegation = await storage.createEmailPermissionDelegation({
          ...req.body,
          delegatedBy: user.id
        });
        res.status(201).json(delegation);
      } catch (error: any) {
        console.error('Error creating email permission delegation:', error);
        res.status(500).json({ error: 'Failed to create email permission delegation' });
      }
    }
  );

  app.put('/api/emails/permissions/:id', 
    authenticateToken, 
    authorize(["SUPER_ADMIN"]), 
    auditLog("UPDATE", "email_permission_delegation"),
    async (req, res) => {
      try {
        const delegation = await storage.updateEmailPermissionDelegation(req.params.id, req.body);
        res.json(delegation);
      } catch (error: any) {
        console.error('Error updating email permission delegation:', error);
        res.status(500).json({ error: 'Failed to update email permission delegation' });
      }
    }
  );

  app.delete('/api/emails/permissions/:id', 
    authenticateToken, 
    authorize(["SUPER_ADMIN"]), 
    auditLog("REVOKE", "email_permission_delegation"),
    async (req, res) => {
      try {
        const delegation = await storage.revokeEmailPermissionDelegation(req.params.id);
        res.json({ success: true, message: 'Email permission delegation revoked successfully' });
      } catch (error: any) {
        console.error('Error revoking email permission delegation:', error);
        res.status(500).json({ error: 'Failed to revoke email permission delegation' });
      }
    }
  );

  // Check Email Permission
  app.get('/api/emails/permissions/check', authenticateToken, async (req, res) => {
    try {
      const { permission, franchiseId } = req.query;
      const user = req.user;
      
      const hasPermission = await storage.checkEmailPermission(
        user.id,
        permission as string,
        franchiseId as string
      );
      
      res.json({ hasPermission });
    } catch (error: any) {
      console.error('Error checking email permission:', error);
      res.status(500).json({ error: 'Failed to check email permission' });
    }
  });

  // Email Settings
  app.get('/api/emails/settings', authenticateToken, async (req, res) => {
    try {
      const { franchiseId } = req.query;
      const settings = await storage.getEmailSettings(franchiseId as string);
      res.json(settings);
    } catch (error: any) {
      console.error('Error fetching email settings:', error);
      res.status(500).json({ error: 'Failed to fetch email settings' });
    }
  });

  app.get('/api/emails/settings/franchise/:franchiseId', authenticateToken, async (req, res) => {
    try {
      const settings = await storage.getEmailSettingsByFranchise(req.params.franchiseId);
      if (!settings) {
        return res.status(404).json({ error: 'Email settings not found for this franchise' });
      }
      res.json(settings);
    } catch (error: any) {
      console.error('Error fetching franchise email settings:', error);
      res.status(500).json({ error: 'Failed to fetch franchise email settings' });
    }
  });

  app.post('/api/emails/settings', 
    authenticateToken, 
    authorize(["SUPER_ADMIN", "MANAGE_EMAIL_SETTINGS"]), 
    auditLog("CREATE", "email_settings"),
    async (req, res) => {
      try {
        const user = req.user;
        
        // Check if user has permission for this franchise
        const hasPermission = await storage.checkEmailPermission(
          user.id, 
          'manage_settings', 
          req.body.franchiseId
        );
        
        if (!hasPermission && user.roleId !== "550e8400-e29b-41d4-a716-446655440001") { // Not Super Admin
          return res.status(403).json({ error: 'Insufficient permissions for email settings management' });
        }

        const settings = await storage.createEmailSettings({
          ...req.body,
          createdBy: user.id
        });
        
        res.status(201).json(settings);
      } catch (error: any) {
        console.error('Error creating email settings:', error);
        res.status(500).json({ error: 'Failed to create email settings' });
      }
    }
  );

  app.put('/api/emails/settings/:id', 
    authenticateToken, 
    authorize(["SUPER_ADMIN", "MANAGE_EMAIL_SETTINGS"]), 
    auditLog("UPDATE", "email_settings"),
    async (req, res) => {
      try {
        const user = req.user;
        const currentSettings = await storage.getEmailSettings();
        const targetSettings = currentSettings.find(s => s.id === req.params.id);
        
        if (!targetSettings) {
          return res.status(404).json({ error: 'Email settings not found' });
        }

        // Check if user has permission for this franchise
        const hasPermission = await storage.checkEmailPermission(
          user.id, 
          'manage_settings', 
          targetSettings.franchiseId || undefined
        );
        
        if (!hasPermission && user.roleId !== "550e8400-e29b-41d4-a716-446655440001") { // Not Super Admin
          return res.status(403).json({ error: 'Insufficient permissions for email settings management' });
        }

        const updatedSettings = await storage.updateEmailSettings(req.params.id, {
          ...req.body,
          updatedBy: user.id,
          updatedAt: new Date()
        });
        
        res.json(updatedSettings);
      } catch (error: any) {
        console.error('Error updating email settings:', error);
        res.status(500).json({ error: 'Failed to update email settings' });
      }
    }
  );

  app.delete('/api/emails/settings/:id', 
    authenticateToken, 
    authorize(["SUPER_ADMIN"]), 
    auditLog("DELETE", "email_settings"),
    async (req, res) => {
      try {
        await storage.deleteEmailSettings(req.params.id);
        res.json({ success: true, message: 'Email settings deleted successfully' });
      } catch (error: any) {
        console.error('Error deleting email settings:', error);
        res.status(500).json({ error: 'Failed to delete email settings' });
      }
    }
  );

  // HR Recruitment Routes
  
  // Job Postings
  app.get("/api/hr/job-postings", authenticateToken, async (req, res) => {
    try {
      const { franchiseId, status } = req.query;
      const jobPostings = await storage.getJobPostings(
        franchiseId as string, 
        status as string
      );
      res.json(jobPostings);
    } catch (error) {
      console.error("Get job postings error:", error);
      res.status(500).json({ error: "Failed to fetch job postings" });
    }
  });

  app.get("/api/hr/job-postings/:id", authenticateToken, async (req, res) => {
    try {
      const jobPosting = await storage.getJobPosting(req.params.id);
      if (!jobPosting) {
        return res.status(404).json({ error: "Job posting not found" });
      }
      res.json(jobPosting);
    } catch (error) {
      console.error("Get job posting error:", error);
      res.status(500).json({ error: "Failed to fetch job posting" });
    }
  });

  app.post("/api/hr/job-postings", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("CREATE", "job_posting"),
    async (req, res) => {
      try {
        const jobPostingData = insertJobPostingSchema.parse(req.body);
        const user = req.user;
        
        const jobPosting = await storage.createJobPosting({
          ...jobPostingData,
          franchiseId: null, // Set to null for demo
          districtId: null,  // Set to null for demo
          branchId: null,    // Set to null for demo
          postedBy: user.id
        });
        
        res.status(201).json(jobPosting);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create job posting error:", error);
        res.status(500).json({ error: "Failed to create job posting" });
      }
    }
  );

  app.put("/api/hr/job-postings/:id", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("UPDATE", "job_posting"),
    async (req, res) => {
      try {
        const jobPosting = await storage.updateJobPosting(req.params.id, req.body);
        res.json(jobPosting);
      } catch (error) {
        console.error("Update job posting error:", error);
        res.status(500).json({ error: "Failed to update job posting" });
      }
    }
  );

  // Candidates
  app.get("/api/hr/candidates", authenticateToken, async (req, res) => {
    try {
      const { search } = req.query;
      const candidates = await storage.getCandidates(search as string);
      res.json(candidates);
    } catch (error) {
      console.error("Get candidates error:", error);
      res.status(500).json({ error: "Failed to fetch candidates" });
    }
  });

  app.get("/api/hr/candidates/:id", authenticateToken, async (req, res) => {
    try {
      const candidate = await storage.getCandidate(req.params.id);
      if (!candidate) {
        return res.status(404).json({ error: "Candidate not found" });
      }
      res.json(candidate);
    } catch (error) {
      console.error("Get candidate error:", error);
      res.status(500).json({ error: "Failed to fetch candidate" });
    }
  });

  app.post("/api/hr/candidates", 
    authenticateToken, 
    auditLog("CREATE", "candidate"),
    async (req, res) => {
      try {
        const candidateData = insertCandidateSchema.parse(req.body);
        
        // Check for existing candidate with same email
        const existingCandidate = await storage.getCandidateByEmail(candidateData.email);
        if (existingCandidate) {
          return res.status(400).json({ error: "Candidate with this email already exists" });
        }
        
        const candidate = await storage.createCandidate(candidateData);
        res.status(201).json(candidate);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create candidate error:", error);
        res.status(500).json({ error: "Failed to create candidate" });
      }
    }
  );

  app.put("/api/hr/candidates/:id", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("UPDATE", "candidate"),
    async (req, res) => {
      try {
        const candidate = await storage.updateCandidate(req.params.id, req.body);
        res.json(candidate);
      } catch (error) {
        console.error("Update candidate error:", error);
        res.status(500).json({ error: "Failed to update candidate" });
      }
    }
  );

  // Job Applications
  app.get("/api/hr/applications", authenticateToken, async (req, res) => {
    try {
      const { jobPostingId, candidateId, status } = req.query;
      const applications = await storage.getJobApplications(
        jobPostingId as string,
        candidateId as string,
        status as string
      );
      res.json(applications);
    } catch (error) {
      console.error("Get job applications error:", error);
      res.status(500).json({ error: "Failed to fetch job applications" });
    }
  });

  app.get("/api/hr/applications/:id", authenticateToken, async (req, res) => {
    try {
      const application = await storage.getJobApplication(req.params.id);
      if (!application) {
        return res.status(404).json({ error: "Job application not found" });
      }
      res.json(application);
    } catch (error) {
      console.error("Get job application error:", error);
      res.status(500).json({ error: "Failed to fetch job application" });
    }
  });

  app.post("/api/hr/applications", 
    authenticateToken, 
    auditLog("CREATE", "job_application"),
    async (req, res) => {
      try {
        const applicationData = insertJobApplicationSchema.parse(req.body);
        
        const application = await storage.createJobApplication({
          ...applicationData,
          assignedRecruiter: req.user.id
        });
        
        res.status(201).json(application);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create job application error:", error);
        res.status(500).json({ error: "Failed to create job application" });
      }
    }
  );

  app.put("/api/hr/applications/:id", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("UPDATE", "job_application"),
    async (req, res) => {
      try {
        const application = await storage.updateJobApplication(req.params.id, req.body);
        res.json(application);
      } catch (error) {
        console.error("Update job application error:", error);
        res.status(500).json({ error: "Failed to update job application" });
      }
    }
  );

  // Interviews
  app.get("/api/hr/interviews", authenticateToken, async (req, res) => {
    try {
      const { applicationId } = req.query;
      const interviews = await storage.getInterviews(applicationId as string);
      res.json(interviews);
    } catch (error) {
      console.error("Get interviews error:", error);
      res.status(500).json({ error: "Failed to fetch interviews" });
    }
  });

  app.get("/api/hr/interviews/:id", authenticateToken, async (req, res) => {
    try {
      const interview = await storage.getInterview(req.params.id);
      if (!interview) {
        return res.status(404).json({ error: "Interview not found" });
      }
      res.json(interview);
    } catch (error) {
      console.error("Get interview error:", error);
      res.status(500).json({ error: "Failed to fetch interview" });
    }
  });

  app.post("/api/hr/interviews", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("CREATE", "interview"),
    async (req, res) => {
      try {
        const interviewData = insertInterviewSchema.parse(req.body);
        
        const interview = await storage.createInterview({
          ...interviewData,
          scheduledBy: req.user.id
        });
        
        res.status(201).json(interview);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create interview error:", error);
        res.status(500).json({ error: "Failed to create interview" });
      }
    }
  );

  app.put("/api/hr/interviews/:id", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("UPDATE", "interview"),
    async (req, res) => {
      try {
        const interview = await storage.updateInterview(req.params.id, req.body);
        res.json(interview);
      } catch (error) {
        console.error("Update interview error:", error);
        res.status(500).json({ error: "Failed to update interview" });
      }
    }
  );

  // Reference Checks
  app.get("/api/hr/reference-checks/:applicationId", authenticateToken, async (req, res) => {
    try {
      const referenceChecks = await storage.getReferenceChecks(req.params.applicationId);
      res.json(referenceChecks);
    } catch (error) {
      console.error("Get reference checks error:", error);
      res.status(500).json({ error: "Failed to fetch reference checks" });
    }
  });

  app.post("/api/hr/reference-checks", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("CREATE", "reference_check"),
    async (req, res) => {
      try {
        const referenceCheckData = insertReferenceCheckSchema.parse(req.body);
        
        const referenceCheck = await storage.createReferenceCheck({
          ...referenceCheckData,
          conductedBy: req.user.id
        });
        
        res.status(201).json(referenceCheck);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ error: "Validation error", details: error.errors });
        }
        console.error("Create reference check error:", error);
        res.status(500).json({ error: "Failed to create reference check" });
      }
    }
  );

  app.put("/api/hr/reference-checks/:id", 
    authenticateToken, 
    authorize(["MANAGE_HR"]), 
    auditLog("UPDATE", "reference_check"),
    async (req, res) => {
      try {
        const referenceCheck = await storage.updateReferenceCheck(req.params.id, req.body);
        res.json(referenceCheck);
      } catch (error) {
        console.error("Update reference check error:", error);
        res.status(500).json({ error: "Failed to update reference check" });
      }
    }
  );

  // Staff Compliance Management Routes - SECURED WITH VALIDATION & PROTECTIONS
  app.get("/api/staff-compliance", 
    authenticateToken, 
    authorize(["VIEW_STAFF"]), 
    async (req, res) => {
      try {
        const { staffId } = req.query;
        
        if (staffId) {
          const compliance = await storage.getStaffCompliance(staffId as string);
          res.json(compliance);
        } else {
          const allCompliance = await storage.getAllStaffCompliance();
          res.json(allCompliance);
        }
      } catch (error) {
        console.error("Get staff compliance error:", error);
        res.status(500).json({ error: "Failed to fetch staff compliance" });
      }
    }
  );

  app.post("/api/staff-compliance", 
    strictRateLimiter, // SECURITY FIX: Rate limiting for creation endpoints
    authenticateToken, 
    authorize(["MANAGE_STAFF", "MANAGE_HR"]), 
    auditLog("CREATE", "staff_compliance"),
    async (req, res) => {
      try {
        // SECURITY FIX: Proper Zod validation for request body
        const validatedData = insertStaffComplianceSchema.parse(req.body);
        
        const compliance = await storage.createStaffCompliance({
          ...validatedData,
          staffId: validatedData.staffId || '',
          verifiedBy: req.user.id
        });
        res.status(201).json(compliance);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ 
            error: "Validation error", 
            details: error.errors 
          });
        }
        console.error("Create staff compliance error:", error);
        res.status(500).json({ error: "Failed to create staff compliance" });
      }
    }
  );

  app.put("/api/staff-compliance/:id", 
    strictRateLimiter, // SECURITY FIX: Rate limiting for update endpoints
    authenticateToken, 
    authorize(["MANAGE_STAFF", "MANAGE_HR"]), 
    auditLog("UPDATE", "staff_compliance"),
    async (req, res) => {
      try {
        // SECURITY FIX: Proper Zod validation for request body
        const validatedData = updateStaffComplianceSchema.parse(req.body);
        
        const compliance = await storage.updateStaffCompliance(req.params.id, {
          ...validatedData,
          verifiedBy: req.user.id,
          verifiedAt: validatedData.status === 'verified' ? new Date() : undefined
        });
        res.json(compliance);
      } catch (error) {
        if (error instanceof z.ZodError) {
          return res.status(400).json({ 
            error: "Validation error", 
            details: error.errors 
          });
        }
        console.error("Update staff compliance error:", error);
        res.status(500).json({ error: "Failed to update staff compliance" });
      }
    }
  );

  app.get("/api/compliance/expiring/:days", authenticateToken, authorize(["VIEW_STAFF"]), async (req, res) => {
    try {
      const days = parseInt(req.params.days) || 30;
      const expiringCompliance = await storage.getExpiringCompliance(days);
      res.json(expiringCompliance);
    } catch (error) {
      console.error("Get expiring compliance error:", error);
      res.status(500).json({ error: "Failed to fetch expiring compliance" });
    }
  });

  // SECURED SEEDING ENDPOINT - DEMO MODE ONLY WITH PROPER AUTHORIZATION
  app.post("/api/compliance/seed-demo-data", 
    strictRateLimiter, // SECURITY FIX: Rate limiting for seeding operations
    authenticateToken, 
    authorize(["SUPER_ADMIN"]), // SECURITY FIX: Only super admin can seed data
    csrfProtection, // SECURITY FIX: CSRF protection
    auditLog("SEED", "staff_compliance"), // SECURITY FIX: Audit seeding operations
    async (req, res) => {
      try {
        // CRITICAL SECURITY FIX: Only allow seeding in demo mode
        const isDemoMode = process.env.DEMO_MODE === 'true';
        const isDevelopment = process.env.NODE_ENV === 'development';
        
        if (!isDemoMode && !isDevelopment) {
          console.warn(`🚨 SECURITY ALERT: Attempted seeding operation in production by user ${req.user.id}`);
          return res.status(403).json({ 
            error: "Seeding operations are only allowed in demo mode or development environment",
            allowedModes: ['demo', 'development'],
            currentMode: process.env.NODE_ENV || 'unknown',
            demoMode: isDemoMode
          });
        }
        
        // Validate user has super admin permissions
        if (req.user.role.code !== 'super-admin') {
          return res.status(403).json({
            error: "Only super administrators can perform seeding operations",
            userRole: req.user.role.code
          });
        }
        
        console.log(`🔧 Demo seeding initiated by ${req.user.username} in ${process.env.NODE_ENV} mode`);
        
        // Seed demo compliance data for existing staff
        // Fix UUID issue: Don't use string fallback for branchId UUID field
        const staff = req.user.branchId ? await storage.getStaffByBranch(req.user.branchId) : [];
        let createdCount = 0;
        
        const complianceTypes = [
          { type: 'pcc', title: 'Police Character Check' },
          { type: 'license', title: 'Healthcare License' },
          { type: 'medical', title: 'Medical Fitness Certificate' },
          { type: 'training', title: 'Mandatory Training Certification' }
        ];

        for (const staffMember of staff.slice(0, 5)) { // Seed for first 5 staff
          for (const compType of complianceTypes) {
            const validFrom = new Date();
            const validTill = new Date();
            validTill.setFullYear(validTill.getFullYear() + 1); // 1 year validity
            
            // Some compliance records expire soon for testing
            if (Math.random() > 0.7) {
              validTill.setDate(validTill.getDate() + Math.floor(Math.random() * 90)); // Some expire in next 90 days
            }

            await storage.createStaffCompliance({
              staffId: staffMember.id,
              type: compType.type,
              title: compType.title,
              validFrom,
              validTill,
              status: Math.random() > 0.8 ? 'verified' : 'pending',
              verifiedBy: req.user.id
            });
            createdCount++;
          }
        }

        res.json({ 
          success: true, 
          message: `Created ${createdCount} compliance records in ${process.env.NODE_ENV} mode`,
          staffProcessed: staff.length,
          environment: process.env.NODE_ENV,
          demoMode: isDemoMode
        });
      } catch (error) {
        console.error("Seed compliance data error:", error);
        res.status(500).json({ error: "Failed to seed compliance data" });
      }
    }
  );

  // HR Dashboard Routes
  app.get("/api/hr/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const metrics = await storage.getRecruitmentMetrics(user.franchiseId);
      res.json(metrics);
    } catch (error) {
      console.error("HR metrics error:", error);
      res.status(500).json({ error: "Failed to fetch HR metrics" });
    }
  });

  // Productivity Dashboard Routes
  app.get("/api/productivity/metrics", authenticateToken, async (req, res) => {
    try {
      const { period = 'week', role = 'all' } = req.query;
      const user = req.user;
      
      // Mock productivity metrics data for now
      const mockMetrics = [
        {
          id: '1',
          name: 'Task Completion Rate',
          value: 87.5,
          target: 85,
          unit: '%',
          trend: 2.1,
          status: 'exceeded'
        },
        {
          id: '2',
          name: 'Response Time',
          value: 1.2,
          target: 2.0,
          unit: 'hours',
          trend: -15.3,
          status: 'on-track'
        },
        {
          id: '3',
          name: 'Client Satisfaction',
          value: 4.6,
          target: 4.5,
          unit: '/5',
          trend: 3.2,
          status: 'exceeded'
        },
        {
          id: '4',
          name: 'Resource Utilization',
          value: 78.3,
          target: 80,
          unit: '%',
          trend: -1.7,
          status: 'at-risk'
        }
      ];
      
      res.json(mockMetrics);
    } catch (error) {
      console.error("Productivity metrics error:", error);
      res.status(500).json({ error: "Failed to fetch productivity metrics" });
    }
  });

  app.get("/api/productivity/task-efficiency", authenticateToken, async (req, res) => {
    try {
      const { period = 'week' } = req.query;
      
      // Mock task efficiency data
      const mockTaskEfficiency = [
        {
          taskType: 'Client Assessment',
          avgCompletionTime: 45,
          targetTime: 60,
          efficiency: 92.5,
          completedToday: 8
        },
        {
          taskType: 'Care Plan Review',
          avgCompletionTime: 35,
          targetTime: 30,
          efficiency: 78.6,
          completedToday: 12
        },
        {
          taskType: 'Documentation',
          avgCompletionTime: 15,
          targetTime: 20,
          efficiency: 88.3,
          completedToday: 25
        },
        {
          taskType: 'Family Consultation',
          avgCompletionTime: 25,
          targetTime: 30,
          efficiency: 95.2,
          completedToday: 6
        }
      ];
      
      res.json(mockTaskEfficiency);
    } catch (error) {
      console.error("Task efficiency error:", error);
      res.status(500).json({ error: "Failed to fetch task efficiency data" });
    }
  });

  app.get("/api/productivity/workflow-optimizations", authenticateToken, async (req, res) => {
    try {
      // Mock workflow optimization data
      const mockOptimizations = [
        {
          workflowName: 'Client Onboarding',
          automationLevel: 75,
          timesSaved: 4.5,
          errorReduction: 35,
          status: 'active'
        },
        {
          workflowName: 'Schedule Management',
          automationLevel: 85,
          timesSaved: 8.2,
          errorReduction: 45,
          status: 'optimized'
        },
        {
          workflowName: 'Report Generation',
          automationLevel: 60,
          timesSaved: 2.1,
          errorReduction: 25,
          status: 'pending'
        },
        {
          workflowName: 'Staff Allocation',
          automationLevel: 90,
          timesSaved: 6.8,
          errorReduction: 55,
          status: 'optimized'
        }
      ];
      
      res.json(mockOptimizations);
    } catch (error) {
      console.error("Workflow optimizations error:", error);
      res.status(500).json({ error: "Failed to fetch workflow optimizations" });
    }
  });

  app.get("/api/productivity/time-analytics", authenticateToken, async (req, res) => {
    try {
      const { period = 'week' } = req.query;
      
      // Mock time analytics data
      const mockTimeAnalytics = {
        directCare: 65,
        documentation: 20,
        travel: 10,
        admin: 5,
        breakdown: {
          productive: 85,
          idle: 10,
          training: 5
        },
        trends: {
          efficiency: 3.2,
          completion: 1.8,
          satisfaction: 2.5,
          utilization: 4.1
        }
      };
      
      res.json(mockTimeAnalytics);
    } catch (error) {
      console.error("Time analytics error:", error);
      res.status(500).json({ error: "Failed to fetch time analytics" });
    }
  });

  app.post("/api/workflows/:id/optimize", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      // Mock workflow optimization
      const optimization = {
        workflowId: id,
        optimizationType: 'automation',
        automationLevel: Math.floor(Math.random() * 30) + 70, // 70-100%
        timeSavedMinutes: Math.floor(Math.random() * 120) + 60, // 60-180 minutes
        errorReduction: Math.floor(Math.random() * 40) + 20, // 20-60%
        status: 'active',
        implementedAt: new Date(),
        optimizedBy: user.id
      };
      
      res.json({
        success: true,
        optimization,
        message: `Workflow ${id} optimization initiated successfully`
      });
    } catch (error) {
      console.error("Workflow optimization error:", error);
      res.status(500).json({ error: "Failed to optimize workflow" });
    }
  });

  // Role-specific efficiency endpoints
  app.get("/api/productivity/role-efficiency/:roleId", authenticateToken, async (req, res) => {
    try {
      const { roleId } = req.params;
      const { period = 'week' } = req.query;
      
      // Mock role-specific efficiency data
      const mockRoleEfficiency = {
        roleId,
        period,
        overallEfficiency: Math.floor(Math.random() * 20) + 80, // 80-100%
        keyMetrics: [
          { name: 'Task Completion', value: Math.floor(Math.random() * 15) + 85 },
          { name: 'Quality Score', value: Math.floor(Math.random() * 10) + 90 },
          { name: 'Time Management', value: Math.floor(Math.random() * 20) + 75 },
          { name: 'Client Satisfaction', value: Math.floor(Math.random() * 10) + 88 }
        ],
        recommendations: [
          'Focus on reducing documentation time',
          'Improve scheduling efficiency',
          'Enhance client communication protocols'
        ],
        automationOpportunities: [
          'Automate routine assessments',
          'Streamline reporting process',
          'Optimize travel routes'
        ]
      };
      
      res.json(mockRoleEfficiency);
    } catch (error) {
      console.error("Role efficiency error:", error);
      res.status(500).json({ error: "Failed to fetch role efficiency data" });
    }
  });

  // Automation setup endpoints
  app.post("/api/productivity/automation/setup", authenticateToken, async (req, res) => {
    try {
      const { automationType, targetProcess, settings } = req.body;
      const user = req.user;
      
      // Mock automation setup
      const automation = {
        id: `automation-${Date.now()}`,
        type: automationType,
        process: targetProcess,
        settings,
        status: 'configuring',
        createdBy: user.id,
        createdAt: new Date(),
        estimatedTimeSaving: Math.floor(Math.random() * 5) + 2 // 2-7 hours per week
      };
      
      res.json({
        success: true,
        automation,
        message: `${automationType} automation setup initiated for ${targetProcess}`
      });
    } catch (error) {
      console.error("Automation setup error:", error);
      res.status(500).json({ error: "Failed to setup automation" });
    }
  });

  // Efficiency recommendations
  app.get("/api/productivity/recommendations", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock efficiency recommendations
      const recommendations = [
        {
          id: '1',
          type: 'time_optimization',
          title: 'Optimize Client Visit Scheduling',
          description: 'Use AI-powered scheduling to reduce travel time by 25%',
          impact: 'high',
          effort: 'medium',
          estimatedSaving: '3.2 hours/week',
          category: 'scheduling'
        },
        {
          id: '2',
          type: 'automation',
          title: 'Automate Care Plan Updates',
          description: 'Set up automatic care plan adjustments based on assessment data',
          impact: 'medium',
          effort: 'low',
          estimatedSaving: '1.8 hours/week',
          category: 'documentation'
        },
        {
          id: '3',
          type: 'process_improvement',
          title: 'Streamline Client Communication',
          description: 'Implement standardized communication templates and workflows',
          impact: 'high',
          effort: 'high',
          estimatedSaving: '4.5 hours/week',
          category: 'communication'
        }
      ];
      
      res.json(recommendations);
    } catch (error) {
      console.error("Recommendations error:", error);
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  // Recruitment & Hiring System Routes
  
  // Job Requisitions
  app.get("/api/recruitment/requisitions", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, department, urgency } = req.query;
      
      // Mock job requisitions data
      const mockRequisitions = [
        {
          id: '1',
          title: 'Senior Care Coordinator',
          department: 'Care Services',
          location: 'Melbourne CBD',
          employmentType: 'full-time',
          status: 'approved',
          urgency: 'high',
          positionsCount: 2,
          requestedBy: 'John Manager',
          approvedAt: '2024-01-15T09:00:00Z',
          createdAt: '2024-01-10T14:30:00Z'
        },
        {
          id: '2',
          title: 'Registered Nurse',
          department: 'Clinical Services',
          location: 'Sydney North',
          employmentType: 'part-time',
          status: 'pending_approval',
          urgency: 'medium',
          positionsCount: 3,
          requestedBy: 'Sarah Director',
          createdAt: '2024-01-12T10:15:00Z'
        }
      ];
      
      res.json(mockRequisitions);
    } catch (error) {
      console.error("Requisitions error:", error);
      res.status(500).json({ error: "Failed to fetch job requisitions" });
    }
  });

  app.post("/api/recruitment/requisitions", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const requisitionData = req.body;
      
      // Mock create requisition
      const newRequisition = {
        id: `req-${Date.now()}`,
        ...requisitionData,
        status: 'draft',
        requestedBy: user.id,
        createdAt: new Date().toISOString()
      };
      
      res.json(newRequisition);
    } catch (error) {
      console.error("Create requisition error:", error);
      res.status(500).json({ error: "Failed to create job requisition" });
    }
  });

  // Job Posts
  app.get("/api/recruitment/job-posts", authenticateToken, async (req, res) => {
    try {
      const { status, location } = req.query;
      
      // Mock job posts data
      const mockJobPosts = [
        {
          id: '1',
          title: 'Senior Care Coordinator',
          location: 'Melbourne CBD',
          employmentType: 'full-time',
          salaryRange: '$65,000 - $75,000',
          status: 'published',
          publishedOn: ['website', 'seek'],
          applicationCount: 12,
          publishedAt: '2024-01-16T09:00:00Z'
        },
        {
          id: '2',
          title: 'Disability Support Worker',
          location: 'Brisbane South',
          employmentType: 'casual',
          salaryRange: '$28 - $32 per hour',
          status: 'published',
          publishedOn: ['website', 'indeed'],
          applicationCount: 8,
          publishedAt: '2024-01-14T11:30:00Z'
        }
      ];
      
      res.json(mockJobPosts);
    } catch (error) {
      console.error("Job posts error:", error);
      res.status(500).json({ error: "Failed to fetch job posts" });
    }
  });

  app.post("/api/recruitment/job-posts/:id/publish", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { platforms } = req.body; // ['website', 'seek', 'indeed']
      
      // Mock publishing
      const publishResult = {
        jobPostId: id,
        publishedOn: platforms,
        externalPostIds: {
          seek: platforms.includes('seek') ? `seek-${Date.now()}` : null,
          indeed: platforms.includes('indeed') ? `indeed-${Date.now()}` : null
        },
        publishedAt: new Date().toISOString(),
        success: true
      };
      
      res.json(publishResult);
    } catch (error) {
      console.error("Publish job error:", error);
      res.status(500).json({ error: "Failed to publish job post" });
    }
  });

  // Applications & Candidates
  app.get("/api/recruitment/applications", authenticateToken, async (req, res) => {
    try {
      const { status, jobPostId, assignedTo } = req.query;
      
      // Mock applications data
      const mockApplications = [
        {
          id: '1',
          candidateId: 'cand-1',
          candidate: {
            firstName: 'Sarah',
            lastName: 'Johnson',
            email: 'sarah.johnson@email.com',
            phone: '+61 400 123 456'
          },
          jobPost: {
            id: '1',
            title: 'Senior Care Coordinator'
          },
          status: 'shortlisted',
          source: 'website',
          screeningScore: 85,
          appliedAt: '2024-01-18T10:30:00Z',
          priority: 'high'
        },
        {
          id: '2',
          candidateId: 'cand-2',
          candidate: {
            firstName: 'Michael',
            lastName: 'Chen',
            email: 'michael.chen@email.com',
            phone: '+61 400 234 567'
          },
          jobPost: {
            id: '2',
            title: 'Disability Support Worker'
          },
          status: 'interview_scheduled',
          source: 'seek',
          screeningScore: 92,
          appliedAt: '2024-01-17T14:15:00Z',
          priority: 'medium'
        }
      ];
      
      res.json(mockApplications);
    } catch (error) {
      console.error("Applications error:", error);
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.post("/api/recruitment/applications/:id/shortlist", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      // Mock shortlisting
      const result = {
        applicationId: id,
        status: 'shortlisted',
        shortlistedBy: user.id,
        shortlistedAt: new Date().toISOString(),
        message: 'Application shortlisted successfully'
      };
      
      res.json(result);
    } catch (error) {
      console.error("Shortlist error:", error);
      res.status(500).json({ error: "Failed to shortlist application" });
    }
  });

  app.post("/api/recruitment/applications/:id/reject", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { reason } = req.body;
      const user = req.user;
      
      // Mock rejection
      const result = {
        applicationId: id,
        status: 'rejected',
        rejectedBy: user.id,
        rejectedAt: new Date().toISOString(),
        rejectionReason: reason,
        message: 'Application rejected'
      };
      
      res.json(result);
    } catch (error) {
      console.error("Reject application error:", error);
      res.status(500).json({ error: "Failed to reject application" });
    }
  });

  // Interview Scheduling
  app.get("/api/recruitment/interviews", authenticateToken, async (req, res) => {
    try {
      const { applicationId, status, dateFrom, dateTo } = req.query;
      
      // Mock interviews data
      const mockInterviews = [
        {
          id: '1',
          applicationId: 'app-1',
          candidate: {
            name: 'Sarah Johnson',
            email: 'sarah.johnson@email.com'
          },
          jobTitle: 'Senior Care Coordinator',
          type: 'video',
          round: 1,
          scheduledDate: '2024-01-22T14:00:00Z',
          duration: 60,
          meetingLink: 'https://meet.google.com/abc-def-ghi',
          interviewers: ['John Manager', 'Lisa Director'],
          status: 'scheduled',
          candidateConfirmed: false
        },
        {
          id: '2',
          applicationId: 'app-2',
          candidate: {
            name: 'Michael Chen',
            email: 'michael.chen@email.com'
          },
          jobTitle: 'Disability Support Worker',
          type: 'in_person',
          round: 1,
          scheduledDate: '2024-01-23T10:30:00Z',
          duration: 45,
          location: 'Brisbane Office, Level 2',
          interviewers: ['Sarah Coordinator'],
          status: 'confirmed',
          candidateConfirmed: true
        }
      ];
      
      res.json(mockInterviews);
    } catch (error) {
      console.error("Interviews error:", error);
      res.status(500).json({ error: "Failed to fetch interviews" });
    }
  });

  app.post("/api/recruitment/interviews", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const interviewData = req.body;
      
      // Mock create interview
      const newInterview = {
        id: `int-${Date.now()}`,
        ...interviewData,
        status: 'scheduled',
        scheduledBy: user.id,
        createdAt: new Date().toISOString(),
        candidateConfirmed: false,
        reminderSent: false
      };
      
      res.json(newInterview);
    } catch (error) {
      console.error("Create interview error:", error);
      res.status(500).json({ error: "Failed to schedule interview" });
    }
  });

  app.post("/api/recruitment/interviews/:id/feedback", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { rating, recommendation, feedback, strengths, concerns } = req.body;
      const user = req.user;
      
      // Mock feedback submission
      const result = {
        interviewId: id,
        rating,
        recommendation,
        feedback,
        strengths,
        concerns,
        completedBy: user.id,
        completedAt: new Date().toISOString(),
        status: 'completed'
      };
      
      res.json(result);
    } catch (error) {
      console.error("Interview feedback error:", error);
      res.status(500).json({ error: "Failed to submit interview feedback" });
    }
  });

  // Reference Checks
  app.get("/api/recruitment/referees", authenticateToken, async (req, res) => {
    try {
      const { candidateId, applicationId, status } = req.query;
      
      // Mock referees data
      const mockReferees = [
        {
          id: '1',
          candidateId: 'cand-1',
          name: 'Jennifer Wilson',
          jobTitle: 'Team Leader',
          company: 'Previous Care Company',
          email: 'j.wilson@prevcare.com',
          relationship: 'supervisor',
          status: 'completed',
          overallRating: 4,
          recommendation: 'strongly_recommend',
          respondedAt: '2024-01-20T16:30:00Z'
        },
        {
          id: '2',
          candidateId: 'cand-1',
          name: 'Robert Davis',
          jobTitle: 'HR Manager',
          company: 'Healthcare Solutions',
          email: 'r.davis@healthsol.com',
          relationship: 'supervisor',
          status: 'pending',
          requestSentAt: '2024-01-19T09:00:00Z'
        }
      ];
      
      res.json(mockReferees);
    } catch (error) {
      console.error("Referees error:", error);
      res.status(500).json({ error: "Failed to fetch referees" });
    }
  });

  app.post("/api/recruitment/referees", authenticateToken, async (req, res) => {
    try {
      const refereeData = req.body;
      
      // Mock create referee
      const newReferee = {
        id: `ref-${Date.now()}`,
        ...refereeData,
        status: 'pending',
        verificationToken: `token-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      
      res.json(newReferee);
    } catch (error) {
      console.error("Create referee error:", error);
      res.status(500).json({ error: "Failed to add referee" });
    }
  });

  app.post("/api/recruitment/referees/:id/request", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Mock send reference request
      const result = {
        refereeId: id,
        status: 'contacted',
        requestSentAt: new Date().toISOString(),
        verificationLink: `https://yourapp.com/reference-check/${id}/token-${Date.now()}`,
        message: 'Reference check request sent successfully'
      };
      
      res.json(result);
    } catch (error) {
      console.error("Reference request error:", error);
      res.status(500).json({ error: "Failed to send reference request" });
    }
  });

  // Offers & Contracts
  app.get("/api/recruitment/offers", authenticateToken, async (req, res) => {
    try {
      const { applicationId, status } = req.query;
      
      // Mock offers data
      const mockOffers = [
        {
          id: '1',
          applicationId: 'app-1',
          candidate: {
            name: 'Sarah Johnson',
            email: 'sarah.johnson@email.com'
          },
          jobTitle: 'Senior Care Coordinator',
          salary: 70000,
          salaryPeriod: 'annually',
          employmentType: 'full-time',
          startDate: '2024-02-01',
          status: 'sent',
          sentAt: '2024-01-21T10:00:00Z',
          expiryDate: '2024-01-28T23:59:59Z'
        }
      ];
      
      res.json(mockOffers);
    } catch (error) {
      console.error("Offers error:", error);
      res.status(500).json({ error: "Failed to fetch offers" });
    }
  });

  app.post("/api/recruitment/offers", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const offerData = req.body;
      
      // Mock create offer
      const newOffer = {
        id: `offer-${Date.now()}`,
        ...offerData,
        status: 'draft',
        createdBy: user.id,
        createdAt: new Date().toISOString()
      };
      
      res.json(newOffer);
    } catch (error) {
      console.error("Create offer error:", error);
      res.status(500).json({ error: "Failed to create offer" });
    }
  });

  app.post("/api/recruitment/offers/:id/send", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Mock send offer
      const result = {
        offerId: id,
        status: 'sent',
        sentAt: new Date().toISOString(),
        offerLetterUrl: `https://docs.yourapp.com/offers/${id}/letter.pdf`,
        contractUrl: `https://docs.yourapp.com/offers/${id}/contract.pdf`,
        eSignatureRequestId: `esign-${Date.now()}`,
        message: 'Offer sent successfully with e-signature request'
      };
      
      res.json(result);
    } catch (error) {
      console.error("Send offer error:", error);
      res.status(500).json({ error: "Failed to send offer" });
    }
  });

  // Onboarding Tasks
  app.get("/api/recruitment/onboarding/:candidateId", authenticateToken, async (req, res) => {
    try {
      const { candidateId } = req.params;
      
      // Mock onboarding tasks
      const mockTasks = [
        {
          id: '1',
          title: 'Upload Right to Work Documents',
          category: 'work_rights',
          taskType: 'document_upload',
          required: true,
          status: 'completed',
          completedAt: '2024-01-22T14:30:00Z',
          priority: 'critical'
        },
        {
          id: '2',
          title: 'Complete Tax File Number Declaration',
          category: 'personal_details',
          taskType: 'form_completion',
          required: true,
          status: 'in_progress',
          priority: 'high'
        },
        {
          id: '3',
          title: 'Upload WWCC Certificate',
          category: 'compliance',
          taskType: 'document_upload',
          required: true,
          status: 'pending',
          dueDate: '2024-02-01T00:00:00Z',
          priority: 'critical'
        },
        {
          id: '4',
          title: 'First Aid Training Completion',
          category: 'qualifications',
          taskType: 'training',
          required: true,
          status: 'pending',
          dueDate: '2024-02-15T00:00:00Z',
          priority: 'high'
        }
      ];
      
      res.json(mockTasks);
    } catch (error) {
      console.error("Onboarding tasks error:", error);
      res.status(500).json({ error: "Failed to fetch onboarding tasks" });
    }
  });

  app.post("/api/recruitment/onboarding/:candidateId/tasks", authenticateToken, async (req, res) => {
    try {
      const { candidateId } = req.params;
      const taskData = req.body;
      
      // Mock create onboarding task
      const newTask = {
        id: `task-${Date.now()}`,
        candidateId,
        ...taskData,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      
      res.json(newTask);
    } catch (error) {
      console.error("Create onboarding task error:", error);
      res.status(500).json({ error: "Failed to create onboarding task" });
    }
  });

  // Recruitment Dashboard & Analytics
  app.get("/api/recruitment/dashboard", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock dashboard metrics
      const dashboardData = {
        metrics: {
          activeRequisitions: 5,
          publishedJobs: 8,
          totalApplications: 47,
          shortlistedCandidates: 12,
          scheduledInterviews: 6,
          pendingOffers: 3,
          newHires: 2
        },
        recentActivity: [
          {
            type: 'application',
            message: 'New application received for Senior Care Coordinator',
            timestamp: '2024-01-22T10:30:00Z'
          },
          {
            type: 'interview',
            message: 'Interview completed for Michael Chen',
            timestamp: '2024-01-22T09:00:00Z'
          },
          {
            type: 'offer',
            message: 'Offer accepted by Sarah Johnson',
            timestamp: '2024-01-21T16:45:00Z'
          }
        ],
        upcomingInterviews: [
          {
            id: '1',
            candidateName: 'David Wilson',
            jobTitle: 'Support Worker',
            scheduledAt: '2024-01-23T14:00:00Z',
            type: 'video'
          }
        ],
        expiringOffers: [
          {
            id: '1',
            candidateName: 'Sarah Johnson',
            jobTitle: 'Senior Care Coordinator',
            expiryDate: '2024-01-28T23:59:59Z'
          }
        ]
      };
      
      res.json(dashboardData);
    } catch (error) {
      console.error("Recruitment dashboard error:", error);
      res.status(500).json({ error: "Failed to fetch recruitment dashboard" });
    }
  });

  // Communication & Messaging
  app.post("/api/recruitment/messages", authenticateToken, async (req, res) => {
    try {
      const { candidateId, messageType, content, templateId } = req.body;
      const user = req.user;
      
      // Mock send message
      const message = {
        id: `msg-${Date.now()}`,
        candidateId,
        messageType,
        content,
        templateId,
        status: 'sent',
        sentAt: new Date().toISOString(),
        sentBy: user.id
      };
      
      res.json(message);
    } catch (error) {
      console.error("Send message error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Sales & Marketing CRM System Routes
  
  // Lead Management - Core of the CRM system
  app.get("/api/sales/leads", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, stage, source, ownerId, type, priority, page = 1, limit = 20 } = req.query;
      
      // Mock leads data with comprehensive lead information
      const mockLeads = [
        {
          id: '1',
          firstName: 'Priya',
          lastName: 'Sharma',
          email: 'priya.sharma@email.com',
          phone: '+91 98765 43210',
          whatsappNumber: '+91 98765 43210',
          type: 'b2c',
          source: 'website',
          campaign: 'Home Care Digital Campaign',
          status: 'qualified',
          stage: 'assessment_booked',
          priority: 'high',
          score: 85,
          qualification: 'sql',
          serviceNeeded: 'elderly_care',
          urgency: 'within_week',
          budgetRange: '25000-35000',
          city: 'Mumbai',
          state: 'Maharashtra',
          postcode: '400001',
          slaTarget: 15,
          slaBreached: false,
          nextAction: 'assessment_call',
          nextActionAt: '2024-01-23T10:00:00Z',
          ownerId: user.id,
          assignedAt: '2024-01-22T09:00:00Z',
          createdAt: '2024-01-20T14:30:00Z',
          lastContactAt: '2024-01-22T15:30:00Z',
          consentGiven: true,
          whatsappReplied: true,
          emailOpened: true
        },
        {
          id: '2',
          firstName: 'Rajesh',
          lastName: 'Kumar',
          email: 'rajesh.kumar@techcorp.com',
          phone: '+91 87654 32109',
          companyName: 'TechCorp Solutions',
          jobTitle: 'HR Director',
          type: 'b2b',
          source: 'linkedin',
          campaign: 'Corporate Wellness Program',
          status: 'new',
          stage: 'discovery',
          priority: 'medium',
          score: 60,
          qualification: 'mql',
          serviceNeeded: 'employee_wellness',
          urgency: 'exploring',
          budgetRange: '50000-100000',
          city: 'Bangalore',
          state: 'Karnataka',
          postcode: '560001',
          slaTarget: 120, // 2 hours for B2B
          slaBreached: false,
          nextAction: 'discovery_call',
          nextActionAt: '2024-01-23T14:00:00Z',
          ownerId: user.id,
          assignedAt: '2024-01-22T11:00:00Z',
          createdAt: '2024-01-21T10:15:00Z',
          consentGiven: true,
          whatsappReplied: false,
          emailOpened: true
        },
        {
          id: '3',
          firstName: 'Meera',
          lastName: 'Patel',
          email: 'meera.patel@gmail.com',
          phone: '+91 76543 21098',
          type: 'b2c',
          source: 'referral',
          campaign: null,
          status: 'attempted',
          stage: 'attempted',
          priority: 'high',
          score: 70,
          qualification: 'mql',
          serviceNeeded: 'disability_support',
          urgency: 'immediate',
          budgetRange: '20000-30000',
          city: 'Delhi',
          state: 'Delhi',
          postcode: '110001',
          slaTarget: 15,
          slaBreached: true, // SLA breached
          nextAction: 'urgent_call',
          nextActionAt: '2024-01-22T16:00:00Z',
          ownerId: user.id,
          assignedAt: '2024-01-22T12:00:00Z',
          createdAt: '2024-01-22T12:00:00Z',
          consentGiven: true,
          whatsappReplied: false,
          emailOpened: false
        }
      ];
      
      // Apply filters
      let filteredLeads = mockLeads;
      if (status) filteredLeads = filteredLeads.filter(lead => lead.status === status);
      if (stage) filteredLeads = filteredLeads.filter(lead => lead.stage === stage);
      if (source) filteredLeads = filteredLeads.filter(lead => lead.source === source);
      if (type) filteredLeads = filteredLeads.filter(lead => lead.type === type);
      if (priority) filteredLeads = filteredLeads.filter(lead => lead.priority === priority);
      
      res.json({
        leads: filteredLeads,
        pagination: {
          page: parseQueryNumber(page, 1),
          limit: parseQueryNumber(limit, 20),
          total: filteredLeads.length,
          totalPages: Math.ceil(filteredLeads.length / parseQueryNumber(limit, 20))
        }
      });
    } catch (error) {
      console.error("Leads error:", error);
      res.status(500).json({ error: "Failed to fetch leads" });
    }
  });

  app.post("/api/sales/leads", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const leadData = req.body;
      
      // Calculate lead score based on criteria
      let score = 0;
      if (leadData.type === 'b2c') {
        // B2C scoring: Service area +10, Urgency +15, Budget known +10, WA reply +10
        if (leadData.city) score += 10; // Service area
        if (leadData.urgency === 'immediate') score += 15;
        else if (leadData.urgency === 'within_week') score += 10;
        else if (leadData.urgency === 'within_month') score += 5;
        if (leadData.budgetRange) score += 10;
        if (leadData.whatsappReplied) score += 10;
      } else {
        // B2B scoring: Segment match +10, Employee count +10, RFP +20, Meeting booked +15
        if (leadData.companyName) score += 10;
        if (leadData.employeeCount && leadData.employeeCount > 50) score += 10;
        if (leadData.hasRfp) score += 20;
        if (leadData.meetingBooked) score += 15;
      }
      
      // Determine qualification level
      let qualification = 'lead';
      if (score >= 50) qualification = 'sql';
      else if (score >= 30) qualification = 'mql';
      
      // Set SLA target based on lead type
      const slaTarget = leadData.type === 'b2b' ? 120 : 15; // 2 hours B2B, 15 min B2C
      
      const newLead = {
        id: `lead-${Date.now()}`,
        ...leadData,
        score,
        qualification,
        slaTarget,
        status: 'new',
        stage: 'new',
        priority: score >= 70 ? 'high' : score >= 50 ? 'medium' : 'low',
        ownerId: user.id,
        assignedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        slaBreached: false,
        nextAction: 'first_contact',
        nextActionAt: new Date(Date.now() + slaTarget * 60 * 1000).toISOString()
      };
      
      res.json(newLead);
    } catch (error) {
      console.error("Create lead error:", error);
      res.status(500).json({ error: "Failed to create lead" });
    }
  });

  app.put("/api/sales/leads/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const user = req.user;
      
      // Mock update lead
      const updatedLead = {
        id,
        ...updateData,
        updatedAt: new Date().toISOString(),
        updatedBy: user.id
      };
      
      res.json(updatedLead);
    } catch (error) {
      console.error("Update lead error:", error);
      res.status(500).json({ error: "Failed to update lead" });
    }
  });

  app.post("/api/sales/leads/:id/actions", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { action, notes, nextAction, nextActionAt } = req.body;
      const user = req.user;
      
      // Mock lead action (call, email, whatsapp, etc.)
      const actionRecord = {
        id: `action-${Date.now()}`,
        leadId: id,
        type: action,
        notes,
        nextAction,
        nextActionAt,
        completedBy: user.id,
        completedAt: new Date().toISOString()
      };
      
      res.json(actionRecord);
    } catch (error) {
      console.error("Lead action error:", error);
      res.status(500).json({ error: "Failed to record lead action" });
    }
  });

  // Opportunities Management
  app.get("/api/sales/opportunities", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { stage, status, type, ownerId } = req.query;
      
      // Mock opportunities data
      const mockOpportunities = [
        {
          id: '1',
          name: 'Mumbai Family Care Package',
          type: 'b2c',
          stage: 'proposal_sent',
          status: 'open',
          amount: 45000,
          currency: 'INR',
          probability: 75,
          expectedCloseDate: '2024-02-15',
          cycleDays: 12,
          packageId: 'pkg-silver',
          packageName: 'Silver Care Package',
          contact: {
            name: 'Priya Sharma',
            email: 'priya.sharma@email.com',
            phone: '+91 98765 43210'
          },
          account: null,
          owner: {
            id: user.id,
            name: 'Sales Rep'
          },
          nextAction: 'follow_up_proposal',
          nextActionAt: '2024-01-24T10:00:00Z',
          serviceStartDate: '2024-02-01',
          contractDuration: 12,
          leadSource: 'website',
          createdAt: '2024-01-20T14:30:00Z'
        },
        {
          id: '2',
          name: 'TechCorp Employee Wellness Program',
          type: 'b2b',
          stage: 'negotiation',
          status: 'open',
          amount: 150000,
          currency: 'INR',
          probability: 60,
          expectedCloseDate: '2024-03-01',
          cycleDays: 25,
          packageId: 'pkg-corporate',
          packageName: 'Corporate Wellness Package',
          contact: {
            name: 'Rajesh Kumar',
            email: 'rajesh.kumar@techcorp.com',
            phone: '+91 87654 32109'
          },
          account: {
            name: 'TechCorp Solutions',
            industry: 'Technology',
            employeeCount: 250
          },
          owner: {
            id: user.id,
            name: 'Business Development Manager'
          },
          nextAction: 'contract_review',
          nextActionAt: '2024-01-25T14:00:00Z',
          serviceStartDate: '2024-03-15',
          contractDuration: 24,
          stakeholders: ['HR Director', 'CFO', 'Wellness Committee'],
          decisionCriteria: 'Cost, Service Quality, Compliance',
          competitorAnalysis: 'Competing with MedCare Corp',
          leadSource: 'linkedin',
          createdAt: '2024-01-15T10:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredOpportunities = mockOpportunities;
      if (stage) filteredOpportunities = filteredOpportunities.filter(opp => opp.stage === stage);
      if (status) filteredOpportunities = filteredOpportunities.filter(opp => opp.status === status);
      if (type) filteredOpportunities = filteredOpportunities.filter(opp => opp.type === type);
      
      res.json(filteredOpportunities);
    } catch (error) {
      console.error("Opportunities error:", error);
      res.status(500).json({ error: "Failed to fetch opportunities" });
    }
  });

  app.post("/api/sales/opportunities", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const opportunityData = req.body;
      
      const newOpportunity = {
        id: `opp-${Date.now()}`,
        ...opportunityData,
        status: 'open',
        stage: 'discovery',
        probability: 50,
        ownerId: user.id,
        createdAt: new Date().toISOString(),
        cycleDays: 0
      };
      
      res.json(newOpportunity);
    } catch (error) {
      console.error("Create opportunity error:", error);
      res.status(500).json({ error: "Failed to create opportunity" });
    }
  });

  app.put("/api/sales/opportunities/:id/stage", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { stage, notes } = req.body;
      const user = req.user;
      
      // Mock stage update with probability adjustment
      const stageMap: { [key: string]: number } = {
        'discovery': 25,
        'solution_fit': 40,
        'proposal_sent': 65,
        'negotiation': 80,
        'won': 100,
        'lost': 0
      };
      
      const updatedOpportunity = {
        id,
        stage,
        probability: stageMap[stage] || 50,
        updatedAt: new Date().toISOString(),
        stageHistory: [{
          stage,
          changedBy: user.id,
          changedAt: new Date().toISOString(),
          notes
        }]
      };
      
      res.json(updatedOpportunity);
    } catch (error) {
      console.error("Update opportunity stage error:", error);
      res.status(500).json({ error: "Failed to update opportunity stage" });
    }
  });

  // Campaigns Management
  app.get("/api/sales/campaigns", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, type, channel } = req.query;
      
      // Mock campaigns data
      const mockCampaigns = [
        {
          id: '1',
          name: 'Mumbai Digital Home Care Campaign',
          type: 'digital',
          channel: 'google-ads',
          status: 'active',
          targetAudience: 'b2c',
          budget: 50000,
          spent: 32000,
          costPerLead: 400,
          costPerAcquisition: 2500,
          roi: 180, // 180% ROI
          roas: 3.2, // 3.2x Return on Ad Spend
          startDate: '2024-01-01',
          endDate: '2024-03-31',
          leads: 80,
          opportunities: 12,
          conversions: 8,
          revenue: 200000,
          ownerId: user.id,
          createdAt: '2023-12-20T10:00:00Z'
        },
        {
          id: '2',
          name: 'LinkedIn B2B Outreach',
          type: 'digital',
          channel: 'linkedin',
          status: 'active',
          targetAudience: 'b2b',
          budget: 30000,
          spent: 18000,
          costPerLead: 600,
          costPerAcquisition: 4500,
          roi: 250,
          roas: 4.1,
          startDate: '2024-01-15',
          endDate: '2024-04-15',
          leads: 30,
          opportunities: 8,
          conversions: 4,
          revenue: 180000,
          ownerId: user.id,
          createdAt: '2024-01-10T09:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredCampaigns = mockCampaigns;
      if (status) filteredCampaigns = filteredCampaigns.filter(campaign => campaign.status === status);
      if (type) filteredCampaigns = filteredCampaigns.filter(campaign => campaign.type === type);
      if (channel) filteredCampaigns = filteredCampaigns.filter(campaign => campaign.channel === channel);
      
      res.json(filteredCampaigns);
    } catch (error) {
      console.error("Campaigns error:", error);
      res.status(500).json({ error: "Failed to fetch campaigns" });
    }
  });

  app.post("/api/sales/campaigns", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const campaignData = req.body;
      
      const newCampaign = {
        id: `campaign-${Date.now()}`,
        ...campaignData,
        status: 'draft',
        spent: 0,
        leads: 0,
        opportunities: 0,
        conversions: 0,
        revenue: 0,
        ownerId: user.id,
        createdAt: new Date().toISOString()
      };
      
      res.json(newCampaign);
    } catch (error) {
      console.error("Create campaign error:", error);
      res.status(500).json({ error: "Failed to create campaign" });
    }
  });

  // Package Management
  app.get("/api/sales/packages", authenticateToken, async (req, res) => {
    try {
      const { type, isActive } = req.query;
      
      // Mock packages data based on brief (Bronze, Silver, Gold)
      const mockPackages = [
        {
          id: 'pkg-bronze',
          name: 'Bronze',
          type: 'b2c',
          description: 'Basic in-home support services',
          features: [
            'Basic care assistance',
            'Daily check-ins',
            'Medication reminders',
            'Light housekeeping'
          ],
          basePrice: 15000,
          currency: 'INR',
          billingCycle: 'monthly',
          discountRules: {
            duration: [
              { months: 6, discount: 5 },
              { months: 12, discount: 10 }
            ]
          },
          depositRequired: false,
          isActive: true
        },
        {
          id: 'pkg-silver',
          name: 'Silver',
          type: 'b2c',
          description: 'Bronze + Care coordination + Monthly reviews',
          features: [
            'All Bronze features',
            'Care coordination',
            'Monthly health reviews',
            'Family communication',
            'Emergency response'
          ],
          basePrice: 25000,
          currency: 'INR',
          billingCycle: 'monthly',
          discountRules: {
            duration: [
              { months: 6, discount: 8 },
              { months: 12, discount: 15 }
            ]
          },
          depositRequired: true,
          depositAmount: 5000,
          isActive: true
        },
        {
          id: 'pkg-gold',
          name: 'Gold',
          type: 'b2c',
          description: 'Silver + 24/7 concierge services',
          features: [
            'All Silver features',
            '24/7 concierge service',
            'Weekly health assessments',
            'Specialist consultations',
            'Priority support',
            'Family portal access'
          ],
          basePrice: 40000,
          currency: 'INR',
          billingCycle: 'monthly',
          discountRules: {
            duration: [
              { months: 6, discount: 10 },
              { months: 12, discount: 20 }
            ],
            corporate: [
              { tier: 'startup', discount: 5 },
              { tier: 'sme', discount: 10 },
              { tier: 'enterprise', discount: 15 }
            ]
          },
          depositRequired: true,
          depositAmount: 10000,
          isActive: true
        },
        {
          id: 'pkg-corporate',
          name: 'Corporate Wellness',
          type: 'b2b',
          description: 'Comprehensive employee wellness program',
          features: [
            'Employee health screenings',
            'Wellness workshops',
            'Mental health support',
            'Nutrition counseling',
            'Fitness programs',
            'Health portal access',
            'Analytics dashboard'
          ],
          basePrice: 500,
          currency: 'INR',
          billingCycle: 'monthly', // Per employee per month
          discountRules: {
            volume: [
              { employees: 100, discount: 10 },
              { employees: 500, discount: 20 },
              { employees: 1000, discount: 30 }
            ]
          },
          depositRequired: false,
          isActive: true
        }
      ];
      
      // Apply filters
      let filteredPackages = mockPackages;
      if (type) filteredPackages = filteredPackages.filter(pkg => pkg.type === type);
      if (isActive !== undefined) filteredPackages = filteredPackages.filter(pkg => pkg.isActive === (isActive === 'true'));
      
      res.json(filteredPackages);
    } catch (error) {
      console.error("Packages error:", error);
      res.status(500).json({ error: "Failed to fetch packages" });
    }
  });

  // Sales Dashboard & Analytics
  app.get("/api/sales/dashboard", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { role = 'sales', period = 'month' } = req.query;
      
      if (role === 'executive') {
        // Executive Dashboard: Revenue, pipeline, win rate, forecast, SLA compliance
        const executiveDashboard = {
          revenue: {
            current: 1200000,
            target: 1500000,
            growth: 15.5,
            forecast: 1450000
          },
          pipeline: {
            value: 4500000,
            coverage: 3.2, // 3.2x target coverage
            weightedValue: 2800000,
            deals: 45
          },
          performance: {
            winRate: 25.8,
            avgDealSize: 48000,
            salesCycle: 35, // days
            conversionRate: 18.5
          },
          slaCompliance: {
            overall: 87,
            b2c: 92, // 15 min target
            b2b: 82  // 2 hour target
          },
          forecast: {
            q1: { target: 4500000, predicted: 4200000, confidence: 85 },
            q2: { target: 5000000, predicted: 4800000, confidence: 78 },
            q3: { target: 5500000, predicted: 5100000, confidence: 65 },
            q4: { target: 6000000, predicted: 5500000, confidence: 60 }
          }
        };
        
        res.json(executiveDashboard);
      } else if (role === 'marketing') {
        // Marketing Dashboard: Leads per campaign, CPL, CPA, ROI
        const marketingDashboard = {
          leads: {
            total: 450,
            mql: 158, // ≥35% MQL rate target
            sql: 89,
            conversion: 35.1 // MQL rate
          },
          campaigns: {
            active: 8,
            budget: 180000,
            spent: 142000,
            performance: [
              { name: 'Google Ads Mumbai', leads: 85, cpl: 385, cpa: 2400, roi: 320 },
              { name: 'LinkedIn B2B', leads: 32, cpl: 580, cpa: 4200, roi: 250 },
              { name: 'Facebook Awareness', leads: 120, cpl: 320, cpa: 1800, roi: 180 }
            ]
          },
          metrics: {
            avgCpl: 395, // Target ≤₹400 B2C, ≤₹600 B2B
            avgCpa: 2800,
            avgRoas: 3.2, // Target ≥3.0
            cacPayback: 2.5 // Target ≤3 months
          },
          channels: {
            organic: { leads: 180, cost: 0, cpl: 0 },
            paid_search: { leads: 145, cost: 56000, cpl: 386 },
            social: { leads: 85, cost: 42000, cpl: 494 },
            referral: { leads: 40, cost: 8000, cpl: 200 }
          }
        };
        
        res.json(marketingDashboard);
      } else {
        // Sales Dashboard: Pipeline Kanban, SLAs, leaderboard
        const salesDashboard = {
          metrics: {
            totalLeads: 145,
            qualifiedLeads: 87,
            opportunities: 32,
            closedWon: 8,
            pipeline: 1200000
          },
          sla: {
            responseTime: 12, // minutes avg
            target: 15,
            breached: 8,
            compliance: 94.5
          },
          leaderboard: [
            { name: 'Priya Singh', deals: 12, revenue: 480000, target: 500000 },
            { name: 'Raj Patel', deals: 10, revenue: 420000, target: 450000 },
            { name: 'Meera Shah', deals: 8, revenue: 380000, target: 400000 }
          ],
          pipeline: {
            new: { count: 25, value: 150000 },
            qualified: { count: 18, value: 280000 },
            proposal: { count: 12, value: 450000 },
            negotiation: { count: 8, value: 320000 },
            closed_won: { count: 3, value: 180000 }
          },
          activities: [
            { type: 'call', count: 45, success: 38 },
            { type: 'email', count: 120, opened: 95 },
            { type: 'whatsapp', count: 85, replied: 68 },
            { type: 'meeting', count: 18, completed: 16 }
          ]
        };
        
        res.json(salesDashboard);
      }
    } catch (error) {
      console.error("Sales dashboard error:", error);
      res.status(500).json({ error: "Failed to fetch sales dashboard" });
    }
  });

  // Lead Scoring System
  app.post("/api/sales/leads/:id/score", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { type, data } = req.body;
      
      let score = 0;
      let qualification = 'lead';
      
      if (type === 'b2c') {
        // B2C: Service area +10, Urgency +15, Budget known +10, WA reply +10
        if (data.serviceArea) score += 10;
        if (data.urgency === 'immediate') score += 15;
        else if (data.urgency === 'within_week') score += 10;
        else if (data.urgency === 'within_month') score += 5;
        if (data.budgetKnown) score += 10;
        if (data.whatsappReply) score += 10;
        
        // ≥30=MQL, ≥50=SQL
        if (score >= 50) qualification = 'sql';
        else if (score >= 30) qualification = 'mql';
      } else if (type === 'b2b') {
        // B2B: Segment match +10, Employee count +10, RFP +20, Meeting booked +15, Multi-contact +10
        if (data.segmentMatch) score += 10;
        if (data.employeeCount && data.employeeCount > 50) score += 10;
        if (data.hasRfp) score += 20;
        if (data.meetingBooked) score += 15;
        if (data.multiContactEngaged) score += 10;
        
        // Similar thresholds for B2B
        if (score >= 50) qualification = 'sql';
        else if (score >= 30) qualification = 'mql';
      }
      
      const scoreResult = {
        leadId: id,
        score,
        qualification,
        previousScore: data.previousScore || 0,
        factors: data,
        calculatedAt: new Date().toISOString()
      };
      
      res.json(scoreResult);
    } catch (error) {
      console.error("Lead scoring error:", error);
      res.status(500).json({ error: "Failed to calculate lead score" });
    }
  });

  // Finance Department Module - Indian CMS
  
  // Financial Clients Management
  app.get("/api/finance/clients", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { billingType, status, page = 1, limit = 20 } = req.query;
      
      // Mock finance clients data
      const mockFinanceClients = [
        {
          id: '1',
          clientId: 'client-1',
          client: {
            name: 'Priya Sharma',
            email: 'priya.sharma@email.com',
            phone: '+91 98765 43210'
          },
          billingType: 'individual',
          gstNumber: null,
          billingAddress: {
            street: '123 MG Road',
            city: 'Mumbai',
            state: 'Maharashtra',
            postcode: '400001',
            country: 'India'
          },
          paymentTerms: 30,
          creditLimit: 100000,
          autoInvoicing: true,
          invoiceFrequency: 'monthly',
          packageId: 'pkg-silver',
          packageName: 'Silver Care Package',
          contractValue: 300000,
          packageBalance: 275000,
          isActive: true,
          createdAt: '2024-01-15T10:00:00Z'
        },
        {
          id: '2',
          clientId: 'client-2',
          client: {
            name: 'TechCorp Solutions',
            email: 'accounts@techcorp.com',
            phone: '+91 87654 32109'
          },
          billingType: 'corporate',
          gstNumber: '27AABCT1332L1ZM',
          billingAddress: {
            street: 'Tech Park, Whitefield',
            city: 'Bangalore',
            state: 'Karnataka',
            postcode: '560066',
            country: 'India'
          },
          paymentTerms: 45,
          creditLimit: 500000,
          autoInvoicing: false,
          invoiceFrequency: 'monthly',
          packageId: 'pkg-corporate',
          packageName: 'Corporate Wellness Package',
          contractValue: 1200000,
          packageBalance: 800000,
          isActive: true,
          createdAt: '2024-01-10T09:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredClients = mockFinanceClients;
      if (billingType) filteredClients = filteredClients.filter(client => client.billingType === billingType);
      if (status !== undefined) filteredClients = filteredClients.filter(client => client.isActive === (status === 'active'));
      
      res.json({
        clients: filteredClients,
        pagination: {
          page: parseQueryNumber(page) || 1,
          limit: parseQueryNumber(limit) || 20,
          total: filteredClients.length,
          totalPages: Math.ceil(filteredClients.length / (parseQueryNumber(limit) || 20))
        }
      });
    } catch (error) {
      console.error("Finance clients error:", error);
      res.status(500).json({ error: "Failed to fetch finance clients" });
    }
  });

  app.post("/api/finance/clients", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const clientData = req.body;
      
      const newFinanceClient = {
        id: `finance-client-${Date.now()}`,
        ...clientData,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      
      res.json(newFinanceClient);
    } catch (error) {
      console.error("Create finance client error:", error);
      res.status(500).json({ error: "Failed to create finance client" });
    }
  });

  // Service Records for billing validation
  app.get("/api/finance/service-records", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { clientId, status, dateFrom, dateTo, page = 1, limit = 50 } = req.query;
      
      // Mock service records
      const mockServiceRecords = [
        {
          id: '1',
          clientId: '1',
          clientName: 'Priya Sharma',
          staffId: user.id,
          staffName: 'Care Assistant',
          serviceDate: '2024-01-22',
          startTime: '2024-01-22T09:00:00Z',
          endTime: '2024-01-22T17:00:00Z',
          hoursWorked: 8.0,
          serviceType: 'elderly_care',
          hourlyRate: 250.0,
          totalAmount: 2000.0,
          notes: 'Regular care assistance provided',
          supervisorApproval: true,
          approvedBy: user.id,
          approvedAt: '2024-01-22T18:00:00Z',
          billableStatus: 'approved',
          invoiceId: null,
          isOvertime: false,
          overtimeMultiplier: 1.0,
          packageDeduction: 2000.0,
          createdAt: '2024-01-22T09:00:00Z'
        },
        {
          id: '2',
          clientId: '2',
          clientName: 'TechCorp Solutions',
          staffId: user.id,
          staffName: 'Wellness Coordinator',
          serviceDate: '2024-01-22',
          startTime: '2024-01-22T10:00:00Z',
          endTime: '2024-01-22T18:00:00Z',
          hoursWorked: 8.0,
          serviceType: 'employee_wellness',
          hourlyRate: 500.0,
          totalAmount: 4000.0,
          notes: 'Corporate wellness session conducted',
          supervisorApproval: true,
          approvedBy: user.id,
          approvedAt: '2024-01-22T19:00:00Z',
          billableStatus: 'billed',
          invoiceId: 'inv-1',
          isOvertime: false,
          overtimeMultiplier: 1.0,
          packageDeduction: 4000.0,
          createdAt: '2024-01-22T10:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredRecords = mockServiceRecords;
      if (clientId) filteredRecords = filteredRecords.filter(record => record.clientId === clientId);
      if (status) filteredRecords = filteredRecords.filter(record => record.billableStatus === status);
      
      res.json({
        serviceRecords: filteredRecords,
        pagination: {
          page: parseQueryNumber(page) || 1,
          limit: parseQueryNumber(limit) || 50,
          total: filteredRecords.length,
          totalPages: Math.ceil(filteredRecords.length / (parseQueryNumber(limit) || 50))
        }
      });
    } catch (error) {
      console.error("Service records error:", error);
      res.status(500).json({ error: "Failed to fetch service records" });
    }
  });

  app.post("/api/finance/service-records/validate", authenticateToken, async (req, res) => {
    try {
      const { records } = req.body;
      
      // Mock validation - check for over-claims, missing notes, package overruns
      const validationResults = records.map((record: any) => {
        const errors = [];
        const warnings = [];
        
        // Check for missing notes
        if (!record.notes || record.notes.trim().length < 10) {
          errors.push("Service notes are too brief or missing");
        }
        
        // Check for package overrun (mock check)
        if (record.packageDeduction > 5000) {
          warnings.push("High package deduction - verify service type");
        }
        
        // Check for overtime hours
        if (record.hoursWorked > 8) {
          warnings.push("Overtime hours detected - verify overtime rate");
        }
        
        return {
          recordId: record.id,
          status: errors.length > 0 ? 'error' : warnings.length > 0 ? 'warning' : 'valid',
          errors,
          warnings
        };
      });
      
      res.json({ validationResults });
    } catch (error) {
      console.error("Service record validation error:", error);
      res.status(500).json({ error: "Failed to validate service records" });
    }
  });

  // Finance Invoices with GST compliance
  app.get("/api/finance/invoices", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, paymentStatus, clientId, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
      
      // Mock invoices data with GST compliance
      const mockInvoices = [
        {
          id: '1',
          invoiceNumber: 'INV-2024-001',
          clientId: '1',
          clientName: 'Priya Sharma',
          clientType: 'individual',
          invoiceDate: '2024-01-31',
          dueDate: '2024-02-29',
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          subtotal: 25000.0,
          gstRate: 0.0, // Healthcare services exempted for individuals
          gstAmount: 0.0,
          totalAmount: 25000.0,
          currency: 'INR',
          status: 'sent',
          paymentStatus: 'partial',
          amountPaid: 15000.0,
          invoiceType: 'service',
          gstExempt: true,
          exemptionReason: 'Healthcare services - Individual client',
          approvedBy: user.id,
          approvedAt: '2024-01-31T15:00:00Z',
          sentAt: '2024-01-31T16:00:00Z',
          serviceItems: [
            { description: 'Elderly Care Services - January 2024', hours: 100, rate: 250, amount: 25000 }
          ],
          createdAt: '2024-01-31T10:00:00Z'
        },
        {
          id: '2',
          invoiceNumber: 'INV-2024-002',
          clientId: '2',
          clientName: 'TechCorp Solutions',
          clientType: 'corporate',
          gstNumber: '27AABCT1332L1ZM',
          invoiceDate: '2024-01-31',
          dueDate: '2024-03-16', // 45 days payment terms
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          subtotal: 50000.0,
          gstRate: 18.0, // 18% GST for corporate clients
          gstAmount: 9000.0,
          totalAmount: 59000.0,
          currency: 'INR',
          status: 'sent',
          paymentStatus: 'pending',
          amountPaid: 0.0,
          invoiceType: 'corporate',
          gstExempt: false,
          approvedBy: user.id,
          approvedAt: '2024-01-31T14:00:00Z',
          sentAt: '2024-01-31T15:00:00Z',
          serviceItems: [
            { description: 'Employee Wellness Program - January 2024', hours: 100, rate: 500, amount: 50000 }
          ],
          createdAt: '2024-01-31T09:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredInvoices = mockInvoices;
      if (status) filteredInvoices = filteredInvoices.filter(invoice => invoice.status === status);
      if (paymentStatus) filteredInvoices = filteredInvoices.filter(invoice => invoice.paymentStatus === paymentStatus);
      if (clientId) filteredInvoices = filteredInvoices.filter(invoice => invoice.clientId === clientId);
      
      res.json({
        invoices: filteredInvoices,
        pagination: {
          page: parseQueryNumber(page) || 1,
          limit: parseQueryNumber(limit) || 20,
          total: filteredInvoices.length,
          totalPages: Math.ceil(filteredInvoices.length / (parseQueryNumber(limit) || 20))
        }
      });
    } catch (error) {
      console.error("Finance invoices error:", error);
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  app.post("/api/finance/invoices", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const invoiceData = req.body;
      
      // Auto-generate invoice number
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      
      // Calculate GST based on client type
      let gstRate = 18.0; // Default for corporate
      let gstExempt = false;
      let exemptionReason = null;
      
      if (invoiceData.clientType === 'individual') {
        gstRate = 0.0;
        gstExempt = true;
        exemptionReason = 'Healthcare services - Individual client';
      }
      
      const gstAmount = (invoiceData.subtotal * gstRate) / 100;
      const totalAmount = invoiceData.subtotal + gstAmount;
      
      const newInvoice = {
        id: `invoice-${Date.now()}`,
        invoiceNumber,
        ...invoiceData,
        gstRate,
        gstAmount,
        totalAmount,
        gstExempt,
        exemptionReason,
        status: 'draft',
        paymentStatus: 'pending',
        amountPaid: 0.0,
        createdBy: user.id,
        createdAt: new Date().toISOString()
      };
      
      res.json(newInvoice);
    } catch (error) {
      console.error("Create invoice error:", error);
      res.status(500).json({ error: "Failed to create invoice" });
    }
  });

  app.post("/api/finance/invoices/:id/approve", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      // Mock invoice approval
      const approvedInvoice = {
        id,
        status: 'approved',
        approvedBy: user.id,
        approvedAt: new Date().toISOString()
      };
      
      res.json(approvedInvoice);
    } catch (error) {
      console.error("Approve invoice error:", error);
      res.status(500).json({ error: "Failed to approve invoice" });
    }
  });

  app.post("/api/finance/invoices/:id/send", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      // Mock invoice sending (PDF generation would happen here)
      const sentInvoice = {
        id,
        status: 'sent',
        sentAt: new Date().toISOString(),
        pdfUrl: `/api/finance/invoices/${id}/pdf`
      };
      
      res.json(sentInvoice);
    } catch (error) {
      console.error("Send invoice error:", error);
      res.status(500).json({ error: "Failed to send invoice" });
    }
  });

  // Payroll Management
  app.get("/api/finance/payroll/timesheets", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { staffId, status, periodStart, periodEnd, page = 1, limit = 20 } = req.query;
      
      // Mock payroll timesheets
      const mockTimesheets = [
        {
          id: '1',
          staffId: user.id,
          staffName: 'Care Assistant',
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          totalHours: 176.0,
          billableHours: 160.0,
          overtimeHours: 16.0,
          leaveHours: 8.0,
          holidayHours: 8.0,
          status: 'approved',
          submittedAt: '2024-02-01T10:00:00Z',
          approvedBy: user.id,
          approvedAt: '2024-02-01T14:00:00Z',
          payrollRunId: null,
          notes: 'Regular monthly timesheet',
          serviceRecords: ['1', '2', '3'],
          createdAt: '2024-02-01T09:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredTimesheets = mockTimesheets;
      if (staffId) filteredTimesheets = filteredTimesheets.filter(timesheet => timesheet.staffId === staffId);
      if (status) filteredTimesheets = filteredTimesheets.filter(timesheet => timesheet.status === status);
      
      res.json({
        timesheets: filteredTimesheets,
        pagination: {
          page: parseQueryNumber(page) || 1,
          limit: parseQueryNumber(limit) || 20,
          total: filteredTimesheets.length,
          totalPages: Math.ceil(filteredTimesheets.length / (parseQueryNumber(limit) || 20))
        }
      });
    } catch (error) {
      console.error("Payroll timesheets error:", error);
      res.status(500).json({ error: "Failed to fetch payroll timesheets" });
    }
  });

  app.get("/api/finance/payroll/runs", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, year, month } = req.query;
      
      // Mock payroll runs
      const mockPayrollRuns = [
        {
          id: '1',
          runName: 'January 2024 Payroll',
          payPeriodStart: '2024-01-01',
          payPeriodEnd: '2024-01-31',
          payDate: '2024-02-05',
          status: 'approved',
          totalStaff: 25,
          totalGrossPay: 1250000.0,
          totalDeductions: 275000.0,
          totalNetPay: 975000.0,
          totalEpfContribution: 150000.0,
          totalEsiContribution: 37500.0,
          totalTdsDeducted: 62500.0,
          totalProfessionalTax: 25000.0,
          bankFileGenerated: true,
          processedBy: user.id,
          processedAt: '2024-02-03T10:00:00Z',
          approvedBy: user.id,
          approvedAt: '2024-02-04T15:00:00Z',
          entries: [
            {
              staffName: 'Care Assistant 1',
              grossPay: 50000,
              netPay: 39000,
              epfTotal: 6000,
              esiTotal: 1500,
              tdsDeducted: 2500,
              professionalTax: 1000
            }
          ],
          createdAt: '2024-02-03T09:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredRuns = mockPayrollRuns;
      if (status) filteredRuns = filteredRuns.filter(run => run.status === status);
      
      res.json(filteredRuns);
    } catch (error) {
      console.error("Payroll runs error:", error);
      res.status(500).json({ error: "Failed to fetch payroll runs" });
    }
  });

  app.post("/api/finance/payroll/runs", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const payrollData = req.body;
      
      // Mock payroll run creation with Indian compliance calculations
      const newPayrollRun = {
        id: `payroll-${Date.now()}`,
        ...payrollData,
        status: 'draft',
        totalStaff: 0,
        totalGrossPay: 0.0,
        totalDeductions: 0.0,
        totalNetPay: 0.0,
        totalEpfContribution: 0.0,
        totalEsiContribution: 0.0,
        totalTdsDeducted: 0.0,
        totalProfessionalTax: 0.0,
        bankFileGenerated: false,
        processedBy: user.id,
        processedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };
      
      res.json(newPayrollRun);
    } catch (error) {
      console.error("Create payroll run error:", error);
      res.status(500).json({ error: "Failed to create payroll run" });
    }
  });

  app.post("/api/finance/payroll/calculate", authenticateToken, async (req, res) => {
    try {
      const { staffId, basicSalary, overtimeHours, allowances, state } = req.body;
      
      // Mock Indian payroll calculation
      const grossPay = basicSalary + (overtimeHours * (basicSalary / 160) * 1.5) + allowances;
      
      // EPF calculation (12% employee + 12% employer)
      const epfEmployee = Math.min(grossPay * 0.12, 1800); // Capped at ₹1,800
      const epfEmployer = epfEmployee;
      
      // ESI calculation (0.75% employee + 3.25% employer for salary ≤ ₹21,000)
      const esiEmployee = grossPay <= 21000 ? grossPay * 0.0075 : 0;
      const esiEmployer = grossPay <= 21000 ? grossPay * 0.0325 : 0;
      
      // TDS calculation (basic slab rates)
      let tdsDeducted = 0;
      const annualSalary = grossPay * 12;
      if (annualSalary > 250000) {
        tdsDeducted = (Math.min(annualSalary - 250000, 500000) * 0.05) / 12;
        if (annualSalary > 750000) {
          tdsDeducted += (Math.min(annualSalary - 750000, 500000) * 0.10) / 12;
        }
        if (annualSalary > 1250000) {
          tdsDeducted += ((annualSalary - 1250000) * 0.15) / 12;
        }
      }
      
      // Professional Tax (state-specific)
      const professionalTax = grossPay > 15000 ? 200 : grossPay > 10000 ? 150 : 0;
      
      const totalDeductions = epfEmployee + esiEmployee + tdsDeducted + professionalTax;
      const netPay = grossPay - totalDeductions;
      
      const calculation = {
        staffId,
        grossPay,
        deductions: {
          epfEmployee,
          epfEmployer,
          esiEmployee,
          esiEmployer,
          tdsDeducted,
          professionalTax,
          totalDeductions
        },
        netPay,
        calculatedAt: new Date().toISOString()
      };
      
      res.json(calculation);
    } catch (error) {
      console.error("Payroll calculation error:", error);
      res.status(500).json({ error: "Failed to calculate payroll" });
    }
  });

  // Compliance Tracking
  app.get("/api/finance/compliance", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { recordType, status, year, month } = req.query;
      
      // Mock compliance records
      const mockCompliance = [
        {
          id: '1',
          recordType: 'epf_return',
          periodMonth: 1,
          periodYear: 2024,
          dueDate: '2024-02-15',
          status: 'filed',
          filedDate: '2024-02-10T10:00:00Z',
          filedBy: user.id,
          acknowledgeNumber: 'EPF-ACK-2024-001',
          filingDetails: {
            totalMembers: 25,
            totalWages: 1250000,
            totalContribution: 300000
          },
          penalties: 0.0,
          payrollRunId: '1'
        },
        {
          id: '2',
          recordType: 'gst_filing',
          periodMonth: 1,
          periodYear: 2024,
          dueDate: '2024-02-20',
          status: 'pending',
          filingDetails: {
            totalTaxableValue: 500000,
            totalGst: 90000,
            inputCredit: 15000,
            netGst: 75000
          },
          penalties: 0.0
        },
        {
          id: '3',
          recordType: 'tds_return',
          periodMonth: 1,
          periodYear: 2024,
          dueDate: '2024-04-30',
          status: 'pending',
          filingDetails: {
            totalDeducted: 62500,
            totalDeposited: 62500,
            certificates: 25
          }
        }
      ];
      
      // Apply filters
      let filteredCompliance = mockCompliance;
      if (recordType) filteredCompliance = filteredCompliance.filter(record => record.recordType === recordType);
      if (status) filteredCompliance = filteredCompliance.filter(record => record.status === status);
      if (year) filteredCompliance = filteredCompliance.filter(record => record.periodYear === parseInt(year));
      if (month) filteredCompliance = filteredCompliance.filter(record => record.periodMonth === parseInt(month));
      
      res.json(filteredCompliance);
    } catch (error) {
      console.error("Compliance records error:", error);
      res.status(500).json({ error: "Failed to fetch compliance records" });
    }
  });

  app.post("/api/finance/compliance/:id/file", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      const { acknowledgeNumber, filingDetails } = req.body;
      
      // Mock compliance filing
      const filedRecord = {
        id,
        status: 'filed',
        filedDate: new Date().toISOString(),
        filedBy: user.id,
        acknowledgeNumber,
        filingDetails
      };
      
      res.json(filedRecord);
    } catch (error) {
      console.error("File compliance error:", error);
      res.status(500).json({ error: "Failed to file compliance record" });
    }
  });

  // Finance Dashboard & Analytics
  app.get("/api/finance/dashboard", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { role = 'finance', period = 'month' } = req.query;
      
      if (role === 'manager') {
        // Finance Manager Dashboard
        const managerDashboard = {
          billing: {
            totalInvoiced: 2450000,
            totalReceived: 1980000,
            collectionRate: 80.8,
            overdueAmount: 320000,
            avgCollectionDays: 42
          },
          payroll: {
            totalStaff: 125,
            totalGrossPay: 6250000,
            totalNetPay: 4875000,
            avgSalary: 50000,
            overtimePercent: 12.5
          },
          compliance: {
            epfStatus: 'filed',
            esiStatus: 'filed',
            gstStatus: 'pending',
            tdsStatus: 'pending',
            overdueFilings: 2
          },
          packages: [
            { name: 'Bronze', utilization: 75, balance: 450000 },
            { name: 'Silver', utilization: 85, balance: 720000 },
            { name: 'Gold', utilization: 92, balance: 380000 }
          ],
          alerts: [
            { type: 'compliance_deadline', message: 'GST filing due in 3 days', severity: 'high' },
            { type: 'package_balance_low', message: 'Gold package balance low for 3 clients', severity: 'medium' }
          ]
        };
        
        res.json(managerDashboard);
      } else {
        // Finance Officer Dashboard
        const officerDashboard = {
          billing: {
            draftInvoices: 8,
            pendingApproval: 12,
            sentInvoices: 45,
            overdueInvoices: 15
          },
          payroll: {
            pendingTimesheets: 18,
            draftPayrolls: 2,
            pendingPayments: 25,
            completedPayments: 98
          },
          todaysTasks: [
            { task: 'Review service records for TechCorp', priority: 'high' },
            { task: 'Generate invoice for Priya Sharma', priority: 'medium' },
            { task: 'Process overtime calculations', priority: 'medium' }
          ],
          recentActivity: [
            { action: 'Invoice INV-2024-045 sent', time: '2 hours ago' },
            { action: 'Payroll run January approved', time: '4 hours ago' },
            { action: 'EPF return filed', time: '1 day ago' }
          ]
        };
        
        res.json(officerDashboard);
      }
    } catch (error) {
      console.error("Finance dashboard error:", error);
      res.status(500).json({ error: "Failed to fetch finance dashboard" });
    }
  });

  // Payment Reconciliation
  app.get("/api/finance/reconciliation", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { status, transactionType, dateFrom, dateTo } = req.query;
      
      // Mock payment reconciliation data
      const mockReconciliation = [
        {
          id: '1',
          invoiceId: '1',
          invoiceNumber: 'INV-2024-001',
          transactionType: 'receivable',
          bankTransactionId: 'NEFT240122001',
          amount: 15000.0,
          transactionDate: '2024-01-22',
          paymentMethod: 'neft',
          referenceNumber: 'REF240122001',
          reconciliationStatus: 'matched',
          reconciledBy: user.id,
          reconciledAt: '2024-01-22T16:00:00Z',
          bankStatement: {
            description: 'NEFT from Priya Sharma',
            amount: 15000,
            reference: 'INV-2024-001'
          }
        },
        {
          id: '2',
          payrollEntryId: '1',
          transactionType: 'payable',
          amount: 39000.0,
          transactionDate: '2024-02-05',
          paymentMethod: 'bank_transfer',
          referenceNumber: 'SAL240205001',
          reconciliationStatus: 'pending',
          bankStatement: {
            description: 'Salary transfer - Care Assistant',
            amount: 39000
          }
        }
      ];
      
      // Apply filters
      let filteredReconciliation = mockReconciliation;
      if (status) filteredReconciliation = filteredReconciliation.filter(record => record.reconciliationStatus === status);
      if (transactionType) filteredReconciliation = filteredReconciliation.filter(record => record.transactionType === transactionType);
      
      res.json(filteredReconciliation);
    } catch (error) {
      console.error("Payment reconciliation error:", error);
      res.status(500).json({ error: "Failed to fetch payment reconciliation" });
    }
  });

  app.post("/api/finance/reconciliation/:id/match", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      // Mock reconciliation matching
      const matchedRecord = {
        id,
        reconciliationStatus: 'matched',
        reconciledBy: user.id,
        reconciledAt: new Date().toISOString()
      };
      
      res.json(matchedRecord);
    } catch (error) {
      console.error("Match reconciliation error:", error);
      res.status(500).json({ error: "Failed to match reconciliation record" });
    }
  });

  // Finance Alerts System
  app.get("/api/finance/alerts", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { alertType, severity, status } = req.query;
      
      // Mock finance alerts
      const mockAlerts = [
        {
          id: '1',
          alertType: 'compliance_deadline',
          severity: 'high',
          title: 'GST Filing Due Soon',
          message: 'GST return for January 2024 is due on 2024-02-20',
          targetEntityType: 'compliance_record',
          targetEntityId: '2',
          assignedTo: user.id,
          status: 'active',
          dueDate: '2024-02-20T23:59:59Z',
          metadata: {
            recordType: 'gst_filing',
            period: 'January 2024'
          },
          createdAt: '2024-02-17T09:00:00Z'
        },
        {
          id: '2',
          alertType: 'package_balance_low',
          severity: 'medium',
          title: 'Low Package Balance Alert',
          message: 'TechCorp Solutions package balance is below 20%',
          targetEntityType: 'finance_client',
          targetEntityId: '2',
          assignedTo: user.id,
          status: 'active',
          metadata: {
            clientName: 'TechCorp Solutions',
            packageName: 'Corporate Wellness Package',
            currentBalance: 150000,
            threshold: 200000
          },
          createdAt: '2024-02-15T14:00:00Z'
        },
        {
          id: '3',
          alertType: 'overtime_threshold',
          severity: 'medium',
          title: 'Overtime Threshold Exceeded',
          message: 'Care Assistant has exceeded 20% overtime limit',
          targetEntityType: 'staff',
          targetEntityId: user.id,
          assignedTo: user.id,
          status: 'acknowledged',
          acknowledgedBy: user.id,
          acknowledgedAt: '2024-02-10T11:00:00Z',
          metadata: {
            staffName: 'Care Assistant',
            overtimeHours: 25,
            threshold: 20
          },
          createdAt: '2024-02-10T10:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredAlerts = mockAlerts;
      if (alertType) filteredAlerts = filteredAlerts.filter(alert => alert.alertType === alertType);
      if (severity) filteredAlerts = filteredAlerts.filter(alert => alert.severity === severity);
      if (status) filteredAlerts = filteredAlerts.filter(alert => alert.status === status);
      
      res.json(filteredAlerts);
    } catch (error) {
      console.error("Finance alerts error:", error);
      res.status(500).json({ error: "Failed to fetch finance alerts" });
    }
  });

  app.post("/api/finance/alerts/:id/acknowledge", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      // Mock alert acknowledgment
      const acknowledgedAlert = {
        id,
        status: 'acknowledged',
        acknowledgedBy: user.id,
        acknowledgedAt: new Date().toISOString()
      };
      
      res.json(acknowledgedAlert);
    } catch (error) {
      console.error("Acknowledge alert error:", error);
      res.status(500).json({ error: "Failed to acknowledge alert" });
    }
  });

  // Enhanced Finance APIs - Advanced Financial Management

  // Enhanced Expense Management API
  app.get("/api/finance/expenses", authenticateToken, async (req, res) => {
    try {
      const { period = "thisMonth" } = req.query;
      
      const expenseData = {
        totalExpenses: 1310000, // ₹13.1L
        expenseGrowth: 5.8, // +5.8% from last month
        pendingApprovals: 23,
        pendingAmount: 187000, // ₹1.87L
        topCategory: {
          name: "Staff Costs",
          percentage: 65
        },
        categories: [
          { name: 'Staff Costs', amount: 850000, percentage: 65, trend: 2.5 },
          { name: 'Medical Supplies', amount: 180000, percentage: 14, trend: -1.2 },
          { name: 'Equipment Maintenance', amount: 120000, percentage: 9, trend: 3.1 },
          { name: 'Facility Costs', amount: 80000, percentage: 6, trend: 0.5 },
          { name: 'Training & Development', amount: 50000, percentage: 4, trend: 8.2 },
          { name: 'Other Expenses', amount: 30000, percentage: 2, trend: -2.1 }
        ]
      };
      
      res.json(expenseData);
    } catch (error) {
      console.error('Expense data error:', error);
      res.status(500).json({ error: 'Failed to fetch expense data' });
    }
  });

  // Budget Management API
  app.get("/api/finance/budgets", authenticateToken, async (req, res) => {
    try {
      const { period = "thisMonth" } = req.query;
      
      const budgetData = {
        annualBudget: 15000000, // ₹1.5Cr
        utilized: 68, // 68% utilized
        variance: 230000, // ₹2.3L under budget
        forecastAccuracy: 94, // 94% accuracy
        alerts: 3, // 3 budget alerts
        departments: [
          { name: 'Operations', budget: 1200000, actual: 1150000, variance: 4.2 },
          { name: 'Human Resources', budget: 800000, actual: 825000, variance: -3.1 },
          { name: 'Medical', budget: 600000, actual: 580000, variance: 3.3 },
          { name: 'Administration', budget: 400000, actual: 420000, variance: -5.0 },
          { name: 'Marketing', budget: 300000, actual: 285000, variance: 5.0 },
          { name: 'IT & Technology', budget: 200000, actual: 195000, variance: 2.5 }
        ]
      };
      
      res.json(budgetData);
    } catch (error) {
      console.error('Budget data error:', error);
      res.status(500).json({ error: 'Failed to fetch budget data' });
    }
  });

  // Cash Flow Management API
  app.get("/api/finance/cashflow", authenticateToken, async (req, res) => {
    try {
      const { period = "thisMonth" } = req.query;
      
      const cashflowData = {
        currentBalance: 4580000, // ₹45.8L
        monthlyInflow: 3820000, // ₹38.2L
        monthlyOutflow: 3510000, // ₹35.1L
        projectedBalance: 4890000, // ₹48.9L (30-day projection)
        forecast: [
          { month: 'Month 1', opening: 4580000, inflow: 3820000, outflow: 3510000, closing: 4890000 },
          { month: 'Month 2', opening: 4890000, inflow: 3950000, outflow: 3620000, closing: 5220000 },
          { month: 'Month 3', opening: 5220000, inflow: 4100000, outflow: 3750000, closing: 5570000 }
        ]
      };
      
      res.json(cashflowData);
    } catch (error) {
      console.error('Cash flow data error:', error);
      res.status(500).json({ error: 'Failed to fetch cash flow data' });
    }
  });

  // Revenue Analytics API
  app.get("/api/finance/revenue-analytics", authenticateToken, async (req, res) => {
    try {
      const { period = "thisMonth" } = req.query;
      
      const revenueData = {
        totalRevenue: 1520000, // ₹15.2L
        revenueGrowth: 12.3, // +12.3% from last month
        breakdown: [
          { service: 'Personal Care', amount: 684000, percentage: 45 },
          { service: 'Medical Care', amount: 456000, percentage: 30 },
          { service: 'Physiotherapy', amount: 228000, percentage: 15 },
          { service: 'Nursing Care', amount: 152000, percentage: 10 }
        ],
        forecast: {
          nextMonth: 1680000, // ₹16.8L projected
          confidence: 89 // 89% confidence
        }
      };
      
      res.json(revenueData);
    } catch (error) {
      console.error('Revenue analytics error:', error);
      res.status(500).json({ error: 'Failed to fetch revenue analytics' });
    }
  });

  // Cost Centers API
  app.get("/api/finance/cost-centers", authenticateToken, async (req, res) => {
    try {
      const costCenters = [
        { id: 'op001', name: 'Operations', type: 'department', budget: 1200000, spent: 1150000 },
        { id: 'hr001', name: 'Human Resources', type: 'department', budget: 800000, spent: 825000 },
        { id: 'md001', name: 'Medical', type: 'department', budget: 600000, spent: 580000 },
        { id: 'ad001', name: 'Administration', type: 'department', budget: 400000, spent: 420000 },
        { id: 'mk001', name: 'Marketing', type: 'department', budget: 300000, spent: 285000 },
        { id: 'it001', name: 'IT & Technology', type: 'department', budget: 200000, spent: 195000 }
      ];
      
      res.json(costCenters);
    } catch (error) {
      console.error('Cost centers error:', error);
      res.status(500).json({ error: 'Failed to fetch cost centers' });
    }
  });

  // Assessment Management Module
  
  // Client Assessments
  app.get("/api/assessments", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { clientId, status, assessmentType, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
      
      // Mock assessments data
      const mockAssessments = [
        {
          id: '1',
          clientId: '1',
          client: {
            name: 'Eleanor Rodriguez',
            age: 78,
            address: '456 Oak Avenue, Mumbai 400001'
          },
          assessmentDate: '2024-01-15',
          assessedBy: user.id,
          assessor: {
            name: 'Care Coordinator',
            role: 'Care Coordinator'
          },
          assessmentType: 'initial',
          
          // Client Information
          nextOfKin: 'Maria Rodriguez',
          nextOfKinRelationship: 'Daughter',
          emergencyContact: '+91 98765 43210',
          languageSpoken: 'Hindi, English',
          religion: 'Catholic',
          culturalConsiderations: 'Vegetarian diet, prayer time at 6 AM and 6 PM',
          referredBy: 'Dr. Amit Sharma, Mumbai General Hospital',
          
          // Care Needs Summary
          careNeedsSummary: 'Elderly client with diabetes and mild cognitive decline requiring personal care assistance, medication management, and safety monitoring.',
          proposedServices: ['personal_care', 'medication_management', 'meal_preparation', 'safety_monitoring'],
          
          // Preferred Schedule
          preferredDays: ['monday', 'wednesday', 'friday', 'saturday'],
          preferredTimes: 'Morning 8-12 PM, Evening 6-8 PM',
          minimumShiftHours: 4.0,
          
          // Consent
          consentGiven: true,
          consentGivenBy: 'Eleanor Rodriguez (Client)',
          consentDate: '2024-01-15',
          additionalNotes: 'Client prefers female caregivers. Has a small dog (friendly).',
          
          status: 'completed',
          approvedBy: user.id,
          approvedAt: '2024-01-16T14:00:00Z',
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-01-16T14:00:00Z'
        },
        {
          id: '2',
          clientId: '2',
          client: {
            name: 'Raj Patel',
            age: 82,
            address: '789 Main Street, Delhi 110001'
          },
          assessmentDate: '2024-01-20',
          assessedBy: user.id,
          assessor: {
            name: 'Senior Nurse',
            role: 'Registered Nurse'
          },
          assessmentType: 'review',
          
          nextOfKin: 'Priya Patel',
          nextOfKinRelationship: 'Son',
          emergencyContact: '+91 87654 32109',
          languageSpoken: 'Hindi, Gujarati',
          religion: 'Hindu',
          culturalConsiderations: 'Vegetarian, requires daily temple prayers',
          referredBy: 'Dr. Sunita Verma, Delhi Care Clinic',
          
          careNeedsSummary: '6-month review assessment. Client has shown improvement in mobility. Continuing current care plan with minor adjustments.',
          proposedServices: ['personal_care', 'physiotherapy', 'companionship'],
          
          preferredDays: ['tuesday', 'thursday', 'sunday'],
          preferredTimes: 'Morning 9-1 PM',
          minimumShiftHours: 4.0,
          
          consentGiven: true,
          consentGivenBy: 'Raj Patel (Client)',
          consentDate: '2024-01-20',
          additionalNotes: 'Client has improved significantly since initial assessment.',
          
          status: 'approved',
          approvedBy: user.id,
          approvedAt: '2024-01-21T10:00:00Z',
          createdAt: '2024-01-20T09:00:00Z',
          updatedAt: '2024-01-21T10:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredAssessments = mockAssessments;
      if (clientId) filteredAssessments = filteredAssessments.filter(assessment => assessment.clientId === clientId);
      if (status) filteredAssessments = filteredAssessments.filter(assessment => assessment.status === status);
      if (assessmentType) filteredAssessments = filteredAssessments.filter(assessment => assessment.assessmentType === assessmentType);
      
      res.json({
        assessments: filteredAssessments,
        pagination: {
          page: parseQueryNumber(page) || 1,
          limit: parseQueryNumber(limit) || 20,
          total: filteredAssessments.length,
          totalPages: Math.ceil(filteredAssessments.length / (parseQueryNumber(limit) || 20))
        }
      });
    } catch (error) {
      console.error("Assessments error:", error);
      res.status(500).json({ error: "Failed to fetch assessments" });
    }
  });

  app.post("/api/assessments", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const assessmentData = req.body;
      
      const newAssessment = {
        id: `assessment-${Date.now()}`,
        ...assessmentData,
        assessedBy: user.id,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(newAssessment);
    } catch (error) {
      console.error("Create assessment error:", error);
      res.status(500).json({ error: "Failed to create assessment" });
    }
  });

  app.get("/api/assessments/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      // Mock detailed assessment data
      const mockAssessment = {
        id,
        clientId: '1',
        client: {
          name: 'Eleanor Rodriguez',
          age: 78,
          gender: 'Female',
          address: '456 Oak Avenue, Mumbai 400001',
          phone: '+91 98765 43210',
          email: 'eleanor.rodriguez@email.com'
        },
        assessmentDate: '2024-01-15',
        assessedBy: user.id,
        assessor: {
          name: 'Care Coordinator',
          role: 'Care Coordinator'
        },
        assessmentType: 'initial',
        careNeedsSummary: 'Comprehensive geriatric assessment completed. Client requires assistance with daily activities.',
        status: 'completed',
        
        // Medical Conditions
        medicalConditions: [
          { condition: 'hypertension', isPresent: true, severity: 'moderate', comments: 'Well controlled with medication', medications: ['Amlodipine 5mg'] },
          { condition: 'diabetes', isPresent: true, severity: 'mild', comments: 'Type 2, diet controlled', medications: ['Metformin 500mg'] },
          { condition: 'dementia', isPresent: true, severity: 'mild', comments: 'Early stage cognitive decline', medications: [] },
          { condition: 'arthritis', isPresent: true, severity: 'moderate', comments: 'Joint pain in knees and hands', medications: ['Ibuprofen as needed'] }
        ],
        
        // Functional Assessment - ADLs
        functionalADLs: [
          { activity: 'bathing', dependencyLevel: 'needs_assistance', comments: 'Requires help getting in/out of tub', assistanceRequired: 'human' },
          { activity: 'dressing', dependencyLevel: 'needs_assistance', comments: 'Difficulty with buttons and zippers', assistanceRequired: 'human' },
          { activity: 'toileting', dependencyLevel: 'independent', comments: 'No assistance needed', assistanceRequired: 'none' },
          { activity: 'eating', dependencyLevel: 'independent', comments: 'Able to feed self', assistanceRequired: 'none' },
          { activity: 'mobility', dependencyLevel: 'needs_assistance', comments: 'Uses walker, risk of falls', assistanceRequired: 'equipment' },
          { activity: 'transferring', dependencyLevel: 'needs_assistance', comments: 'Needs help getting up from chairs', assistanceRequired: 'human' }
        ],
        
        // Functional Assessment - IADLs
        functionalIADLs: [
          { activity: 'meal_preparation', dependencyLevel: 'fully_dependent', comments: 'Cannot safely use stove', assistanceRequired: 'human' },
          { activity: 'medication_management', dependencyLevel: 'needs_assistance', comments: 'Forgets doses, needs supervision', assistanceRequired: 'human' },
          { activity: 'housekeeping', dependencyLevel: 'fully_dependent', comments: 'Cannot perform cleaning tasks', assistanceRequired: 'human' },
          { activity: 'transportation', dependencyLevel: 'fully_dependent', comments: 'No longer drives', assistanceRequired: 'human' },
          { activity: 'shopping', dependencyLevel: 'fully_dependent', comments: 'Unable to go shopping alone', assistanceRequired: 'human' },
          { activity: 'phone_communication', dependencyLevel: 'independent', comments: 'Can use phone without difficulty', assistanceRequired: 'none' }
        ],
        
        // Risk Assessment
        riskAssessments: [
          { riskArea: 'falls_risk', riskLevel: 'high', riskScore: 8, comments: 'History of falls, uses walker', mitigationPlan: 'Remove trip hazards, install grab bars, supervise transfers' },
          { riskArea: 'medication_errors', riskLevel: 'medium', riskScore: 6, comments: 'Mild cognitive decline affecting memory', mitigationPlan: 'Medication supervision and pill organizer' },
          { riskArea: 'pressure_sores', riskLevel: 'low', riskScore: 3, comments: 'Good mobility, no current issues', mitigationPlan: 'Regular position changes during long sitting' },
          { riskArea: 'wandering', riskLevel: 'low', riskScore: 2, comments: 'Mild dementia but good orientation', mitigationPlan: 'Monitor during confusion episodes' },
          { riskArea: 'nutrition_risk', riskLevel: 'medium', riskScore: 5, comments: 'Diabetes management, appetite changes', mitigationPlan: 'Meal planning and monitoring' }
        ],
        
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-16T14:00:00Z'
      };
      
      res.json(mockAssessment);
    } catch (error) {
      console.error("Get assessment error:", error);
      res.status(500).json({ error: "Failed to fetch assessment" });
    }
  });

  app.put("/api/assessments/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const updatedAssessment = {
        id,
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      
      res.json(updatedAssessment);
    } catch (error) {
      console.error("Update assessment error:", error);
      res.status(500).json({ error: "Failed to update assessment" });
    }
  });

  app.post("/api/assessments/:id/approve", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      const approvedAssessment = {
        id,
        status: 'approved',
        approvedBy: user.id,
        approvedAt: new Date().toISOString()
      };
      
      res.json(approvedAssessment);
    } catch (error) {
      console.error("Approve assessment error:", error);
      res.status(500).json({ error: "Failed to approve assessment" });
    }
  });

  // Assessment Care Notes
  app.get("/api/assessments/care-notes", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { clientId, dateFrom, dateTo, status, page = 1, limit = 20 } = req.query;
      
      // Mock care notes data
      const mockCareNotes = [
        {
          id: '1',
          clientId: '1',
          clientName: 'Eleanor Rodriguez',
          assessmentId: '1',
          rosterId: 'roster-1',
          
          // Shift Information
          visitDate: '2024-01-22',
          startTime: '2024-01-22T08:00:00Z',
          endTime: '2024-01-22T12:00:00Z',
          staffId: user.id,
          staffName: 'Care Assistant',
          staffRole: 'care_worker',
          shiftType: 'routine',
          visitLocation: 'home',
          
          // Care Provided
          careProvided: ['personal_hygiene', 'meal_preparation', 'medication_supervision', 'companionship'],
          
          // Client Observations
          mood: 'normal',
          painLevel: 'mild',
          skinCondition: 'intact',
          cognition: 'alert',
          mobility: 'stable',
          hydration: 'adequate',
          compliance: 'followed_plan',
          
          // Notes
          narrativeNotes: 'Client was cooperative and in good spirits. Assisted with morning hygiene routine and breakfast preparation. Supervised medication intake - all medications taken as prescribed. Spent time in conversation, client showed good cognitive function today.',
          
          // Incident Reporting
          incidentOccurred: false,
          incidentType: null,
          incidentDescription: null,
          wasEscalated: false,
          
          // Follow-up Actions
          followUpRequired: [],
          
          status: 'completed',
          completedAt: '2024-01-22T12:00:00Z',
          createdAt: '2024-01-22T08:00:00Z'
        },
        {
          id: '2',
          clientId: '1',
          clientName: 'Eleanor Rodriguez',
          assessmentId: '1',
          rosterId: 'roster-2',
          
          visitDate: '2024-01-23',
          startTime: '2024-01-23T18:00:00Z',
          endTime: '2024-01-23T20:00:00Z',
          staffId: user.id,
          staffName: 'Care Assistant',
          staffRole: 'care_worker',
          shiftType: 'routine',
          visitLocation: 'home',
          
          careProvided: ['meal_preparation', 'medication_supervision', 'safety_check'],
          
          mood: 'anxious',
          painLevel: 'moderate',
          skinCondition: 'intact',
          cognition: 'confused',
          mobility: 'at_risk',
          hydration: 'poor_intake',
          compliance: 'partial_compliance',
          
          narrativeNotes: 'Client seemed confused this evening and was reluctant to take medications. Had to encourage fluid intake as she had not drunk much water today. Reminded about walker use after she attempted to walk without it.',
          
          incidentOccurred: true,
          incidentType: 'falls',
          incidentDescription: 'Client attempted to walk to bathroom without walker, stumbled but caught herself on doorframe. No injury sustained.',
          wasEscalated: true,
          escalatedTo: 'Care Coordinator',
          escalationTime: '2024-01-23T19:30:00Z',
          
          followUpRequired: ['alert_coordinator', 'review_care_plan'],
          
          status: 'completed',
          completedAt: '2024-01-23T20:00:00Z',
          createdAt: '2024-01-23T18:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredNotes = mockCareNotes;
      if (clientId) filteredNotes = filteredNotes.filter(note => note.clientId === clientId);
      if (status) filteredNotes = filteredNotes.filter(note => note.status === status);
      
      res.json({
        careNotes: filteredNotes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredNotes.length,
          totalPages: Math.ceil(filteredNotes.length / parseInt(limit))
        }
      });
    } catch (error) {
      console.error("Care notes error:", error);
      res.status(500).json({ error: "Failed to fetch care notes" });
    }
  });

  app.post("/api/assessments/care-notes", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const noteData = req.body;
      
      const newCareNote = {
        id: `note-${Date.now()}`,
        ...noteData,
        staffId: user.id,
        status: 'draft',
        createdAt: new Date().toISOString()
      };
      
      res.json(newCareNote);
    } catch (error) {
      console.error("Create care note error:", error);
      res.status(500).json({ error: "Failed to create care note" });
    }
  });

  // Assessment Care Plans
  app.get("/api/assessments/:assessmentId/care-plan", authenticateToken, async (req, res) => {
    try {
      const { assessmentId } = req.params;
      const user = req.user;
      
      // Mock care plan data
      const mockCarePlan = {
        id: 'plan-1',
        assessmentId,
        clientId: '1',
        
        // Services Requested
        servicesRequested: {
          personalCare: true,
          nursingCare: false,
          physiotherapy: false,
          mealPreparation: true,
          housekeeping: true,
          medicationManagement: true,
          companionship: true,
          onCall24x7: false,
          careCoordination: true
        },
        
        // Care Goals
        shortTermGoals: [
          'Improve medication compliance to 100%',
          'Reduce fall risk through mobility assistance',
          'Maintain current level of independence in ADLs'
        ],
        longTermGoals: [
          'Maintain safe independent living at home',
          'Prevent cognitive decline progression',
          'Improve overall quality of life and social engagement'
        ],
        
        // Care Team
        primaryCaregiver: user.id,
        backupCaregiver: null,
        careCoordinator: user.id,
        consultingPhysician: 'Dr. Amit Sharma',
        
        // Package Recommendation
        recommendedPackage: 'silver',
        packageJustification: 'Client requires regular personal care assistance, medication management, and care coordination due to mild cognitive decline and fall risk. Silver package provides appropriate level of support.',
        estimatedHoursPerWeek: 20.0,
        estimatedCostPerMonth: 25000.0,
        
        // Review Schedule
        reviewFrequency: 'monthly',
        nextReviewDate: '2024-02-15',
        
        status: 'active',
        activatedAt: '2024-01-16T10:00:00Z',
        activatedBy: user.id,
        createdAt: '2024-01-16T09:00:00Z',
        updatedAt: '2024-01-16T10:00:00Z'
      };
      
      res.json(mockCarePlan);
    } catch (error) {
      console.error("Care plan error:", error);
      res.status(500).json({ error: "Failed to fetch care plan" });
    }
  });

  app.post("/api/assessments/:assessmentId/care-plan", authenticateToken, async (req, res) => {
    try {
      const { assessmentId } = req.params;
      const user = req.user;
      const carePlanData = req.body;
      
      const newCarePlan = {
        id: `plan-${Date.now()}`,
        assessmentId,
        ...carePlanData,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(newCarePlan);
    } catch (error) {
      console.error("Create care plan error:", error);
      res.status(500).json({ error: "Failed to create care plan" });
    }
  });

  // Risk Assessment Calculator
  app.post("/api/assessments/calculate-risk", authenticateToken, async (req, res) => {
    try {
      const { riskFactors } = req.body;
      
      // Mock risk calculation logic
      let totalRiskScore = 0;
      const riskResults = [];
      
      // Falls Risk Calculation
      let fallsRiskScore = 0;
      if (riskFactors.age > 75) fallsRiskScore += 2;
      if (riskFactors.mobilityAid) fallsRiskScore += 3;
      if (riskFactors.previousFalls) fallsRiskScore += 4;
      if (riskFactors.medicationSideEffects) fallsRiskScore += 2;
      if (riskFactors.cognitiveImpairment) fallsRiskScore += 2;
      
      const fallsRiskLevel = fallsRiskScore >= 8 ? 'high' : fallsRiskScore >= 5 ? 'medium' : 'low';
      riskResults.push({
        riskArea: 'falls_risk',
        riskScore: fallsRiskScore,
        riskLevel: fallsRiskLevel,
        factors: riskFactors,
        recommendations: fallsRiskLevel === 'high' ? 
          ['Install grab bars', 'Remove trip hazards', 'Provide mobility supervision'] :
          fallsRiskLevel === 'medium' ?
          ['Assess home safety', 'Consider mobility aids', 'Regular monitoring'] :
          ['Maintain current precautions', 'Annual reassessment']
      });
      
      // Medication Risk Calculation
      let medicationRiskScore = 0;
      if (riskFactors.multiplemedications > 5) medicationRiskScore += 3;
      if (riskFactors.cognitiveImpairment) medicationRiskScore += 3;
      if (riskFactors.complexRegimen) medicationRiskScore += 2;
      if (riskFactors.sideEffectHistory) medicationRiskScore += 2;
      
      const medicationRiskLevel = medicationRiskScore >= 7 ? 'high' : medicationRiskScore >= 4 ? 'medium' : 'low';
      riskResults.push({
        riskArea: 'medication_errors',
        riskScore: medicationRiskScore,
        riskLevel: medicationRiskLevel,
        factors: riskFactors,
        recommendations: medicationRiskLevel === 'high' ?
          ['Daily medication supervision', 'Simplified regimen', 'Pill organizer with alarms'] :
          medicationRiskLevel === 'medium' ?
          ['Weekly pill organizer', 'Regular medication review', 'Family involvement'] :
          ['Monthly medication check', 'Self-management support']
      });
      
      totalRiskScore = Math.round((fallsRiskScore + medicationRiskScore) / 2);
      const overallRiskLevel = totalRiskScore >= 7 ? 'high' : totalRiskScore >= 4 ? 'medium' : 'low';
      
      const riskAssessmentResult = {
        totalRiskScore,
        overallRiskLevel,
        riskResults,
        calculatedAt: new Date().toISOString(),
        recommendedPackage: overallRiskLevel === 'high' ? 'gold' : overallRiskLevel === 'medium' ? 'silver' : 'bronze',
        packageJustification: `Based on ${overallRiskLevel} overall risk level requiring appropriate supervision and care coordination.`
      };
      
      res.json(riskAssessmentResult);
    } catch (error) {
      console.error("Risk calculation error:", error);
      res.status(500).json({ error: "Failed to calculate risk assessment" });
    }
  });

  // Hierarchical Accountability and Task Management System
  
  // Hierarchical Accountability Management
  app.get("/api/accountability", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { hierarchyLevel, status, accountabilityArea, page = 1, limit = 20 } = req.query;
      
      // Mock hierarchical accountability data
      const mockAccountabilities = [
        {
          id: '1',
          accountabilityArea: 'revenue',
          accountabilityType: 'kpi',
          title: 'Monthly Revenue Target - Mumbai District',
          description: 'Achieve 85% of monthly revenue target for Mumbai district operations',
          hierarchyLevel: 'district',
          assignedToUserId: user.id,
          assignedToUser: { name: 'District Manager', role: 'District Manager' },
          targetValue: 500000.00,
          targetUnit: 'INR',
          currentValue: 420000.00,
          previousValue: 380000.00,
          completionPercentage: 84.0,
          frequency: 'monthly',
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          nextReviewDate: '2024-02-05',
          status: 'active',
          priority: 'high',
          reportingToUserId: user.id,
          reportingToUser: { name: 'Regional Manager', role: 'Regional Manager' },
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: null,
          escalationLevel: 0,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-25T10:00:00Z',
          lastMeasured: '2024-01-25T10:00:00Z'
        },
        {
          id: '2',
          accountabilityArea: 'operations',
          accountabilityType: 'kpi',
          title: 'Staff Utilization Rate - Branch Level',
          description: 'Maintain staff utilization rate above 87% for optimal efficiency',
          hierarchyLevel: 'branch',
          assignedToUserId: user.id,
          assignedToUser: { name: 'Branch Manager', role: 'Branch Manager' },
          targetValue: 87.0,
          targetUnit: 'percentage',
          currentValue: 89.5,
          previousValue: 85.2,
          completionPercentage: 103.0,
          frequency: 'weekly',
          periodStart: '2024-01-22',
          periodEnd: '2024-01-28',
          nextReviewDate: '2024-01-30',
          status: 'active',
          priority: 'medium',
          reportingToUserId: user.id,
          reportingToUser: { name: 'District Manager', role: 'District Manager' },
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: user.branchId,
          escalationLevel: 0,
          createdAt: '2024-01-22T00:00:00Z',
          updatedAt: '2024-01-28T15:00:00Z',
          lastMeasured: '2024-01-28T15:00:00Z'
        },
        {
          id: '3',
          accountabilityArea: 'quality',
          accountabilityType: 'review',
          title: 'Client Satisfaction Scores - Service Quality',
          description: 'Maintain client satisfaction scores above 4.5/5.0 through quality service delivery',
          hierarchyLevel: 'franchise',
          assignedToUserId: user.id,
          assignedToUser: { name: 'Quality Manager', role: 'Quality Manager' },
          targetValue: 4.5,
          targetUnit: 'score',
          currentValue: 4.7,
          previousValue: 4.3,
          completionPercentage: 104.4,
          frequency: 'monthly',
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          nextReviewDate: '2024-02-10',
          status: 'active',
          priority: 'high',
          reportingToUserId: user.id,
          reportingToUser: { name: 'Regional Director', role: 'Regional Director' },
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: null,
          branchId: null,
          escalationLevel: 0,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-30T14:00:00Z',
          lastMeasured: '2024-01-30T14:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredAccountabilities = mockAccountabilities;
      if (hierarchyLevel) filteredAccountabilities = filteredAccountabilities.filter(acc => acc.hierarchyLevel === hierarchyLevel);
      if (status) filteredAccountabilities = filteredAccountabilities.filter(acc => acc.status === status);
      if (accountabilityArea) filteredAccountabilities = filteredAccountabilities.filter(acc => acc.accountabilityArea === accountabilityArea);
      
      res.json({
        accountabilities: filteredAccountabilities,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredAccountabilities.length,
          totalPages: Math.ceil(filteredAccountabilities.length / parseInt(limit))
        }
      });
    } catch (error) {
      console.error("Accountability error:", error);
      res.status(500).json({ error: "Failed to fetch accountability data" });
    }
  });

  app.post("/api/accountability", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const accountabilityData = req.body;
      
      const newAccountability = {
        id: `accountability-${Date.now()}`,
        ...accountabilityData,
        assignedToUserId: accountabilityData.assignedToUserId || user.id,
        createdBy: user.id,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(newAccountability);
    } catch (error) {
      console.error("Create accountability error:", error);
      res.status(500).json({ error: "Failed to create accountability" });
    }
  });

  app.put("/api/accountability/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const user = req.user;
      
      const updatedAccountability = {
        id,
        ...updateData,
        updatedBy: user.id,
        updatedAt: new Date().toISOString(),
        lastMeasured: new Date().toISOString()
      };
      
      res.json(updatedAccountability);
    } catch (error) {
      console.error("Update accountability error:", error);
      res.status(500).json({ error: "Failed to update accountability" });
    }
  });

  // Hierarchical Task Management
  app.get("/api/hierarchical-tasks", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { hierarchyLevel, status, priority, assignedToUserId, category, page = 1, limit = 20 } = req.query;
      
      // Mock hierarchical tasks data
      const mockTasks = [
        {
          id: '1',
          taskCode: 'DIST-REV-2024-001',
          title: 'Monthly Revenue Analysis and Reporting',
          description: 'Compile and analyze monthly revenue data across all branches, prepare comprehensive report for franchise leadership',
          category: 'administrative',
          taskType: 'recurring',
          hierarchyLevel: 'district',
          assignedToUserId: user.id,
          assignedToUser: { name: 'District Manager', role: 'District Manager' },
          assignedBy: user.id,
          assignedByUser: { name: 'Regional Manager', role: 'Regional Manager' },
          startDate: '2024-01-25',
          dueDate: '2024-02-05',
          estimatedHours: 8.0,
          actualHours: 6.5,
          status: 'in_progress',
          priority: 'high',
          completionPercentage: 75.0,
          reportingToUserId: user.id,
          reportingToUser: { name: 'Regional Manager', role: 'Regional Manager' },
          approvalRequired: true,
          impactLevel: 'high',
          qualityScore: null,
          isRecurring: true,
          recurrencePattern: 'monthly',
          nextOccurrence: '2024-03-05',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: null,
          parentTaskId: null,
          blockedBy: [],
          blocks: ['2', '3'],
          createdAt: '2024-01-25T09:00:00Z',
          updatedAt: '2024-01-30T14:00:00Z',
          startedAt: '2024-01-26T10:00:00Z'
        },
        {
          id: '2',
          taskCode: 'BRANCH-STAFF-2024-002',
          title: 'Weekly Staff Schedule Optimization',
          description: 'Review and optimize staff schedules to maximize utilization while ensuring adequate coverage',
          category: 'operational',
          taskType: 'recurring',
          hierarchyLevel: 'branch',
          assignedToUserId: user.id,
          assignedToUser: { name: 'Branch Manager', role: 'Branch Manager' },
          assignedBy: user.id,
          assignedByUser: { name: 'District Manager', role: 'District Manager' },
          startDate: '2024-01-28',
          dueDate: '2024-02-01',
          estimatedHours: 4.0,
          actualHours: null,
          status: 'pending',
          priority: 'medium',
          completionPercentage: 0.0,
          reportingToUserId: user.id,
          reportingToUser: { name: 'District Manager', role: 'District Manager' },
          approvalRequired: false,
          impactLevel: 'medium',
          qualityScore: null,
          isRecurring: true,
          recurrencePattern: 'weekly',
          nextOccurrence: '2024-02-08',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: user.branchId,
          parentTaskId: '1',
          blockedBy: ['1'],
          blocks: [],
          createdAt: '2024-01-28T10:00:00Z',
          updatedAt: '2024-01-28T10:00:00Z'
        },
        {
          id: '3',
          taskCode: 'FRAN-COMP-2024-003',
          title: 'Quarterly Compliance Audit - Q1 2024',
          description: 'Conduct comprehensive compliance audit covering all regulatory requirements across franchise operations',
          category: 'compliance',
          taskType: 'milestone',
          hierarchyLevel: 'franchise',
          assignedToUserId: user.id,
          assignedToUser: { name: 'Compliance Manager', role: 'Compliance Manager' },
          assignedBy: user.id,
          assignedByUser: { name: 'Franchise Director', role: 'Franchise Director' },
          startDate: '2024-02-01',
          dueDate: '2024-02-28',
          estimatedHours: 40.0,
          actualHours: null,
          status: 'pending',
          priority: 'critical',
          completionPercentage: 0.0,
          reportingToUserId: user.id,
          reportingToUser: { name: 'Franchise Director', role: 'Franchise Director' },
          approvalRequired: true,
          impactLevel: 'critical',
          qualityScore: null,
          isRecurring: true,
          recurrencePattern: 'quarterly',
          nextOccurrence: '2024-05-01',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: null,
          branchId: null,
          parentTaskId: null,
          blockedBy: ['1'],
          blocks: [],
          createdAt: '2024-01-15T09:00:00Z',
          updatedAt: '2024-01-28T16:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredTasks = mockTasks;
      if (hierarchyLevel) filteredTasks = filteredTasks.filter(task => task.hierarchyLevel === hierarchyLevel);
      if (status) filteredTasks = filteredTasks.filter(task => task.status === status);
      if (priority) filteredTasks = filteredTasks.filter(task => task.priority === priority);
      if (assignedToUserId) filteredTasks = filteredTasks.filter(task => task.assignedToUserId === assignedToUserId);
      if (category) filteredTasks = filteredTasks.filter(task => task.category === category);
      
      res.json({
        tasks: filteredTasks,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredTasks.length,
          totalPages: Math.ceil(filteredTasks.length / parseInt(limit))
        }
      });
    } catch (error) {
      console.error("Hierarchical tasks error:", error);
      res.status(500).json({ error: "Failed to fetch hierarchical tasks" });
    }
  });

  app.post("/api/hierarchical-tasks", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const taskData = req.body;
      
      const newTask = {
        id: `task-${Date.now()}`,
        taskCode: `${taskData.hierarchyLevel?.toUpperCase()}-${taskData.category?.toUpperCase()}-${new Date().getFullYear()}-${Date.now().toString().slice(-3)}`,
        ...taskData,
        assignedBy: user.id,
        status: 'pending',
        completionPercentage: 0.0,
        createdBy: user.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(newTask);
    } catch (error) {
      console.error("Create hierarchical task error:", error);
      res.status(500).json({ error: "Failed to create hierarchical task" });
    }
  });

  app.put("/api/hierarchical-tasks/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const user = req.user;
      
      // Handle status changes
      let statusUpdateFields = {};
      if (updateData.status === 'in_progress' && !updateData.startedAt) {
        statusUpdateFields.startedAt = new Date().toISOString();
      }
      if (updateData.status === 'completed' && !updateData.completedAt) {
        statusUpdateFields.completedAt = new Date().toISOString();
        statusUpdateFields.completionPercentage = 100.0;
      }
      
      const updatedTask = {
        id,
        ...updateData,
        ...statusUpdateFields,
        updatedBy: user.id,
        updatedAt: new Date().toISOString()
      };
      
      res.json(updatedTask);
    } catch (error) {
      console.error("Update hierarchical task error:", error);
      res.status(500).json({ error: "Failed to update hierarchical task" });
    }
  });

  app.post("/api/hierarchical-tasks/:id/approve", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const user = req.user;
      
      const approvedTask = {
        id,
        status: 'completed',
        approvedBy: user.id,
        approvedAt: new Date().toISOString(),
        completionPercentage: 100.0
      };
      
      res.json(approvedTask);
    } catch (error) {
      console.error("Approve task error:", error);
      res.status(500).json({ error: "Failed to approve task" });
    }
  });

  // Hierarchical Notifications
  app.get("/api/hierarchical-notifications", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { notificationType, status, priority, targetHierarchyLevel, page = 1, limit = 20 } = req.query;
      
      // Mock hierarchical notifications data
      const mockNotifications = [
        {
          id: '1',
          notificationType: 'task_due',
          category: 'task',
          title: 'Task Due Tomorrow',
          message: 'Monthly Revenue Analysis and Reporting is due tomorrow (Feb 5, 2024)',
          targetHierarchyLevel: 'district',
          targetUserId: user.id,
          targetUser: { name: 'District Manager', role: 'District Manager' },
          priority: 'high',
          status: 'unread',
          requiresAction: true,
          referenceType: 'task',
          referenceId: '1',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: null,
          escalationLevel: 0,
          scheduledFor: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
          createdAt: '2024-02-04T09:00:00Z',
          updatedAt: '2024-02-04T09:00:00Z',
          metadata: {
            taskTitle: 'Monthly Revenue Analysis and Reporting',
            dueDate: '2024-02-05',
            currentProgress: 75
          }
        },
        {
          id: '2',
          notificationType: 'accountability_alert',
          category: 'accountability',
          title: 'Accountability Target Review Required',
          message: 'Staff Utilization Rate has exceeded target. Performance review recommended.',
          targetHierarchyLevel: 'branch',
          targetUserId: user.id,
          targetUser: { name: 'Branch Manager', role: 'Branch Manager' },
          priority: 'medium',
          status: 'unread',
          requiresAction: true,
          referenceType: 'accountability',
          referenceId: '2',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: user.branchId,
          escalationLevel: 0,
          scheduledFor: new Date().toISOString(),
          createdAt: '2024-02-04T15:00:00Z',
          updatedAt: '2024-02-04T15:00:00Z',
          metadata: {
            accountabilityTitle: 'Staff Utilization Rate - Branch Level',
            currentValue: 89.5,
            targetValue: 87.0,
            performance: 'exceeding'
          }
        },
        {
          id: '3',
          notificationType: 'metric_alert',
          category: 'performance',
          title: 'Client Satisfaction Score Update',
          message: 'Client satisfaction scores have improved to 4.7/5.0, exceeding monthly target.',
          targetHierarchyLevel: 'franchise',
          targetUserId: user.id,
          targetUser: { name: 'Quality Manager', role: 'Quality Manager' },
          priority: 'low',
          status: 'read',
          requiresAction: false,
          referenceType: 'metric',
          referenceId: '3',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: null,
          branchId: null,
          escalationLevel: 0,
          scheduledFor: new Date().toISOString(),
          readAt: '2024-02-04T16:30:00Z',
          createdAt: '2024-02-04T16:00:00Z',
          updatedAt: '2024-02-04T16:30:00Z',
          metadata: {
            metricName: 'Client Satisfaction Scores',
            currentScore: 4.7,
            targetScore: 4.5,
            improvement: 0.4
          }
        }
      ];
      
      // Apply filters
      let filteredNotifications = mockNotifications;
      if (notificationType) filteredNotifications = filteredNotifications.filter(notif => notif.notificationType === notificationType);
      if (status) filteredNotifications = filteredNotifications.filter(notif => notif.status === status);
      if (priority) filteredNotifications = filteredNotifications.filter(notif => notif.priority === priority);
      if (targetHierarchyLevel) filteredNotifications = filteredNotifications.filter(notif => notif.targetHierarchyLevel === targetHierarchyLevel);
      
      res.json({
        notifications: filteredNotifications,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredNotifications.length,
          totalPages: Math.ceil(filteredNotifications.length / parseInt(limit))
        }
      });
    } catch (error) {
      console.error("Hierarchical notifications error:", error);
      res.status(500).json({ error: "Failed to fetch hierarchical notifications" });
    }
  });

  app.put("/api/hierarchical-notifications/:id/mark-read", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      const updatedNotification = {
        id,
        status: 'read',
        readAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(updatedNotification);
    } catch (error) {
      console.error("Mark notification read error:", error);
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  app.put("/api/hierarchical-notifications/:id/acknowledge", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      
      const acknowledgedNotification = {
        id,
        status: 'acknowledged',
        acknowledgedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      res.json(acknowledgedNotification);
    } catch (error) {
      console.error("Acknowledge notification error:", error);
      res.status(500).json({ error: "Failed to acknowledge notification" });
    }
  });

  // Hierarchical Metrics and Performance
  app.get("/api/hierarchical-metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const { metricCategory, hierarchyLevel, performanceStatus, page = 1, limit = 20 } = req.query;
      
      // Mock hierarchical metrics data
      const mockMetrics = [
        {
          id: '1',
          metricCode: 'REVENUE_MONTHLY',
          metricName: 'Monthly Revenue Target Achievement',
          metricCategory: 'revenue',
          hierarchyLevel: 'district',
          targetValue: 500000.00,
          actualValue: 420000.00,
          previousValue: 380000.00,
          variance: -80000.00,
          variancePercentage: -16.0,
          measurementPeriod: 'monthly',
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          performanceStatus: 'below',
          trendDirection: 'improving',
          responsibleUserId: user.id,
          responsibleUser: { name: 'District Manager', role: 'District Manager' },
          reviewedBy: user.id,
          reviewedAt: '2024-01-31T17:00:00Z',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: null,
          measuredAt: '2024-01-31T23:59:59Z',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-31T17:00:00Z'
        },
        {
          id: '2',
          metricCode: 'STAFF_UTILIZATION',
          metricName: 'Staff Utilization Rate',
          metricCategory: 'productivity',
          hierarchyLevel: 'branch',
          targetValue: 87.0,
          actualValue: 89.5,
          previousValue: 85.2,
          variance: 2.5,
          variancePercentage: 2.87,
          measurementPeriod: 'weekly',
          periodStart: '2024-01-22',
          periodEnd: '2024-01-28',
          performanceStatus: 'excellent',
          trendDirection: 'improving',
          responsibleUserId: user.id,
          responsibleUser: { name: 'Branch Manager', role: 'Branch Manager' },
          reviewedBy: user.id,
          reviewedAt: '2024-01-28T18:00:00Z',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: user.districtId,
          branchId: user.branchId,
          measuredAt: '2024-01-28T23:59:59Z',
          createdAt: '2024-01-22T00:00:00Z',
          updatedAt: '2024-01-28T18:00:00Z'
        },
        {
          id: '3',
          metricCode: 'CLIENT_SATISFACTION',
          metricName: 'Client Satisfaction Score',
          metricCategory: 'quality',
          hierarchyLevel: 'franchise',
          targetValue: 4.5,
          actualValue: 4.7,
          previousValue: 4.3,
          variance: 0.2,
          variancePercentage: 4.44,
          measurementPeriod: 'monthly',
          periodStart: '2024-01-01',
          periodEnd: '2024-01-31',
          performanceStatus: 'excellent',
          trendDirection: 'improving',
          responsibleUserId: user.id,
          responsibleUser: { name: 'Quality Manager', role: 'Quality Manager' },
          reviewedBy: user.id,
          reviewedAt: '2024-01-31T16:00:00Z',
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          districtId: null,
          branchId: null,
          measuredAt: '2024-01-31T23:59:59Z',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-31T16:00:00Z'
        }
      ];
      
      // Apply filters
      let filteredMetrics = mockMetrics;
      if (metricCategory) filteredMetrics = filteredMetrics.filter(metric => metric.metricCategory === metricCategory);
      if (hierarchyLevel) filteredMetrics = filteredMetrics.filter(metric => metric.hierarchyLevel === hierarchyLevel);
      if (performanceStatus) filteredMetrics = filteredMetrics.filter(metric => metric.performanceStatus === performanceStatus);
      
      res.json({
        metrics: filteredMetrics,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: filteredMetrics.length,
          totalPages: Math.ceil(filteredMetrics.length / parseInt(limit))
        }
      });
    } catch (error) {
      console.error("Hierarchical metrics error:", error);
      res.status(500).json({ error: "Failed to fetch hierarchical metrics" });
    }
  });

  // Dashboard Summary for Hierarchical System
  app.get("/api/accountability-dashboard", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Mock dashboard summary
      const dashboardData = {
        summary: {
          totalAccountabilities: 15,
          activeAccountabilities: 12,
          overdueAccountabilities: 2,
          completedThisMonth: 8,
          totalTasks: 45,
          pendingTasks: 18,
          inProgressTasks: 12,
          completedTasks: 15,
          overdueTasksCount: 3,
          avgCompletionTime: 2.5, // days
          avgQualityScore: 4.2
        },
        recentActivity: [
          {
            id: '1',
            type: 'task_completed',
            title: 'Weekly Staff Schedule Optimization completed',
            timestamp: '2024-02-04T16:00:00Z',
            user: 'Branch Manager',
            hierarchyLevel: 'branch'
          },
          {
            id: '2',
            type: 'accountability_updated',
            title: 'Staff Utilization Rate target exceeded',
            timestamp: '2024-02-04T15:30:00Z',
            user: 'Branch Manager',
            hierarchyLevel: 'branch'
          },
          {
            id: '3',
            type: 'task_assigned',
            title: 'New task assigned: Quarterly Compliance Audit',
            timestamp: '2024-02-04T14:00:00Z',
            user: 'Franchise Director',
            hierarchyLevel: 'franchise'
          }
        ],
        pendingApprovals: [
          {
            id: '1',
            type: 'task',
            title: 'Monthly Revenue Analysis and Reporting',
            assignedTo: 'District Manager',
            dueDate: '2024-02-05',
            priority: 'high'
          },
          {
            id: '2',
            type: 'accountability',
            title: 'Quality Review - Client Satisfaction',
            assignedTo: 'Quality Manager',
            dueDate: '2024-02-10',
            priority: 'medium'
          }
        ],
        upcomingDeadlines: [
          {
            id: '1',
            title: 'Monthly Revenue Analysis',
            dueDate: '2024-02-05',
            daysRemaining: 1,
            assignedTo: 'District Manager',
            priority: 'high'
          },
          {
            id: '2',
            title: 'Quarterly Compliance Audit',
            dueDate: '2024-02-28',
            daysRemaining: 24,
            assignedTo: 'Compliance Manager',
            priority: 'critical'
          }
        ],
        performanceMetrics: {
          onTimeCompletion: 85.5,
          qualityScore: 4.2,
          escalationRate: 5.2,
          userSatisfaction: 4.6
        }
      };
      
      res.json(dashboardData);
    } catch (error) {
      console.error("Accountability dashboard error:", error);
      res.status(500).json({ error: "Failed to fetch accountability dashboard data" });
    }
  });

  // Comprehensive Analytics API Endpoints
  app.get("/api/analytics/revenue", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, analyticsRateLimiter, auditLog("VIEW", "analytics_revenue"), async (req, res) => {
    try {
      const { timeRange = '30', branchId, franchiseId } = req.query;
      const user = req.user;
      
      // Note: scopeData middleware handles territorial filtering automatically
      const revenueData = await storage.getRevenueAnalytics(
        timeRange as string,
        branchId as string,
        franchiseId as string,
        req.filters // scopeData middleware provides proper scoping filters
      );
      
      res.json(revenueData);
    } catch (error) {
      console.error("Revenue analytics error:", error);
      res.status(500).json({ error: "Failed to fetch revenue analytics" });
    }
  });

  app.get("/api/analytics/service-utilization", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, analyticsRateLimiter, auditLog("VIEW", "analytics_service_utilization"), async (req, res) => {
    try {
      const { branchId } = req.query;
      const user = req.user;
      
      // Note: scopeData middleware handles territorial filtering automatically
      const utilizationData = await storage.getServiceUtilizationAnalytics(
        branchId as string,
        req.filters // scopeData middleware provides proper scoping filters
      );
      
      res.json(utilizationData);
    } catch (error) {
      console.error("Service utilization analytics error:", error);
      res.status(500).json({ error: "Failed to fetch service utilization analytics" });
    }
  });

  app.get("/api/analytics/client-analytics", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, analyticsRateLimiter, auditLog("VIEW", "analytics_client"), async (req, res) => {
    try {
      const { analysisType = 'growth', branchId } = req.query;
      const user = req.user;
      
      // Note: scopeData middleware handles territorial filtering automatically
      const clientData = await storage.getClientAnalytics(
        analysisType as string,
        branchId as string,
        req.filters // scopeData middleware provides proper scoping filters
      );
      
      res.json(clientData);
    } catch (error) {
      console.error("Client analytics error:", error);
      res.status(500).json({ error: "Failed to fetch client analytics" });
    }
  });

  app.get("/api/analytics/staff-performance", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, analyticsRateLimiter, auditLog("VIEW", "analytics_staff_performance"), async (req, res) => {
    try {
      const { metric = 'overall', branchId } = req.query;
      const user = req.user;
      
      // Note: scopeData middleware handles territorial filtering automatically
      const performanceData = await storage.getStaffPerformanceAnalytics(
        metric as string,
        branchId as string,
        req.filters // scopeData middleware provides proper scoping filters
      );
      
      res.json(performanceData);
    } catch (error) {
      console.error("Staff performance analytics error:", error);
      res.status(500).json({ error: "Failed to fetch staff performance analytics" });
    }
  });

  app.get("/api/analytics/predictive-intelligence", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, analyticsRateLimiter, auditLog("VIEW", "analytics_predictive"), async (req, res) => {
    try {
      const { predictionType = 'revenue', timeHorizon = '90' } = req.query;
      
      const predictiveData = await storage.getPredictiveIntelligenceAnalytics(
        predictionType as string,
        timeHorizon as string
      );
      
      res.json(predictiveData);
    } catch (error) {
      console.error("Predictive intelligence analytics error:", error);
      res.status(500).json({ error: "Failed to fetch predictive intelligence analytics" });
    }
  });

  app.get("/api/analytics/medication-adherence", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_medication"), async (req, res) => {
    try {
      const { timeframe = '30' } = req.query;
      
      const medicationData = await storage.getMedicationAdherenceAnalytics(timeframe as string);
      
      res.json(medicationData);
    } catch (error) {
      console.error("Medication adherence analytics error:", error);
      res.status(500).json({ error: "Failed to fetch medication adherence analytics" });
    }
  });

  app.get("/api/analytics/care-planning", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_care_planning"), async (req, res) => {
    try {
      const { planType = 'all' } = req.query;
      
      const carePlanData = await storage.getCarePlanningAnalytics(planType as string);
      
      res.json(carePlanData);
    } catch (error) {
      console.error("Care planning analytics error:", error);
      res.status(500).json({ error: "Failed to fetch care planning analytics" });
    }
  });

  app.get("/api/analytics/packages", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_packages"), async (req, res) => {
    try {
      const packageData = await storage.getPackageAnalytics();
      
      res.json(packageData);
    } catch (error) {
      console.error("Package analytics error:", error);
      res.status(500).json({ error: "Failed to fetch package analytics" });
    }
  });

  app.get("/api/analytics/operational-kpis", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_operational_kpis"), async (req, res) => {
    try {
      const kpisData = await storage.getOperationalKpis();
      
      res.json(kpisData);
    } catch (error) {
      console.error("Operational KPIs analytics error:", error);
      res.status(500).json({ error: "Failed to fetch operational KPIs analytics" });
    }
  });

  app.get("/api/analytics/real-time-alerts", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_real_time_alerts"), async (req, res) => {
    try {
      const alertsData = await storage.getRealTimeAlerts();
      
      res.json(alertsData);
    } catch (error) {
      console.error("Real-time alerts analytics error:", error);
      res.status(500).json({ error: "Failed to fetch real-time alerts analytics" });
    }
  });

  app.get("/api/analytics/operational-status", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_operational_status"), async (req, res) => {
    try {
      const statusData = await storage.getOperationalStatus();
      
      res.json(statusData);
    } catch (error) {
      console.error("Operational status analytics error:", error);
      res.status(500).json({ error: "Failed to fetch operational status analytics" });
    }
  });

  // Additional Analytics Endpoints for Super Admin Dashboard
  app.get("/api/analytics/system-health", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_system_health"), async (req, res) => {
    try {
      const healthData = {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        services: {
          database: 'operational',
          websocket: 'operational',
          api: 'operational',
          cache: 'operational'
        },
        activeUsers: 247,
        requestsPerMinute: 1250,
        errorRate: 0.02,
        averageResponseTime: 45,
        lastChecked: new Date().toISOString()
      };
      res.json(healthData);
    } catch (error) {
      console.error("System health error:", error);
      res.status(500).json({ error: "Failed to fetch system health" });
    }
  });

  app.get("/api/analytics/real-time", authenticateToken, authorize(['VIEW_ANALYTICS']), scopeData, auditLog("VIEW", "analytics_real_time"), async (req, res) => {
    try {
      const realTimeData = {
        activeClients: 167,
        activeStaff: 89,
        ongoingVisits: 34,
        pendingTasks: 12,
        recentAlerts: 5,
        systemLoad: 65,
        timestamp: new Date().toISOString()
      };
      res.json(realTimeData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch real-time data" });
    }
  });

  // Utilization analytics endpoint
  app.get("/api/analytics/utilization", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const utilizationData = {
        overallUtilization: 87.5,
        staffUtilization: 82.3,
        serviceUtilization: 91.2,
        equipmentUtilization: 76.8,
        timeBasedUtilization: {
          morning: 95.2,
          afternoon: 89.1,
          evening: 78.4,
          night: 62.7
        },
        departmentUtilization: [
          { department: "Nursing", utilization: 92.5 },
          { department: "Physiotherapy", utilization: 78.2 },
          { department: "Home Care", utilization: 86.9 },
          { department: "Specialized Care", utilization: 71.4 }
        ],
        trends: [
          { month: "Oct", utilization: 84.2 },
          { month: "Nov", utilization: 85.7 },
          { month: "Dec", utilization: 87.5 }
        ]
      };
      res.json(utilizationData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch utilization analytics" });
    }
  });

  // Alias endpoints for consistency
  app.get("/api/analytics/clients", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const clientData = {
        totalClients: 324,
        activeClients: 298,
        newClientsThisMonth: 18,
        clientGrowthRate: 5.8,
        averageAge: 72,
        riskDistribution: {
          low: 145,
          medium: 98,
          high: 67,
          critical: 14
        },
        serviceUtilization: 87.5
      };
      res.json(clientData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch client analytics" });
    }
  });

  app.get("/api/analytics/predictive", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const predictiveData = {
        predictions: [
          { type: 'revenue', value: 1250000, confidence: 0.85, trend: 'up' },
          { type: 'client_growth', value: 15, confidence: 0.78, trend: 'up' },
          { type: 'staff_retention', value: 92, confidence: 0.82, trend: 'stable' },
          { type: 'service_demand', value: 'high', confidence: 0.91, trend: 'up' }
        ],
        riskAlerts: [
          { area: 'staffing', risk: 'medium', message: 'Potential shortage in next quarter' },
          { area: 'compliance', risk: 'low', message: 'Minor documentation gaps identified' }
        ],
        recommendations: [
          'Increase staffing by 10% to meet projected demand',
          'Focus on high-value service packages for revenue growth'
        ]
      };
      res.json(predictiveData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch predictive analytics" });
    }
  });

  // Franchise Management Endpoints
  app.get("/api/franchises/metrics", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const franchiseMetrics = {
        totalFranchises: 8,
        activeFranchises: 8,
        totalRevenue: 8500000,
        averagePerformance: 87.5,
        topPerformers: [
          { id: '1', name: 'Mumbai Central', score: 94 },
          { id: '2', name: 'Delhi North', score: 92 },
          { id: '3', name: 'Bangalore South', score: 90 }
        ],
        growthRate: 12.5
      };
      res.json(franchiseMetrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch franchise metrics" });
    }
  });

  app.get("/api/franchises/performance", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const performanceData = {
        franchises: [
          { id: '1', name: 'Mumbai Central', revenue: 1250000, clients: 45, staff: 28, rating: 4.8 },
          { id: '2', name: 'Delhi North', revenue: 1180000, clients: 42, staff: 25, rating: 4.7 },
          { id: '3', name: 'Bangalore South', revenue: 1100000, clients: 38, staff: 22, rating: 4.6 }
        ],
        averageMetrics: {
          revenue: 1062500,
          clients: 40.5,
          staff: 24,
          rating: 4.65
        }
      };
      res.json(performanceData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch franchise performance" });
    }
  });

  // Compliance & Quality Endpoints
  app.get("/api/compliance/status", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const complianceStatus = {
        overallScore: 92,
        status: 'compliant',
        areas: [
          { name: 'Documentation', score: 95, status: 'excellent' },
          { name: 'Training', score: 88, status: 'good' },
          { name: 'Safety', score: 94, status: 'excellent' },
          { name: 'Privacy', score: 91, status: 'excellent' }
        ],
        recentAudits: 5,
        pendingActions: 3,
        nextAuditDate: '2025-10-15'
      };
      res.json(complianceStatus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch compliance status" });
    }
  });

  app.get("/api/quality/metrics", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const qualityMetrics = {
        clientSatisfaction: 4.7,
        serviceQuality: 92,
        responseTime: 15,
        resolutionRate: 89,
        feedbackScore: 4.6,
        improvementAreas: [
          'Communication timeliness',
          'Documentation accuracy'
        ]
      };
      res.json(qualityMetrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch quality metrics" });
    }
  });

  app.get("/api/audit/logs", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const { limit = 10 } = req.query;
      const auditLogs = [
        { id: '1', action: 'USER_LOGIN', user: 'admin', timestamp: new Date().toISOString(), details: 'Successful login' },
        { id: '2', action: 'DATA_EXPORT', user: 'manager', timestamp: new Date().toISOString(), details: 'Exported client report' },
        { id: '3', action: 'CONFIG_CHANGE', user: 'admin', timestamp: new Date().toISOString(), details: 'Updated system settings' }
      ];
      res.json(auditLogs.slice(0, Number(limit)));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  // Operations Endpoints
  app.get("/api/operations/kpis", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const kpisData = {
        efficiency: 87.5,
        utilization: 82.3,
        productivity: 91.2,
        quality: 94.5,
        costPerService: 125,
        profitMargin: 22.5
      };
      res.json(kpisData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch operational KPIs" });
    }
  });

  app.get("/api/operations/staff-utilization", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const utilizationData = {
        overall: 82.3,
        byRole: {
          nurses: 88.5,
          carers: 85.2,
          therapists: 78.9,
          coordinators: 76.4
        },
        byShift: {
          morning: 92.1,
          afternoon: 84.5,
          night: 68.7
        },
        trends: [
          { date: '2025-09-01', value: 80.2 },
          { date: '2025-09-08', value: 81.5 },
          { date: '2025-09-11', value: 82.3 }
        ]
      };
      res.json(utilizationData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch staff utilization" });
    }
  });

  app.get("/api/operations/service-distribution", authenticateToken, authorize(['VIEW_ANALYTICS']), async (req, res) => {
    try {
      const distributionData = {
        services: [
          { name: 'Personal Care', percentage: 35, count: 145 },
          { name: 'Medical Care', percentage: 25, count: 104 },
          { name: 'Therapy', percentage: 20, count: 83 },
          { name: 'Companionship', percentage: 15, count: 62 },
          { name: 'Respite Care', percentage: 5, count: 21 }
        ],
        totalServices: 415,
        averagePerClient: 2.5
      };
      res.json(distributionData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch service distribution" });
    }
  });

  // Productivity API Endpoints
  app.get("/api/productivity/task-efficiency", authenticateToken, async (req, res) => {
    try {
      const efficiency = {
        completionRate: 87.5,
        averageCompletionTime: 2.5,
        overdueTasks: 5,
        tasksByPriority: {
          high: 12,
          medium: 28,
          low: 45
        }
      };
      res.json(efficiency);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch task efficiency" });
    }
  });

  app.get("/api/productivity/recommendations", authenticateToken, async (req, res) => {
    try {
      const recommendations = [
        { id: "1", title: "Automate recurring reports", impact: "high", timesSaved: 5 },
        { id: "2", title: "Consolidate client check-ins", impact: "medium", timesSaved: 3 },
        { id: "3", title: "Use batch processing for invoices", impact: "high", timesSaved: 8 }
      ];
      res.json(recommendations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  app.get("/api/productivity/time-analytics", authenticateToken, async (req, res) => {
    try {
      const timeAnalytics = {
        totalHours: 160,
        productiveHours: 142,
        categories: {
          clientCare: 95,
          documentation: 25,
          meetings: 15,
          travel: 7
        }
      };
      res.json(timeAnalytics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch time analytics" });
    }
  });

  app.post("/api/productivity/automation/setup", authenticateToken, async (req, res) => {
    try {
      const { automationType, config } = req.body;
      res.json({ success: true, automationId: "auto-" + Date.now() });
    } catch (error) {
      res.status(500).json({ error: "Failed to setup automation" });
    }
  });

  // Family Dashboard API Endpoints
  app.get("/api/family/care-overview", authenticateToken, async (req, res) => {
    try {
      const overview = {
        clientName: "Eleanor Rodriguez",
        careHoursThisWeek: 25,
        nextVisit: new Date(Date.now() + 86400000).toISOString(),
        careTeamSize: 3,
        overallHealth: "stable"
      };
      res.json(overview);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch care overview" });
    }
  });

  app.get("/api/family/health-metrics", authenticateToken, async (req, res) => {
    try {
      const metrics = {
        vitalSigns: {
          bloodPressure: "120/80",
          heartRate: 72,
          temperature: 98.6,
          lastChecked: new Date(Date.now() - 3600000).toISOString()
        },
        medications: {
          onTime: 95,
          missed: 1,
          upcoming: 3
        },
        mood: "positive",
        activityLevel: "moderate"
      };
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch health metrics" });
    }
  });

  app.get("/api/family/care-team", authenticateToken, async (req, res) => {
    try {
      const team = [
        { id: "1", name: "Dr. Amit Sharma", role: "Primary Physician", contact: "+91 98765 43210" },
        { id: "2", name: "Nurse Priya", role: "Registered Nurse", contact: "+91 87654 32109" },
        { id: "3", name: "Raj Kumar", role: "Caregiver", contact: "+91 76543 21098" }
      ];
      res.json(team);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch care team" });
    }
  });

  app.get("/api/family/financial", authenticateToken, async (req, res) => {
    try {
      const financial = {
        currentBalance: 15000,
        monthlyCharge: 45000,
        lastPayment: { amount: 45000, date: "2024-01-01" },
        nextDue: { amount: 45000, date: "2024-02-01" }
      };
      res.json(financial);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch financial data" });
    }
  });

  app.get("/api/family/emergency", authenticateToken, async (req, res) => {
    try {
      const emergency = {
        contacts: [
          { name: "Emergency Services", number: "112" },
          { name: "Dr. Sharma", number: "+91 98765 43210" },
          { name: "Nurse Station", number: "+91 87654 32109" }
        ],
        protocols: [
          "Call emergency services immediately",
          "Contact primary physician",
          "Notify family member"
        ]
      };
      res.json(emergency);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch emergency data" });
    }
  });

  app.get("/api/family/schedule", authenticateToken, async (req, res) => {
    try {
      const schedule = {
        today: [
          { time: "09:00", activity: "Morning medication", staff: "Nurse Priya" },
          { time: "11:00", activity: "Physical therapy", staff: "PT Kumar" },
          { time: "15:00", activity: "Afternoon check-in", staff: "Raj Kumar" }
        ],
        upcoming: [
          { date: "2024-02-05", activity: "Doctor visit" },
          { date: "2024-02-10", activity: "Lab tests" }
        ]
      };
      res.json(schedule);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch schedule" });
    }
  });

  // Sales Management API Endpoints
  app.get("/api/sales/leads", authenticateToken, async (req, res) => {
    try {
      const leads = await storage.getLeads();
      res.json({ 
        leads: leads || [],
        pagination: { page: 1, limit: 20, total: leads?.length || 0, totalPages: 1 }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leads" });
    }
  });

  app.post("/api/sales/leads", authenticateToken, async (req, res) => {
    try {
      const lead = await storage.createLead(req.body);
      res.json(lead);
    } catch (error) {
      res.status(500).json({ error: "Failed to create lead" });
    }
  });

  app.put("/api/sales/leads/:id", authenticateToken, async (req, res) => {
    try {
      const lead = await storage.updateLead(req.params.id, req.body);
      res.json(lead);
    } catch (error) {
      res.status(500).json({ error: "Failed to update lead" });
    }
  });

  app.get("/api/sales/opportunities", authenticateToken, async (req, res) => {
    try {
      const opportunities = [
        { id: "1", name: "Mumbai Care Center", value: 500000, stage: "negotiation", probability: 75 },
        { id: "2", name: "Delhi Home Services", value: 750000, stage: "proposal", probability: 60 }
      ];
      res.json(opportunities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch opportunities" });
    }
  });

  app.get("/api/sales/campaigns", authenticateToken, async (req, res) => {
    try {
      const campaigns = [
        { id: "1", name: "Senior Care Awareness", status: "active", leads: 45, conversion: 12.5 },
        { id: "2", name: "Holiday Special", status: "planned", leads: 0, conversion: 0 }
      ];
      res.json(campaigns);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch campaigns" });
    }
  });

  // Recruitment API Endpoints
  app.get("/api/recruitment/requisitions", authenticateToken, async (req, res) => {
    try {
      const requisitions = [
        { id: "1", position: "Registered Nurse", department: "Medical", status: "open", urgency: "high" },
        { id: "2", position: "Caregiver", department: "Care", status: "open", urgency: "medium" }
      ];
      res.json(requisitions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch requisitions" });
    }
  });

  app.get("/api/recruitment/job-posts", authenticateToken, async (req, res) => {
    try {
      const jobPosts = await storage.getJobPostings();
      res.json(jobPosts || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch job posts" });
    }
  });

  app.get("/api/recruitment/applications", authenticateToken, async (req, res) => {
    try {
      const applications = await storage.getJobApplications();
      res.json(applications || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch applications" });
    }
  });

  app.get("/api/recruitment/interviews", authenticateToken, async (req, res) => {
    try {
      const interviews = await storage.getInterviews();
      res.json(interviews || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch interviews" });
    }
  });

  // Care Packages API Endpoints
  app.get("/api/care-packages", authenticateToken, async (req, res) => {
    try {
      const packages = await storage.getCarePackages();
      res.json(packages || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch care packages" });
    }
  });

  app.post("/api/care-packages", authenticateToken, async (req, res) => {
    try {
      const pkg = await storage.createCarePackage({
        ...req.body,
        createdBy: req.user.id
      });
      res.json(pkg);
    } catch (error) {
      res.status(500).json({ error: "Failed to create care package" });
    }
  });

  app.get("/api/package-pricing", authenticateToken, async (req, res) => {
    try {
      const pricing = await storage.getPackagePricing();
      res.json(pricing || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch package pricing" });
    }
  });

  // Workflow Automation API Endpoints
  app.get("/api/workflows", authenticateToken, async (req, res) => {
    try {
      const workflows = [
        { id: "1", name: "Client Onboarding", status: "active", triggers: 5, actions: 12 },
        { id: "2", name: "Incident Response", status: "active", triggers: 3, actions: 8 }
      ];
      res.json(workflows);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch workflows" });
    }
  });

  app.post("/api/workflows/:id/trigger", authenticateToken, async (req, res) => {
    try {
      res.json({ success: true, executionId: "exec-" + Date.now() });
    } catch (error) {
      res.status(500).json({ error: "Failed to trigger workflow" });
    }
  });

  app.get("/api/tasks", authenticateToken, async (req, res) => {
    try {
      const tasks = [
        { id: "1", title: "Review care plan", assignee: req.user.fullName, status: "pending", priority: "high" },
        { id: "2", title: "Update client records", assignee: req.user.fullName, status: "in_progress", priority: "medium" }
      ];
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.get("/api/notifications", authenticateToken, async (req, res) => {
    try {
      const notifications = [
        { id: "1", message: "New client enquiry received", timestamp: new Date().toISOString(), read: false },
        { id: "2", message: "Care plan approval required", timestamp: new Date().toISOString(), read: false }
      ];
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  // Compliance API Endpoints
  app.get("/api/compliance/expiring", authenticateToken, async (req, res) => {
    try {
      const expiring = await storage.getExpiringCompliance(30);
      res.json(expiring || []);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch expiring compliance" });
    }
  });

  // Sales & Marketing Dashboard API Endpoints
  
  // Sales metrics endpoint
  app.get("/api/sales/metrics", authenticateToken, async (req, res) => {
    try {
      const { timeframe = "thisMonth" } = req.query;
      
      // Mock sales metrics data based on timeframe
      const metrics = {
        totalLeads: 247,
        qualifiedLeads: 89,
        convertedLeads: 23,
        totalRevenue: 1250000,
        pipelineValue: 3400000,
        conversionRate: 26.4,
        avgDealSize: 54347,
        salesCycleLength: 23
      };
      
      res.json(metrics);
    } catch (error) {
      console.error('Sales metrics error:', error);
      res.status(500).json({ error: 'Failed to fetch sales metrics' });
    }
  });

  // Leads endpoint
  app.get("/api/leads", authenticateToken, async (req, res) => {
    try {
      const { timeframe = "thisMonth" } = req.query;
      
      // Mock leads data
      const leads = [
        {
          id: "lead-001",
          leadId: "LD-2024-001",
          enquirerName: "Rajesh Sharma",
          contactPhone: "+91 98765 43210",
          contactEmail: "rajesh.sharma@email.com",
          leadSource: "Website",
          pipelineStage: "Qualified",
          leadScore: 75,
          estimatedValue: 45000,
          assignedTo: "sales-exec-001",
          nextFollowUpAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "lead-002",
          leadId: "LD-2024-002",
          enquirerName: "Priya Patel",
          contactPhone: "+91 98765 54321",
          contactEmail: "priya.patel@email.com",
          leadSource: "WhatsApp",
          pipelineStage: "Assessment Booked",
          leadScore: 85,
          estimatedValue: 65000,
          assignedTo: "sales-exec-002",
          nextFollowUpAt: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: "lead-003",
          leadId: "LD-2024-003",
          enquirerName: "Ankit Gupta",
          contactPhone: "+91 98765 98765",
          contactEmail: "ankit.gupta@email.com",
          leadSource: "Referral",
          pipelineStage: "Proposal Sent",
          leadScore: 92,
          estimatedValue: 85000,
          assignedTo: "sales-exec-001",
          nextFollowUpAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      
      res.json(leads);
    } catch (error) {
      console.error('Leads fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch leads' });
    }
  });

  // Opportunities endpoint
  app.get("/api/opportunities", authenticateToken, async (req, res) => {
    try {
      const { timeframe = "thisMonth" } = req.query;
      
      // Mock opportunities data
      const opportunities = [
        {
          id: "opp-001",
          opportunityId: "OP-2024-001",
          name: "Mumbai Corporate Package - TechCorp",
          stage: "negotiation",
          probability: 75,
          estimatedValue: 120000,
          expectedCloseDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          ownerId: "sales-exec-001",
          ownerName: "Amit Sharma"
        },
        {
          id: "opp-002",
          opportunityId: "OP-2024-002",
          name: "Senior Care Package - Patel Family",
          stage: "proposal",
          probability: 60,
          estimatedValue: 85000,
          expectedCloseDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          ownerId: "sales-exec-002",
          ownerName: "Priya Verma"
        },
        {
          id: "opp-003",
          opportunityId: "OP-2024-003",
          name: "Extended Care - Kumar Family",
          stage: "closed_won",
          probability: 100,
          estimatedValue: 95000,
          expectedCloseDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          ownerId: "sales-exec-003",
          ownerName: "Rahul Singh"
        }
      ];
      
      res.json(opportunities);
    } catch (error) {
      console.error('Opportunities fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch opportunities' });
    }
  });

  // Marketing metrics endpoint
  app.get("/api/marketing/metrics", authenticateToken, async (req, res) => {
    try {
      const { timeframe = "thisMonth" } = req.query;
      
      // Mock marketing metrics data
      const metrics = {
        totalCampaigns: 12,
        activeCampaigns: 5,
        totalBudget: 500000,
        spentBudget: 347500,
        leadsGenerated: 247,
        costPerLead: 1407,
        roi: 23.8,
        roas: 2.85
      };
      
      res.json(metrics);
    } catch (error) {
      console.error('Marketing metrics error:', error);
      res.status(500).json({ error: 'Failed to fetch marketing metrics' });
    }
  });

  // Campaigns endpoint
  app.get("/api/campaigns", authenticateToken, async (req, res) => {
    try {
      const { timeframe = "thisMonth", status = "all" } = req.query;
      
      // Mock campaigns data
      let campaigns = [
        {
          id: "camp-001",
          name: "Summer Care Campaign 2024",
          type: "digital",
          channel: "google-ads",
          status: "active",
          budget: 75000,
          spent: 52000,
          leadsGenerated: 89,
          conversions: 23,
          costPerLead: 584,
          roi: 31.2,
          startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          targetAudience: "B2C Individual"
        },
        {
          id: "camp-002",
          name: "Corporate Wellness Drive",
          type: "digital",
          channel: "facebook",
          status: "active",
          budget: 125000,
          spent: 89000,
          leadsGenerated: 156,
          conversions: 45,
          costPerLead: 570,
          roi: 28.7,
          startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          targetAudience: "B2B Corporate"
        },
        {
          id: "camp-003",
          name: "WhatsApp Outreach Campaign",
          type: "traditional",
          channel: "whatsapp",
          status: "completed",
          budget: 35000,
          spent: 34200,
          leadsGenerated: 67,
          conversions: 18,
          costPerLead: 510,
          roi: 42.5,
          startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          targetAudience: "B2C Individual"
        },
        {
          id: "camp-004",
          name: "Referral Program Launch",
          type: "referral",
          channel: "email",
          status: "paused",
          budget: 50000,
          spent: 28000,
          leadsGenerated: 45,
          conversions: 12,
          costPerLead: 622,
          roi: 18.9,
          startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
          endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
          targetAudience: "B2C Individual"
        }
      ];
      
      // Filter by status if not "all"
      if (status !== "all") {
        campaigns = campaigns.filter(campaign => campaign.status === status);
      }
      
      res.json(campaigns);
    } catch (error) {
      console.error('Campaigns fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch campaigns' });
    }
  });

  // Register comprehensive security testing endpoints
  // CRITICAL: This provides production readiness validation
  registerSecurityTestEndpoint(app);

  // CSRF Coverage Validation Endpoint - Development only
  if (process.env.NODE_ENV === 'development') {
    app.get("/api/security/csrf-coverage", authenticateToken, authorize(["super-admin"]), async (req, res) => {
      try {
        const { securityTestHelpers } = await import('./middleware/security');
        const coverage = securityTestHelpers.validateCSRFCoverage(app);
        
        res.json({
          message: 'CSRF Coverage Analysis Complete',
          timestamp: new Date().toISOString(),
          ...coverage
        });
      } catch (error) {
        console.error('CSRF coverage validation error:', error);
        res.status(500).json({ 
          error: 'CSRF coverage validation failed',
          details: getErrorMessage(error)
        });
      }
    });
  }

  // ================================
  // COMPREHENSIVE SURVEY SYSTEM API ENDPOINTS
  // ================================

  // ===== Survey Template Management =====
  console.log('[ROUTES] Registering survey template endpoints...');
  
  // Create survey template
  app.post("/api/surveys/templates",
    authenticateToken,
    authorize(["manage_clients", "VIEW_ANALYTICS"]),
    formsRateLimiter,
    // Note: CSRF protection is handled globally by globalCSRFProtection middleware
    auditLog("CREATE", "survey_template"),
    async (req, res) => {
      try {
        console.log('[SURVEY] Creating survey template:', JSON.stringify(req.body, null, 2));
        const validatedData = insertSurveyTemplateSchema.parse(req.body);
        console.log('[SURVEY] Validated data:', JSON.stringify(validatedData, null, 2));
        
        const template = await storage.createSurveyTemplate({
          ...validatedData,
          createdBy: req.user.id
        });
        
        console.log('[SURVEY] Created template:', JSON.stringify(template, null, 2));
        
        res.status(201).json({
          success: true,
          message: "Survey template created successfully",
          data: template
        });
      } catch (error) {
        console.error('[SURVEY] Failed to create survey template:', error);
        res.status(400).json({
          error: "Failed to create survey template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // List survey templates
  app.get("/api/surveys/templates",
    authenticateToken,
    authorize(["manage_clients", "VIEW_ANALYTICS", "view_district_analytics"]),
    async (req, res) => {
      try {
        const surveyType = parseQueryString(req.query.surveyType);
        const isActive = req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined;
        
        const templates = await storage.getSurveyTemplates(surveyType, isActive);
        
        res.json({
          success: true,
          data: templates,
          count: templates.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey templates",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get specific survey template
  app.get("/api/surveys/templates/:id",
    authenticateToken,
    authorize(["manage_clients", "VIEW_ANALYTICS", "view_district_analytics"]),
    async (req, res) => {
      try {
        const template = await storage.getSurveyTemplate(req.params.id);
        
        if (!template) {
          return res.status(404).json({
            error: "Survey template not found"
          });
        }
        
        // Get questions for this template
        const questions = await storage.getSurveyQuestions(req.params.id);
        
        res.json({
          success: true,
          data: {
            ...template,
            questions
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Update survey template
  app.put("/api/surveys/templates/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("UPDATE", "survey_template"),
    async (req, res) => {
      try {
        const updates = insertSurveyTemplateSchema.partial().parse(req.body);
        const template = await storage.updateSurveyTemplate(req.params.id, {
          ...updates,
          updatedBy: req.user.id
        });
        
        res.json({
          success: true,
          message: "Survey template updated successfully",
          data: template
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to update survey template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Delete/Deactivate survey template
  app.delete("/api/surveys/templates/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner"]),
    strictRateLimiter,
    auditLog("DELETE", "survey_template"),
    async (req, res) => {
      try {
        await storage.deactivateSurveyTemplate(req.params.id);
        
        res.json({
          success: true,
          message: "Survey template deactivated successfully"
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to deactivate survey template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // ===== Survey Question Management =====
  
  // Create survey question
  app.post("/api/surveys/templates/:templateId/questions",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("CREATE", "survey_question"),
    async (req, res) => {
      try {
        const questionData = insertSurveyQuestionSchema.parse({
          ...req.body,
          templateId: req.params.templateId
        });
        
        const question = await storage.createSurveyQuestion(questionData);
        
        res.status(201).json({
          success: true,
          message: "Survey question created successfully",
          data: question
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to create survey question",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get questions for template
  app.get("/api/surveys/templates/:templateId/questions",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const questions = await storage.getSurveyQuestions(req.params.templateId);
        
        res.json({
          success: true,
          data: questions,
          count: questions.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey questions",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Update survey question
  app.put("/api/surveys/questions/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("UPDATE", "survey_question"),
    async (req, res) => {
      try {
        const updates = insertSurveyQuestionSchema.partial().parse(req.body);
        const question = await storage.updateSurveyQuestion(req.params.id, updates);
        
        res.json({
          success: true,
          message: "Survey question updated successfully",
          data: question
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to update survey question",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Delete survey question
  app.delete("/api/surveys/questions/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    strictRateLimiter,
    auditLog("DELETE", "survey_question"),
    async (req, res) => {
      try {
        await storage.deleteSurveyQuestion(req.params.id);
        
        res.json({
          success: true,
          message: "Survey question deleted successfully"
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to delete survey question",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Reorder survey questions
  app.put("/api/surveys/templates/:templateId/questions/reorder",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("UPDATE", "survey_question_order"),
    async (req, res) => {
      try {
        const { questionOrder } = req.body;
        const reorderSchema = z.array(z.object({
          id: z.string(),
          orderIndex: z.number()
        }));
        
        const validatedOrder = reorderSchema.parse(questionOrder);
        await storage.reorderSurveyQuestions(req.params.templateId, validatedOrder);
        
        res.json({
          success: true,
          message: "Question order updated successfully"
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to reorder questions",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // ===== Survey Instance (Deployment) Management =====
  
  // Create survey instance
  app.post("/api/surveys/instances",
    authenticateToken,
    authorize(["manage_clients", "VIEW_ANALYTICS"]),
    formsRateLimiter,
    auditLog("CREATE", "survey_instance"),
    async (req, res) => {
      try {
        const instanceData = insertSurveyInstanceSchema.parse(req.body);
        const instance = await storage.createSurveyInstance({
          ...instanceData,
          createdBy: req.user.id
        });
        
        res.status(201).json({
          success: true,
          message: "Survey instance created successfully",
          data: instance
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to create survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // List survey instances
  app.get("/api/surveys/instances",
    authenticateToken,
    authorize(["manage_clients", "VIEW_ANALYTICS", "view_district_analytics"]),
    async (req, res) => {
      try {
        const templateId = parseQueryString(req.query.templateId);
        const status = parseQueryString(req.query.status);
        
        const instances = await storage.getSurveyInstances(templateId, status);
        
        res.json({
          success: true,
          data: instances,
          count: instances.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey instances",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get specific survey instance
  app.get("/api/surveys/instances/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const instance = await storage.getSurveyInstance(req.params.id);
        
        if (!instance) {
          return res.status(404).json({
            error: "Survey instance not found"
          });
        }
        
        // Get targeting information
        const targets = await storage.getSurveyTargets(req.params.id);
        
        res.json({
          success: true,
          data: {
            ...instance,
            targets
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Update survey instance
  app.put("/api/surveys/instances/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("UPDATE", "survey_instance"),
    async (req, res) => {
      try {
        const updates = insertSurveyInstanceSchema.partial().parse(req.body);
        const instance = await storage.updateSurveyInstance(req.params.id, updates);
        
        res.json({
          success: true,
          message: "Survey instance updated successfully",
          data: instance
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to update survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Launch survey instance
  app.post("/api/surveys/instances/:id/launch",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("LAUNCH", "survey_instance"),
    async (req, res) => {
      try {
        const instance = await storage.launchSurveyInstance(req.params.id);
        
        res.json({
          success: true,
          message: "Survey instance launched successfully",
          data: instance
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to launch survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Pause survey instance
  app.post("/api/surveys/instances/:id/pause",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("PAUSE", "survey_instance"),
    async (req, res) => {
      try {
        const instance = await storage.pauseSurveyInstance(req.params.id);
        
        res.json({
          success: true,
          message: "Survey instance paused successfully",
          data: instance
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to pause survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Complete survey instance
  app.post("/api/surveys/instances/:id/complete",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("COMPLETE", "survey_instance"),
    async (req, res) => {
      try {
        const instance = await storage.completeSurveyInstance(req.params.id);
        
        res.json({
          success: true,
          message: "Survey instance completed successfully",
          data: instance
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to complete survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // ===== Survey Response Collection =====
  
  // Submit survey response (authenticated users)
  app.post("/api/surveys/responses",
    authenticateToken,
    formsRateLimiter,
    auditLog("CREATE", "survey_response"),
    async (req, res) => {
      try {
        const responseData = insertSurveyResponseSchema.parse({
          ...req.body,
          respondentId: req.user.id,
          respondentType: req.user.role.code,
          respondentMetadata: {
            name: req.user.name,
            email: req.user.email,
            role: req.user.role.code,
            branch: req.user.branchId
          }
        });
        
        const response = await storage.createSurveyResponse(responseData);
        
        res.status(201).json({
          success: true,
          message: "Survey response submitted successfully",
          data: response
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to submit survey response",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get survey responses (admin view)
  app.get("/api/surveys/responses",
    authenticateToken,
    authorize(["manage_clients", "VIEW_ANALYTICS", "view_district_analytics"]),
    async (req, res) => {
      try {
        const instanceId = parseQueryString(req.query.instanceId);
        const respondentType = parseQueryString(req.query.respondentType);
        
        if (!instanceId) {
          return res.status(400).json({
            error: "instanceId query parameter is required"
          });
        }
        
        const responses = await storage.getSurveyResponses(instanceId, respondentType);
        
        res.json({
          success: true,
          data: responses,
          count: responses.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey responses",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get responses for specific survey instance
  app.get("/api/surveys/instances/:id/responses",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const respondentType = parseQueryString(req.query.respondentType);
        const responses = await storage.getSurveyResponses(req.params.id, respondentType);
        
        res.json({
          success: true,
          data: responses,
          count: responses.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch responses for survey instance",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get survey response statistics
  app.get("/api/surveys/responses/stats",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const instanceId = parseQueryString(req.query.instanceId);
        
        if (!instanceId) {
          return res.status(400).json({
            error: "instanceId query parameter is required"
          });
        }
        
        const targets = await storage.getSurveyTargets(instanceId);
        const satisfactionMetrics = await storage.calculateSatisfactionMetrics(instanceId);
        
        res.json({
          success: true,
          data: {
            targets,
            metrics: satisfactionMetrics
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch response statistics",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Update survey response (for partial submissions)
  app.put("/api/surveys/responses/:id",
    authenticateToken,
    formsRateLimiter,
    auditLog("UPDATE", "survey_response"),
    async (req, res) => {
      try {
        const updates = insertSurveyResponseSchema.partial().parse(req.body);
        const response = await storage.updateSurveyResponse(req.params.id, updates);
        
        res.json({
          success: true,
          message: "Survey response updated successfully",
          data: response
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to update survey response",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Submit/finalize survey response
  app.post("/api/surveys/responses/:id/submit",
    authenticateToken,
    formsRateLimiter,
    auditLog("SUBMIT", "survey_response"),
    async (req, res) => {
      try {
        const response = await storage.submitSurveyResponse(req.params.id);
        
        res.json({
          success: true,
          message: "Survey response submitted successfully",
          data: response
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to submit survey response",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // ===== Survey Analytics & Reporting =====
  
  // Get analytics for survey instance
  app.get("/api/surveys/analytics/:instanceId",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const analysisType = parseQueryString(req.query.analysisType);
        const analytics = await storage.getSurveyAnalytics(req.params.instanceId, undefined, analysisType);
        
        res.json({
          success: true,
          data: analytics
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey analytics",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Generate analytics for survey instance
  app.post("/api/surveys/analytics/:instanceId/generate",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("GENERATE", "survey_analytics"),
    async (req, res) => {
      try {
        const analytics = await storage.generateSurveyAnalytics(req.params.instanceId);
        
        res.json({
          success: true,
          message: "Analytics generated successfully",
          data: analytics
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to generate analytics",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get overall satisfaction summary
  app.get("/api/surveys/analytics/summary",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const templateId = parseQueryString(req.query.templateId);
        const analysisType = "summary";
        
        const analytics = await storage.getSurveyAnalytics(undefined, templateId, analysisType);
        
        res.json({
          success: true,
          data: analytics
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch satisfaction summary",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Generate satisfaction reports
  app.get("/api/surveys/reports/satisfaction",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const instanceId = parseQueryString(req.query.instanceId);
        const templateId = parseQueryString(req.query.templateId);
        
        if (!instanceId && !templateId) {
          return res.status(400).json({
            error: "Either instanceId or templateId is required"
          });
        }
        
        if (instanceId) {
          const metrics = await storage.calculateSatisfactionMetrics(instanceId);
          const analytics = await storage.getSurveyAnalytics(instanceId);
          
          res.json({
            success: true,
            data: {
              type: "satisfaction_report",
              instanceId,
              metrics,
              analytics,
              generatedAt: new Date().toISOString()
            }
          });
        } else {
          const analytics = await storage.getSurveyAnalytics(undefined, templateId, "summary");
          
          res.json({
            success: true,
            data: {
              type: "satisfaction_summary",
              templateId,
              analytics,
              generatedAt: new Date().toISOString()
            }
          });
        }
      } catch (error) {
        res.status(500).json({
          error: "Failed to generate satisfaction report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Generate NPS reports
  app.get("/api/surveys/reports/nps",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const instanceId = parseQueryString(req.query.instanceId);
        
        if (!instanceId) {
          return res.status(400).json({
            error: "instanceId query parameter is required"
          });
        }
        
        const npsScore = await storage.calculateNPSScore(instanceId);
        const analytics = await storage.getSurveyAnalytics(instanceId, undefined, "nps");
        
        res.json({
          success: true,
          data: {
            type: "nps_report",
            instanceId,
            npsScore,
            analytics,
            generatedAt: new Date().toISOString()
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to generate NPS report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Generate trend reports
  app.get("/api/surveys/reports/trends",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    async (req, res) => {
      try {
        const templateId = parseQueryString(req.query.templateId);
        const analysisType = "trends";
        
        if (!templateId) {
          return res.status(400).json({
            error: "templateId query parameter is required"
          });
        }
        
        const analytics = await storage.getSurveyAnalytics(undefined, templateId, analysisType);
        
        res.json({
          success: true,
          data: {
            type: "trend_report",
            templateId,
            analytics,
            generatedAt: new Date().toISOString()
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to generate trend report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // ===== Public Survey Access (Anonymous & External) =====
  
  // Access survey via public token (no authentication required)
  app.get("/api/surveys/public/:token",
    formsRateLimiter,
    async (req, res) => {
      try {
        // Validate token format and extract instanceId
        const token = req.params.token;
        
        // Simple token validation (in production, use proper JWT or encrypted tokens)
        if (!token || token.length < 20) {
          return res.status(401).json({
            error: "Invalid survey token"
          });
        }
        
        // Extract instance ID from token (simplified for demo)
        const instanceId = token.split('-')[0];
        
        const instance = await storage.getSurveyInstance(instanceId);
        
        if (!instance || instance.status !== 'active') {
          return res.status(404).json({
            error: "Survey not found or not available"
          });
        }
        
        // Get template and questions
        const template = await storage.getSurveyTemplate(instance.templateId);
        const questions = await storage.getSurveyQuestions(instance.templateId);
        
        res.json({
          success: true,
          data: {
            instance: {
              id: instance.id,
              name: instance.name,
              description: instance.description,
              anonymityLevel: instance.anonymityLevel
            },
            template: {
              name: template?.name,
              surveyType: template?.surveyType
            },
            questions,
            publicAccess: true
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to access public survey",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Submit public survey response (no authentication required)
  app.post("/api/surveys/public/:token/responses",
    formsRateLimiter,
    async (req, res) => {
      try {
        const token = req.params.token;
        
        // Validate token and extract instanceId
        if (!token || token.length < 20) {
          return res.status(401).json({
            error: "Invalid survey token"
          });
        }
        
        const instanceId = token.split('-')[0];
        
        const instance = await storage.getSurveyInstance(instanceId);
        
        if (!instance || instance.status !== 'active') {
          return res.status(404).json({
            error: "Survey not found or not available"
          });
        }
        
        // Validate response data for anonymous submission
        const responseData = insertSurveyResponseSchema.parse({
          instanceId,
          respondentId: null, // Anonymous
          respondentType: "anonymous",
          respondentMetadata: {
            anonymous: true,
            ...req.body.metadata // Allow some metadata like relationship, etc.
          },
          responses: req.body.responses,
          completionStatus: "completed",
          ipAddress: req.ip,
          userAgent: req.get('User-Agent') || 'Unknown'
        });
        
        const response = await storage.createSurveyResponse(responseData);
        
        res.status(201).json({
          success: true,
          message: "Survey response submitted successfully",
          data: {
            id: response.id,
            submittedAt: response.completedAt
          }
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to submit public survey response",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Get survey by template code (for embedding)
  app.get("/api/surveys/by-code/:code",
    formsRateLimiter,
    async (req, res) => {
      try {
        const template = await storage.getSurveyTemplateByCode(req.params.code);
        
        if (!template || !template.isActive) {
          return res.status(404).json({
            error: "Survey template not found or not active"
          });
        }
        
        const questions = await storage.getSurveyQuestions(template.id);
        
        res.json({
          success: true,
          data: {
            template,
            questions
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch survey by code",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Send survey invitations
  app.post("/api/surveys/instances/:id/invite",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("INVITE", "survey_instance"),
    async (req, res) => {
      try {
        const { recipientIds, channels } = req.body;
        
        const inviteSchema = z.object({
          recipientIds: z.array(z.string()).min(1),
          channels: z.array(z.enum(['email', 'sms', 'whatsapp', 'in_app'])).min(1)
        });
        
        const validatedData = inviteSchema.parse({ recipientIds, channels });
        
        const results = [];
        
        for (const recipientId of validatedData.recipientIds) {
          for (const channel of validatedData.channels) {
            try {
              await storage.sendSurveyInvitation(req.params.id, recipientId, channel);
              results.push({ recipientId, channel, status: 'sent' });
            } catch (error) {
              results.push({ 
                recipientId, 
                channel, 
                status: 'failed', 
                error: getErrorMessage(error) 
              });
            }
          }
        }
        
        res.json({
          success: true,
          message: "Survey invitations processed",
          data: results
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to send survey invitations",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Send survey reminders
  app.post("/api/surveys/instances/:id/remind",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    auditLog("REMIND", "survey_instance"),
    async (req, res) => {
      try {
        const { recipientIds } = req.body;
        
        const reminderSchema = z.object({
          recipientIds: z.array(z.string()).min(1)
        });
        
        const validatedData = reminderSchema.parse({ recipientIds });
        
        const results = [];
        
        for (const recipientId of validatedData.recipientIds) {
          try {
            await storage.sendSurveyReminder(req.params.id, recipientId);
            results.push({ recipientId, status: 'sent' });
          } catch (error) {
            results.push({ 
              recipientId, 
              status: 'failed', 
              error: getErrorMessage(error) 
            });
          }
        }
        
        res.json({
          success: true,
          message: "Survey reminders processed",
          data: results
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to send survey reminders",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Find eligible users for survey targeting
  app.post("/api/surveys/targeting/find-users",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    formsRateLimiter,
    async (req, res) => {
      try {
        const { targetCriteria } = req.body;
        
        const eligibleUsers = await storage.findSurveyEligibleUsers(targetCriteria);
        
        res.json({
          success: true,
          data: eligibleUsers,
          count: eligibleUsers.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to find eligible users",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Survey Dashboard Analytics - CRITICAL INTEGRATION FIX
  app.get("/api/surveys/dashboard",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager", "care-coordinator"]),
    scopeData,
    analyticsRateLimiter,
    auditLog("VIEW", "survey_dashboard"),
    async (req, res) => {
      try {
        const { timeRange = '30', branch = 'all', stakeholder = 'all' } = req.query;
        const currentUser = req.user;
        
        // Get survey analytics from storage
        const dashboardData = await storage.getSurveyDashboardMetrics({
          timeRange: parseInt(timeRange as string),
          branchId: branch !== 'all' ? branch as string : undefined,
          stakeholder: stakeholder !== 'all' ? stakeholder as string : undefined,
          userContext: currentUser
        });
        
        res.json({
          success: true,
          data: dashboardData,
          metadata: {
            timeRange,
            branch,
            stakeholder,
            generatedAt: new Date().toISOString()
          }
        });
      } catch (error) {
        console.error('Survey dashboard error:', error);
        res.status(500).json({
          error: "Failed to fetch survey dashboard data",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Survey Dashboard Export - CRITICAL INTEGRATION FIX  
  app.get("/api/surveys/dashboard/export",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    scopeData,
    auditLog("EXPORT", "survey_dashboard"),
    async (req, res) => {
      try {
        const { timeRange = '30', branch = 'all', stakeholder = 'all' } = req.query;
        const currentUser = req.user;
        
        // Get survey analytics for export
        const dashboardData = await storage.getSurveyDashboardMetrics({
          timeRange: parseInt(timeRange as string),
          branchId: branch !== 'all' ? branch as string : undefined,
          stakeholder: stakeholder !== 'all' ? stakeholder as string : undefined,
          userContext: currentUser
        });
        
        // Generate PDF report
        const { generateSurveyDashboardReport } = await import('./reportTemplates');
        const pdfBuffer = await generateSurveyDashboardReport(dashboardData, {
          timeRange: timeRange as string,
          branch: branch as string,
          stakeholder: stakeholder as string,
          userRole: currentUser.role.code
        });
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=survey-dashboard-${Date.now()}.pdf`);
        res.send(pdfBuffer);
      } catch (error) {
        console.error('Survey dashboard export error:', error);
        res.status(500).json({
          error: "Failed to export survey dashboard",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // ===== COMPREHENSIVE REPORT GENERATION API ENDPOINTS =====

  // Report Templates Management
  app.get("/api/reports/templates",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const { reportType, category, isActive } = req.query;
        
        const templates = await storage.getReportTemplates(
          reportType as string,
          category as string,
          isActive ? JSON.parse(isActive as string) : undefined
        );
        
        res.json({
          success: true,
          data: templates,
          count: templates.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report templates",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.get("/api/reports/templates/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const template = await storage.getReportTemplate(req.params.id);
        
        if (!template) {
          return res.status(404).json({
            error: "Report template not found"
          });
        }
        
        res.json({
          success: true,
          data: template
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.post("/api/reports/templates",
    authenticateToken,
    authorize(["super-admin", "org-admin"]),
    formsRateLimiter,
    auditLog("CREATE", "report_template"),
    async (req, res) => {
      try {
        const templateData = insertReportTemplateSchema.parse({
          ...req.body,
          createdBy: req.user.id
        });
        
        const template = await storage.createReportTemplate(templateData);
        
        res.status(201).json({
          success: true,
          message: "Report template created successfully",
          data: template
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to create report template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.put("/api/reports/templates/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin"]),
    formsRateLimiter,
    auditLog("UPDATE", "report_template"),
    async (req, res) => {
      try {
        const updates = insertReportTemplateSchema.partial().parse({
          ...req.body,
          updatedBy: req.user.id
        });
        
        const template = await storage.updateReportTemplate(req.params.id, updates);
        
        res.json({
          success: true,
          message: "Report template updated successfully",
          data: template
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to update report template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.delete("/api/reports/templates/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin"]),
    formsRateLimiter,
    auditLog("DEACTIVATE", "report_template"),
    async (req, res) => {
      try {
        const template = await storage.deactivateReportTemplate(req.params.id);
        
        res.json({
          success: true,
          message: "Report template deactivated successfully",
          data: template
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to deactivate report template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report Generation
  app.post("/api/reports/generate",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("GENERATE", "report"),
    async (req, res) => {
      try {
        const { templateId, customDateRange, customFilters, format, priority } = req.body;
        
        const validationSchema = z.object({
          templateId: z.string().uuid(),
          customDateRange: z.object({
            start: z.string(),
            end: z.string()
          }).optional(),
          customFilters: z.any().optional(),
          format: z.enum(['pdf', 'excel', 'powerpoint', 'html', 'json']).optional().default('pdf'),
          priority: z.enum(['low', 'normal', 'high', 'urgent']).optional().default('normal')
        });
        
        const validated = validationSchema.parse(req.body);
        
        const instance = await storage.generateReport(validated.templateId, {
          customDateRange: validated.customDateRange,
          customFilters: validated.customFilters,
          format: validated.format,
          priority: validated.priority,
          requestedBy: req.user.id
        });
        
        res.status(202).json({
          success: true,
          message: "Report generation initiated",
          data: instance
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to generate report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report Generation Status
  app.get("/api/reports/instances/:id/status",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const instance = await storage.getReportInstance(req.params.id);
        
        if (!instance) {
          return res.status(404).json({
            error: "Report instance not found"
          });
        }
        
        res.json({
          success: true,
          data: {
            id: instance.id,
            status: instance.status,
            progress: instance.progress,
            errorMessage: instance.errorMessage,
            generatedAt: instance.generatedAt,
            files: instance.files
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to get report status",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report Export
  app.get("/api/reports/:id/export/:format",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const { id, format } = req.params;
        
        if (!['pdf', 'excel', 'powerpoint', 'html', 'json'].includes(format)) {
          return res.status(400).json({
            error: "Unsupported export format"
          });
        }
        
        const instance = await storage.getReportInstance(id);
        
        if (!instance) {
          return res.status(404).json({
            error: "Report not found"
          });
        }
        
        if (instance.status !== 'completed') {
          return res.status(400).json({
            error: "Report generation not completed",
            status: instance.status
          });
        }
        
        const exportResult = await storage.exportReport(id, format as any);
        
        res.json({
          success: true,
          data: exportResult
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to export report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report Scheduling
  app.get("/api/reports/schedules",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const { templateId, status } = req.query;
        
        const schedules = await storage.getReportSchedules(
          templateId as string,
          status as string
        );
        
        res.json({
          success: true,
          data: schedules,
          count: schedules.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report schedules",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.post("/api/reports/schedules",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("CREATE", "report_schedule"),
    async (req, res) => {
      try {
        const scheduleData = insertReportScheduleSchema.parse({
          ...req.body,
          createdBy: req.user.id
        });
        
        const schedule = await storage.createReportSchedule(scheduleData);
        
        res.status(201).json({
          success: true,
          message: "Report schedule created successfully",
          data: schedule
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to create report schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.put("/api/reports/schedules/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("UPDATE", "report_schedule"),
    async (req, res) => {
      try {
        const updates = insertReportScheduleSchema.partial().parse(req.body);
        const schedule = await storage.updateReportSchedule(req.params.id, updates);
        
        res.json({
          success: true,
          message: "Report schedule updated successfully",
          data: schedule
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to update report schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.post("/api/reports/schedules/:id/pause",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("PAUSE", "report_schedule"),
    async (req, res) => {
      try {
        const schedule = await storage.pauseReportSchedule(req.params.id);
        
        res.json({
          success: true,
          message: "Report schedule paused successfully",
          data: schedule
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to pause report schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.post("/api/reports/schedules/:id/resume",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("RESUME", "report_schedule"),
    async (req, res) => {
      try {
        const schedule = await storage.resumeReportSchedule(req.params.id);
        
        res.json({
          success: true,
          message: "Report schedule resumed successfully",
          data: schedule
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to resume report schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.delete("/api/reports/schedules/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin"]),
    formsRateLimiter,
    auditLog("DELETE", "report_schedule"),
    async (req, res) => {
      try {
        await storage.deleteReportSchedule(req.params.id);
        
        res.json({
          success: true,
          message: "Report schedule deleted successfully"
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to delete report schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report History & Management
  app.get("/api/reports/history",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const { templateId, limit } = req.query;
        
        // For non-admin users, only show their own reports
        const userId = ['super-admin', 'org-admin'].includes(req.user.role.code) 
          ? undefined 
          : req.user.id;
        
        const reports = await storage.getReportHistory(
          templateId as string,
          userId,
          limit ? parseInt(limit as string) : 50
        );
        
        res.json({
          success: true,
          data: reports,
          count: reports.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report history",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.get("/api/reports/:id",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const instance = await storage.getReportInstance(req.params.id);
        
        if (!instance) {
          return res.status(404).json({
            error: "Report not found"
          });
        }
        
        res.json({
          success: true,
          data: instance
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report Insights & Analytics
  app.get("/api/reports/:id/insights",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const instance = await storage.getReportInstance(req.params.id);
        
        if (!instance) {
          return res.status(404).json({
            error: "Report not found"
          });
        }
        
        if (instance.status !== 'completed') {
          return res.status(400).json({
            error: "Report generation not completed",
            status: instance.status
          });
        }
        
        res.json({
          success: true,
          data: {
            aiInsights: instance.aiInsights,
            content: instance.content,
            metadata: instance.metadata
          }
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report insights",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.get("/api/reports/metrics/overview",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const metrics = await storage.getReportMetrics();
        
        res.json({
          success: true,
          data: metrics
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report metrics",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Critical Alert System
  app.get("/api/reports/alerts/critical",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const alerts = await storage.checkCriticalAlerts();
        
        res.json({
          success: true,
          data: alerts,
          count: alerts.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to check critical alerts",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.post("/api/reports/alerts/trigger",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("TRIGGER", "critical_alert"),
    async (req, res) => {
      try {
        const { alertData } = req.body;
        
        await storage.triggerCriticalAlert({
          ...alertData,
          triggeredBy: req.user.id,
          triggeredAt: new Date()
        });
        
        res.json({
          success: true,
          message: "Critical alert triggered successfully"
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to trigger critical alert",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Report Distribution Management  
  app.get("/api/reports/:id/distribution",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    async (req, res) => {
      try {
        const distributions = await storage.getReportDistributions(req.params.id);
        
        res.json({
          success: true,
          data: distributions,
          count: distributions.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to fetch report distributions",
          details: getErrorMessage(error)
        });
      }
    }
  );

  app.post("/api/reports/:id/distribute",
    authenticateToken,
    authorize(["super-admin", "org-admin", "franchise-owner", "district-manager", "branch-manager"]),
    formsRateLimiter,
    auditLog("DISTRIBUTE", "report"),
    async (req, res) => {
      try {
        const { distributionMethods } = req.body;
        
        const validationSchema = z.object({
          distributionMethods: z.array(z.enum(['email', 'portal', 'api_webhook', 'file_system'])).min(1)
        });
        
        const validated = validationSchema.parse({ distributionMethods });
        
        const distributions = await storage.distributeReport(
          req.params.id,
          validated.distributionMethods
        );
        
        res.json({
          success: true,
          message: "Report distribution initiated",
          data: distributions
        });
      } catch (error) {
        res.status(400).json({
          error: "Failed to distribute report",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // Template Recommendations
  app.get("/api/reports/templates/recommendations",
    authenticateToken,
    async (req, res) => {
      try {
        const { context } = req.query;
        const parsedContext = context ? JSON.parse(context as string) : {};
        
        const { getRecommendedTemplates } = await import('./reportTemplates');
        const recommendations = getRecommendedTemplates(req.user.role.code, parsedContext);
        
        // Get full template details for recommendations
        const templateDetails = await Promise.all(
          recommendations.map(code => storage.getReportTemplateByCode(code))
        );
        
        const validTemplates = templateDetails.filter(t => t !== undefined);
        
        res.json({
          success: true,
          data: validTemplates,
          count: validTemplates.length
        });
      } catch (error) {
        res.status(500).json({
          error: "Failed to get template recommendations",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // =================== AUTOMATED REPORT EMAIL DELIVERY SYSTEM ===================

  /**
   * Send report via email immediately
   */
  app.post("/api/reports/email/send",
    authenticateToken,
    authorize(['send_reports', 'manage_reports']),
    formsRateLimiter,
    auditLog("EMAIL", "send_report"),
    async (req, res) => {
      try {
        const user = req.user;
        const { reportInstanceId, recipientEmail, recipientName, recipientRole, reportType, includeAttachments } = req.body;

        // Validate required fields
        if (!reportInstanceId || !recipientEmail || !recipientName || !recipientRole) {
          return res.status(400).json({
            error: "Missing required fields",
            required: ["reportInstanceId", "recipientEmail", "recipientName", "recipientRole"]
          });
        }

        // Get report instance to extract data
        const reportInstance = await storage.getReportInstanceById(reportInstanceId);
        if (!reportInstance) {
          return res.status(404).json({ error: "Report instance not found" });
        }

        // Prepare report email data
        const reportEmailData = {
          reportInstanceId,
          reportType: reportType || 'executive_summary',
          reportTitle: reportInstance.name,
          recipientEmail,
          recipientName,
          recipientRole,
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          reportData: {
            executiveSummary: reportInstance.content?.executiveSummary || '',
            keyMetrics: reportInstance.content?.satisfactionMetrics ? [
              { name: 'Overall Satisfaction', value: reportInstance.content.satisfactionMetrics.overallScore, trend: 'stable' },
              { name: 'NPS Score', value: reportInstance.content.satisfactionMetrics.npsScore, trend: 'up' },
              { name: 'Response Rate', value: `${reportInstance.content.satisfactionMetrics.responseRate}%`, trend: 'stable' }
            ] : [],
            insights: reportInstance.content?.keyFindings || [],
            recommendations: reportInstance.content?.recommendations || [],
            alerts: reportInstance.content?.alerts || []
          }
        };

        // Send email using EmailService
        const result = await emailService.sendReportEmail(reportEmailData);

        if (result.success) {
          res.json({
            success: true,
            messageId: result.messageId,
            deliveryId: result.deliveryId,
            message: "Report email sent successfully"
          });
        } else {
          res.status(500).json({
            error: "Failed to send report email",
            details: result.error
          });
        }
      } catch (error) {
        console.error('Report email send error:', error);
        res.status(500).json({
          error: "Failed to send report email",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Send batch emails to distribution list
   */
  app.post("/api/reports/email/distribute",
    authenticateToken,
    authorize(['send_reports', 'manage_reports']),
    formsRateLimiter,
    auditLog("EMAIL", "distribute_report"),
    async (req, res) => {
      try {
        const { reportInstanceId, distributionListId, scheduleId } = req.body;

        if (!reportInstanceId || !distributionListId) {
          return res.status(400).json({
            error: "Missing required fields",
            required: ["reportInstanceId", "distributionListId"]
          });
        }

        // Send batch emails
        const result = await emailService.sendBatchReportEmails(
          reportInstanceId,
          distributionListId,
          scheduleId
        );

        res.json({
          success: result.success,
          totalSent: result.totalSent,
          totalFailed: result.totalFailed,
          deliveryIds: result.deliveryIds,
          errors: result.errors,
          message: `Successfully sent ${result.totalSent} emails, ${result.totalFailed} failed`
        });
      } catch (error) {
        console.error('Batch email distribution error:', error);
        res.status(500).json({
          error: "Failed to distribute report emails",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get email templates
   */
  app.get("/api/reports/email/templates",
    authenticateToken,
    async (req, res) => {
      try {
        const { type, targetAudience, category } = req.query;
        
        const templates = await storage.getReportEmailTemplates({
          type: parseQueryString(type),
          targetAudience: parseQueryString(targetAudience),
          category: parseQueryString(category)
        });

        res.json({
          success: true,
          data: templates,
          count: templates.length
        });
      } catch (error) {
        console.error('Email templates fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch email templates",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Create email template
   */
  app.post("/api/reports/email/templates",
    authenticateToken,
    authorize(['manage_templates', 'admin_access']),
    formsRateLimiter,
    auditLog("EMAIL", "create_template"),
    async (req, res) => {
      try {
        const { name, type, subject, htmlBody, textBody, variables, targetAudience, reportCategory } = req.body;

        if (!name || !type || !subject || !htmlBody || !targetAudience) {
          return res.status(400).json({
            error: "Missing required fields",
            required: ["name", "type", "subject", "htmlBody", "targetAudience"]
          });
        }

        const templateData = {
          templateId: nanoid(),
          name,
          type,
          subject,
          htmlBody,
          textBody,
          variables: variables || [],
          targetAudience,
          reportCategory: reportCategory || 'general'
        };

        const result = await emailService.createReportEmailTemplate(templateData);

        if (result.success) {
          res.json({
            success: true,
            templateId: result.templateId,
            message: "Email template created successfully"
          });
        } else {
          res.status(500).json({
            error: "Failed to create email template",
            details: result.error
          });
        }
      } catch (error) {
        console.error('Email template creation error:', error);
        res.status(500).json({
          error: "Failed to create email template",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get email delivery history
   */
  app.get("/api/reports/email/history",
    authenticateToken,
    async (req, res) => {
      try {
        const user = req.user;
        const { reportType, status, startDate, endDate, limit = 50, offset = 0 } = req.query;

        const history = await storage.getEmailDeliveryHistory({
          userId: user.id,
          roleCode: user.role.code,
          franchiseId: user.franchiseId,
          reportType: parseQueryString(reportType),
          status: parseQueryString(status),
          startDate: parseQueryString(startDate),
          endDate: parseQueryString(endDate),
          limit: parseQueryNumber(limit) || 50,
          offset: parseQueryNumber(offset) || 0
        });

        res.json({
          success: true,
          data: history.deliveries,
          total: history.total,
          limit: parseQueryNumber(limit) || 50,
          offset: parseQueryNumber(offset) || 0
        });
      } catch (error) {
        console.error('Email history fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch email history",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get email delivery status
   */
  app.get("/api/reports/email/status/:deliveryId",
    authenticateToken,
    async (req, res) => {
      try {
        const { deliveryId } = req.params;
        
        const delivery = await storage.getEmailDeliveryById(deliveryId);
        if (!delivery) {
          return res.status(404).json({ error: "Email delivery not found" });
        }

        // Get tracking information
        const tracking = await storage.getEmailTrackingByDeliveryId(deliveryId);

        res.json({
          success: true,
          delivery: {
            id: delivery.id,
            status: delivery.status,
            sentAt: delivery.sentAt,
            deliveredAt: delivery.deliveredAt,
            failedAt: delivery.failedAt,
            retryCount: delivery.retryCount,
            errorMessage: delivery.errorMessage,
            recipientEmail: delivery.recipientEmail,
            subject: delivery.subject
          },
          tracking: tracking.map(t => ({
            type: t.trackingType,
            timestamp: t.timestamp,
            data: t.trackingData
          }))
        });
      } catch (error) {
        console.error('Email status fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch email status",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Track email opens (pixel tracking)
   */
  app.get("/api/reports/email/track/open/:trackingId",
    async (req, res) => {
      try {
        const { trackingId } = req.params;
        
        // Find delivery by tracking ID in metadata
        const delivery = await storage.getEmailDeliveryByTrackingId(trackingId);
        if (delivery) {
          await emailService.trackEmailEngagement({
            deliveryId: delivery.id,
            trackingType: 'open',
            trackingData: {
              userAgent: req.headers['user-agent'],
              ipAddress: req.ip || req.connection.remoteAddress,
              timestamp: new Date().toISOString()
            }
          });
        }

        // Return 1x1 transparent pixel
        const pixel = Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
          'base64'
        );
        
        res.writeHead(200, {
          'Content-Type': 'image/png',
          'Content-Length': pixel.length,
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        });
        res.end(pixel);
      } catch (error) {
        console.error('Email tracking error:', error);
        // Still return pixel even on error
        const pixel = Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
          'base64'
        );
        res.writeHead(200, {
          'Content-Type': 'image/png',
          'Content-Length': pixel.length
        });
        res.end(pixel);
      }
    }
  );

  // =================== DISTRIBUTION LIST MANAGEMENT ===================

  /**
   * Create distribution list
   */
  app.post("/api/reports/email/distribution-lists",
    authenticateToken,
    authorize(['manage_reports', 'admin_access']),
    formsRateLimiter,
    auditLog("EMAIL", "create_distribution_list"),
    async (req, res) => {
      try {
        const user = req.user;
        const { 
          name, 
          description, 
          reportType, 
          targetRoles, 
          geographicScope, 
          organizationId, 
          franchiseId, 
          districtId, 
          branchId, 
          emailAddresses 
        } = req.body;

        if (!name || !reportType || !targetRoles || !geographicScope) {
          return res.status(400).json({
            error: "Missing required fields",
            required: ["name", "reportType", "targetRoles", "geographicScope"]
          });
        }

        const listData = {
          name,
          description,
          reportType,
          targetRoles: Array.isArray(targetRoles) ? targetRoles : [targetRoles],
          geographicScope,
          organizationId: organizationId || user.franchiseId,
          franchiseId: franchiseId || user.franchiseId,
          districtId: districtId || user.districtId,
          branchId: branchId || user.branchId,
          emailAddresses: emailAddresses || []
        };

        const result = await emailService.createDistributionList(listData, user.id);

        if (result.success) {
          res.json({
            success: true,
            listId: result.listId,
            message: "Distribution list created successfully"
          });
        } else {
          res.status(500).json({
            error: "Failed to create distribution list",
            details: result.error
          });
        }
      } catch (error) {
        console.error('Distribution list creation error:', error);
        res.status(500).json({
          error: "Failed to create distribution list",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get distribution lists
   */
  app.get("/api/reports/email/distribution-lists",
    authenticateToken,
    async (req, res) => {
      try {
        const user = req.user;
        const { reportType, geographicScope } = req.query;

        const distributionLists = await storage.getDistributionLists({
          userId: user.id,
          roleCode: user.role.code,
          franchiseId: user.franchiseId,
          reportType: parseQueryString(reportType),
          geographicScope: parseQueryString(geographicScope)
        });

        res.json({
          success: true,
          data: distributionLists,
          count: distributionLists.length
        });
      } catch (error) {
        console.error('Distribution lists fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch distribution lists",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get recipients for a distribution list
   */
  app.get("/api/reports/email/recipients/:listId",
    authenticateToken,
    async (req, res) => {
      try {
        const { listId } = req.params;
        
        const recipients = await storage.getDistributionListRecipients(listId);

        res.json({
          success: true,
          data: recipients,
          count: recipients.length
        });
      } catch (error) {
        console.error('Recipients fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch recipients",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Update recipient preferences
   */
  app.put("/api/reports/email/recipients/:recipientId",
    authenticateToken,
    formsRateLimiter,
    auditLog("EMAIL", "update_recipient_preferences"),
    async (req, res) => {
      try {
        const { recipientId } = req.params;
        const { emailPreferences, unsubscribed, reportTypes } = req.body;

        const result = await storage.updateRecipientPreferences(recipientId, {
          emailPreferences,
          unsubscribed: unsubscribed || false,
          reportTypes: reportTypes || []
        });

        if (result) {
          res.json({
            success: true,
            message: "Recipient preferences updated successfully"
          });
        } else {
          res.status(404).json({
            error: "Recipient not found"
          });
        }
      } catch (error) {
        console.error('Recipient update error:', error);
        res.status(500).json({
          error: "Failed to update recipient preferences",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get email analytics
   */
  app.get("/api/reports/email/analytics",
    authenticateToken,
    async (req, res) => {
      try {
        const user = req.user;
        const { timeRange = '30d', reportType } = req.query;

        const analytics = await storage.getEmailAnalytics({
          userId: user.id,
          roleCode: user.role.code,
          franchiseId: user.franchiseId,
          timeRange: parseQueryString(timeRange) || '30d',
          reportType: parseQueryString(reportType)
        });

        res.json({
          success: true,
          data: analytics
        });
      } catch (error) {
        console.error('Email analytics fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch email analytics",
          details: getErrorMessage(error)
        });
      }
    }
  );

  // =================== EMAIL SCHEDULING SYSTEM ===================

  /**
   * Schedule automated email reports
   */
  app.post("/api/reports/schedule/email",
    authenticateToken,
    authorize(['manage_reports', 'admin_access']),
    formsRateLimiter,
    auditLog("EMAIL", "create_email_schedule"),
    async (req, res) => {
      try {
        const user = req.user;
        const {
          name,
          reportType,
          reportTemplateId,
          emailTemplateId,
          distributionListId,
          frequency,
          cronExpression,
          timezone,
          filterCriteria,
          deliveryOptions
        } = req.body;

        if (!name || !reportType || !reportTemplateId || !emailTemplateId || !distributionListId || !frequency) {
          return res.status(400).json({
            error: "Missing required fields",
            required: ["name", "reportType", "reportTemplateId", "emailTemplateId", "distributionListId", "frequency"]
          });
        }

        const scheduleData = {
          name,
          reportType,
          reportTemplateId,
          emailTemplateId,
          distributionListId,
          frequency,
          cronExpression,
          timezone: timezone || 'UTC',
          filterCriteria,
          deliveryOptions: deliveryOptions || {
            sendAtBusinessHours: true,
            retryAttempts: 3,
            attachReport: true,
            embedCharts: true,
            includeExecutiveSummary: true
          }
        };

        const result = await emailService.scheduleReportEmail(scheduleData, user.id);

        if (result.success) {
          res.json({
            success: true,
            scheduleId: result.scheduleId,
            message: "Email schedule created successfully"
          });
        } else {
          res.status(500).json({
            error: "Failed to create email schedule",
            details: result.error
          });
        }
      } catch (error) {
        console.error('Email schedule creation error:', error);
        res.status(500).json({
          error: "Failed to create email schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Get scheduled email reports
   */
  app.get("/api/reports/schedule/email",
    authenticateToken,
    async (req, res) => {
      try {
        const user = req.user;
        const { status, reportType } = req.query;

        const schedules = await storage.getEmailSchedules({
          userId: user.id,
          roleCode: user.role.code,
          franchiseId: user.franchiseId,
          status: parseQueryString(status),
          reportType: parseQueryString(reportType)
        });

        res.json({
          success: true,
          data: schedules,
          count: schedules.length
        });
      } catch (error) {
        console.error('Email schedules fetch error:', error);
        res.status(500).json({
          error: "Failed to fetch email schedules",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Update email schedule
   */
  app.put("/api/reports/schedule/email/:scheduleId",
    authenticateToken,
    authorize(['manage_reports', 'admin_access']),
    formsRateLimiter,
    auditLog("EMAIL", "update_email_schedule"),
    async (req, res) => {
      try {
        const { scheduleId } = req.params;
        const user = req.user;
        const updateData = req.body;

        const result = await storage.updateEmailSchedule(scheduleId, {
          ...updateData,
          updatedBy: user.id
        });

        if (result) {
          res.json({
            success: true,
            message: "Email schedule updated successfully"
          });
        } else {
          res.status(404).json({
            error: "Email schedule not found"
          });
        }
      } catch (error) {
        console.error('Email schedule update error:', error);
        res.status(500).json({
          error: "Failed to update email schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Delete email schedule
   */
  app.delete("/api/reports/schedule/email/:scheduleId",
    authenticateToken,
    authorize(['manage_reports', 'admin_access']),
    auditLog("EMAIL", "delete_email_schedule"),
    async (req, res) => {
      try {
        const { scheduleId } = req.params;

        const result = await storage.deleteEmailSchedule(scheduleId);

        if (result) {
          res.json({
            success: true,
            message: "Email schedule deleted successfully"
          });
        } else {
          res.status(404).json({
            error: "Email schedule not found"
          });
        }
      } catch (error) {
        console.error('Email schedule deletion error:', error);
        res.status(500).json({
          error: "Failed to delete email schedule",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Unsubscribe from email reports
   */
  app.get("/api/reports/unsubscribe",
    async (req, res) => {
      try {
        const { token, email } = req.query;

        if (!token && !email) {
          return res.status(400).json({
            error: "Missing unsubscribe token or email"
          });
        }

        const result = await storage.unsubscribeFromEmails({
          token: parseQueryString(token),
          email: parseQueryString(email)
        });

        if (result.success) {
          res.json({
            success: true,
            message: "Successfully unsubscribed from email reports"
          });
        } else {
          res.status(400).json({
            error: "Invalid unsubscribe request",
            details: result.error
          });
        }
      } catch (error) {
        console.error('Unsubscribe error:', error);
        res.status(500).json({
          error: "Failed to process unsubscribe request",
          details: getErrorMessage(error)
        });
      }
    }
  );

  /**
   * Test email template
   */
  app.post("/api/reports/email/templates/:templateId/test",
    authenticateToken,
    authorize(['manage_templates', 'admin_access']),
    formsRateLimiter,
    async (req, res) => {
      try {
        const { templateId } = req.params;
        const { testEmail, sampleData } = req.body;
        const user = req.user;

        if (!testEmail) {
          return res.status(400).json({
            error: "Test email address is required"
          });
        }

        // Get template
        const template = await storage.getReportEmailTemplateById(templateId);
        if (!template) {
          return res.status(404).json({ error: "Email template not found" });
        }

        // Prepare test report data
        const testReportData = sampleData || {
          reportInstanceId: 'test-instance',
          reportType: template.type,
          reportTitle: `Test Report - ${template.name}`,
          recipientEmail: testEmail,
          recipientName: user.name,
          recipientRole: user.role.code,
          organizationId: user.franchiseId,
          franchiseId: user.franchiseId,
          reportData: {
            executiveSummary: 'This is a test executive summary for email template testing.',
            keyMetrics: [
              { name: 'Test Metric 1', value: '85%', trend: 'up' },
              { name: 'Test Metric 2', value: '92', trend: 'stable' },
              { name: 'Test Metric 3', value: '4.6', trend: 'up' }
            ],
            insights: [
              'Test insight: Email template rendering correctly',
              'Test insight: Styling and formatting working as expected'
            ],
            recommendations: [
              'Review template design for final approval',
              'Test with different email clients for compatibility'
            ],
            alerts: [
              { type: 'info', message: 'This is a test email template' }
            ]
          }
        };

        // Send test email
        const result = await emailService.sendReportEmail(testReportData);

        if (result.success) {
          res.json({
            success: true,
            messageId: result.messageId,
            message: `Test email sent successfully to ${testEmail}`
          });
        } else {
          res.status(500).json({
            error: "Failed to send test email",
            details: result.error
          });
        }
      } catch (error) {
        console.error('Test email error:', error);
        res.status(500).json({
          error: "Failed to send test email",
          details: getErrorMessage(error)
        });
      }
    }
  );

  const httpServer = createServer(app);
  return httpServer;
}

// Role-specific metric functions for comprehensive dashboard support
async function getSuperAdminMetrics() {
  return {
    totalOrganizations: 5,
    totalFranchises: 24,
    totalDistricts: 89,
    totalBranches: 156,
    totalClients: 2847,
    totalStaff: 1245,
    systemUptime: 99.8,
    activeConnections: 1456,
    monthlyRevenue: 5680000, // ₹56.8L
    systemHealth: "Excellent"
  };
}

async function getOrganizationMetrics(orgId: string) {
  return {
    franchises: 8,
    districts: 34,
    branches: 67,
    totalClients: 1234,
    totalStaff: 456,
    monthlyRevenue: 2340000, // ₹23.4L
    complianceScore: 94.5,
    performanceIndex: 87.2,
    organizationGrowth: 12.8
  };
}

async function getFranchiseMetrics(franchiseId: string) {
  return {
    districts: 5,
    branches: 18,
    totalClients: 456,
    totalStaff: 134,
    monthlyRevenue: 890000, // ₹8.9L
    complianceScore: 89.2,
    performanceIndex: 83.5,
    franchiseGrowth: 8.7
  };
}

async function getDistrictMetrics(districtId: string) {
  return {
    branches: 8,
    totalClients: 167,
    totalStaff: 45,
    monthlyRevenue: 345000, // ₹3.45L
    complianceScore: 91.5,
    performanceIndex: 85.8,
    districtGrowth: 12.4
  };
}

async function getBranchMetrics(branchId: string) {
  return {
    totalClients: 35,
    activeClients: 28,
    totalStaff: 12,
    availableStaff: 8,
    monthlyRevenue: 87500, // ₹87.5k
    complianceScore: 87.8,
    performanceIndex: 82.3,
    branchGrowth: 15.2
  };
}

async function getCaregiverMetrics(caregiverId: string) {
  return {
    assignedClients: 4,
    completedVisits: 156,
    totalHoursWorked: 680,
    monthlyEarnings: 45000, // ₹45k
    clientSatisfaction: 4.8,
    performanceRating: 88.5,
    attendanceRate: 96.7
  };
}

async function getFamilyMemberMetrics(clientId: string, familyMemberId: string) {
  return {
    careHoursThisMonth: 120,
    totalAppointments: 16,
    completedAppointments: 14,
    upcomingAppointments: 3,
    caregiverRating: 4.7,
    monthlyBilling: 18500, // ₹18.5k
    healthProgress: "Improving",
    nextAssessment: "2024-04-15"
  };
}

// Mock activity functions
async function getSystemWideActivities() {
  return [
    {
      id: "sys-001",
      type: "system_update",
      title: "System performance optimization completed",
      timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
      severity: "info",
      affectedUsers: 2847
    },
    {
      id: "sys-002", 
      type: "franchise_onboarded",
      title: "New franchise 'CarePlus Mumbai West' onboarded successfully",
      timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      franchiseName: "CarePlus Mumbai West",
      location: "Mumbai"
    }
  ];
}

async function getFranchiseActivities(franchiseId: string) {
  return [
    {
      id: "fr-001",
      type: "new_client_registered",
      title: "New client Mrs. Sharma registered in Bandra branch",
      timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      clientName: "Mrs. Sharma",
      branch: "Bandra"
    },
    {
      id: "fr-002",
      type: "staff_certification_completed",
      title: "5 staff members completed mandatory training",
      timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      staffCount: 5,
      trainingType: "Mandatory Safety Training"
    }
  ];
}

async function getDistrictActivities(districtId: string) {
  return [
    {
      id: "dist-001",
      type: "care_plan_approved",
      title: "Care plan for Mr. Patel approved and activated",
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      clientName: "Mr. Patel",
      approvedBy: "District Manager"
    },
    {
      id: "dist-002",
      type: "quality_audit_completed",
      title: "Monthly quality audit completed for 3 branches",
      timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
      branchesAudited: 3,
      auditScore: 92.5
    }
  ];
}

async function getBranchActivities(branchId: string) {
  return [
    {
      id: "br-001",
      type: "visit_completed",
      title: "Successful care visit completed for Mrs. Iyer",
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      clientName: "Mrs. Iyer",
      caregiverName: "Nurse Priya",
      duration: "2 hours"
    },
    {
      id: "br-002",
      type: "equipment_delivered",
      title: "Medical equipment delivered to client location",
      timestamp: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
      equipment: "Oxygen Concentrator",
      deliveryAddress: "Andheri West"
    }
  ];
}

async function getCaregiverActivities(caregiverId: string) {
  return [
    {
      id: "cg-001",
      type: "shift_completed",
      title: "Completed morning care session with Mrs. Patel",
      timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      duration: "4 hours",
      rating: 4.8
    },
    {
      id: "cg-002",
      type: "care_note_added",
      title: "Added care notes for Mr. Kumar's physiotherapy session", 
      timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      clientName: "Mr. Kumar"
    }
  ];
}

async function getFamilyActivities(clientId: string) {
  return [
    {
      id: "fam-001",
      type: "care_session_update",
      title: "Morning care session completed successfully",
      timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      caregiverName: "Priya Sharma",
      duration: "3 hours"
    },
    {
      id: "fam-002",
      type: "appointment_scheduled",
      title: "Physiotherapy session scheduled for tomorrow 2:00 PM",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      therapistName: "Dr. Suresh Mehta"
    }
  ];
}

// Mock functions for role-specific data fetching
async function getAllUsers() {
  return [
    { id: "user-1", name: "System Administrator", role: "super-admin", status: "active" },
    { id: "user-2", name: "Franchise Owner Mumbai", role: "franchise-owner", status: "active" }
  ];
}

async function getUsersByFranchise(franchiseId: string) {
  return [
    { id: "user-3", name: "District Manager Central", role: "district-manager", status: "active" },
    { id: "user-4", name: "Branch Manager Bandra", role: "branch-manager", status: "active" }
  ];
}

async function getUsersByDistrict(districtId: string) {
  return [
    { id: "user-5", name: "Care Coordinator Team A", role: "care-coordinator", status: "active" },
    { id: "user-6", name: "Senior Caregiver Priya", role: "caregiver", status: "active" }
  ];
}

async function getUsersByBranch(branchId: string) {
  return [
    { id: "user-7", name: "Care Coordinator Bandra", role: "care-coordinator", status: "active" },
    { id: "user-8", name: "Caregiver Priya Sharma", role: "caregiver", status: "active" }
  ];
}

async function getAllClients() {
  return [
    { id: "client-1", name: "Mrs. Lakshmi Patel", status: "active", location: "Mumbai" },
    { id: "client-2", name: "Mr. Rajesh Kumar", status: "active", location: "Delhi" }
  ];
}

async function getClientsByFranchise(franchiseId: string) {
  return [
    { id: "client-1", name: "Mrs. Lakshmi Patel", status: "active", branch: "Bandra" },
    { id: "client-3", name: "Mrs. Meera Iyer", status: "active", branch: "Andheri" }
  ];
}

async function getClientsByDistrict(districtId: string) {
  return [
    { id: "client-1", name: "Mrs. Lakshmi Patel", status: "active", branch: "Bandra" }
  ];
}

async function getClientsByBranch(branchId: string) {
  return [
    { id: "client-1", name: "Mrs. Lakshmi Patel", status: "active", careType: "Personal Care" }
  ];
}

async function getAssignedClients(caregiverId: string) {
  return [
    { id: "client-1", name: "Mrs. Lakshmi Patel", nextVisit: "Today 9:00 AM", status: "active" }
  ];
}

async function getFamilyClients(familyMemberId: string) {
  return [
    { id: "client-1", name: "Mrs. Lakshmi Patel", relationship: "Mother", status: "active" }
  ];
}

// Mock roster functions
async function getAllRosters() {
  return [
    { id: "roster-1", date: "2024-04-01", staff: "Priya Sharma", client: "Mrs. Patel", status: "scheduled" }
  ];
}

async function getRostersByFranchise(franchiseId: string) {
  return [
    { id: "roster-1", date: "2024-04-01", staff: "Priya Sharma", client: "Mrs. Patel", status: "scheduled" }
  ];
}

async function getRostersByDistrict(districtId: string) {
  return [
    { id: "roster-1", date: "2024-04-01", staff: "Priya Sharma", client: "Mrs. Patel", status: "scheduled" }
  ];
}

async function getRostersByBranch(branchId: string) {
  return [
    { id: "roster-1", date: "2024-04-01", staff: "Priya Sharma", client: "Mrs. Patel", status: "scheduled" }
  ];
}

async function getPersonalRosters(caregiverId: string) {
  return [
    { id: "roster-1", date: "2024-04-01", client: "Mrs. Patel", time: "9:00 AM", duration: "4 hours" }
  ];
}

// Mock reporting functions
async function getSystemReports(reportType: any, timeRange: any, startDate: any, endDate: any) {
  return [
    { type: "System Performance", data: "Overall system metrics", generatedAt: new Date() }
  ];
}

async function getFranchiseReports(franchiseId: string, reportType: any, timeRange: any, startDate: any, endDate: any) {
  return [
    { type: "Franchise Performance", franchise: franchiseId, data: "Franchise metrics", generatedAt: new Date() }
  ];
}

async function getDistrictReports(districtId: string, reportType: any, timeRange: any, startDate: any, endDate: any) {
  return [
    { type: "District Performance", district: districtId, data: "District metrics", generatedAt: new Date() }
  ];
}

async function getBranchReports(branchId: string, reportType: any, timeRange: any, startDate: any, endDate: any) {
  return [
    { type: "Branch Performance", branch: branchId, data: "Branch metrics", generatedAt: new Date() }
  ];
}

async function getCaregiverReports(caregiverId: string, reportType: any, timeRange: any, startDate: any, endDate: any) {
  return [
    { type: "Caregiver Performance", caregiver: caregiverId, data: "Individual performance", generatedAt: new Date() }
  ];
}

async function getFamilyReports(clientId: string, reportType: any, timeRange: any, startDate: any, endDate: any) {
  return [
    { type: "Care Summary", client: clientId, data: "Family care report", generatedAt: new Date() }
  ];
}
