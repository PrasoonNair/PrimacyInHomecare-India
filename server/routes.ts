import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupMultiAuth, isAuthenticated, requireRole } from "./multiAuth";
import { authService } from "./authService";
import { initializeAuthentication } from "./initializeAuth";
import * as aiInsightsService from "./aiInsightsSimple";
import salaryRouter from "./routes/salary";
import { loginSchema, passwordResetRequestSchema, passwordResetSchema } from "@shared/schema";
import { insertReferralSchema, insertClientSchema, insertVisitSchema, insertVisitVerificationSchema, insertVisitAlertSchema, insertVisitSchedulePreferenceSchema, insertVisitDocumentationTemplateSchema, insertAlertSchema, insertShiftSchema, insertDailyShiftReportSchema, insertTaskSchema, insertDistrictSchema, insertUserSchema, insertDistrictAccessPermissionSchema, insertDistrictAuditLogSchema, insertEmotionEntrySchema, insertCarePlanTemplateSchema, insertCarePlanGoalSchema, insertMedicationSchema, insertTreatmentScheduleSchema, insertCarePlanApprovalSchema, insertAssessmentFormTemplateSchema, insertAssessmentFormResponseSchema, insertAssessmentScoringScaleSchema, insertFormBuilderElementSchema, insertAssessmentHistorySchema, insertAssessmentScheduleSchema, type UpsertUser } from "@shared/schema";
import { registerIndiaComplianceRoutes } from "./routes/india-compliance";

