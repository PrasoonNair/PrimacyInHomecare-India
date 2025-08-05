import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertReferralSchema, insertClientSchema, insertVisitSchema, insertAlertSchema, insertShiftSchema, insertDailyShiftReportSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let user = await storage.getUser(userId);
      
      // If user doesn't exist, create them with default role
      if (!user) {
        const userData = {
          id: userId,
          email: req.user.claims.email,
          firstName: req.user.claims.first_name,
          lastName: req.user.claims.last_name,
          profileImageUrl: req.user.claims.profile_image_url,
          role: 'administrator' as const, // Default to administrator for new users
          status: 'active' as const,
          language: 'en',
          replitUserId: userId
        };
        user = await storage.upsertUser(userData);
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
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
        gpsCoordinates,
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
      const { notes, tasks } = req.body;
      const visit = await storage.updateVisit(id, {
        checkOutTime: new Date(),
        status: "completed",
        notes,
        tasks,
      });
      if (!visit) {
        return res.status(404).json({ message: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error checking out visit:", error);
      res.status(500).json({ message: "Failed to check out visit" });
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
      const userRole = req.user.claims.role;

      // Check if user has permission to view shift reports
      const allowedRoles = ["general_manager", "administrator", "hr"];
      if (!allowedRoles.includes(userRole)) {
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
      const userId = req.user.claims.sub;
      const userRole = req.user.claims.role;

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
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!user || !adminRoles.includes(user.role || '')) {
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
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!user || !adminRoles.includes(user.role || '')) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      // TODO: Add actual system health checks
      const systemHealth = {
        database: 'healthy',
        apiResponse: 'healthy',
        authService: 'healthy',
        storage: 'healthy'
      };
      res.json(systemHealth);
    } catch (error) {
      console.error("Error fetching system health:", error);
      res.status(500).json({ message: "Failed to fetch system health" });
    }
  });

  // Admin team member management
  app.post('/api/admin/team-members', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!user || !adminRoles.includes(user.role || '')) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      const teamMemberData = req.body;
      
      // Create user account first
      const userData = {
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
        // TODO: Create care team member profile in storage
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
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Allow access for admin roles
      const adminRoles = ['administrator', 'general_manager'];
      if (!user || !adminRoles.includes(user.role || '')) {
        return res.status(403).json({ message: "Access denied. Admin privileges required." });
      }
      
      // TODO: Implement getTeamMembers in storage
      const teamMembers: any[] = []; // await storage.getTeamMembers();
      res.json(teamMembers);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ message: "Failed to fetch team members" });
    }
  });

  // Admin role assignment endpoint (for initial setup)
  app.post('/api/admin/assign-role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { role } = req.body;
      
      // Update user role to administrator
      const userData = {
        id: userId,
        email: req.user.claims.email,
        firstName: req.user.claims.first_name,
        lastName: req.user.claims.last_name,
        profileImageUrl: req.user.claims.profile_image_url,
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
      const userId = req.user.claims.sub;
      const currentUser = await storage.getUser(userId);
      
      // Only Super Admin can grant roles
      if (!currentUser || currentUser.role !== 'general_manager') {
        return res.status(403).json({ message: "Only Super Admin can grant roles" });
      }
      
      const { email, role } = req.body;
      
      // Check if user already has this role
      const existingUser = await storage.getUserByEmailAndRole(email, role);
      if (existingUser) {
        return res.status(400).json({ message: "User already has this role" });
      }
      
      // Create new user with role
      const userData = {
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
      const userId = req.user.claims.sub;
      const currentUser = await storage.getUser(userId);
      
      // Only Super Admin can revoke roles
      if (!currentUser || currentUser.role !== 'general_manager') {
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
      const userId = req.user.claims.sub;
      const currentUser = await storage.getUser(userId);
      
      // Only Super Admin can view user roles
      if (!currentUser || currentUser.role !== 'general_manager') {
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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

  return httpServer;
}