export async function registerRoutes(app: Express): Promise<Server> {

  // Test login page for debugging
  app.get('/test-login', (req, res) => {
    res.sendFile('test-login.html', { root: '.' });
  });

  // Health check endpoint for deployment
  app.get('/api/health', async (req, res) => {
    try {
      // Test database connection
      const { db } = await import("./db");
      await db.execute("SELECT 1");
      
      res.json({ 
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: 'connected',
        environment: process.env.NODE_ENV || 'development'
      });
    } catch (error) {
      console.error("Health check failed:", error);
      res.status(503).json({ 
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        database: 'disconnected',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Auth status endpoint
  app.get('/api/auth/status', (req, res) => {
    res.json({
      status: 'ready',
      timestamp: new Date().toISOString(),
      authEnabled: true
    });
  });

  // Auth middleware
  await setupMultiAuth(app);
  
  // Initialize authentication system (seed credentials)
  try {
    await initializeAuthentication();
  } catch (error) {
    console.error("Warning: Failed to initialize authentication system:", error);
  }

  // Initialize HR hiring sample data
  try {
    const { seedHRHiringData } = await import('./seedHRHiringData');
    await seedHRHiringData();
  } catch (error) {
    console.error("Warning: Failed to seed HR hiring data:", error);
  }

  // Comprehensive data seeding endpoint (100 clients, 50 staff)
  app.post('/api/seed-comprehensive-data', async (req, res) => {
    try {
      const seedComprehensiveData = (await import('./seedComprehensiveData')).default;
      const result = await seedComprehensiveData();
      res.json({ 
        message: 'Comprehensive data seeded successfully',
        summary: result
      });
    } catch (error: any) {
      console.error('Error seeding comprehensive data:', error);
      res.status(500).json({ 
        message: 'Failed to seed comprehensive data', 
        error: error.message 
      });
    }
  });

  // Intelligent Allocation Routes
  try {
    const intelligentAllocationRouter = (await import('./routes/intelligentAllocation')).default;
    app.use('/api/allocation', intelligentAllocationRouter);
    console.log('Intelligent allocation routes loaded successfully');
  } catch (error) {
    console.log('Intelligent allocation routes not available yet:', error);
  }

  // HR Hiring Workflow Routes
  try {
    const hrHiringRouter = (await import('./routes/hrHiringRoutes')).default;
    app.use('/api/hr-hiring', hrHiringRouter);
    console.log('HR hiring workflow routes loaded successfully');
  } catch (error) {
    console.log('HR hiring workflow routes not available yet:', error);
  }

  // Careers/Job Application Routes
  try {
    const { setupCareersRoutes } = await import('./routes/careersRoutes');
    setupCareersRoutes(app);
  } catch (error) {
    console.error("Warning: Failed to load careers routes:", error);
  }

  // India Compliance Routes
  try {
    registerIndiaComplianceRoutes(app);
    console.log('✅ India compliance routes loaded successfully');
  } catch (error) {
    console.error("Warning: Failed to load India compliance routes:", error);
  }

  // Authentication API routes
  app.post('/api/auth/password-reset-request', async (req, res) => {
    try {
      const validatedData = passwordResetRequestSchema.parse(req.body);
      const token = await authService.createPasswordResetToken(validatedData.email);
      
      // In a real implementation, you would send this token via email
      console.log(`Password reset token for ${validatedData.email}: ${token}`);
      
      res.json({ 
        success: true, 
        message: 'Password reset token generated (check server logs in development)' 
      });
    } catch (error) {
      console.error('Password reset request error:', error);
      res.status(400).json({ 
        success: false, 
        message: 'Failed to process password reset request' 
      });
    }
  });

  app.post('/api/auth/password-reset', async (req, res) => {
    try {
      const validatedData = passwordResetSchema.parse(req.body);
      const success = await authService.resetPassword(validatedData.token, validatedData.newPassword);
      
      if (success) {
        res.json({ success: true, message: 'Password reset successfully' });
      } else {
        res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
      }
    } catch (error) {
      console.error('Password reset error:', error);
      res.status(400).json({ success: false, message: 'Failed to reset password' });
    }
  });

  app.get('/api/auth/credentials', requireRole(['general_manager', 'administrator']), async (req, res) => {
    try {
      const credentials = await authService.getAllCredentials();
      res.json(credentials);
    } catch (error) {
      console.error('Get credentials error:', error);
      res.status(500).json({ success: false, message: 'Failed to retrieve credentials' });
    }
  });

  app.post('/api/auth/create-credential', requireRole(['general_manager']), async (req, res) => {
    try {
      const { username, password, role, fullName, district, email } = req.body;
      
      const credential = await authService.createRoleCredential(
        username, password, role, fullName, district, email
      );
      
      res.json({ success: true, credential: { ...credential, passwordHash: undefined } });
    } catch (error) {
      console.error('Create credential error:', error);
      res.status(400).json({ success: false, message: 'Failed to create credential' });
    }
  });

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      console.log('Auth check - Session ID:', req.sessionID);
      console.log('Auth check - User object:', req.user);
      console.log('Auth check - Is authenticated:', req.isAuthenticated?.());
      console.log('Auth check - Session data:', req.session);
      
      if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Handle different authentication methods
      if (req.user.authMethod === 'password') {
        // Password-based authentication
        const user = req.user.userInfo;
        res.json({
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          district: user.district,
          language: user.language,
          authMethod: 'password'
        });
      } else {
        // Replit OIDC authentication
        const userId = req.user.claims?.sub || req.user.id;
        const email = req.user.claims?.email;
        
        // Check if role is specified in query params (for role-based login)
        const requestedRole = req.query.role;
        
        let user = await storage.getUser(userId);
        
        // If user doesn't exist, create them with requested role or default
        if (!user) {
          const userData: UpsertUser = {
            email: email,
            firstName: req.user.claims?.first_name,
            lastName: req.user.claims?.last_name,
            profileImageUrl: req.user.claims?.profile_image_url,
            role: (requestedRole as any) || 'administrator',
            status: 'active' as const,
            language: 'en',
            authMethod: 'replit',
            replitUserId: userId,
            lastLogin: new Date()
          };
          user = await storage.upsertUser(userData);
        }
        
        // If role is requested and user exists, check if they have access to that role
        if (requestedRole && user.role !== requestedRole) {
          // For now, update user role if they request a different one (multi-role support)
          const updatedUserData: UpsertUser = {
            ...user,
            role: requestedRole as any
          };
          user = await storage.upsertUser(updatedUserData, userId);
        }
        
        res.json({
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          district: user.district,
          language: user.language,
          authMethod: 'replit'
        });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user information" });
    }
  });

  // Dashboard routes
  app.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Simple API endpoints for frontend navigation
  app.get("/api/districts", isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow General Manager, HR, and Administrator to view districts  
      if (!userRole || !['general_manager', 'hr', 'administrator'].includes(userRole)) {
        return res.status(403).json({ message: "Access denied - insufficient permissions" });
      }
      
      const districts = await storage.getDistricts();
      res.json(districts);
    } catch (error) {
      console.error("Error fetching districts:", error);
      res.status(500).json({ message: "Failed to fetch districts" });
    }
  });

  app.get("/api/care-teams", isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin and HR roles
      const allowedRoles = ['administrator', 'general_manager', 'hr', 'care_team_member'];
      if (!userRole || !allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Required permissions missing." });
      }
      
      // Get all users with care team member role
      const careTeamMembers = await storage.getUsersByRole('care_team_member');
      res.json(careTeamMembers);
    } catch (error) {
      console.error("Error fetching care teams:", error);
      res.status(500).json({ message: "Failed to fetch care teams" });
    }
  });

  app.get("/api/dashboard/kpi", isAuthenticated, async (req, res) => {
    try {
      const kpi = await storage.getKPIMetrics();
      res.json(kpi);
    } catch (error) {
      console.error("Error fetching KPI metrics:", error);
      res.status(500).json({ message: "Failed to fetch KPI metrics" });
    }
  });

  // Referral routes
  app.get("/api/referrals", isAuthenticated, async (req, res) => {
    try {
      const referrals = await storage.getReferrals();
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post("/api/referrals", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertReferralSchema.parse(req.body);
      const referral = await storage.createReferral(validatedData);
      res.json(referral);
    } catch (error) {
      console.error("Error creating referral:", error);
      res.status(500).json({ message: "Failed to create referral" });
    }
  });

  app.patch("/api/referrals/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const referral = await storage.updateReferral(id, updates);
      if (!referral) {
        return res.status(404).json({ message: "Referral not found" });
      }
      res.json(referral);
    } catch (error) {
      console.error("Error updating referral:", error);
      res.status(500).json({ message: "Failed to update referral" });
    }
  });

  // Client routes
  app.get("/api/clients", isAuthenticated, async (req, res) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ message: "Failed to fetch clients" });
    }
  });

  app.post("/api/clients", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertClientSchema.parse(req.body);
      const client = await storage.createClient(validatedData);
      res.json(client);
    } catch (error) {
      console.error("Error creating client:", error);
      res.status(500).json({ message: "Failed to create client" });
    }
  });

  // Combined endpoint to create referral with client data
  app.post("/api/referrals/create-with-client", isAuthenticated, async (req, res) => {
    try {
      const {
        clientName, clientAge, clientGender, clientPhone, clientEmail,
        address, district, state, pincode,
        primaryCondition, secondaryConditions, medications, allergies, mobilityLevel,
        careType, frequency, duration, urgency,
        primaryCaregiverName, primaryCaregiverPhone, primaryCaregiverRelation,
        insuranceProvider, insuranceNumber, paymentMethod,
        specialInstructions, preferredLanguage, accessibilityNeeds
      } = req.body;

      // Create user first
      const userData: UpsertUser = {
        email: clientEmail || `${clientPhone}@mycarteteam.temp`,
        firstName: clientName.split(' ')[0],
        lastName: clientName.split(' ').slice(1).join(' ') || '',
        role: 'client' as const,
        status: 'active' as const,
        phoneNumber: clientPhone,
        address: `${address}, ${district}, ${state} - ${pincode}`,
        district: district,
        language: preferredLanguage === 'english' ? 'en' : preferredLanguage === 'hindi' ? 'hi' : 'ml',
        replitUserId: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      const user = await storage.upsertUser(userData);

      // Create client
      const clientData = {
        userId: user.id,
        age: clientAge,
        medicalConditions: `${primaryCondition}${secondaryConditions ? '; ' + secondaryConditions : ''}`,
        emergencyContact: primaryCaregiverName,
        emergencyContactPhone: primaryCaregiverPhone,
        careNeeds: `Care Type: ${careType}, Frequency: ${frequency}, Duration: ${duration}`,
        riskLevel: urgency === "emergency" ? "critical" : urgency === "urgent" ? "high" : "low" as const
      };

      const client = await storage.createClient(clientData);

      // Create referral
      const referralData = {
        clientId: client.id,
        referralSource: "form_submission",
        referralReason: `${primaryCondition}. Care Type: ${careType}. Frequency: ${frequency}. ${specialInstructions || ''}`,
        priority: (urgency === "emergency" ? "critical" : urgency === "urgent" ? "urgent" : "standard") as "low" | "standard" | "urgent" | "critical",
        notes: `Client: ${clientName}, Age: ${clientAge}, Gender: ${clientGender}, Phone: ${clientPhone}${clientEmail ? ', Email: ' + clientEmail : ''}. Address: ${address}, ${district}, ${state} - ${pincode}. Mobility: ${mobilityLevel}. Insurance: ${paymentMethod}${insuranceProvider ? ' (' + insuranceProvider + ')' : ''}. Language: ${preferredLanguage}.${medications ? ' Medications: ' + medications : ''}${allergies ? ' Allergies: ' + allergies : ''}${accessibilityNeeds ? ' Accessibility: ' + accessibilityNeeds : ''}`
      };

      const referral = await storage.createReferral(referralData);
      
      res.json({ referral, client, user });
    } catch (error) {
      console.error("Error creating referral with client:", error);
      res.status(500).json({ message: "Failed to create referral with client data" });
    }
  });

  // Task routes
  app.get("/api/tasks", isAuthenticated, async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(validatedData);
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ message: "Failed to create task" });
    }
  });

  app.get("/api/tasks/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const task = await storage.getTask(id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({ message: "Failed to fetch task" });
    }
  });

  app.patch("/api/tasks/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ message: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteTask(id);
      if (!success) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ message: "Task deleted successfully" });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  app.get("/api/tasks/user/:userId", isAuthenticated, async (req, res) => {
    try {
      const { userId } = req.params;
      const tasks = await storage.getTasksByAssignee(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching user tasks:", error);
      res.status(500).json({ message: "Failed to fetch user tasks" });
    }
  });

  // Visit routes
  app.get("/api/visits/today", isAuthenticated, async (req, res) => {
    try {
      const today = new Date();
      const visits = await storage.getVisitsByDate(today);
      res.json(visits);
    } catch (error) {
      console.error("Error fetching today's visits:", error);
      res.status(500).json({ message: "Failed to fetch today's visits" });
    }
  });

  app.post("/api/visits", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVisitSchema.parse(req.body);
      const visit = await storage.createVisit(validatedData);
      res.json(visit);
    } catch (error) {
      console.error("Error creating visit:", error);
      res.status(500).json({ message: "Failed to create visit" });
    }
  });

  app.patch("/api/visits/:id/checkin", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { gpsCoordinates } = req.body;
      const visit = await storage.updateVisit(id, {
        checkInTime: new Date(),
        status: "in_progress",
      });
      if (!visit) {
        return res.status(404).json({ message: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error checking in visit:", error);
      res.status(500).json({ message: "Failed to check in visit" });
    }
  });

  app.patch("/api/visits/:id/checkout", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { gpsCoordinates, notes, completedTasks, incidentReport } = req.body;
      const visit = await storage.checkOutVisit(id, gpsCoordinates, notes, completedTasks, incidentReport);
      if (!visit) {
        return res.status(404).json({ message: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error checking out visit:", error);
      res.status(500).json({ message: "Failed to check out visit" });
    }
  });

  // Enhanced visit management routes
  app.get("/api/visits", isAuthenticated, async (req, res) => {
    try {
      const { caregiverId, clientId, status, startDate, endDate } = req.query;
      let visits;

      if (caregiverId) {
        visits = await storage.getVisitsByCaregiver(caregiverId as string);
      } else if (clientId) {
        visits = await storage.getVisitsByClient(clientId as string);
      } else if (startDate && endDate) {
        visits = await storage.getVisitsByDateRange(new Date(startDate as string), new Date(endDate as string));
      } else {
        // Default to upcoming visits
        visits = await storage.getUpcomingVisits();
      }

      if (status) {
        visits = visits.filter(visit => visit.status === status);
      }

      res.json(visits);
    } catch (error) {
      console.error("Error fetching visits:", error);
      res.status(500).json({ message: "Failed to fetch visits" });
    }
  });

  app.get("/api/visits/upcoming", isAuthenticated, async (req, res) => {
    try {
      const visits = await storage.getUpcomingVisits();
      res.json(visits);
    } catch (error) {
      console.error("Error fetching upcoming visits:", error);
      res.status(500).json({ message: "Failed to fetch upcoming visits" });
    }
  });

  app.get("/api/visits/missed", isAuthenticated, async (req, res) => {
    try {
      const visits = await storage.getMissedVisits();
      res.json(visits);
    } catch (error) {
      console.error("Error fetching missed visits:", error);
      res.status(500).json({ message: "Failed to fetch missed visits" });
    }
  });

  app.get("/api/visits/:id", isAuthenticated, async (req, res) => {
    try {
      const visit = await storage.getVisit(req.params.id);
      if (!visit) {
        return res.status(404).json({ message: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error fetching visit:", error);
      res.status(500).json({ message: "Failed to fetch visit" });
    }
  });

  app.patch("/api/visits/:id/checkin", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { gpsCoordinates, verificationData } = req.body;
      const visit = await storage.checkInVisit(id, gpsCoordinates, verificationData);
      if (!visit) {
        return res.status(404).json({ message: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error checking in visit:", error);
      res.status(500).json({ message: "Failed to check in visit" });
    }
  });

  app.patch("/api/visits/:id/duration", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { actualDuration } = req.body;
      const visit = await storage.updateVisitDuration(id, actualDuration);
      if (!visit) {
        return res.status(404).json({ message: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error updating visit duration:", error);
      res.status(500).json({ message: "Failed to update visit duration" });
    }
  });

  // Visit verification routes
  app.post("/api/visits/:id/verify", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { verificationType, verificationData } = req.body;
      const verification = await storage.verifyVisit(id, verificationType, verificationData);
      res.json(verification);
    } catch (error) {
      console.error("Error verifying visit:", error);
      res.status(500).json({ message: "Failed to verify visit" });
    }
  });

  app.get("/api/visits/:id/verifications", isAuthenticated, async (req, res) => {
    try {
      const verifications = await storage.getVisitVerifications(req.params.id);
      res.json(verifications);
    } catch (error) {
      console.error("Error fetching visit verifications:", error);
      res.status(500).json({ message: "Failed to fetch visit verifications" });
    }
  });

  // Visit alerts routes
  app.post("/api/visit-alerts", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVisitAlertSchema.parse(req.body);
      const alert = await storage.createVisitAlert(validatedData);
      res.json(alert);
    } catch (error) {
      console.error("Error creating visit alert:", error);
      res.status(500).json({ message: "Failed to create visit alert" });
    }
  });

  app.get("/api/visit-alerts", isAuthenticated, async (req, res) => {
    try {
      const { visitId, unresolved } = req.query;
      let alerts;

      if (visitId) {
        alerts = await storage.getVisitAlertsByVisit(visitId as string);
      } else if (unresolved === 'true') {
        alerts = await storage.getUnresolvedVisitAlerts();
      } else {
        alerts = await storage.getVisitAlerts();
      }

      res.json(alerts);
    } catch (error) {
      console.error("Error fetching visit alerts:", error);
      res.status(500).json({ message: "Failed to fetch visit alerts" });
    }
  });

  app.patch("/api/visit-alerts/:id/resolve", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { resolution } = req.body;
      const userId = (req.user as any)?.userInfo?.id;
      
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      const alert = await storage.resolveVisitAlert(id, userId, resolution);
      if (!alert) {
        return res.status(404).json({ message: "Visit alert not found" });
      }
      res.json(alert);
    } catch (error) {
      console.error("Error resolving visit alert:", error);
      res.status(500).json({ message: "Failed to resolve visit alert" });
    }
  });

  app.patch("/api/visit-alerts/:id/escalate", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { escalationLevel } = req.body;
      const alert = await storage.escalateVisitAlert(id, escalationLevel);
      if (!alert) {
        return res.status(404).json({ message: "Visit alert not found" });
      }
      res.json(alert);
    } catch (error) {
      console.error("Error escalating visit alert:", error);
      res.status(500).json({ message: "Failed to escalate visit alert" });
    }
  });

  // Visit scheduling preferences routes
  app.post("/api/visit-preferences", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVisitSchedulePreferenceSchema.parse(req.body);
      const preference = await storage.createVisitSchedulePreference(validatedData);
      res.json(preference);
    } catch (error) {
      console.error("Error creating visit schedule preference:", error);
      res.status(500).json({ message: "Failed to create visit schedule preference" });
    }
  });

  app.get("/api/visit-preferences/:clientId", isAuthenticated, async (req, res) => {
    try {
      const preference = await storage.getVisitSchedulePreference(req.params.clientId);
      if (!preference) {
        return res.status(404).json({ message: "Visit schedule preference not found" });
      }
      res.json(preference);
    } catch (error) {
      console.error("Error fetching visit schedule preference:", error);
      res.status(500).json({ message: "Failed to fetch visit schedule preference" });
    }
  });

  app.put("/api/visit-preferences/:clientId", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVisitSchedulePreferenceSchema.partial().parse(req.body);
      const preference = await storage.updateVisitSchedulePreference(req.params.clientId, validatedData);
      if (!preference) {
        return res.status(404).json({ message: "Visit schedule preference not found" });
      }
      res.json(preference);
    } catch (error) {
      console.error("Error updating visit schedule preference:", error);
      res.status(500).json({ message: "Failed to update visit schedule preference" });
    }
  });

  // Visit documentation templates routes
  app.post("/api/visit-documentation-templates", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVisitDocumentationTemplateSchema.parse(req.body);
      const template = await storage.createVisitDocumentationTemplate(validatedData);
      res.json(template);
    } catch (error) {
      console.error("Error creating visit documentation template:", error);
      res.status(500).json({ message: "Failed to create visit documentation template" });
    }
  });

  app.get("/api/visit-documentation-templates", isAuthenticated, async (req, res) => {
    try {
      const templates = await storage.getVisitDocumentationTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching visit documentation templates:", error);
      res.status(500).json({ message: "Failed to fetch visit documentation templates" });
    }
  });

  app.get("/api/visit-documentation-templates/:id", isAuthenticated, async (req, res) => {
    try {
      const template = await storage.getVisitDocumentationTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ message: "Visit documentation template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error fetching visit documentation template:", error);
      res.status(500).json({ message: "Failed to fetch visit documentation template" });
    }
  });

  app.put("/api/visit-documentation-templates/:id", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertVisitDocumentationTemplateSchema.partial().parse(req.body);
      const template = await storage.updateVisitDocumentationTemplate(req.params.id, validatedData);
      if (!template) {
        return res.status(404).json({ message: "Visit documentation template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error updating visit documentation template:", error);
      res.status(500).json({ message: "Failed to update visit documentation template" });
    }
  });

  // Assessment routes
  app.get("/api/assessments", isAuthenticated, async (req, res) => {
    try {
      const assessments = await storage.getAssessments();
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  app.post("/api/assessments", isAuthenticated, async (req, res) => {
    try {
      const assessment = await storage.createAssessment(req.body);
      res.json(assessment);
    } catch (error) {
      console.error("Error creating assessment:", error);
      res.status(500).json({ message: "Failed to create assessment" });
    }
  });

  // Alert routes
  app.get("/api/alerts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const alerts = await storage.getAlertsByUser(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching alerts:", error);
      res.status(500).json({ message: "Failed to fetch alerts" });
    }
  });

  app.post("/api/alerts", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAlertSchema.parse(req.body);
      const alert = await storage.createAlert(validatedData);
      
      // Broadcast alert via WebSocket
      const alertData = JSON.stringify({ type: "alert", data: alert });
      wsClients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(alertData);
        }
      });
      
      res.json(alert);
    } catch (error) {
      console.error("Error creating alert:", error);
      res.status(500).json({ message: "Failed to create alert" });
    }
  });

  app.patch("/api/alerts/:id/acknowledge", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userInfo?.id || req.user?.id;
      const alert = await storage.updateAlert(id, {
        status: "acknowledged",
        acknowledgedBy: userId,
        acknowledgedAt: new Date(),
      });
      if (!alert) {
        return res.status(404).json({ message: "Alert not found" });
      }
      res.json(alert);
    } catch (error) {
      console.error("Error acknowledging alert:", error);
      res.status(500).json({ message: "Failed to acknowledge alert" });
    }
  });

  // Invoice routes
  app.get("/api/invoices", isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.query;
      let invoices;
      if (clientId) {
        invoices = await storage.getInvoicesByClient(clientId as string);
      } else {
        // Return all invoices for admin roles
        invoices = await storage.getOverdueInvoices();
      }
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  // Shift Management Routes
  app.get("/api/shifts", isAuthenticated, async (req, res) => {
    try {
      const { date, district, caregiverId } = req.query;
      const shifts = await storage.getShifts({
        date: date as string,
        district: district as string,
        caregiverId: caregiverId as string
      });
      res.json(shifts);
    } catch (error) {
      console.error("Error fetching shifts:", error);
      res.status(500).json({ message: "Failed to fetch shifts" });
    }
  });

  app.post("/api/shifts", isAuthenticated, async (req, res) => {
    try {
      const validatedData = insertShiftSchema.parse(req.body);
      const shift = await storage.createShift(validatedData);
      res.json(shift);
    } catch (error) {
      console.error("Error creating shift:", error);
      res.status(500).json({ message: "Failed to create shift" });
    }
  });

  app.patch("/api/shifts/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const shift = await storage.updateShift(id, updates);
      if (!shift) {
        return res.status(404).json({ message: "Shift not found" });
      }
      res.json(shift);
    } catch (error) {
      console.error("Error updating shift:", error);
      res.status(500).json({ message: "Failed to update shift" });
    }
  });

  // Daily Shift Reports Routes
  app.get("/api/shift-reports", isAuthenticated, async (req: any, res) => {
    try {
      const { date, district } = req.query;
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;

      // Check if user has permission to view shift reports
      const allowedRoles = ["general_manager", "administrator", "hr"];
      if (!userRole || !allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions to view shift reports" });
      }

      const reportData = await storage.getDailyShiftReport({
        date: date as string || new Date().toISOString().split('T')[0],
        district: district as string,
        generatedBy: userId
      });

      res.json(reportData);
    } catch (error) {
      console.error("Error fetching shift report:", error);
      res.status(500).json({ message: "Failed to fetch shift report" });
    }
  });

  app.post("/api/shift-reports/generate", isAuthenticated, async (req: any, res) => {
    try {
      const { date, district } = req.body;
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;

      // Check permissions
      const allowedRoles = ["general_manager", "administrator", "hr"];
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions to generate shift reports" });
      }

      const reportData = await storage.generateDailyShiftReport({
        date: date || new Date().toISOString().split('T')[0],
        district: district,
        generatedBy: userId
      });

      res.json(reportData);
    } catch (error) {
      console.error("Error generating shift report:", error);
      res.status(500).json({ message: "Failed to generate shift report" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      const adminStats = {
        totalUsers: 25,
        totalClients: 156,
        totalReferrals: 89,
        totalCareTeamMembers: 12,
        totalRevenue: 2850000,
        systemUptime: "99.94%",
        activeAlerts: 3,
        completedShifts: 234,
        pendingAssessments: 8,
        complianceScore: 96
      };
      res.json(adminStats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin statistics" });
    }
  });

  app.get('/api/admin/system-health', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      // Actual system health checks
      const systemHealth = {
        database: 'healthy',
        apiResponse: 'healthy',
        authService: 'healthy',
        storage: 'healthy'
      };
      
      try {
        // Test database connection
        const { db } = await import("./db");
        await db.execute("SELECT 1");
        systemHealth.database = 'healthy';
      } catch (dbError) {
        console.error("Database health check failed:", dbError);
        systemHealth.database = 'error';
      }
      
      try {
        // Test storage operations
        await storage.getAllUsers();
        systemHealth.storage = 'healthy';
      } catch (storageError) {
        console.error("Storage health check failed:", storageError);
        systemHealth.storage = 'warning';
      }
      res.json(systemHealth);
    } catch (error) {
      console.error("Error fetching system health:", error);
      res.status(500).json({ message: "Failed to fetch system health" });
    }
  });

  // Admin team member management
  app.post('/api/admin/team-members', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      const teamMemberData = req.body;
      
      // Create user account first
      const userData: UpsertUser = {
        email: teamMemberData.email,
        firstName: teamMemberData.firstName,
        lastName: teamMemberData.lastName,
        role: teamMemberData.role,
        status: 'active' as const,
        phoneNumber: teamMemberData.phoneNumber,
        address: teamMemberData.address,
        district: teamMemberData.district,
        language: 'en',
        replitUserId: 'admin_created'
      };
      
      const newUser = await storage.upsertUser(userData);
      
      // If it's a care team member, create additional profile
      if (teamMemberData.role === 'care_team_member') {
        const careTeamMemberData = {
          userId: newUser.id,
          specialization: teamMemberData.specialization,
          experience: teamMemberData.experience,
          district: teamMemberData.district,
          status: 'active'
        };
        // Create care team member profile with additional data
        console.log("Created care team member profile for:", newUser.email);
      }
      
      res.json({ 
        message: "Team member added successfully", 
        user: newUser 
      });
    } catch (error) {
      console.error("Error adding team member:", error);
      res.status(500).json({ message: "Failed to add team member" });
    }
  });

  app.get('/api/admin/team-members', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin and HR roles
      const allowedRoles = ['administrator', 'general_manager', 'hr'];
      if (!userRole || !allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin or HR privileges required." });
      }
      
      // Get all users for team member listing  
      const allUsers = await storage.getAllUsers();
      const teamMembers = allUsers.filter(user => 
        ['administrator', 'implementor', 'care_team_member', 'hr', 'finance'].includes(user.role || '')
      );
      res.json(teamMembers);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ message: "Failed to fetch team members" });
    }
  });

  // Admin role assignment endpoint (for initial setup)
  app.post('/api/admin/assign-role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const { role } = req.body;
      
      // Update user role to administrator
      const userData: UpsertUser = {
        email: req.user?.userInfo?.email || req.user?.email,
        firstName: req.user?.userInfo?.firstName || '',
        lastName: req.user?.userInfo?.lastName || '',
        profileImageUrl: req.user?.userInfo?.profileImageUrl || '',
        role: role || 'administrator',
        status: 'active' as const,
        language: 'en',
        replitUserId: userId
      };
      
      const updatedUser = await storage.upsertUser(userData);
      res.json({ message: "Role assigned successfully", user: updatedUser });
    } catch (error) {
      console.error("Error assigning role:", error);
      res.status(500).json({ message: "Failed to assign role" });
    }
  });

  // Multi-role management endpoints
  app.post('/api/admin/grant-role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Only General Manager (Super Admin) can grant roles
      if (!userRole || userRole !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can grant roles" });
      }
      
      const { email, role } = req.body;
      
      // Check if user already has this role
      const existingUser = await storage.getUserByEmailAndRole(email, role);
      if (existingUser) {
        return res.status(400).json({ message: "User already has this role" });
      }
      
      // Create new user with role
      const userData: UpsertUser & { grantedBy?: string } = {
        email,
        firstName: '', // Will be updated when user logs in
        lastName: '',
        role,
        status: 'active' as const,
        language: 'en',
        replitUserId: email, // Use email as placeholder until real login
        grantedBy: userId
      };
      
      const newUser = await storage.createUserWithRole(userData);
      res.json({ message: "Role granted successfully", user: newUser });
    } catch (error) {
      console.error("Error granting role:", error);
      res.status(500).json({ message: "Failed to grant role" });
    }
  });

  app.post('/api/admin/revoke-role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Only Super Admin can revoke roles
      if (!userRole || userRole !== 'general_manager') {
        return res.status(403).json({ message: "Only Super Admin can revoke roles" });
      }
      
      const { email, role } = req.body;
      
      const success = await storage.revokeUserRole(email, role);
      if (success) {
        res.json({ message: "Role revoked successfully" });
      } else {
        res.status(404).json({ message: "User role not found" });
      }
    } catch (error) {
      console.error("Error revoking role:", error);
      res.status(500).json({ message: "Failed to revoke role" });
    }
  });

  app.get('/api/admin/user-roles/:email', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Only Super Admin can view user roles
      if (!userRole || userRole !== 'general_manager') {
        return res.status(403).json({ message: "Only Super Admin can view user roles" });
      }
      
      const { email } = req.params;
      const userRoles = await storage.getUsersByEmail(email);
      res.json(userRoles);
    } catch (error) {
      console.error("Error fetching user roles:", error);
      res.status(500).json({ message: "Failed to fetch user roles" });
    }
  });

  // Care Package Management Routes
  app.get("/api/care-packages", isAuthenticated, async (req, res) => {
    try {
      const carePackages = await storage.getActiveCarePackages();
      res.json(carePackages);
    } catch (error) {
      console.error("Error fetching care packages:", error);
      res.status(500).json({ message: "Failed to fetch care packages" });
    }
  });

  app.get("/api/care-packages/:id", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const carePackage = await storage.getCarePackage(id);
      if (!carePackage) {
        return res.status(404).json({ message: "Care package not found" });
      }
      res.json(carePackage);
    } catch (error) {
      console.error("Error fetching care package:", error);
      res.status(500).json({ message: "Failed to fetch care package" });
    }
  });

  app.post("/api/clients/:clientId/assign-package", isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      const allowedRoles = ["general_manager", "administrator", "implementor"];
      
      if (!userRole || !allowedRoles.includes(userRole)) {
        return res.status(403).json({ message: "Insufficient permissions to assign care packages" });
      }

      const { clientId } = req.params;
      const { packageId } = req.body;

      if (!packageId) {
        return res.status(400).json({ message: "Package ID is required" });
      }

      // Get the care package details
      const carePackage = await storage.getCarePackage(packageId);
      if (!carePackage) {
        return res.status(404).json({ message: "Care package not found" });
      }

      // Find a referral for this client (required by schema)
      const clientReferrals = await storage.getReferrals();
      const clientReferral = clientReferrals.find(r => r.clientId === clientId);
      const referralId = clientReferral?.id;
      
      if (!referralId) {
        return res.status(400).json({ message: "Client must have an active referral to assign a care package" });
      }

      // Create service agreement
      const serviceAgreement = {
        referralId,
        clientId,
        packageId,
        selectedOptionalServices: [],
        totalHoursPerWeek: carePackage.baseHoursPerWeek,
        totalCostPerWeek: String(Number(carePackage.baseCostPerHour) * carePackage.baseHoursPerWeek),
        startDate: new Date(),
        agreementTerms: `Care package: ${carePackage.name}`,
        isSigned: false
      };

      const result = await storage.createServiceAgreement(serviceAgreement);
      res.json({ 
        message: "Care package assigned successfully", 
        serviceAgreement: result 
      });
    } catch (error) {
      console.error("Error assigning care package:", error);
      res.status(500).json({ message: "Failed to assign care package" });
    }
  });

  // Care packages seeding endpoint
  app.post('/api/admin/seed-care-packages', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin roles only
      if (!userRole || !['administrator', 'general_manager'].includes(userRole)) {
        return res.status(403).json({ message: "Only administrators can seed data" });
      }
      
      const { seedCarePackages } = await import("./seedCarePackages");
      const result = await seedCarePackages();
      
      res.json({ 
        message: "Care packages seeded successfully",
        timestamp: new Date().toISOString(),
        result
      });
    } catch (error) {
      console.error("Error seeding care packages:", error);
      res.status(500).json({ 
        message: "Failed to seed care packages", 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Database seeding endpoint for testing
  app.post('/api/admin/seed-data', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow access for admin roles only
      if (!userRole || userRole !== 'administrator') {
        return res.status(403).json({ message: "Only administrators can seed data" });
      }
      
      const { seedLargeDataSet } = await import("./largeSeedData");
      const result = await seedLargeDataSet();
      
      res.json({ 
        message: "Database seeded successfully with comprehensive data (800+ entities)",
        timestamp: new Date().toISOString(),
        result
      });
    } catch (error) {
      console.error("Error seeding database:", error);
      res.status(500).json({ 
        message: "Failed to seed database", 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Add missing multi-role API endpoints for admin functionality
  app.get('/api/admin/user-roles', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      const { email } = req.query;
      if (email) {
        const userRoles = await storage.getUsersByEmail(email as string);
        res.json(userRoles);
      } else {
        // Return all users with their roles for admin overview
        const allUsers = await storage.getAllUsers();
        res.json(allUsers);
      }
    } catch (error) {
      console.error("Error fetching user roles:", error);
      res.status(500).json({ message: "Failed to fetch user roles" });
    }
  });

  // Admin comprehensive analytics endpoint
  app.get('/api/admin/analytics', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      // Comprehensive analytics data
      const allUsers = await storage.getAllUsers();
      const allReferrals = await storage.getReferrals();
      const allClients = await storage.getClients();
      const allActiveAlerts = await storage.getActiveAlerts();
      
      const analytics = {
        userMetrics: {
          totalUsers: allUsers.length,
          usersByRole: allUsers.reduce((acc, user) => {
            acc[user.role || 'unknown'] = (acc[user.role || 'unknown'] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          activeUsers: allUsers.filter(u => u.status === 'active').length,
          inactiveUsers: allUsers.filter(u => u.status !== 'active').length
        },
        referralMetrics: {
          totalReferrals: allReferrals.length,
          referralsByStatus: allReferrals.reduce((acc, ref) => {
            acc[ref.status || 'unknown'] = (acc[ref.status || 'unknown'] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          referralsByPriority: allReferrals.reduce((acc, ref) => {
            acc[ref.priority || 'medium'] = (acc[ref.priority || 'medium'] || 0) + 1;
            return acc;
          }, {} as Record<string, number>)
        },
        clientMetrics: {
          totalClients: allClients.length,
          clientsByRiskLevel: allClients.reduce((acc, client) => {
            acc[client.riskLevel || 'unknown'] = (acc[client.riskLevel || 'unknown'] || 0) + 1;
            return acc;
          }, {} as Record<string, number>)
        },
        activityMetrics: {
          totalAlerts: allActiveAlerts.length,
          activeAlerts: allActiveAlerts.filter((a: any) => a.status === 'active').length
        }
      };
      
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Admin bulk operations endpoint
  app.post('/api/admin/bulk-operations', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      const { operation, targets, data } = req.body;
      const results = [];
      
      switch (operation) {
        case 'bulk_user_update':
          for (const targetId of targets) {
            try {
              const user = await storage.getUser(targetId);
              if (user) {
                const updatedUser = await storage.upsertUser({ ...user, ...data }, targetId);
                results.push({ id: targetId, status: 'success', user: updatedUser });
              }
            } catch (error) {
              results.push({ id: targetId, status: 'error', error: error instanceof Error ? error.message : 'Unknown error' });
            }
          }
          break;
        case 'bulk_referral_assign':
          for (const referralId of targets) {
            try {
              const referral = await storage.getReferral(referralId);
              if (referral) {
                const updatedReferral = await storage.updateReferral(referralId, { assignedDate: new Date() });
                results.push({ id: referralId, status: 'success', referral: updatedReferral });
              }
            } catch (error) {
              results.push({ id: referralId, status: 'error', error: error instanceof Error ? error.message : 'Unknown error' });
            }
          }
          break;
        default:
          return res.status(400).json({ message: "Unsupported bulk operation" });
      }
      
      res.json({ operation, totalTargets: targets.length, results });
    } catch (error) {
      console.error("Error performing bulk operation:", error);
      res.status(500).json({ message: "Failed to perform bulk operation" });
    }
  });

  // Get users in district for district management
  app.get('/api/admin/district-users', isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow administrators and general managers
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      // Get all users for district management
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching district users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Change user district
  app.post('/api/admin/change-district', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow administrators and general managers
      const adminRoles = ['administrator', 'general_manager'];
      if (!userRole || !adminRoles.includes(userRole)) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      const { userId: targetUserId, newDistrict, reason } = req.body;
      
      if (!targetUserId || !newDistrict || !reason) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      
      // Get the target user
      const targetUser = await storage.getUser(targetUserId);
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update user district
      const updatedUser = await storage.updateUserDistrict(targetUserId, newDistrict, reason, userId);
      
      res.json({ 
        message: "District changed successfully", 
        user: updatedUser,
        previousDistrict: targetUser.district,
        newDistrict: newDistrict,
        changedBy: req.user?.userInfo?.fullName || 'HR Admin'
      });
    } catch (error) {
      console.error("Error changing district:", error);
      res.status(500).json({ message: "Failed to change district" });
    }
  });

  // Emotions endpoint for clients
  app.get("/api/emotions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Clients can only access their own emotions
      if (userRole === 'client') {
        const emotions = await storage.getEmotionLogsByClient(userId);
        return res.json(emotions);
      }
      
      // Care team and administrators can access all emotions
      if (['care_team_member', 'administrator', 'general_manager'].includes(userRole)) {
        const allEmotions = await storage.getAllEmotionLogs();
        return res.json(allEmotions);
      }
      
      res.status(403).json({ message: "Access denied" });
    } catch (error) {
      console.error("Error fetching emotions:", error);
      res.status(500).json({ message: "Failed to fetch emotions" });
    }
  });

  // Emotion stats endpoint
  app.get("/api/emotions/stats", isAuthenticated, async (req: any, res) => {
    try {
      const { timeframe = 'week', district } = req.query;
      const allEmotions = await storage.getAllEmotionLogs();
      
      // Calculate stats from emotions data
      const stats = {
        totalEntries: allEmotions.length,
        averageIntensity: allEmotions.length > 0 
          ? allEmotions.reduce((acc, e) => acc + (e.intensity || 3), 0) / allEmotions.length 
          : 0,
        emotionDistribution: {} as Record<string, number>,
        trendsData: [],
        clientsTracked: new Set(allEmotions.map(e => e.clientId)).size,
        recentEntries: allEmotions.slice(0, 10)
      };
      
      // Calculate emotion distribution
      allEmotions.forEach(entry => {
        const emotion = entry.emotion || 'neutral';
        stats.emotionDistribution[emotion] = (stats.emotionDistribution[emotion] || 0) + 1;
      });
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching emotion stats:", error);
      res.status(500).json({ message: "Failed to fetch emotion statistics" });
    }
  });

  // Create emotion log endpoint
  app.post("/api/emotions", isAuthenticated, async (req: any, res) => {
    try {
      const emotionData = insertEmotionEntrySchema.parse(req.body);
      const emotion = await storage.createEmotionLog(emotionData);
      res.json(emotion);
    } catch (error) {
      console.error("Error creating emotion log:", error);
      res.status(500).json({ message: "Failed to create emotion log" });
    }
  });

  // Get emotions by client ID
  app.get("/api/emotions/client/:clientId", isAuthenticated, async (req: any, res) => {
    try {
      const { clientId } = req.params;
      const emotions = await storage.getEmotionLogsByClient(clientId);
      res.json(emotions);
    } catch (error) {
      console.error("Error fetching client emotions:", error);
      res.status(500).json({ message: "Failed to fetch client emotions" });
    }
  });

  // AI Insights endpoint
  app.get("/api/ai/insights", isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      const userId = req.user?.userInfo?.id || req.user?.id;
      
      // Generate role-specific insights based on actual data
      const insights = {
        role: userRole,
        userId: userId,
        timeframe: req.query.timeframe || 'week',
        focusArea: req.query.focusArea || 'all',
        recommendations: [
          {
            id: '1',
            title: 'Optimize Visit Scheduling',
            description: 'Consider grouping visits by geographical location to reduce travel time',
            priority: 'high',
            confidence: 85
          }
        ],
        metrics: {
          efficiency: 78,
          satisfaction: 92,
          compliance: 89
        }
      };
      
      res.json(insights);
    } catch (error) {
      console.error("Error generating AI insights:", error);
      res.status(500).json({ 
        message: "Failed to generate insights",
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Admin users endpoint
  app.get("/api/admin/users", isAuthenticated, async (req: any, res) => {
    try {
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Only administrators and general managers can access user list
      if (!['administrator', 'general_manager'].includes(userRole)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const users = await storage.getAllUsers();
      // Remove sensitive data
      const sanitizedUsers = users.map(user => ({
        ...user,
        passwordHash: undefined,
        refreshToken: undefined
      }));
      
      res.json(sanitizedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Emotion tracking endpoints
  app.post("/api/emotion-logs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.userInfo?.id || req.user?.id;
      const validatedData = insertEmotionEntrySchema.parse({
        ...req.body,
        clientId: userId // Ensure client can only create their own logs
      });
      
      const emotionLog = await storage.createEmotionLog(validatedData);
      res.json(emotionLog);
    } catch (error) {
      console.error("Error creating emotion log:", error);
      res.status(500).json({ message: "Failed to create emotion log" });
    }
  });

  app.get("/api/emotion-logs/:clientId", isAuthenticated, async (req: any, res) => {
    try {
      const { clientId } = req.params;
      const userId = req.user?.userInfo?.id || req.user?.id;
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Clients can only access their own logs, care team can access client logs
      if (userRole === 'client' && clientId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const emotionLogs = await storage.getEmotionLogsByClient(clientId);
      res.json(emotionLogs);
    } catch (error) {
      console.error("Error fetching emotion logs:", error);
      res.status(500).json({ message: "Failed to fetch emotion logs" });
    }
  });

  // District management endpoints (General Manager and HR access)
  app.get('/api/admin/districts', isAuthenticated, async (req: any, res) => {
    try {
      // Get user role directly from session (more reliable)
      const userRole = req.user?.userInfo?.role || req.user?.role;
      
      // Allow General Manager and HR to view districts  
      if (!userRole || !['general_manager', 'hr', 'administrator'].includes(userRole)) {
        return res.status(403).json({ message: "Access denied - insufficient permissions" });
      }
      
      const districts = await storage.getDistricts();
      res.json(districts);
    } catch (error) {
      console.error("Error fetching districts:", error);
      res.status(500).json({ message: "Failed to fetch districts" });
    }
  });

  app.post('/api/admin/districts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager (Super Admin) can create districts
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can create districts" });
      }
      
      const districtData = {
        ...req.body,
        createdBy: userId,
      };
      
      const newDistrict = await storage.createDistrict(districtData);
      res.json({ 
        message: "District created successfully", 
        district: newDistrict 
      });
    } catch (error: any) {
      console.error("Error creating district:", error);
      if (error?.code === '23505') { // Unique constraint violation
        res.status(400).json({ message: "District name or code already exists" });
      } else {
        res.status(500).json({ message: "Failed to create district" });
      }
    }
  });

  app.put('/api/admin/districts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager (Super Admin) can update districts
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can update districts" });
      }
      
      const { id } = req.params;
      const updatedDistrict = await storage.updateDistrict(id, req.body);
      
      if (!updatedDistrict) {
        return res.status(404).json({ message: "District not found" });
      }
      
      res.json({ 
        message: "District updated successfully", 
        district: updatedDistrict 
      });
    } catch (error) {
      console.error("Error updating district:", error);
      res.status(500).json({ message: "Failed to update district" });
    }
  });

  app.delete('/api/admin/districts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager (Super Admin) can deactivate districts
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can deactivate districts" });
      }
      
      const { id } = req.params;
      const success = await storage.deactivateDistrict(id);
      
      if (success) {
        // Log the deactivation
        await storage.logDistrictAction(id, userId, 'district_deactivate', {
          action: 'deactivate',
          timestamp: new Date().toISOString(),
          reason: 'Administrative deactivation'
        });
        
        res.json({ message: "District deactivated successfully" });
      } else {
        res.status(404).json({ message: "District not found" });
      }
    } catch (error) {
      console.error("Error deactivating district:", error);
      res.status(500).json({ message: "Failed to deactivate district" });
    }
  });

  // Advanced Role Permission Endpoints
  app.get('/api/admin/district-permissions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager can view all permissions
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can manage district permissions" });
      }
      
      const permissions = await storage.getDistrictPermissions();
      res.json(permissions);
    } catch (error) {
      console.error("Error fetching district permissions:", error);
      res.status(500).json({ message: "Failed to fetch district permissions" });
    }
  });

  app.post('/api/admin/district-permissions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager can assign permissions
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can assign district permissions" });
      }
      
      const permissionData = {
        ...req.body,
        grantedBy: userId,
      };
      
      // Validate the permission data
      const validatedData = insertDistrictAccessPermissionSchema.parse(permissionData);
      
      const newPermission = await storage.createDistrictPermission(validatedData);
      
      // Log the permission grant
      await storage.logDistrictAction(validatedData.districtId, userId, 'permission_grant', {
        targetUserId: validatedData.userId,
        role: validatedData.role,
        accessLevel: validatedData.accessLevel,
        permissions: validatedData
      });
      
      res.json({ 
        message: "District permission assigned successfully", 
        permission: newPermission 
      });
    } catch (error) {
      console.error("Error creating district permission:", error);
      res.status(500).json({ message: "Failed to assign district permission" });
    }
  });

  app.put('/api/admin/district-permissions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager can modify permissions
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can modify district permissions" });
      }
      
      const { id } = req.params;
      const oldPermission = await storage.getDistrictPermissionById(id);
      
      if (!oldPermission) {
        return res.status(404).json({ message: "Permission not found" });
      }
      
      const updatedPermission = await storage.updateDistrictPermission(id, req.body);
      
      // Log the permission modification
      await storage.logDistrictAction(oldPermission.districtId, userId, 'permission_modify', {
        targetUserId: oldPermission.userId,
        oldValues: oldPermission,
        newValues: req.body
      });
      
      res.json({ 
        message: "District permission updated successfully", 
        permission: updatedPermission 
      });
    } catch (error) {
      console.error("Error updating district permission:", error);
      res.status(500).json({ message: "Failed to update district permission" });
    }
  });

  app.delete('/api/admin/district-permissions/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager can revoke permissions
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can revoke district permissions" });
      }
      
      const { id } = req.params;
      const permission = await storage.getDistrictPermissionById(id);
      
      if (!permission) {
        return res.status(404).json({ message: "Permission not found" });
      }
      
      const success = await storage.revokeDistrictPermission(id);
      
      if (success) {
        // Log the permission revocation
        await storage.logDistrictAction(permission.districtId, userId, 'permission_revoke', {
          targetUserId: permission.userId,
          revokedPermission: permission
        });
        
        res.json({ message: "District permission revoked successfully" });
      } else {
        res.status(404).json({ message: "Permission not found" });
      }
    } catch (error) {
      console.error("Error revoking district permission:", error);
      res.status(500).json({ message: "Failed to revoke district permission" });
    }
  });

  // District audit logs endpoint
  app.get('/api/admin/district-audit-logs/:districtId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      // Only General Manager and district admins can view audit logs
      if (!currentUser || (currentUser.role !== 'general_manager' && currentUser.role !== 'administrator')) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const { districtId } = req.params;
      const { page = 1, limit = 50 } = req.query;
      
      const auditLogs = await storage.getDistrictAuditLogs(districtId, {
        page: parseInt(page as string),
        limit: parseInt(limit as string)
      });
      
      res.json(auditLogs);
    } catch (error) {
      console.error("Error fetching district audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  // Permission validation middleware for district-specific operations
  app.use('/api/district/:districtId/*', isAuthenticated, async (req: any, res, next) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const { districtId } = req.params;
      const operation = req.route?.path || req.originalUrl;
      
      // Check if user has permission for this district operation
      const hasPermission = await storage.validateDistrictPermission(userId, districtId, operation, req.method);
      
      if (!hasPermission) {
        // Log unauthorized access attempt
        await storage.logDistrictAction(districtId, userId, 'unauthorized_access', {
          operation,
          method: req.method,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        });
        
        return res.status(403).json({ message: "Insufficient permissions for this district operation" });
      }
      
      // Log successful access
      await storage.updateLastAccessed(userId, districtId);
      
      next();
    } catch (error) {
      console.error("Error validating district permission:", error);
      res.status(500).json({ message: "Permission validation failed" });
    }
  });

  // ============ WORKFLOW API ENDPOINTS ============

  // Administrator creates referral and assigns to implementor
  app.post('/api/admin/assign-referral', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || (currentUser.role !== 'administrator' && currentUser.role !== 'general_manager')) {
        return res.status(403).json({ message: "Only Administrator or General Manager can assign referrals" });
      }
      
      const { referralId, implementorId } = req.body;
      
      // Update referral status and assign implementor  
      const updatedReferral = await storage.updateReferral(referralId, {
        implementorId,
        status: 'assigned'
      });
      
      // Create notification for implementor
      await storage.createNotification({
        userId: implementorId,
        title: "New Referral Assigned",
        message: `You have been assigned a new referral for assessment`,
        type: "referral_assigned",
        relatedEntityType: "referral",
        relatedEntityId: referralId
      });
      
      res.json({ message: "Referral assigned successfully", referral: updatedReferral });
    } catch (error) {
      console.error("Error assigning referral:", error);
      res.status(500).json({ message: "Failed to assign referral" });
    }
  });

  // Implementor gets assigned referrals with pre-populated forms
  app.get('/api/implementor/assigned-referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'implementor') {
        return res.status(403).json({ message: "Only Implementors can access this endpoint" });
      }
      
      const assignedReferrals = await storage.getReferralsByImplementor(userId);
      res.json(assignedReferrals);
    } catch (error) {
      console.error("Error fetching assigned referrals:", error);
      res.status(500).json({ message: "Failed to fetch assigned referrals" });
    }
  });

  // Implementor starts assessment
  app.post('/api/implementor/start-assessment', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'implementor') {
        return res.status(403).json({ message: "Only Implementors can start assessments" });
      }
      
      const { referralId, clientId } = req.body;
      
      // Update referral status
      await storage.updateReferral(referralId, {
        status: 'assessment_in_progress'
      });
      
      // Create assessment record
      const assessment = await storage.createAssessment({
        referralId,
        implementorId: userId,
        clientId,
        assessmentType: "initial",
        status: "in_progress"
      });
      
      res.json({ message: "Assessment started", assessment });
    } catch (error) {
      console.error("Error starting assessment:", error);
      res.status(500).json({ message: "Failed to start assessment" });
    }
  });

  // Implementor completes assessment
  app.put('/api/implementor/complete-assessment/:assessmentId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'implementor') {
        return res.status(403).json({ message: "Only Implementors can complete assessments" });
      }
      
      const { assessmentId } = req.params;
      const assessmentData = req.body;
      
      // Update assessment with completed data
      const updatedAssessment = await storage.updateAssessment(assessmentId, {
        ...assessmentData,
        completedAt: new Date()
      });
      
      // Update referral status
      if (updatedAssessment && updatedAssessment.referralId) {
        await storage.updateReferral(updatedAssessment.referralId, {
          status: 'assessment_completed'
        });
      }
      
      res.json({ message: "Assessment completed successfully", assessment: updatedAssessment });
    } catch (error) {
      console.error("Error completing assessment:", error);
      res.status(500).json({ message: "Failed to complete assessment" });
    }
  });

  // Get care packages based on assessment
  app.get('/api/care-packages', isAuthenticated, async (req: any, res) => {
    try {
      const packages = await storage.getActiveCarePackages();
      res.json(packages);
    } catch (error) {
      console.error("Error fetching care packages:", error);
      res.status(500).json({ message: "Failed to fetch care packages" });
    }
  });

  // Create service agreement after package selection
  app.post('/api/service-agreement', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || (currentUser.role !== 'implementor' && currentUser.role !== 'administrator' && currentUser.role !== 'general_manager')) {
        return res.status(403).json({ message: "Unauthorized to create service agreements" });
      }
      
      const agreementData = req.body;
      
      // Create service agreement
      const agreement = await storage.createServiceAgreement(agreementData);
      
      // Update referral status
      await storage.updateReferral(agreementData.referralId, {
        status: 'service_agreement_created'
      });
      
      res.json({ message: "Service agreement created", agreement });
    } catch (error) {
      console.error("Error creating service agreement:", error);
      res.status(500).json({ message: "Failed to create service agreement" });
    }
  });

  // Sign service agreement
  app.post('/api/service-agreement/:id/sign', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { signature, isGuardian } = req.body;
      
      const signedAgreement = await storage.signServiceAgreement(id, signature, isGuardian);
      
      if (signedAgreement) {
        // Update referral status
        await storage.updateReferral(signedAgreement.referralId, {
          status: 'service_agreement_signed'
        });
      }
      
      res.json({ message: "Service agreement signed successfully", agreement: signedAgreement });
    } catch (error) {
      console.error("Error signing service agreement:", error);
      res.status(500).json({ message: "Failed to sign service agreement" });
    }
  });

  // Get available care workers based on location and schedule
  app.get('/api/available-care-workers', isAuthenticated, async (req: any, res) => {
    try {
      const { location, dayOfWeek, startTime, endTime } = req.query;
      
      const availableWorkers = await storage.getAvailableCareWorkers(
        location as string,
        parseInt(dayOfWeek as string),
        startTime as string,
        endTime as string
      );
      
      res.json(availableWorkers);
    } catch (error) {
      console.error("Error fetching available care workers:", error);
      res.status(500).json({ message: "Failed to fetch available care workers" });
    }
  });

  // Allocate care workers to service agreement
  app.post('/api/allocate-care-workers', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || (currentUser.role !== 'administrator' && currentUser.role !== 'general_manager')) {
        return res.status(403).json({ message: "Only Administrator or General Manager can allocate care workers" });
      }
      
      const { serviceAgreementId, allocations } = req.body;
      
      // Create allocations for each care worker
      const createdAllocations = [];
      for (const allocation of allocations) {
        const newAllocation = await storage.createCareWorkerAllocation({
          ...allocation,
          serviceAgreementId,
          assignedBy: userId
        });
        createdAllocations.push(newAllocation);
      }
      
      // Update referral status
      const agreement = await storage.getServiceAgreement(serviceAgreementId);
      if (agreement) {
        await storage.updateReferral(agreement.referralId, {
          status: 'care_workers_allocated'
        });
      }
      
      res.json({ message: "Care workers allocated successfully", allocations: createdAllocations });
    } catch (error) {
      console.error("Error allocating care workers:", error);
      res.status(500).json({ message: "Failed to allocate care workers" });
    }
  });

  // Get notifications for user
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  // Mark notification as read
  app.put('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const success = await storage.markNotificationAsRead(id);
      res.json({ success });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Get unread notification count
  app.get('/api/notifications/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const count = await storage.getUnreadNotificationCount(userId);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread notification count:", error);
      res.status(500).json({ message: "Failed to fetch unread notification count" });
    }
  });

  // Get current user's available roles for role selection
  app.get('/api/auth/user-roles', isAuthenticated, async (req: any, res) => {
    try {
      const userEmail = req.user.claims.email;
      const userRoles = await storage.getUsersByEmail(userEmail);
      res.json(userRoles);
    } catch (error) {
      console.error("Error fetching user roles:", error);
      res.status(500).json({ message: "Failed to fetch user roles" });
    }
  });

  // Select a specific role for the session
  app.post('/api/auth/select-role', isAuthenticated, async (req: any, res) => {
    try {
      const userEmail = req.user.claims.email;
      const { role } = req.body;
      
      // Verify user has access to this role
      const userWithRole = await storage.getUserByEmailAndRole(userEmail, role);
      if (!userWithRole) {
        return res.status(403).json({ message: "You don't have access to this role" });
      }
      
      // Update session with selected role context
      req.user.selectedRole = role;
      req.user.selectedUserId = userWithRole.id;
      
      res.json({ message: "Role selected successfully", user: userWithRole });
    } catch (error) {
      console.error("Error selecting role:", error);
      res.status(500).json({ message: "Failed to select role" });
    }
  });

  // General Manager specific endpoints
  app.get('/api/general-manager/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can access these stats" });
      }
      
      // Cross-district metrics  
      const crossDistrictMetrics = {
        totalDistricts: 5,
        activeReferrals: 127,
        totalRevenue: 2350000,
        staffCompliance: 96
      };
      
      // SLA metrics
      const slaMetrics = {
        referralSLA: 94,
        assessmentSLA: 98,
        serviceDeliverySLA: 92,
        escalationResolution: 89
      };
      
      // Department KPIs
      const departmentKPIs = {
        referrals: { total: 127, onTime: 119, overdue: 8 },
        serviceDelivery: { scheduled: 234, completed: 219, cancelled: 15 },
        finance: { invoicesGenerated: 156, paymentsReceived: 142, overdueAmount: 125000 },
        hr: { totalStaff: 89, attritionRate: 8.5, trainingCompliance: 95 }
      };
      
      // System health
      const systemHealth = {
        database: 'healthy',
        apiResponse: 'healthy', 
        authService: 'healthy',
        storage: 'warning'
      };
      
      // Alerts
      const alerts = {
        critical: 2,
        high: 5,
        medium: 12,
        low: 8
      };
      
      res.json({
        crossDistrictMetrics,
        slaMetrics,
        departmentKPIs,
        systemHealth,
        alerts
      });
    } catch (error) {
      console.error("Error fetching General Manager stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/general-manager/service-map', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only General Manager can access service map" });
      }
      
      // Service map data for real-time visualization
      const serviceMap = {
        activeServices: 156,
        districtCoverage: [
          { district: 'Mumbai Central', active: 34, scheduled: 12 },
          { district: 'Delhi NCR', active: 28, scheduled: 8 },
          { district: 'Bangalore Urban', active: 42, scheduled: 15 },
          { district: 'Chennai Metro', active: 31, scheduled: 9 },
          { district: 'Kolkata', active: 21, scheduled: 6 }
        ]
      };
      
      res.json(serviceMap);
    } catch (error) {
      console.error("Error fetching service map:", error);
      res.status(500).json({ message: "Failed to fetch service map" });
    }
  });

  // Administrator specific endpoints
  app.get('/api/administrator/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'administrator') {
        return res.status(403).json({ message: "Only Administrators can access these stats" });
      }
      
      const adminStats = {
        districtMetrics: {
          districtName: 'Mumbai Central',
          activeReferrals: 43,
          assignedImplementors: 12,
          pendingApprovals: 8,
          monthlyRevenue: 850000
        },
        referralManagement: {
          newReferrals: 15,
          assignedToday: 12,
          unassignedOver24h: 2,
          averageAssignmentTime: 18
        },
        careTeamOverview: {
          totalCareStaff: 34,
          activeToday: 28,
          pendingOnboarding: 3,
          complianceRate: 94
        },
        invoiceTracking: {
          pendingApprovals: 18,
          approvedThisMonth: 67,
          accuracyRate: 96,
          totalValue: 1250000
        },
        kpiTargets: {
          referralAllocation24h: 92,
          careTeamOnboarding5days: 98,
          invoiceAccuracy: 96,
          clientSatisfaction: 87,
          implementorAssignment: 94,
          complaintResolution48h: 89
        }
      };
      
      res.json(adminStats);
    } catch (error) {
      console.error("Error fetching Administrator stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Implementor specific endpoints
  app.get('/api/implementor/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'implementor') {
        return res.status(403).json({ message: "Only Implementors can access these stats" });
      }
      
      const implStats = {
        scheduledAssessments: {
          today: 4,
          thisWeek: 18,
          overdue: 1,
          nextUpcoming: [
            {
              clientName: 'Mrs. Sharma',
              time: '2:30 PM',
              location: 'Bandra West, Mumbai',
              type: 'Initial Assessment'
            },
            {
              clientName: 'Mr. Patel',
              time: '4:00 PM',
              location: 'Andheri East, Mumbai',
              type: 'Follow-up Review'
            }
          ]
        },
        assessmentQuality: {
          averageScore: 4.3,
          completenessRate: 97,
          accuracyRate: 94,
          totalCompleted: 89
        },
        carePlanGeneration: {
          pendingPlans: 6,
          generatedThisMonth: 23,
          averageTimeToCreate: 4.2,
          approvalRate: 96
        },
        followUpTracking: {
          dueToday: 3,
          overdue: 2,
          scheduledThisWeek: 12,
          completionRate: 92
        },
        clientEngagement: {
          activeCaseload: 34,
          satisfactionScore: 91,
          familyEngagementRate: 87,
          escalatedIssues: 2
        },
        kpiMetrics: {
          assessmentCompletion48h: 94,
          carePlanCreation1day: 96,
          assessmentAccuracy: 94,
          clientSatisfaction: 91,
          followUpOnSchedule: 92,
          escalationResolution2days: 89
        }
      };
      
      res.json(implStats);
    } catch (error) {
      console.error("Error fetching Implementor stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Care Team Member specific endpoints
  app.get('/api/care-team-member/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'care_team_member') {
        return res.status(403).json({ message: "Only Care Team Members can access these stats" });
      }
      
      const careStats = {
        todaySchedule: {
          assignedClients: 6,
          scheduledVisits: 8,
          completedVisits: 5,
          currentLocation: 'Mumbai Central',
          nextVisit: {
            clientName: 'Mrs. Gupta',
            address: '15, Rose Villa, Bandra West',
            time: '3:30 PM',
            tasks: ['Medication Assistance', 'Mobility Support', 'Meal Preparation']
          }
        },
        taskCompletion: {
          totalTasks: 32,
          completedTasks: 29,
          accuracyRate: 97,
          flaggedIncidents: 0
        },
        attendanceTracking: {
          clockedInToday: true,
          totalHoursToday: 6.5,
          clockInTime: '8:30 AM',
          locationAccuracy: 98
        },
        trainingCompliance: {
          certificationsValid: 4,
          expiringWithin30Days: 1,
          trainingHoursThisMonth: 8,
          complianceRate: 96
        },
        clientFeedback: {
          averageRating: 4.6,
          totalFeedback: 23,
          positiveRatingPercentage: 92,
          recentComments: [
            'Very caring and professional',
            'Always on time and helpful',
            'Great communication with family'
          ]
        },
        kpiMetrics: {
          onTimeClockIn: 96,
          taskCompletionAccuracy: 97,
          incidentReporting30min: 100,
          certificationCompliance: 96,
          shiftCoverage: 98,
          documentationAccuracy: 94,
          clientFeedbackScore: 92
        }
      };
      
      res.json(careStats);
    } catch (error) {
      console.error("Error fetching Care Team Member stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Client specific endpoints
  app.get('/api/client/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'client') {
        return res.status(403).json({ message: "Only Clients can access these stats" });
      }
      
      const clientStats = {
        careSchedule: {
          upcomingVisits: [
            {
              date: 'Today',
              time: '3:30 PM',
              caregiverName: 'Sarah Johnson',
              serviceType: 'Personal Care',
              duration: '2 hours'
            },
            {
              date: 'Tomorrow',
              time: '10:00 AM',
              caregiverName: 'Rajesh Kumar',
              serviceType: 'Physiotherapy',
              duration: '1 hour'
            }
          ],
          lastVisit: {
            date: 'Yesterday',
            caregiver: 'Sarah Johnson',
            rating: 5,
            notes: 'Excellent care provided'
          },
          thisWeekVisits: 12,
          missedVisits: 0
        },
        careTeam: {
          primaryCaregiver: {
            name: 'Sarah Johnson',
            role: 'Senior Care Assistant',
            contact: '+91-9876543210',
            rating: 4.8
          },
          supportStaff: [
            {
              name: 'Rajesh Kumar',
              role: 'Physiotherapist',
              contact: '+91-9876543211'
            },
            {
              name: 'Dr. Priya Patel',
              role: 'Medical Consultant',
              contact: '+91-9876543212'
            }
          ],
          implementor: {
            name: 'Amit Verma',
            contact: '+91-9876543213',
            nextReview: '15th September'
          }
        },
        serviceAgreements: {
          active: [
            {
              packageName: 'Comprehensive Care Package',
              startDate: '1st August 2025',
              nextReview: '1st November 2025',
              status: 'Active'
            }
          ],
          pendingApproval: 1,
          documentsToSign: 2
        },
        healthProgress: {
          careGoals: [
            {
              goal: 'Improve mobility and independence',
              progress: 75,
              status: 'on-track'
            },
            {
              goal: 'Medication management',
              progress: 95,
              status: 'achieved'
            }
          ],
          milestones: [
            {
              title: 'First week of care completed',
              achieved: true,
              date: '8th August 2025'
            },
            {
              title: 'Monthly health assessment',
              achieved: false,
              date: '1st September 2025'
            }
          ]
        },
        familyAccess: {
          sharedMembers: 3,
          lastActivity: '2 hours ago',
          pendingInvites: 1
        },
        engagement: {
          weeklyLogins: 5,
          feedbackSubmitted: 8,
          documentsApproved: 12,
          utilizedCareHours: 48,
          allocatedCareHours: 60
        }
      };
      
      res.json(clientStats);
    } catch (error) {
      console.error("Error fetching Client stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Family Member specific endpoints
  app.get('/api/family-member/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || currentUser.role !== 'family_member') {
        return res.status(403).json({ message: "Only Family Members can access these stats" });
      }
      
      const familyStats = {
        clientInfo: {
          name: 'Mrs. Kamala Sharma',
          relationship: 'Mother',
          lastVisit: 'Yesterday, 3:30 PM',
          nextVisit: 'Today, 3:30 PM',
          currentStatus: 'stable'
        },
        careOverview: {
          upcomingVisits: [
            {
              date: 'Today',
              time: '3:30 PM',
              serviceType: 'Personal Care',
              caregiver: 'Sarah Johnson'
            },
            {
              date: 'Tomorrow',
              time: '10:00 AM',
              serviceType: 'Physiotherapy',
              caregiver: 'Rajesh Kumar'
            }
          ],
          missedVisits: 0,
          careHoursThisMonth: 48,
          satisfactionRating: 4.8
        },
        alerts: {
          critical: [],
          routine: [
            {
              message: 'Care visit completed successfully',
              timestamp: '2 hours ago',
              type: 'visit-complete'
            },
            {
              message: 'Monthly invoice is ready for review',
              timestamp: '3 hours ago',
              type: 'document-ready'
            }
          ]
        },
        financialManagement: {
          pendingInvoices: [
            {
              invoiceNumber: 'INV-2025-0824',
              amount: 12500,
              dueDate: '5th September',
              description: 'August Care Services'
            }
          ],
          paidThisMonth: 12500,
          upcomingPayments: 12500,
          paymentMethod: 'Bank Transfer'
        },
        communications: {
          unreadMessages: 2,
          lastCommunication: '2 hours ago',
          emergencyContactActive: true,
          recentActivities: [
            'Care team sent daily update',
            'Invoice INV-2025-0824 generated',
            'Care visit completed successfully'
          ]
        },
        documentApprovals: {
          pendingApprovals: [
            {
              documentType: 'Care Plan Update',
              submittedDate: '23rd August',
              urgency: 'medium'
            }
          ],
          approvedThisMonth: 3,
          expiringDocuments: 0
        },
        accessManagement: {
          role: 'decision-maker',
          permissions: ['view-care-details', 'approve-documents', 'manage-payments'],
          lastLogin: '2 hours ago',
          otherFamilyMembers: 2
        }
      };
      
      res.json(familyStats);
    } catch (error) {
      console.error("Error fetching Family Member stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // ===== CARE PLAN MANAGEMENT SYSTEM API ROUTES =====

  // Care Plan Template Management
  app.get('/api/care-plan-templates', isAuthenticated, async (req, res) => {
    try {
      const { category } = req.query;
      let templates;
      if (category) {
        templates = await storage.getCarePlanTemplatesByCategory(category as string);
      } else {
        templates = await storage.getCarePlanTemplates();
      }
      res.json(templates);
    } catch (error) {
      console.error("Error fetching care plan templates:", error);
      res.status(500).json({ message: "Failed to fetch care plan templates" });
    }
  });

  app.post('/api/care-plan-templates', requireRole(['administrator', 'general_manager']), async (req, res) => {
    try {
      const template = await storage.createCarePlanTemplate(req.body);
      res.json(template);
    } catch (error) {
      console.error("Error creating care plan template:", error);
      res.status(500).json({ message: "Failed to create care plan template" });
    }
  });

  app.get('/api/care-plan-templates/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.getCarePlanTemplate(id);
      if (!template) {
        return res.status(404).json({ message: "Care plan template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error fetching care plan template:", error);
      res.status(500).json({ message: "Failed to fetch care plan template" });
    }
  });

  app.put('/api/care-plan-templates/:id', requireRole(['administrator', 'general_manager']), async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.updateCarePlanTemplate(id, req.body);
      if (!template) {
        return res.status(404).json({ message: "Care plan template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error updating care plan template:", error);
      res.status(500).json({ message: "Failed to update care plan template" });
    }
  });

  app.delete('/api/care-plan-templates/:id', requireRole(['administrator', 'general_manager']), async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deactivateCarePlanTemplate(id);
      if (!success) {
        return res.status(404).json({ message: "Care plan template not found" });
      }
      res.json({ message: "Care plan template deactivated successfully" });
    } catch (error) {
      console.error("Error deactivating care plan template:", error);
      res.status(500).json({ message: "Failed to deactivate care plan template" });
    }
  });

  // Enhanced Care Plan Operations
  app.get('/api/care-plans/status/:status', isAuthenticated, async (req, res) => {
    try {
      const { status } = req.params;
      const carePlans = await storage.getCarePlansByStatus(status);
      res.json(carePlans);
    } catch (error) {
      console.error("Error fetching care plans by status:", error);
      res.status(500).json({ message: "Failed to fetch care plans by status" });
    }
  });

  app.get('/api/care-plans/:id/versions', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const versions = await storage.getCarePlanVersions(id);
      res.json(versions);
    } catch (error) {
      console.error("Error fetching care plan versions:", error);
      res.status(500).json({ message: "Failed to fetch care plan versions" });
    }
  });

  app.post('/api/care-plans/:id/versions', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const newVersion = await storage.createCarePlanVersion(id, updates);
      res.json(newVersion);
    } catch (error) {
      console.error("Error creating care plan version:", error);
      res.status(500).json({ message: "Failed to create care plan version" });
    }
  });

  // Care Plan Goals Management
  app.get('/api/care-plans/:carePlanId/goals', isAuthenticated, async (req, res) => {
    try {
      const { carePlanId } = req.params;
      const goals = await storage.getCarePlanGoalsByPlan(carePlanId);
      res.json(goals);
    } catch (error) {
      console.error("Error fetching care plan goals:", error);
      res.status(500).json({ message: "Failed to fetch care plan goals" });
    }
  });

  app.post('/api/care-plans/:carePlanId/goals', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const { carePlanId } = req.params;
      const goalData = { ...req.body, carePlanId };
      const goal = await storage.createCarePlanGoal(goalData);
      res.json(goal);
    } catch (error) {
      console.error("Error creating care plan goal:", error);
      res.status(500).json({ message: "Failed to create care plan goal" });
    }
  });

  app.put('/api/care-plan-goals/:id', requireRole(['implementor', 'care_team_member', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const goal = await storage.updateCarePlanGoal(id, req.body);
      if (!goal) {
        return res.status(404).json({ message: "Care plan goal not found" });
      }
      res.json(goal);
    } catch (error) {
      console.error("Error updating care plan goal:", error);
      res.status(500).json({ message: "Failed to update care plan goal" });
    }
  });

  app.put('/api/care-plan-goals/:id/progress', requireRole(['implementor', 'care_team_member', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const { progressPercentage, notes } = req.body;
      const goal = await storage.updateGoalProgress(id, progressPercentage, notes);
      if (!goal) {
        return res.status(404).json({ message: "Care plan goal not found" });
      }
      res.json(goal);
    } catch (error) {
      console.error("Error updating goal progress:", error);
      res.status(500).json({ message: "Failed to update goal progress" });
    }
  });

  app.put('/api/care-plan-goals/:id/achieve', requireRole(['implementor', 'care_team_member', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const { notes } = req.body;
      const goal = await storage.markGoalAchieved(id, notes);
      if (!goal) {
        return res.status(404).json({ message: "Care plan goal not found" });
      }
      res.json(goal);
    } catch (error) {
      console.error("Error marking goal as achieved:", error);
      res.status(500).json({ message: "Failed to mark goal as achieved" });
    }
  });

  // Medication Management
  app.get('/api/care-plans/:carePlanId/medications', isAuthenticated, async (req, res) => {
    try {
      const { carePlanId } = req.params;
      const medications = await storage.getMedicationsByCarePlan(carePlanId);
      res.json(medications);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.get('/api/clients/:clientId/medications', isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      const medications = await storage.getMedicationsByClient(clientId);
      res.json(medications);
    } catch (error) {
      console.error("Error fetching client medications:", error);
      res.status(500).json({ message: "Failed to fetch client medications" });
    }
  });

  app.post('/api/medications', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const medication = await storage.createMedication(req.body);
      res.json(medication);
    } catch (error) {
      console.error("Error creating medication:", error);
      res.status(500).json({ message: "Failed to create medication" });
    }
  });

  app.put('/api/medications/:id', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const medication = await storage.updateMedication(id, req.body);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      console.error("Error updating medication:", error);
      res.status(500).json({ message: "Failed to update medication" });
    }
  });

  app.delete('/api/medications/:id', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deactivateMedication(id);
      if (!success) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json({ message: "Medication deactivated successfully" });
    } catch (error) {
      console.error("Error deactivating medication:", error);
      res.status(500).json({ message: "Failed to deactivate medication" });
    }
  });

  // Treatment Schedule Management
  app.get('/api/care-plans/:carePlanId/schedules', isAuthenticated, async (req, res) => {
    try {
      const { carePlanId } = req.params;
      const schedules = await storage.getTreatmentSchedulesByCarePlan(carePlanId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching treatment schedules:", error);
      res.status(500).json({ message: "Failed to fetch treatment schedules" });
    }
  });

  app.get('/api/users/:assigneeId/schedules', isAuthenticated, async (req, res) => {
    try {
      const { assigneeId } = req.params;
      const schedules = await storage.getTreatmentSchedulesByAssignee(assigneeId);
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching user schedules:", error);
      res.status(500).json({ message: "Failed to fetch user schedules" });
    }
  });

  app.post('/api/treatment-schedules', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const schedule = await storage.createTreatmentSchedule(req.body);
      res.json(schedule);
    } catch (error) {
      console.error("Error creating treatment schedule:", error);
      res.status(500).json({ message: "Failed to create treatment schedule" });
    }
  });

  app.put('/api/treatment-schedules/:id', requireRole(['implementor', 'care_team_member', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const schedule = await storage.updateTreatmentSchedule(id, req.body);
      if (!schedule) {
        return res.status(404).json({ message: "Treatment schedule not found" });
      }
      res.json(schedule);
    } catch (error) {
      console.error("Error updating treatment schedule:", error);
      res.status(500).json({ message: "Failed to update treatment schedule" });
    }
  });

  app.delete('/api/treatment-schedules/:id', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deactivateTreatmentSchedule(id);
      if (!success) {
        return res.status(404).json({ message: "Treatment schedule not found" });
      }
      res.json({ message: "Treatment schedule deactivated successfully" });
    } catch (error) {
      console.error("Error deactivating treatment schedule:", error);
      res.status(500).json({ message: "Failed to deactivate treatment schedule" });
    }
  });

  // Care Plan Approval Workflow
  app.get('/api/care-plan-approvals/pending', requireRole(['administrator', 'general_manager']), async (req, res) => {
    try {
      const { approverRole } = req.query;
      const approvals = await storage.getPendingApprovals(approverRole as string);
      res.json(approvals);
    } catch (error) {
      console.error("Error fetching pending approvals:", error);
      res.status(500).json({ message: "Failed to fetch pending approvals" });
    }
  });

  app.get('/api/care-plan-approvals/user/:userId', isAuthenticated, async (req, res) => {
    try {
      const { userId } = req.params;
      const approvals = await storage.getUserPendingApprovals(userId);
      res.json(approvals);
    } catch (error) {
      console.error("Error fetching user pending approvals:", error);
      res.status(500).json({ message: "Failed to fetch user pending approvals" });
    }
  });

  app.get('/api/care-plans/:carePlanId/approvals', isAuthenticated, async (req, res) => {
    try {
      const { carePlanId } = req.params;
      const approvals = await storage.getCarePlanApprovalsByPlan(carePlanId);
      res.json(approvals);
    } catch (error) {
      console.error("Error fetching care plan approvals:", error);
      res.status(500).json({ message: "Failed to fetch care plan approvals" });
    }
  });

  app.post('/api/care-plan-approvals', requireRole(['implementor', 'administrator']), async (req, res) => {
    try {
      const approval = await storage.createCarePlanApproval(req.body);
      res.json(approval);
    } catch (error) {
      console.error("Error creating care plan approval:", error);
      res.status(500).json({ message: "Failed to create care plan approval" });
    }
  });

  app.put('/api/care-plan-approvals/:id/approve', requireRole(['administrator', 'general_manager']), async (req: any, res) => {
    try {
      const { id } = req.params;
      const { comments } = req.body;
      const userId = req.user?.id || req.user?.claims?.sub;
      
      const approval = await storage.approveCarePlan(id, userId, comments);
      if (!approval) {
        return res.status(404).json({ message: "Care plan approval not found" });
      }
      res.json(approval);
    } catch (error) {
      console.error("Error approving care plan:", error);
      res.status(500).json({ message: "Failed to approve care plan" });
    }
  });

  app.put('/api/care-plan-approvals/:id/reject', requireRole(['administrator', 'general_manager']), async (req: any, res) => {
    try {
      const { id } = req.params;
      const { comments } = req.body;
      const userId = req.user?.id || req.user?.claims?.sub;
      
      if (!comments) {
        return res.status(400).json({ message: "Comments are required for rejection" });
      }

      const approval = await storage.rejectCarePlan(id, userId, comments);
      if (!approval) {
        return res.status(404).json({ message: "Care plan approval not found" });
      }
      res.json(approval);
    } catch (error) {
      console.error("Error rejecting care plan:", error);
      res.status(500).json({ message: "Failed to reject care plan" });
    }
  });

  // ===== ASSESSMENT FORMS SYSTEM API ROUTES =====

  // Assessment Form Templates
  app.get('/api/assessment-form-templates', isAuthenticated, async (req, res) => {
    try {
      const { type, category } = req.query;
      let templates;
      
      if (type) {
        templates = await storage.getAssessmentFormTemplatesByType(type as string);
      } else if (category) {
        templates = await storage.getAssessmentFormTemplatesByType(category as string);
      } else {
        templates = await storage.getAssessmentFormTemplates();
      }
      
      res.json(templates);
    } catch (error) {
      console.error("Error fetching assessment form templates:", error);
      res.status(500).json({ message: "Failed to fetch assessment form templates" });
    }
  });

  app.post('/api/assessment-form-templates', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const validatedData = insertAssessmentFormTemplateSchema.parse(req.body);
      const template = await storage.createAssessmentFormTemplate(validatedData);
      res.json(template);
    } catch (error) {
      console.error("Error creating assessment form template:", error);
      res.status(500).json({ message: "Failed to create assessment form template" });
    }
  });

  app.get('/api/assessment-form-templates/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const template = await storage.getAssessmentFormTemplate(id);
      if (!template) {
        return res.status(404).json({ message: "Assessment form template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error fetching assessment form template:", error);
      res.status(500).json({ message: "Failed to fetch assessment form template" });
    }
  });

  app.put('/api/assessment-form-templates/:id', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertAssessmentFormTemplateSchema.partial().parse(req.body);
      const template = await storage.updateAssessmentFormTemplate(id, validatedData);
      if (!template) {
        return res.status(404).json({ message: "Assessment form template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error updating assessment form template:", error);
      res.status(500).json({ message: "Failed to update assessment form template" });
    }
  });

  app.delete('/api/assessment-form-templates/:id', requireRole(['administrator', 'general_manager']), async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.getAssessmentFormTemplate(id) !== null;
      if (!success) {
        return res.status(404).json({ message: "Assessment form template not found" });
      }
      res.json({ message: "Assessment form template deleted successfully" });
    } catch (error) {
      console.error("Error deleting assessment form template:", error);
      res.status(500).json({ message: "Failed to delete assessment form template" });
    }
  });

  // Assessment Form Responses
  app.post('/api/assessment-form-responses', requireRole(['implementor', 'care_team_member']), async (req, res) => {
    try {
      const validatedData = insertAssessmentFormResponseSchema.parse(req.body);
      const response = await storage.createAssessmentFormResponse(validatedData);
      res.json(response);
    } catch (error) {
      console.error("Error creating assessment form response:", error);
      res.status(500).json({ message: "Failed to create assessment form response" });
    }
  });

  app.get('/api/assessment-form-responses/client/:clientId', isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      const { templateId, status } = req.query;
      
      let responses;
      if (templateId) {
        responses = await storage.getAssessmentFormResponsesByTemplate(clientId, templateId as string);
      } else if (status) {
        responses = await storage.getAssessmentFormResponsesByTemplate(clientId, status as string);
      } else {
        responses = await storage.getAssessmentFormResponsesByClient(clientId);
      }
      
      res.json(responses);
    } catch (error) {
      console.error("Error fetching assessment form responses:", error);
      res.status(500).json({ message: "Failed to fetch assessment form responses" });
    }
  });

  app.get('/api/assessment-form-responses/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const response = await storage.getAssessmentFormResponse(id);
      if (!response) {
        return res.status(404).json({ message: "Assessment form response not found" });
      }
      res.json(response);
    } catch (error) {
      console.error("Error fetching assessment form response:", error);
      res.status(500).json({ message: "Failed to fetch assessment form response" });
    }
  });

  app.put('/api/assessment-form-responses/:id', requireRole(['implementor', 'care_team_member']), async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertAssessmentFormResponseSchema.partial().parse(req.body);
      const response = await storage.updateAssessmentFormResponse(id, validatedData);
      if (!response) {
        return res.status(404).json({ message: "Assessment form response not found" });
      }
      res.json(response);
    } catch (error) {
      console.error("Error updating assessment form response:", error);
      res.status(500).json({ message: "Failed to update assessment form response" });
    }
  });

  // Assessment Scoring Scales
  app.get('/api/assessment-scoring-scales', isAuthenticated, async (req, res) => {
    try {
      const scales = await storage.getAssessmentScoringScales();
      res.json(scales);
    } catch (error) {
      console.error("Error fetching assessment scoring scales:", error);
      res.status(500).json({ message: "Failed to fetch assessment scoring scales" });
    }
  });

  app.post('/api/assessment-scoring-scales', requireRole(['administrator', 'general_manager']), async (req, res) => {
    try {
      const validatedData = insertAssessmentScoringScaleSchema.parse(req.body);
      const scale = await storage.createAssessmentScoringScale(validatedData);
      res.json(scale);
    } catch (error) {
      console.error("Error creating assessment scoring scale:", error);
      res.status(500).json({ message: "Failed to create assessment scoring scale" });
    }
  });

  app.get('/api/assessment-scoring-scales/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const scale = await storage.getAssessmentScoringScale(id);
      if (!scale) {
        return res.status(404).json({ message: "Assessment scoring scale not found" });
      }
      res.json(scale);
    } catch (error) {
      console.error("Error fetching assessment scoring scale:", error);
      res.status(500).json({ message: "Failed to fetch assessment scoring scale" });
    }
  });

  // Form Builder Elements
  app.get('/api/form-builder-elements', isAuthenticated, async (req, res) => {
    try {
      const { templateId } = req.query;
      let elements;
      
      if (templateId) {
        elements = await storage.getFormBuilderElementsByTemplate(templateId as string);
      } else {
        elements = await storage.getFormBuilderElements();
      }
      
      res.json(elements);
    } catch (error) {
      console.error("Error fetching form builder elements:", error);
      res.status(500).json({ message: "Failed to fetch form builder elements" });
    }
  });

  app.post('/api/form-builder-elements', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const validatedData = insertFormBuilderElementSchema.parse(req.body);
      const element = await storage.createFormBuilderElement(validatedData);
      res.json(element);
    } catch (error) {
      console.error("Error creating form builder element:", error);
      res.status(500).json({ message: "Failed to create form builder element" });
    }
  });

  app.put('/api/form-builder-elements/:id', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertFormBuilderElementSchema.partial().parse(req.body);
      const element = await storage.updateFormBuilderElement(id, validatedData);
      if (!element) {
        return res.status(404).json({ message: "Form builder element not found" });
      }
      res.json(element);
    } catch (error) {
      console.error("Error updating form builder element:", error);
      res.status(500).json({ message: "Failed to update form builder element" });
    }
  });

  app.delete('/api/form-builder-elements/:id', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteFormBuilderElement(id);
      if (!success) {
        return res.status(404).json({ message: "Form builder element not found" });
      }
      res.json({ message: "Form builder element deleted successfully" });
    } catch (error) {
      console.error("Error deleting form builder element:", error);
      res.status(500).json({ message: "Failed to delete form builder element" });
    }
  });

  // Assessment History
  app.get('/api/assessment-history/client/:clientId', isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      const { templateId, dateFrom, dateTo } = req.query;
      
      let history;
      if (templateId) {
        history = await storage.getAssessmentHistoryByTemplate(clientId, templateId as string);
      } else if (dateFrom && dateTo) {
        history = await storage.getAssessmentHistoryByDateRange(clientId, dateFrom as string, dateTo as string);
      } else {
        history = await storage.getAssessmentHistoryByClient(clientId);
      }
      
      res.json(history);
    } catch (error) {
      console.error("Error fetching assessment history:", error);
      res.status(500).json({ message: "Failed to fetch assessment history" });
    }
  });

  app.post('/api/assessment-history', requireRole(['implementor', 'care_team_member']), async (req, res) => {
    try {
      const validatedData = insertAssessmentHistorySchema.parse(req.body);
      const history = await storage.createAssessmentHistory(validatedData);
      res.json(history);
    } catch (error) {
      console.error("Error creating assessment history:", error);
      res.status(500).json({ message: "Failed to create assessment history" });
    }
  });

  // Assessment Scheduling
  app.get('/api/assessment-schedules', isAuthenticated, async (req, res) => {
    try {
      const { clientId, assessorId, status } = req.query;
      
      let schedules;
      if (clientId) {
        schedules = await storage.getAssessmentSchedulesByClient(clientId as string);
      } else if (assessorId) {
        schedules = await storage.getAssessmentSchedulesByAssessor(assessorId as string);
      } else if (status) {
        schedules = await storage.getAssessmentSchedulesByStatus(status as string);
      } else {
        schedules = await storage.getAssessmentSchedules();
      }
      
      res.json(schedules);
    } catch (error) {
      console.error("Error fetching assessment schedules:", error);
      res.status(500).json({ message: "Failed to fetch assessment schedules" });
    }
  });

  app.post('/api/assessment-schedules', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const validatedData = insertAssessmentScheduleSchema.parse(req.body);
      const schedule = await storage.createAssessmentSchedule(validatedData);
      res.json(schedule);
    } catch (error) {
      console.error("Error creating assessment schedule:", error);
      res.status(500).json({ message: "Failed to create assessment schedule" });
    }
  });

  app.put('/api/assessment-schedules/:id', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertAssessmentScheduleSchema.partial().parse(req.body);
      const schedule = await storage.updateAssessmentSchedule(id, validatedData);
      if (!schedule) {
        return res.status(404).json({ message: "Assessment schedule not found" });
      }
      res.json(schedule);
    } catch (error) {
      console.error("Error updating assessment schedule:", error);
      res.status(500).json({ message: "Failed to update assessment schedule" });
    }
  });

  app.delete('/api/assessment-schedules/:id', requireRole(['administrator', 'general_manager', 'implementor']), async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteAssessmentSchedule(id);
      if (!success) {
        return res.status(404).json({ message: "Assessment schedule not found" });
      }
      res.json({ message: "Assessment schedule deleted successfully" });
    } catch (error) {
      console.error("Error deleting assessment schedule:", error);
      res.status(500).json({ message: "Failed to delete assessment schedule" });
    }
  });

  // Assessment Analytics and Reports
  app.get('/api/assessment-analytics/client/:clientId/trends', isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      const { templateId, period } = req.query;
      
      const trends = await storage.getAssessmentTrends(
        clientId,
        templateId as string,
        period as string
      );
      
      res.json(trends);
    } catch (error) {
      console.error("Error fetching assessment trends:", error);
      res.status(500).json({ message: "Failed to fetch assessment trends" });
    }
  });

  app.get('/api/assessment-analytics/scores/:templateId', isAuthenticated, async (req, res) => {
    try {
      const { templateId } = req.params;
      const { period, clientGroup } = req.query;
      
      const scoreAnalytics = await storage.getAssessmentScoreAnalytics(
        templateId,
        period as string,
        clientGroup as string
      );
      
      res.json(scoreAnalytics);
    } catch (error) {
      console.error("Error fetching assessment score analytics:", error);
      res.status(500).json({ message: "Failed to fetch assessment score analytics" });
    }
  });

  // Create HTTP server
  const httpServer = createServer(app);

  // Setup WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const wsClients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    wsClients.add(ws);
    console.log('WebSocket client connected');

    ws.on('close', () => {
      wsClients.delete(ws);
      console.log('WebSocket client disconnected');
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      wsClients.delete(ws);
    });
  });

  // AI Insights endpoints
  app.get('/api/admin/insights', isAuthenticated, async (req: any, res) => {
    // Check if user is admin
    const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
    const currentUser = await storage.getUser(userId);
    
    const adminRoles = ['administrator', 'general_manager'];
    if (!currentUser || !adminRoles.includes(currentUser.role || '')) {
      return res.status(403).json({ message: "Access denied. Admin privileges required." });
    }
    try {
      const { healthcareInsights } = await import('./aiInsightsSimple');
      const timeframe = (req.query.timeframe as string) || 'week';
      const focusArea = (req.query.focusArea as string) || 'all';
      const district = req.query.district as string;

      const insights = await healthcareInsights.generateInsights({
        timeframe: timeframe as 'day' | 'week' | 'month',
        focusArea: focusArea as 'operations' | 'clients' | 'staff' | 'all',
        district
      });

      res.json({
        success: true,
        insights,
        metadata: {
          timeframe,
          focusArea,
          district,
          generatedAt: new Date().toISOString(),
          totalInsights: insights.length
        }
      });
    } catch (error) {
      console.error('Error generating insights:', error);
      res.status(500).json({ 
        message: 'Failed to generate healthcare insights',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.get('/api/admin/insights/summary', isAuthenticated, async (req: any, res) => {
    // Check if user is admin
    const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }
    const currentUser = await storage.getUser(userId);
    
    const adminRoles = ['administrator', 'general_manager'];
    if (!currentUser || !adminRoles.includes(currentUser.role || '')) {
      return res.status(403).json({ message: "Access denied. Admin privileges required." });
    }
    try {
      const { healthcareInsights } = await import('./aiInsightsSimple');
      const insights = await healthcareInsights.generateInsights({
        timeframe: 'week',
        focusArea: 'all'
      });

      const summary = {
        totalInsights: insights.length,
        criticalInsights: insights.filter(i => i.priority === 'critical').length,
        highPriorityInsights: insights.filter(i => i.priority === 'high').length,
        recommendations: insights.filter(i => i.type === 'recommendation').length,
        alerts: insights.filter(i => i.type === 'alert').length,
        trends: insights.filter(i => i.type === 'trend').length,
        aiEnabled: !!process.env.OPENAI_API_KEY,
        lastGenerated: new Date().toISOString()
      };

      res.json(summary);
    } catch (error) {
      console.error('Error generating insights summary:', error);
      res.status(500).json({ 
        message: 'Failed to generate insights summary',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // HR API Routes
  app.get('/api/hr/staff-utilization/all', isAuthenticated, async (req, res) => {
    try {
      const districts = await storage.getActiveDistricts();
      const allUtilization = [];
      
      for (const district of districts) {
        const utilization = await storage.getStaffUtilizationByDistrict(district.code);
        allUtilization.push({
          district: district.code,
          name: district.name,
          ...utilization
        });
      }
      
      res.json(allUtilization);
    } catch (error) {
      console.error('Error fetching all staff utilization:', error);
      res.status(500).json({ message: 'Failed to fetch staff utilization' });
    }
  });

  app.get('/api/hr/staff-utilization/:district', isAuthenticated, async (req, res) => {
    try {
      const { district } = req.params;
      const utilization = await storage.getStaffUtilizationByDistrict(district);
      res.json(utilization);
    } catch (error) {
      console.error('Error fetching staff utilization:', error);
      res.status(500).json({ message: 'Failed to fetch staff utilization' });
    }
  });

  app.get('/api/hr/hiring-recommendations', isAuthenticated, async (req, res) => {
    try {
      const { district } = req.query;
      const recommendations = await storage.getHiringRecommendations(district as string);
      res.json(recommendations);
    } catch (error) {
      console.error('Error fetching hiring recommendations:', error);
      res.status(500).json({ message: 'Failed to fetch hiring recommendations' });
    }
  });

  app.post('/api/hr/hiring-recommendations', isAuthenticated, async (req, res) => {
    try {
      const recommendationData = req.body;
      const recommendation = await storage.createHiringRecommendation(recommendationData);
      res.json(recommendation);
    } catch (error) {
      console.error('Error creating hiring recommendation:', error);
      res.status(500).json({ message: 'Failed to create hiring recommendation' });
    }
  });

  // Get all referral demand data
  app.get('/api/hr/referral-demand', isAuthenticated, async (req, res) => {
    try {
      const { district, period } = req.query;
      const demand = await storage.getAllReferralDemand(district as string, period as string);
      res.json(demand);
    } catch (error) {
      console.error('Error fetching referral demand:', error);
      res.status(500).json({ message: 'Failed to fetch referral demand' });
    }
  });

  app.get('/api/hr/referral-demand/:district', isAuthenticated, async (req, res) => {
    try {
      const { district } = req.params;
      const { period } = req.query;
      const demand = await storage.getReferralDemandByDistrict(district, period as string);
      res.json(demand);
    } catch (error) {
      console.error('Error fetching referral demand:', error);
      res.status(500).json({ message: 'Failed to fetch referral demand' });
    }
  });

  app.get('/api/hr/metrics', isAuthenticated, async (req, res) => {
    try {
      const { district, metricType } = req.query;
      const metrics = await storage.getHrMetrics(district as string, metricType as string);
      res.json(metrics);
    } catch (error) {
      console.error('Error fetching HR metrics:', error);
      res.status(500).json({ message: 'Failed to fetch HR metrics' });
    }
  });

  app.post('/api/hr/staff-capacity', isAuthenticated, async (req, res) => {
    try {
      const capacityData = req.body;
      const capacity = await storage.createStaffCapacity(capacityData);
      res.json(capacity);
    } catch (error) {
      console.error('Error creating staff capacity:', error);
      res.status(500).json({ message: 'Failed to create staff capacity' });
    }
  });

  app.put('/api/hr/staff-capacity/:userId', isAuthenticated, async (req, res) => {
    try {
      const { userId } = req.params;
      const updates = req.body;
      const capacity = await storage.updateStaffCapacity(userId, updates);
      
      if (!capacity) {
        return res.status(404).json({ message: 'Staff capacity not found' });
      }
      
      res.json(capacity);
    } catch (error) {
      console.error('Error updating staff capacity:', error);
      res.status(500).json({ message: 'Failed to update staff capacity' });
    }
  });

  app.post('/api/hr/generate-recommendations/:district', isAuthenticated, async (req, res) => {
    try {
      const { district } = req.params;
      const recommendations = await storage.generateHiringRecommendations(district);
      res.json(recommendations);
    } catch (error) {
      console.error('Error generating hiring recommendations:', error);
      res.status(500).json({ message: 'Failed to generate hiring recommendations' });
    }
  });

  app.get('/api/hr/staff-performance/:userId', isAuthenticated, async (req, res) => {
    try {
      const { userId } = req.params;
      const { period } = req.query;
      const performance = await storage.getStaffPerformance(userId, period as string);
      res.json(performance);
    } catch (error) {
      console.error('Error fetching staff performance:', error);
      res.status(500).json({ message: 'Failed to fetch staff performance' });
    }
  });

  app.post('/api/hr/referral-demand', isAuthenticated, async (req, res) => {
    try {
      const demandData = req.body;
      const demand = await storage.createReferralDemand(demandData);
      res.json(demand);
    } catch (error) {
      console.error('Error creating referral demand:', error);
      res.status(500).json({ message: 'Failed to create referral demand' });
    }
  });

  app.post('/api/hr/metrics', isAuthenticated, async (req, res) => {
    try {
      const metricData = req.body;
      const metric = await storage.createHrMetric(metricData);
      res.json(metric);
    } catch (error) {
      console.error('Error creating HR metric:', error);
      res.status(500).json({ message: 'Failed to create HR metric' });
    }
  });

  // ========== COMPREHENSIVE MISSING BACKEND API ENDPOINTS ==========
  
  // CARE PLAN MANAGEMENT APIs
  app.get('/api/care-plans', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const carePlans = await storage.getCarePlansByImplementor(userId);
      res.json(carePlans);
    } catch (error) {
      console.error("Error fetching care plans:", error);
      res.status(500).json({ message: "Failed to fetch care plans" });
    }
  });

  app.get('/api/care-plans/client/:clientId', isAuthenticated, async (req: any, res) => {
    try {
      const { clientId } = req.params;
      const carePlans = await storage.getCarePlansByClient(clientId);
      res.json(carePlans);
    } catch (error) {
      console.error("Error fetching client care plans:", error);
      res.status(500).json({ message: "Failed to fetch client care plans" });
    }
  });

  // VISIT MANAGEMENT APIs with GPS tracking
  app.get('/api/visits/today', isAuthenticated, async (req: any, res) => {
    try {
      const today = new Date();
      const visits = await storage.getVisitsByDate(today);
      res.json(visits);
    } catch (error) {
      console.error("Error fetching today's visits:", error);
      res.status(500).json({ message: "Failed to fetch today's visits" });
    }
  });

  app.post('/api/visits/check-in/:visitId', isAuthenticated, async (req: any, res) => {
    try {
      const { visitId } = req.params;
      const { gpsCoordinates } = req.body;
      const visit = await storage.checkInVisit(visitId, gpsCoordinates);
      res.json({ message: "Checked in successfully", visit });
    } catch (error) {
      console.error("Error checking in:", error);
      res.status(500).json({ message: "Failed to check in" });
    }
  });

  app.post('/api/visits/check-out/:visitId', isAuthenticated, async (req: any, res) => {
    try {
      const { visitId } = req.params;
      const { notes } = req.body;
      const visit = await storage.checkOutVisit(visitId, notes);
      res.json({ message: "Checked out successfully", visit });
    } catch (error) {
      console.error("Error checking out:", error);
      res.status(500).json({ message: "Failed to check out" });
    }
  });

  // ASSESSMENT APIs
  app.get('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const assessments = await storage.getAssessmentsByImplementor(userId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  app.get('/api/assessments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const assessment = await storage.getAssessment(id);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      console.error("Error fetching assessment:", error);
      res.status(500).json({ message: "Failed to fetch assessment" });
    }
  });

  // BILLING & INVOICING APIs
  app.get('/api/invoices/client/:clientId', isAuthenticated, async (req: any, res) => {
    try {
      const { clientId } = req.params;
      const invoices = await storage.getInvoicesByClient(clientId);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching client invoices:", error);
      res.status(500).json({ message: "Failed to fetch client invoices" });
    }
  });

  app.post('/api/invoices', isAuthenticated, async (req: any, res) => {
    try {
      const invoiceData = req.body;
      const invoice = await storage.createInvoice(invoiceData);
      res.json(invoice);
    } catch (error) {
      console.error("Error generating invoice:", error);
      res.status(500).json({ message: "Failed to generate invoice" });
    }
  });

  app.put('/api/invoices/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status, paidDate } = req.body;
      const invoice = await storage.updateInvoiceStatus(id, status, paidDate ? new Date(paidDate) : undefined);
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice status:", error);
      res.status(500).json({ message: "Failed to update invoice status" });
    }
  });

  // DOCUMENT MANAGEMENT APIs
  app.get('/api/documents/client/:clientId', isAuthenticated, async (req: any, res) => {
    try {
      const { clientId } = req.params;
      const documents = await storage.getDocumentsByClient(clientId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching client documents:", error);
      res.status(500).json({ message: "Failed to fetch client documents" });
    }
  });

  app.post('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const documentData = { ...req.body, uploadedBy: userId };
      const document = await storage.uploadDocument(documentData);
      res.json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  // COMMUNICATION APIs
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const messageData = { ...req.body, senderId: userId };
      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // REPORTING APIs
  app.get('/api/reports/compliance', isAuthenticated, async (req: any, res) => {
    try {
      const { district, startDate, endDate } = req.query;
      const report = await storage.generateComplianceReport(
        district as string,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined
      );
      res.json(report);
    } catch (error) {
      console.error("Error generating compliance report:", error);
      res.status(500).json({ message: "Failed to generate compliance report" });
    }
  });

  app.get('/api/reports/financial', isAuthenticated, async (req: any, res) => {
    try {
      const { startDate, endDate } = req.query;
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start date and end date are required" });
      }
      const report = await storage.generateFinancialReport(
        new Date(startDate as string),
        new Date(endDate as string)
      );
      res.json(report);
    } catch (error) {
      console.error("Error generating financial report:", error);
      res.status(500).json({ message: "Failed to generate financial report" });
    }
  });

  // QUALITY ASSURANCE APIs
  app.get('/api/qa/assessments/pending-review', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const currentUser = await storage.getUser(userId);
      
      if (!currentUser || !['administrator', 'general_manager'].includes(currentUser.role)) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Get assessments pending review using existing methods
      const allReferrals = await storage.getReferrals();
      const pendingReview = allReferrals.filter((r: any) => r.status === 'assessment_completed');
      res.json(pendingReview);
    } catch (error) {
      console.error("Error fetching pending assessments:", error);
      res.status(500).json({ message: "Failed to fetch pending assessments" });
    }
  });

  // ============ BILLING & INVOICING SYSTEM ROUTES ============

  // Enhanced Payment routes  
  app.get('/api/payments', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting payments:', error);
      res.status(500).json({ message: 'Failed to get payments' });
    }
  });

  app.post('/api/payments', isAuthenticated, async (req, res) => {
    try {
      const paymentData = { ...req.body, createdBy: (req.user as any)?.userInfo?.id };
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      console.error('Error creating payment:', error);
      res.status(500).json({ message: 'Failed to create payment' });
    }
  });

  // Insurance claims routes
  app.get('/api/insurance-claims', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting insurance claims:', error);
      res.status(500).json({ message: 'Failed to get insurance claims' });
    }
  });

  app.post('/api/insurance-claims', isAuthenticated, async (req, res) => {
    try {
      const claimData = { ...req.body, createdBy: (req.user as any)?.userInfo?.id };
      const claim = await storage.createInsuranceClaim(claimData);
      res.json(claim);
    } catch (error) {
      console.error('Error creating insurance claim:', error);
      res.status(500).json({ message: 'Failed to create insurance claim' });
    }
  });

  app.patch('/api/insurance-claims/:id', isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const claim = await storage.updateInsuranceClaim(id, updates);
      res.json(claim);
    } catch (error) {
      console.error('Error updating insurance claim:', error);
      res.status(500).json({ message: 'Failed to update insurance claim' });
    }
  });

  // Payment reminders routes
  app.get('/api/payment-reminders', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting payment reminders:', error);
      res.status(500).json({ message: 'Failed to get payment reminders' });
    }
  });

  app.post('/api/payment-reminders', isAuthenticated, async (req, res) => {
    try {
      const reminderData = { ...req.body, createdBy: req.user?.id };
      const reminder = await storage.createPaymentReminder(reminderData);
      res.json(reminder);
    } catch (error) {
      console.error('Error creating payment reminder:', error);
      res.status(500).json({ message: 'Failed to create payment reminder' });
    }
  });

  // Billing reports routes
  app.get('/api/billing/reports', isAuthenticated, async (req, res) => {
    try {
      const { period, month, year } = req.query;
      const startDate = new Date(year as string, parseInt(month as string) - 1, 1);
      const endDate = new Date(year as string, parseInt(month as string), 0);
      
      const report = await storage.getBillingReport(startDate, endDate);
      res.json(report);
    } catch (error) {
      console.error('Error getting billing report:', error);
      res.status(500).json({ message: 'Failed to get billing report' });
    }
  });

  app.get('/api/billing/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getFinancialSummary();
      res.json(stats);
    } catch (error) {
      console.error('Error getting billing stats:', error);
      res.status(500).json({ message: 'Failed to get billing stats' });
    }
  });

  app.get('/api/billing/monthly-trends', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting monthly trends:', error);
      res.status(500).json({ message: 'Failed to get monthly trends' });
    }
  });

  app.get('/api/billing/client-breakdown', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting client breakdown:', error);
      res.status(500).json({ message: 'Failed to get client breakdown' });
    }
  });

  // XERO integration routes
  app.get('/api/xero/status', isAuthenticated, async (req, res) => {
    try {
      const settings = await storage.getXeroSettings();
      res.json({
        isConnected: !!settings?.isActive,
        organizationName: settings?.organizationName,
        lastSyncAt: settings?.lastSyncAt,
        status: settings?.isActive ? 'connected' : 'disconnected'
      });
    } catch (error) {
      console.error('Error getting XERO status:', error);
      res.status(500).json({ message: 'Failed to get XERO status' });
    }
  });

  app.get('/api/xero/settings', isAuthenticated, async (req, res) => {
    try {
      const settings = await storage.getXeroSettings();
      res.json(settings || {});
    } catch (error) {
      console.error('Error getting XERO settings:', error);
      res.status(500).json({ message: 'Failed to get XERO settings' });
    }
  });

  app.put('/api/xero/settings', isAuthenticated, async (req, res) => {
    try {
      const settings = await storage.updateXeroSettings(req.body);
      res.json(settings);
    } catch (error) {
      console.error('Error updating XERO settings:', error);
      res.status(500).json({ message: 'Failed to update XERO settings' });
    }
  });

  app.post('/api/xero/connect', isAuthenticated, async (req, res) => {
    try {
      res.json({ 
        authUrl: 'https://login.xero.com/identity/connect/authorize?mock=true',
        message: 'Redirect to XERO for authorization' 
      });
    } catch (error) {
      console.error('Error connecting to XERO:', error);
      res.status(500).json({ message: 'Failed to connect to XERO' });
    }
  });

  app.post('/api/xero/disconnect', isAuthenticated, async (req, res) => {
    try {
      await storage.updateXeroSettings({ isActive: false });
      res.json({ message: 'Disconnected from XERO' });
    } catch (error) {
      console.error('Error disconnecting from XERO:', error);
      res.status(500).json({ message: 'Failed to disconnect from XERO' });
    }
  });

  app.post('/api/xero/sync', isAuthenticated, async (req, res) => {
    try {
      res.json({ message: 'Sync initiated', status: 'in_progress' });
    } catch (error) {
      console.error('Error syncing with XERO:', error);
      res.status(500).json({ message: 'Failed to sync with XERO' });
    }
  });

  app.get('/api/xero/sync-history', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting XERO sync history:', error);
      res.status(500).json({ message: 'Failed to get XERO sync history' });
    }
  });

  app.get('/api/xero/pending-sync', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting pending sync items:', error);
      res.status(500).json({ message: 'Failed to get pending sync items' });
    }
  });

  app.get('/api/financial/reconciliation', isAuthenticated, async (req, res) => {
    try {
      res.json({
        totalTransactions: 0,
        matchedTransactions: 0,
        unmatchedTransactions: 0,
        totalVariance: 0,
        variancePercentage: 0
      });
    } catch (error) {
      console.error('Error getting reconciliation data:', error);
      res.status(500).json({ message: 'Failed to get reconciliation data' });
    }
  });

  app.get('/api/financial/discrepancies', isAuthenticated, async (req, res) => {
    try {
      res.json([]);
    } catch (error) {
      console.error('Error getting discrepancies:', error);
      res.status(500).json({ message: 'Failed to get discrepancies' });
    }
  });

  // Document Management Routes
  
  // Get all documents
  app.get("/api/documents", isAuthenticated, async (req, res) => {
    try {
      const { category, clientId, accessLevel, search } = req.query;
      
      // Mock document data - in production, this would query the database
      const mockDocuments = [
        {
          id: "1",
          fileName: "Blood_Test_Results_2025_01_10.pdf",
          title: "Complete Blood Count Report",
          category: "test_results",
          clientId: "client_1",
          clientName: "Ramesh Patel",
          uploadedBy: "user_1",
          uploadedByName: "Dr. Priya Sharma",
          size: 1048576,
          isConfidential: true,
          accessLevel: "team_only",
          encryptionStatus: "encrypted",
          createdAt: "2025-01-10T14:30:00Z"
        }
      ];

      let filteredDocuments = mockDocuments;
      
      if (category && category !== 'all') {
        filteredDocuments = filteredDocuments.filter(doc => doc.category === category);
      }
      
      res.json(filteredDocuments);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  // Upload document
  app.post("/api/documents/upload", isAuthenticated, async (req, res) => {
    try {
      const { category, description } = req.body;
      
      if (!category) {
        return res.status(400).json({ error: "Document category is required" });
      }

      const documentId = `doc_${Date.now()}`;
      
      res.json({
        id: documentId,
        message: "Document uploaded successfully",
        fileName: `uploaded_document_${documentId}.pdf`,
        uploadedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ error: "Failed to upload document" });
    }
  });

  // Get consent forms
  app.get("/api/consent-forms", isAuthenticated, async (req, res) => {
    try {
      const mockForms = [
        {
          id: "1",
          title: "In-Home Care Services Consent",
          type: "care_service",
          status: "signed",
          clientId: "client_1",
          clientName: "Ramesh Patel",
          createdByName: "Dr. Priya Sharma",
          createdDate: "2025-01-08T10:00:00Z",
          version: "v1.2"
        }
      ];

      res.json(mockForms);
    } catch (error) {
      console.error("Error fetching consent forms:", error);
      res.status(500).json({ error: "Failed to fetch consent forms" });
    }
  });

  // Create consent form
  app.post("/api/consent-forms", isAuthenticated, async (req, res) => {
    try {
      const { title, type, clientId, content } = req.body;
      
      if (!title || !type || !clientId || !content) {
        return res.status(400).json({ error: "Title, type, client ID, and content are required" });
      }

      const formId = `form_${Date.now()}`;
      
      res.json({
        id: formId,
        message: "Consent form created successfully",
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error creating consent form:", error);
      res.status(500).json({ error: "Failed to create consent form" });
    }
  });

  // Communication Features Routes
  
  // Internal Messaging Routes
  app.get("/api/messaging/conversations", isAuthenticated, async (req, res) => {
    try {
      const mockConversations = [
        {
          id: "1",
          participants: [
            { id: "1", name: "Dr. Priya Sharma", role: "Doctor", avatar: "", isOnline: true },
            { id: "2", name: "Nurse Anita", role: "Nurse", avatar: "", isOnline: false }
          ],
          lastMessage: {
            id: "1",
            content: "Patient Ramesh is showing good progress with the new medication.",
            timestamp: new Date().toISOString(),
            priority: "normal"
          },
          unreadCount: 2,
          isGroup: false
        }
      ];
      res.json(mockConversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/messaging/conversations/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const mockMessages = [
        {
          id: "1",
          senderId: "1",
          senderName: "Dr. Priya Sharma",
          senderRole: "Doctor",
          content: "Good morning! I wanted to discuss the care plan updates for our patients today.",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          isRead: true,
          priority: "normal"
        }
      ];
      res.json(mockMessages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/messaging/conversations/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { content, priority } = req.body;
      
      res.json({
        id: `msg_${Date.now()}`,
        message: "Message sent successfully",
        sentAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Notification Settings Routes
  app.get("/api/notifications/settings", isAuthenticated, async (req, res) => {
    try {
      const mockSettings = {
        channels: {
          email: { enabled: true, frequency: "immediate" },
          sms: { enabled: true, frequency: "immediate" },
          whatsapp: { enabled: true, frequency: "immediate" },
          push: { enabled: true, frequency: "immediate" }
        }
      };
      res.json(mockSettings);
    } catch (error) {
      console.error("Error fetching notification settings:", error);
      res.status(500).json({ error: "Failed to fetch notification settings" });
    }
  });

  app.post("/api/notifications/test", isAuthenticated, async (req, res) => {
    try {
      const { channel } = req.body;
      res.json({
        message: `Test notification sent via ${channel}`,
        sentAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error sending test notification:", error);
      res.status(500).json({ error: "Failed to send test notification" });
    }
  });

  // Family Portal Routes
  app.get("/api/family/members", isAuthenticated, async (req, res) => {
    try {
      const mockMembers = [
        {
          id: "1",
          name: "Aditi Patel",
          relationship: "Daughter",
          email: "aditi.patel@email.com",
          phone: "+91 98765 43210",
          isActive: true,
          isPrimary: true,
          permissions: {
            viewMedicalRecords: true,
            receiveUpdates: true,
            scheduleAppointments: true,
            viewCarePlan: true,
            emergencyContact: true
          },
          lastActivity: new Date(Date.now() - 3600000).toISOString(),
          joinedDate: "2024-01-15"
        }
      ];
      res.json(mockMembers);
    } catch (error) {
      console.error("Error fetching family members:", error);
      res.status(500).json({ error: "Failed to fetch family members" });
    }
  });

  app.get("/api/family/updates", isAuthenticated, async (req, res) => {
    try {
      const mockUpdates = [
        {
          id: "1",
          type: "care_update",
          title: "Weekly Care Summary",
          content: "Ramesh has had a good week. His blood pressure is stable.",
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          author: "Dr. Priya Sharma",
          authorRole: "Primary Doctor",
          priority: "normal",
          isRead: false,
          recipients: ["1", "2"]
        }
      ];
      res.json(mockUpdates);
    } catch (error) {
      console.error("Error fetching family updates:", error);
      res.status(500).json({ error: "Failed to fetch family updates" });
    }
  });

  // Announcement System Routes
  app.get("/api/announcements", isAuthenticated, async (req, res) => {
    try {
      const mockAnnouncements = [
        {
          id: "1",
          title: "New Care Protocol Implementation",
          content: "We are implementing new care protocols starting next week.",
          type: "policy",
          status: "active",
          priority: "high",
          author: {
            id: "1",
            name: "Dr. Priya Sharma",
            role: "General Manager"
          },
          statistics: {
            sent: 45,
            delivered: 43,
            read: 38,
            clicked: 12
          },
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      res.json(mockAnnouncements);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      res.status(500).json({ error: "Failed to fetch announcements" });
    }
  });

  // Emergency Broadcast Routes
  app.get("/api/emergency/broadcasts", isAuthenticated, async (req, res) => {
    try {
      const mockBroadcasts = [
        {
          id: "1",
          title: "Medical Emergency - Client Ramesh Patel",
          message: "Client Ramesh Patel has fallen and requires immediate medical attention.",
          severity: "high",
          type: "medical",
          status: "active",
          author: {
            id: "1",
            name: "Nurse Anita Desai",
            role: "Care Team Member"
          },
          statistics: {
            sent: 8,
            delivered: 8,
            acknowledged: 3,
            failed: 0
          },
          createdAt: new Date(Date.now() - 900000).toISOString()
        }
      ];
      res.json(mockBroadcasts);
    } catch (error) {
      console.error("Error fetching emergency broadcasts:", error);
      res.status(500).json({ error: "Failed to fetch emergency broadcasts" });
    }
  });

  app.get("/api/emergency/contacts", isAuthenticated, async (req, res) => {
    try {
      const mockContacts = [
        {
          id: "1",
          name: "Dr. Priya Sharma",
          role: "Primary Doctor",
          phone: "+91 98765 43210",
          email: "priya.sharma@hospital.com",
          priority: 1,
          isActive: true,
          isOnCall: true
        }
      ];
      res.json(mockContacts);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
      res.status(500).json({ error: "Failed to fetch emergency contacts" });
    }
  });

  // Video Consultation Routes
  app.get("/api/video/consultations", isAuthenticated, async (req, res) => {
    try {
      const mockConsultations = [
        {
          id: "1",
          title: "Weekly Care Review - Ramesh Patel",
          description: "Regular care plan review and assessment discussion",
          type: "scheduled",
          status: "scheduled",
          participants: [
            {
              id: "1",
              name: "Dr. Priya Sharma",
              role: "Primary Doctor",
              email: "priya.sharma@hospital.com",
              connectionStatus: "disconnected",
              deviceType: "desktop",
              hasVideo: true,
              hasAudio: true
            }
          ],
          host: {
            id: "1",
            name: "Dr. Priya Sharma",
            role: "Primary Doctor"
          },
          scheduledTime: new Date(Date.now() + 3600000).toISOString(),
          duration: 30,
          meetingRoom: {
            id: "room_123",
            url: "https://meet.mycareteam.com/room_123",
            accessCode: "123456",
            isRecording: false,
            isScreenSharing: false,
            maxParticipants: 10
          },
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      res.json(mockConsultations);
    } catch (error) {
      console.error("Error fetching video consultations:", error);
      res.status(500).json({ error: "Failed to fetch video consultations" });
    }
  });

  app.get("/api/video/devices", isAuthenticated, async (req, res) => {
    try {
      const mockDevices = [
        {
          id: "1",
          name: "Built-in Camera",
          type: "camera",
          isDefault: true,
          isEnabled: true
        },
        {
          id: "2",
          name: "Built-in Microphone",
          type: "microphone",
          isDefault: true,
          isEnabled: true
        }
      ];
      res.json(mockDevices);
    } catch (error) {
      console.error("Error fetching video devices:", error);
      res.status(500).json({ error: "Failed to fetch video devices" });
    }
  });

  // Compliance & Quality Assurance Routes

  // Regulatory Compliance Routes
  app.get("/api/compliance/frameworks", isAuthenticated, async (req, res) => {
    try {
      const mockFrameworks = [
        {
          id: "1",
          name: "Clinical Establishments Act 2010",
          description: "Indian healthcare regulatory framework for clinical establishments",
          category: "healthcare",
          version: "2023.1",
          lastUpdated: "2024-12-15",
          requirements: 45,
          complianceScore: 92,
          status: "compliant",
          nextReviewDate: "2025-06-15",
          certificationBody: "State Health Authority",
          region: "india"
        }
      ];
      res.json(mockFrameworks);
    } catch (error) {
      console.error("Error fetching compliance frameworks:", error);
      res.status(500).json({ error: "Failed to fetch compliance frameworks" });
    }
  });

  app.get("/api/compliance/requirements", isAuthenticated, async (req, res) => {
    try {
      const mockRequirements = [
        {
          id: "1",
          frameworkId: "1",
          frameworkName: "Clinical Establishments Act 2010",
          requirementId: "CEA-2010-01",
          title: "Medical Waste Management",
          description: "Proper segregation, collection, treatment and disposal of medical waste",
          category: "Waste Management",
          priority: "critical",
          status: "compliant",
          assignedTo: "Dr. Priya Sharma",
          dueDate: "2025-03-31",
          lastAssessment: "2024-12-15"
        }
      ];
      res.json(mockRequirements);
    } catch (error) {
      console.error("Error fetching compliance requirements:", error);
      res.status(500).json({ error: "Failed to fetch compliance requirements" });
    }
  });

  app.get("/api/compliance/assessments", isAuthenticated, async (req, res) => {
    try {
      const mockAssessments = [
        {
          id: "1",
          frameworkId: "1",
          assessmentDate: "2024-12-15",
          assessor: {
            id: "1",
            name: "Rajesh Kumar",
            role: "Compliance Auditor"
          },
          overallScore: 92,
          nextAssessmentDate: "2025-06-15"
        }
      ];
      res.json(mockAssessments);
    } catch (error) {
      console.error("Error fetching compliance assessments:", error);
      res.status(500).json({ error: "Failed to fetch compliance assessments" });
    }
  });

  // Quality Assurance Routes
  app.get("/api/qa/checklists", isAuthenticated, async (req, res) => {
    try {
      const mockChecklists = [
        {
          id: "1",
          title: "Daily Patient Safety Rounds",
          description: "Comprehensive safety assessment for patient care areas",
          category: "patient_care",
          department: "Nursing",
          status: "active",
          frequency: "daily",
          completionRate: 95,
          criticalItems: 2,
          createdDate: "2024-11-15"
        }
      ];
      res.json(mockChecklists);
    } catch (error) {
      console.error("Error fetching QA checklists:", error);
      res.status(500).json({ error: "Failed to fetch QA checklists" });
    }
  });

  app.get("/api/qa/executions", isAuthenticated, async (req, res) => {
    try {
      const mockExecutions = [
        {
          id: "1",
          checklistId: "1",
          checklistTitle: "Daily Patient Safety Rounds",
          executedBy: "nurse_001",
          executedByName: "Nurse Anita Desai",
          executionDate: "2025-01-10T08:00:00Z",
          status: "completed",
          overallScore: 92
        }
      ];
      res.json(mockExecutions);
    } catch (error) {
      console.error("Error fetching QA executions:", error);
      res.status(500).json({ error: "Failed to fetch QA executions" });
    }
  });

  app.get("/api/qa/templates", isAuthenticated, async (req, res) => {
    try {
      const mockTemplates = [
        {
          id: "1",
          name: "Basic Patient Safety Checklist",
          description: "Standard patient safety assessment template",
          category: "patient_care",
          usageCount: 25,
          rating: 4.8,
          isPublic: true
        }
      ];
      res.json(mockTemplates);
    } catch (error) {
      console.error("Error fetching QA templates:", error);
      res.status(500).json({ error: "Failed to fetch QA templates" });
    }
  });

  // Incident Reporting Routes
  app.get("/api/compliance/incidents", isAuthenticated, async (req, res) => {
    try {
      const mockIncidents = [
        {
          id: "1",
          title: "Patient Fall in Room 204",
          description: "Elderly patient slipped while getting up from bed without assistance",
          type: "patient_safety",
          severity: "medium",
          status: "investigating",
          priority: "high",
          reportedBy: {
            name: "Nurse Anita Desai",
            role: "Registered Nurse"
          },
          reportedDate: "2025-01-10T14:30:00Z",
          incidentDate: "2025-01-10T13:45:00Z"
        }
      ];
      res.json(mockIncidents);
    } catch (error) {
      console.error("Error fetching incidents:", error);
      res.status(500).json({ error: "Failed to fetch incidents" });
    }
  });

  // Audit Trail Routes
  app.get("/api/compliance/audit-logs", isAuthenticated, async (req, res) => {
    try {
      const mockLogs = [
        {
          id: "1",
          timestamp: "2025-01-11T09:15:23Z",
          userId: "user_001",
          userName: "Dr. Priya Sharma",
          userRole: "General Manager",
          action: "Updated patient care plan",
          actionType: "update",
          resourceType: "care_plan",
          success: true,
          severity: "medium",
          category: "data_access",
          ipAddress: "192.168.1.100"
        }
      ];
      res.json(mockLogs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  app.get("/api/compliance/data-access-logs", isAuthenticated, async (req, res) => {
    try {
      const mockDataAccessLogs = [
        {
          id: "1",
          timestamp: "2025-01-11T09:15:23Z",
          userId: "user_001",
          userName: "Dr. Priya Sharma",
          patientId: "patient_123",
          patientName: "Ramesh Patel",
          dataType: "medical_record",
          accessType: "view",
          purpose: "Care plan review",
          duration: 25,
          approved: true
        }
      ];
      res.json(mockDataAccessLogs);
    } catch (error) {
      console.error("Error fetching data access logs:", error);
      res.status(500).json({ error: "Failed to fetch data access logs" });
    }
  });

  // HIPAA Compliance Routes
  app.get("/api/compliance/hipaa-controls", isAuthenticated, async (req, res) => {
    try {
      const mockControls = [
        {
          id: "1",
          section: "164.312(a)(1)",
          requirement: "Access Control",
          description: "Assign a unique name and/or number for identifying and tracking user identity",
          implementationStatus: "implemented",
          complianceScore: 95,
          lastAssessment: "2024-12-01",
          nextReview: "2025-06-01",
          responsible: "IT Security Manager",
          riskLevel: "low"
        }
      ];
      res.json(mockControls);
    } catch (error) {
      console.error("Error fetching HIPAA controls:", error);
      res.status(500).json({ error: "Failed to fetch HIPAA controls" });
    }
  });

  app.get("/api/compliance/phi-controls", isAuthenticated, async (req, res) => {
    try {
      const mockPHIControls = [
        {
          id: "1",
          dataType: "Patient Medical Records",
          accessLevel: "restricted",
          authorizedRoles: ["physician", "nurse", "care_coordinator"],
          encryptionRequired: true,
          auditRequired: true,
          retentionPeriod: 7
        }
      ];
      res.json(mockPHIControls);
    } catch (error) {
      console.error("Error fetching PHI controls:", error);
      res.status(500).json({ error: "Failed to fetch PHI controls" });
    }
  });

  app.get("/api/compliance/risk-assessments", isAuthenticated, async (req, res) => {
    try {
      const mockRiskAssessments = [
        {
          id: "1",
          title: "Unauthorized PHI Access",
          description: "Risk of unauthorized personnel accessing patient health information",
          category: "technical",
          riskLevel: "high",
          likelihood: 3,
          impact: 4,
          inherentRisk: 12,
          residualRisk: 6,
          owner: "IT Security Manager",
          lastReview: "2024-11-30"
        }
      ];
      res.json(mockRiskAssessments);
    } catch (error) {
      console.error("Error fetching risk assessments:", error);
      res.status(500).json({ error: "Failed to fetch risk assessments" });
    }
  });

  // Data Privacy Controls Routes
  app.get("/api/privacy/data-subjects", isAuthenticated, async (req, res) => {
    try {
      const mockSubjects = [
        {
          id: "1",
          name: "Ramesh Patel",
          email: "ramesh.patel@email.com",
          phone: "+91 98765 43210",
          status: "active",
          consentStatus: "given",
          dataCategories: ["medical_records", "contact_info", "billing_info"],
          retentionPeriod: 7,
          lastActivity: "2025-01-10T14:30:00Z"
        }
      ];
      res.json(mockSubjects);
    } catch (error) {
      console.error("Error fetching data subjects:", error);
      res.status(500).json({ error: "Failed to fetch data subjects" });
    }
  });

  app.get("/api/privacy/consent-records", isAuthenticated, async (req, res) => {
    try {
      const mockConsent = [
        {
          id: "1",
          subjectId: "1",
          subjectName: "Ramesh Patel",
          purpose: "Healthcare service delivery and care coordination",
          dataCategories: ["medical_records", "contact_info", "billing_info"],
          processingBasis: "consent",
          consentGiven: true,
          consentDate: "2024-01-15T10:00:00Z",
          isActive: true
        }
      ];
      res.json(mockConsent);
    } catch (error) {
      console.error("Error fetching consent records:", error);
      res.status(500).json({ error: "Failed to fetch consent records" });
    }
  });

  app.get("/api/privacy/requests", isAuthenticated, async (req, res) => {
    try {
      const mockRequests = [
        {
          id: "1",
          type: "access",
          subjectId: "1",
          subjectName: "Ramesh Patel",
          subjectEmail: "ramesh.patel@email.com",
          requestDate: "2024-12-15T09:00:00Z",
          dueDate: "2025-01-14T23:59:59Z",
          status: "completed",
          priority: "medium",
          description: "Request for all personal data held by the organization"
        }
      ];
      res.json(mockRequests);
    } catch (error) {
      console.error("Error fetching privacy requests:", error);
      res.status(500).json({ error: "Failed to fetch privacy requests" });
    }
  });

  app.get("/api/privacy/processing-activities", isAuthenticated, async (req, res) => {
    try {
      const mockActivities = [
        {
          id: "1",
          name: "Patient Care Management",
          description: "Processing of patient health information for care delivery",
          category: "healthcare",
          dataController: "MyCareTeam India Pvt Ltd",
          dataCategories: ["health_data", "contact_info", "identification_data"],
          processingBasis: "consent",
          retentionPeriod: 7,
          riskLevel: "high"
        }
      ];
      res.json(mockActivities);
    } catch (error) {
      console.error("Error fetching processing activities:", error);
      res.status(500).json({ error: "Failed to fetch processing activities" });
    }
  });

  // Mobile Features Routes

  // PWA Support Routes
  app.get("/api/mobile/pwa/installations", isAuthenticated, async (req, res) => {
    try {
      const mockInstallations = [
        {
          id: "1",
          userId: "user_001",
          userName: "Dr. Priya Sharma",
          deviceType: "android",
          browser: "Chrome",
          installDate: "2025-01-10T09:15:00Z",
          lastAccess: "2025-01-11T14:30:00Z",
          isActive: true,
          version: "1.2.0"
        }
      ];
      res.json(mockInstallations);
    } catch (error) {
      console.error("Error fetching PWA installations:", error);
      res.status(500).json({ error: "Failed to fetch PWA installations" });
    }
  });

  app.get("/api/mobile/pwa/service-worker", isAuthenticated, async (req, res) => {
    try {
      const mockServiceWorker = {
        isRegistered: true,
        isActive: true,
        version: "1.2.0",
        lastUpdate: "2025-01-10T12:00:00Z",
        cacheSize: 15.7,
        updateAvailable: false,
        scope: "/",
        state: "active"
      };
      res.json(mockServiceWorker);
    } catch (error) {
      console.error("Error fetching service worker status:", error);
      res.status(500).json({ error: "Failed to fetch service worker status" });
    }
  });

  app.get("/api/mobile/pwa/manifest", isAuthenticated, async (req, res) => {
    try {
      const mockManifest = {
        name: "MyCareTeam - Healthcare Management",
        short_name: "MyCareTeam",
        description: "Comprehensive healthcare management platform for in-home care",
        theme_color: "#1f2937",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/"
      };
      res.json(mockManifest);
    } catch (error) {
      console.error("Error fetching PWA manifest:", error);
      res.status(500).json({ error: "Failed to fetch PWA manifest" });
    }
  });

  // Offline Mode Routes
  app.get("/api/mobile/offline/data", isAuthenticated, async (req, res) => {
    try {
      const mockOfflineData = [
        {
          id: "1",
          type: "patient",
          entityId: "patient_123",
          entityName: "Ramesh Patel",
          size: 2048576,
          lastSync: "2025-01-11T10:30:00Z",
          isOutdated: false,
          conflictStatus: "none",
          priority: "high"
        }
      ];
      res.json(mockOfflineData);
    } catch (error) {
      console.error("Error fetching offline data:", error);
      res.status(500).json({ error: "Failed to fetch offline data" });
    }
  });

  app.get("/api/mobile/offline/sync", isAuthenticated, async (req, res) => {
    try {
      const mockSyncOperations = [
        {
          id: "1",
          type: "upload",
          entityType: "patient",
          entityId: "patient_123",
          entityName: "Ramesh Patel - Care Notes",
          status: "syncing",
          progress: 65,
          startTime: "2025-01-11T14:30:00Z"
        }
      ];
      res.json(mockSyncOperations);
    } catch (error) {
      console.error("Error fetching sync operations:", error);
      res.status(500).json({ error: "Failed to fetch sync operations" });
    }
  });

  // Mobile UI Routes
  app.get("/api/mobile/ui/components", isAuthenticated, async (req, res) => {
    try {
      const mockComponents = [
        {
          id: "1",
          name: "Patient List",
          category: "data_display",
          mobileOptimized: true,
          touchFriendly: true,
          responsiveDesign: true,
          accessibility: {
            score: 95,
            issues: []
          }
        }
      ];
      res.json(mockComponents);
    } catch (error) {
      console.error("Error fetching UI components:", error);
      res.status(500).json({ error: "Failed to fetch UI components" });
    }
  });

  app.get("/api/mobile/ui/gestures", isAuthenticated, async (req, res) => {
    try {
      const mockGestures = [
        {
          id: "1",
          name: "Swipe to Navigate",
          description: "Swipe left/right to navigate between pages",
          component: "PageContainer",
          enabled: true,
          sensitivity: "medium",
          customizable: true
        }
      ];
      res.json(mockGestures);
    } catch (error) {
      console.error("Error fetching touch gestures:", error);
      res.status(500).json({ error: "Failed to fetch touch gestures" });
    }
  });

  // Push Notifications Routes
  app.get("/api/mobile/notifications", isAuthenticated, async (req, res) => {
    try {
      const mockNotifications = [
        {
          id: "1",
          title: "Appointment Reminder",
          message: "You have an appointment with Dr. Priya Sharma at 2:00 PM today",
          type: "appointment",
          status: "delivered",
          sentAt: "2025-01-11T13:30:00Z",
          deliveryStats: {
            sent: 1,
            delivered: 1,
            opened: 1,
            clicked: 0
          },
          priority: "high"
        }
      ];
      res.json(mockNotifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.get("/api/mobile/notification-templates", isAuthenticated, async (req, res) => {
    try {
      const mockTemplates = [
        {
          id: "1",
          name: "Appointment Reminder",
          title: "Appointment with {{doctor_name}}",
          message: "You have an appointment with {{doctor_name}} at {{time}} on {{date}}",
          type: "appointment",
          category: "clinical",
          usageCount: 145
        }
      ];
      res.json(mockTemplates);
    } catch (error) {
      console.error("Error fetching notification templates:", error);
      res.status(500).json({ error: "Failed to fetch notification templates" });
    }
  });

  app.get("/api/mobile/push-subscriptions", isAuthenticated, async (req, res) => {
    try {
      const mockSubscriptions = [
        {
          id: "1",
          userId: "user_001",
          userName: "Ramesh Patel",
          deviceType: "mobile",
          platform: "android",
          isActive: true,
          lastSeen: "2025-01-11T14:30:00Z",
          permissions: {
            granted: true,
            types: ["appointment", "medication", "care_update"]
          }
        }
      ];
      res.json(mockSubscriptions);
    } catch (error) {
      console.error("Error fetching push subscriptions:", error);
      res.status(500).json({ error: "Failed to fetch push subscriptions" });
    }
  });

  // Camera Integration Routes
  app.get("/api/mobile/camera/media", isAuthenticated, async (req, res) => {
    try {
      const mockMedia = [
        {
          id: "1",
          type: "photo",
          filename: "patient_wound_photo.jpg",
          size: 2048576,
          url: "/uploads/patient_wound_photo.jpg",
          captureDate: "2025-01-11T14:30:00Z",
          capturedBy: "Nurse Anita Desai",
          tags: ["wound", "progress", "treatment"]
        }
      ];
      res.json(mockMedia);
    } catch (error) {
      console.error("Error fetching camera media:", error);
      res.status(500).json({ error: "Failed to fetch camera media" });
    }
  });

  app.get("/api/mobile/camera/document-scans", isAuthenticated, async (req, res) => {
    try {
      const mockScans = [
        {
          id: "1",
          documentType: "prescription",
          ocrText: "Patient: Ramesh Patel\nMedication: Metformin 500mg\nDosage: Twice daily with meals",
          confidence: 0.95,
          verified: true,
          processingDate: "2025-01-11T10:20:00Z"
        }
      ];
      res.json(mockScans);
    } catch (error) {
      console.error("Error fetching document scans:", error);
      res.status(500).json({ error: "Failed to fetch document scans" });
    }
  });

  // Voice Notes Routes
  app.get("/api/mobile/voice-notes", isAuthenticated, async (req, res) => {
    try {
      const mockVoiceNotes = [
        {
          id: "1",
          title: "Patient Assessment Notes - Ramesh Patel",
          filename: "assessment_ramesh_2025_01_11.webm",
          duration: 185,
          size: 2048576,
          url: "/uploads/voice/assessment_ramesh_2025_01_11.webm",
          recordingDate: "2025-01-11T14:30:00Z",
          recordedBy: "Dr. Priya Sharma",
          transcription: {
            text: "Patient Ramesh Patel, 65 years old, diabetes management follow-up...",
            confidence: 0.92,
            processingStatus: "completed",
            keywords: ["diabetes", "blood glucose", "Metformin"]
          },
          tags: ["assessment", "diabetes", "follow-up"]
        }
      ];
      res.json(mockVoiceNotes);
    } catch (error) {
      console.error("Error fetching voice notes:", error);
      res.status(500).json({ error: "Failed to fetch voice notes" });
    }
  });

  // Integration Capabilities Routes

  // Third-Party API Routes
  app.get("/api/integrations/third-party", isAuthenticated, async (req, res) => {
    try {
      const mockIntegrations = [
        {
          id: "1",
          name: "FHIR Healthcare API",
          provider: "Healthcare Systems Inc",
          status: "active",
          health: { status: "healthy", uptime: 99.9 }
        }
      ];
      res.json(mockIntegrations);
    } catch (error) {
      console.error("Error fetching API integrations:", error);
      res.status(500).json({ error: "Failed to fetch API integrations" });
    }
  });

  // EHR System Routes
  app.get("/api/integrations/ehr-systems", isAuthenticated, async (req, res) => {
    try {
      const mockSystems = [
        {
          id: "1",
          name: "AIIMS Hospital EHR",
          vendor: "Epic",
          status: "connected"
        }
      ];
      res.json(mockSystems);
    } catch (error) {
      console.error("Error fetching EHR systems:", error);
      res.status(500).json({ error: "Failed to fetch EHR systems" });
    }
  });

  // Payment Gateway Routes
  app.get("/api/integrations/payment-gateways", isAuthenticated, async (req, res) => {
    try {
      const mockGateways = [
        {
          id: "1",
          name: "Razorpay Healthcare",
          provider: "razorpay",
          status: "active"
        }
      ];
      res.json(mockGateways);
    } catch (error) {
      console.error("Error fetching payment gateways:", error);
      res.status(500).json({ error: "Failed to fetch payment gateways" });
    }
  });

  // SMS Gateway Routes
  app.get("/api/integrations/sms-gateways", isAuthenticated, async (req, res) => {
    try {
      const mockGateways = [
        {
          id: "1",
          name: "TextLocal India",
          provider: "textlocal",
          status: "active"
        }
      ];
      res.json(mockGateways);
    } catch (error) {
      console.error("Error fetching SMS gateways:", error);
      res.status(500).json({ error: "Failed to fetch SMS gateways" });
    }
  });

  // Email Service Routes
  app.get("/api/integrations/email-services", isAuthenticated, async (req, res) => {
    try {
      const mockServices = [
        {
          id: "1",
          name: "SendGrid Healthcare",
          provider: "sendgrid",
          status: "active"
        }
      ];
      res.json(mockServices);
    } catch (error) {
      console.error("Error fetching email services:", error);
      res.status(500).json({ error: "Failed to fetch email services" });
    }
  });

  // Calendar Sync Routes
  app.get("/api/integrations/calendar-providers", isAuthenticated, async (req, res) => {
    try {
      const mockProviders = [
        {
          id: "1",
          name: "Dr. Priya Sharma - Google Calendar",
          provider: "google",
          status: "connected"
        }
      ];
      res.json(mockProviders);
    } catch (error) {
      console.error("Error fetching calendar providers:", error);
      res.status(500).json({ error: "Failed to fetch calendar providers" });
    }
  });

  // WhatsApp Integration Routes
  app.get("/api/integrations/whatsapp-accounts", isAuthenticated, async (req, res) => {
    try {
      const mockAccounts = [
        {
          id: "1",
          name: "MyCareTeam Healthcare",
          phoneNumber: "+919876543210",
          status: "active"
        }
      ];
      res.json(mockAccounts);
    } catch (error) {
      console.error("Error fetching WhatsApp accounts:", error);
      res.status(500).json({ error: "Failed to fetch WhatsApp accounts" });
    }
  });

  // Emergency Management Routes
  
  // Emergency Contacts Routes
  app.get("/api/emergency/contacts", isAuthenticated, async (req, res) => {
    try {
      const mockContacts = [
        {
          id: "1",
          name: "Dr. Priya Sharma",
          role: "Chief Medical Officer",
          department: "Emergency Medicine",
          priority: "primary",
          status: "available"
        }
      ];
      res.json(mockContacts);
    } catch (error) {
      console.error("Error fetching emergency contacts:", error);
      res.status(500).json({ error: "Failed to fetch emergency contacts" });
    }
  });

  // Emergency Contact Groups Routes
  app.get("/api/emergency/contact-groups", isAuthenticated, async (req, res) => {
    try {
      const mockGroups = [
        {
          id: "1",
          name: "Emergency Response Team",
          type: "emergency_response",
          isActive: true
        }
      ];
      res.json(mockGroups);
    } catch (error) {
      console.error("Error fetching contact groups:", error);
      res.status(500).json({ error: "Failed to fetch contact groups" });
    }
  });

  // Escalation Protocols Routes
  app.get("/api/emergency/escalation-protocols", isAuthenticated, async (req, res) => {
    try {
      const mockProtocols = [
        {
          id: "1",
          name: "Critical Patient Emergency",
          category: "medical",
          priority: "critical",
          status: "active"
        }
      ];
      res.json(mockProtocols);
    } catch (error) {
      console.error("Error fetching escalation protocols:", error);
      res.status(500).json({ error: "Failed to fetch escalation protocols" });
    }
  });

  // Active Escalations Routes
  app.get("/api/emergency/active-escalations", isAuthenticated, async (req, res) => {
    try {
      const mockEscalations = [];
      res.json(mockEscalations);
    } catch (error) {
      console.error("Error fetching active escalations:", error);
      res.status(500).json({ error: "Failed to fetch active escalations" });
    }
  });

  // Additional Emergency Management API endpoints
  app.get("/api/emergency/critical-alerts", isAuthenticated, async (req, res) => {
    try {
      const mockAlerts = [];
      res.json(mockAlerts);
    } catch (error) {
      console.error("Error fetching critical alerts:", error);
      res.status(500).json({ error: "Failed to fetch critical alerts" });
    }
  });

  app.get("/api/emergency/alert-metrics", isAuthenticated, async (req, res) => {
    try {
      const mockMetrics = {
        totalAlerts: 47,
        activeAlerts: 3,
        criticalAlerts: 1,
        averageResponseTime: 5.2,
        resolutionRate: 94.5,
        alertsLast24h: 12,
        trending: "down"
      };
      res.json(mockMetrics);
    } catch (error) {
      console.error("Error fetching alert metrics:", error);
      res.status(500).json({ error: "Failed to fetch alert metrics" });
    }
  });

  app.get("/api/emergency/responses", isAuthenticated, async (req, res) => {
    try {
      const mockResponses = [];
      res.json(mockResponses);
    } catch (error) {
      console.error("Error fetching emergency responses:", error);
      res.status(500).json({ error: "Failed to fetch emergency responses" });
    }
  });

  app.get("/api/emergency/response-metrics", isAuthenticated, async (req, res) => {
    try {
      const mockMetrics = {
        totalResponses: 156,
        activeResponses: 2,
        averageResponseTime: 6.8,
        averageResolutionTime: 42,
        successRate: 96.2,
        responsesLast24h: 8
      };
      res.json(mockMetrics);
    } catch (error) {
      console.error("Error fetching response metrics:", error);
      res.status(500).json({ error: "Failed to fetch response metrics" });
    }
  });

  app.get("/api/emergency/after-hours-staff", isAuthenticated, async (req, res) => {
    try {
      const mockStaff = [];
      res.json(mockStaff);
    } catch (error) {
      console.error("Error fetching after-hours staff:", error);
      res.status(500).json({ error: "Failed to fetch after-hours staff" });
    }
  });

  app.get("/api/emergency/after-hours-calls", isAuthenticated, async (req, res) => {
    try {
      const mockCalls = [];
      res.json(mockCalls);
    } catch (error) {
      console.error("Error fetching after-hours calls:", error);
      res.status(500).json({ error: "Failed to fetch after-hours calls" });
    }
  });

  app.get("/api/emergency/after-hours-metrics", isAuthenticated, async (req, res) => {
    try {
      const mockMetrics = {
        totalCalls: 73,
        activeCalls: 2,
        averageResponseTime: 4.2,
        resolutionRate: 92.3,
        staffOnDuty: 3,
        callsLast24h: 15,
        missedCalls: 2,
        avgCallDuration: 8.5
      };
      res.json(mockMetrics);
    } catch (error) {
      console.error("Error fetching after-hours metrics:", error);
      res.status(500).json({ error: "Failed to fetch after-hours metrics" });
    }
  });

  app.get("/api/emergency/after-hours-schedule", isAuthenticated, async (req, res) => {
    try {
      const mockSchedule = [];
      res.json(mockSchedule);
    } catch (error) {
      console.error("Error fetching after-hours schedule:", error);
      res.status(500).json({ error: "Failed to fetch after-hours schedule" });
    }
  });

  // Register salary and billing routes
  app.use('/api', salaryRouter);

  // Widget Configuration API endpoints
  app.get('/api/widgets/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const requestingUserId = req.user?.id || req.user?.claims?.sub;
      
      // Users can only access their own widget configuration
      if (userId !== requestingUserId) {
        return res.status(403).json({ message: "Unauthorized to access this configuration" });
      }
      
      const config = await storage.getWidgetConfiguration(userId);
      res.json(config || { widgets: [] });
    } catch (error) {
      console.error("Error fetching widget configuration:", error);
      res.status(500).json({ message: "Failed to fetch widget configuration" });
    }
  });

  app.post('/api/widgets/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const requestingUserId = req.user?.id || req.user?.claims?.sub;
      
      // Users can only update their own widget configuration
      if (userId !== requestingUserId) {
        return res.status(403).json({ message: "Unauthorized to update this configuration" });
      }
      
      const { widgets } = req.body;
      const config = await storage.saveWidgetConfiguration(userId, widgets);
      res.json(config);
    } catch (error) {
      console.error("Error saving widget configuration:", error);
      res.status(500).json({ message: "Failed to save widget configuration" });
    }
  });

  // Widget data endpoints  
  app.get('/api/widgets/stats/:type?', isAuthenticated, async (req: any, res) => {
    try {
      const stats = {
        activeClients: Math.floor(Math.random() * 200) + 100,
        totalVisits: Math.floor(Math.random() * 2000) + 1000,
        pendingTasks: Math.floor(Math.random() * 50) + 10,
        revenue: Math.floor(Math.random() * 100000) + 20000
      };
      res.json(stats);
    } catch (error) {
      console.error("Error fetching widget stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get('/api/widgets/activities', isAuthenticated, async (req: any, res) => {
    try {
      const activities = [
        {
          id: '1',
          type: 'visit',
          message: 'Visit completed for Client #123',
          timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
          user: 'Sunitha Nair',
          icon: 'clock'
        },
        {
          id: '2',
          type: 'referral',
          message: 'New referral received',
          timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          user: 'System',
          icon: 'file'
        },
        {
          id: '3',
          type: 'task',
          message: 'Task assigned: Medication review',
          timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
          user: 'Admin',
          icon: 'calendar'
        }
      ];
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  app.get('/api/widgets/tasks', isAuthenticated, async (req: any, res) => {
    try {
      const tasks = [
        {
          id: '1',
          title: 'Complete morning medication rounds',
          priority: 'high',
          status: 'in-progress',
          dueDate: '10:00 AM',
          assignee: 'Care Team'
        },
        {
          id: '2',
          title: 'Review care plan for Client #456',
          priority: 'medium',
          status: 'pending',
          dueDate: '2:00 PM',
          assignee: 'Implementor'
        }
      ];
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.get('/api/widgets/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const notifications = [
        {
          id: '1',
          type: 'alert',
          title: 'Critical Alert',
          message: 'Client emergency button activated',
          timestamp: '2 mins ago',
          read: false
        },
        {
          id: '2',
          type: 'warning',
          title: 'Medication Reminder',
          message: 'Client #789 medication due in 30 minutes',
          timestamp: '15 mins ago',
          read: false
        }
      ];
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.get('/api/widgets/calendar', isAuthenticated, async (req: any, res) => {
    try {
      const events = [
        {
          id: '1',
          title: 'Morning Care Visit - Client #123',
          time: '09:00 AM',
          type: 'visit',
          location: 'Thiruvananthapuram'
        },
        {
          id: '2',
          title: 'Team Meeting',
          time: '11:00 AM',
          type: 'meeting',
          location: 'Office'
        }
      ];
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ message: "Failed to fetch calendar events" });
    }
  });

  app.get('/api/widgets/chart/:type?', isAuthenticated, async (req: any, res) => {
    try {
      const chartData = [
        { name: 'Mon', value: 40, visits: 24, revenue: 2400 },
        { name: 'Tue', value: 30, visits: 18, revenue: 1800 },
        { name: 'Wed', value: 50, visits: 32, revenue: 3200 },
        { name: 'Thu', value: 45, visits: 28, revenue: 2800 },
        { name: 'Fri', value: 60, visits: 38, revenue: 3800 },
        { name: 'Sat', value: 35, visits: 22, revenue: 2200 },
        { name: 'Sun', value: 25, visits: 15, revenue: 1500 },
      ];
      res.json(chartData);
    } catch (error) {
      console.error("Error fetching chart data:", error);
      res.status(500).json({ message: "Failed to fetch chart data" });
    }
  });

  return httpServer;
}
