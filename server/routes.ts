import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import { storage } from "./storage";
import { insertClientSchema, insertEnquirySchema, insertCarePlanSchema, insertRosterSchema, insertCareNoteSchema, insertIncidentSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Auth middleware
const authenticateToken = async (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    const user = await storage.getUser(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: "Invalid token" });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: "Invalid token" });
  }
};

// Role-based authorization middleware
const authorize = (requiredPermissions: string[]) => {
  return async (req: any, res: any, next: any) => {
    const user = req.user;
    if (!user.roleId) {
      return res.status(403).json({ error: "No role assigned" });
    }

    const role = await storage.getRole(user.roleId);
    if (!role || !role.permissions) {
      return res.status(403).json({ error: "Invalid role" });
    }

    const hasPermission = requiredPermissions.some(permission => 
      role.permissions.includes(permission)
    );

    if (!hasPermission) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    next();
  };
};

// Audit logging middleware
const auditLog = (action: string, entity: string) => {
  return async (req: any, res: any, next: any) => {
    const originalSend = res.json;
    
    res.json = function(data: any) {
      if (res.statusCode < 400 && data) {
        storage.createAuditLog({
          actorId: req.user?.id,
          action,
          entity,
          entityId: data.id || req.params.id,
          after: data,
          ipAddress: req.ip,
          userAgent: req.get('User-Agent')
        }).catch(console.error);
      }
      return originalSend.call(this, data);
    };
    
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication Routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await storage.validatePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Update last login
      await storage.updateUser(user.id, { lastLoginAt: new Date() });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ token, user: userWithoutPassword });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    const { password: _, ...userWithoutPassword } = req.user;
    res.json(userWithoutPassword);
  });

  // Dashboard Routes
  app.get("/api/dashboard/metrics", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      const metrics = await storage.getDashboardMetrics(
        user.franchiseId,
        user.districtId,
        user.branchId
      );
      res.json(metrics);
    } catch (error) {
      console.error("Dashboard metrics error:", error);
      res.status(500).json({ error: "Failed to fetch metrics" });
    }
  });

  app.get("/api/dashboard/recent-activities", authenticateToken, async (req, res) => {
    try {
      const user = req.user;
      
      // Get recent clients (last 7 days)
      const recentClients = await storage.getClientsByBranch(user.branchId || "");
      
      // Get recent incidents
      const recentIncidents = await storage.getIncidents();
      
      // Get today's rosters
      const todaysRosters = await storage.getTodaysRosters(user.branchId);

      const activities = [
        ...recentClients.slice(0, 3).map(client => ({
          id: client.id,
          type: "client_onboarded",
          title: `${client.fullName} - New client onboarded`,
          timestamp: client.createdAt,
          clientName: client.fullName,
          assignedTo: "System"
        })),
        ...recentIncidents.slice(0, 2).map(incident => ({
          id: incident.id,
          type: "incident_reported",
          title: `Incident reported - ${incident.client.fullName}`,
          timestamp: incident.createdAt,
          severity: incident.severity,
          reportedBy: incident.reportedBy.name
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      res.json(activities);
    } catch (error) {
      console.error("Recent activities error:", error);
      res.status(500).json({ error: "Failed to fetch activities" });
    }
  });

  app.get("/api/dashboard/urgent-alerts", authenticateToken, async (req, res) => {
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

  // Client Management Routes
  app.get("/api/clients", authenticateToken, authorize(["READ_CLIENTS"]), async (req, res) => {
    try {
      const user = req.user;
      const { search } = req.query;
      
      let clients;
      if (search) {
        clients = await storage.searchClients(search as string, user.franchiseId);
      } else {
        clients = await storage.getClientsByBranch(user.branchId || "");
      }
      
      res.json(clients);
    } catch (error) {
      console.error("Get clients error:", error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.get("/api/clients/:id", authenticateToken, authorize(["READ_CLIENTS"]), async (req, res) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      console.error("Get client error:", error);
      res.status(500).json({ error: "Failed to fetch client" });
    }
  });

  app.post("/api/clients", 
    authenticateToken, 
    authorize(["WRITE_CLIENTS"]), 
    auditLog("CREATE", "client"),
    async (req, res) => {
      try {
        const clientData = insertClientSchema.parse(req.body);
        const user = req.user;
        
        // Auto-assign branch based on postcode (simplified)
        const branchId = user.branchId || "";
        
        const client = await storage.createClient({
          ...clientData,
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
    authorize(["WRITE_CLIENTS"]), 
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

  // Care Plan Management
  app.get("/api/clients/:clientId/care-plans", authenticateToken, async (req, res) => {
    try {
      const carePlans = await storage.getCarePlans(req.params.clientId);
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
        res.json(carePlan);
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
      const districts = await storage.getDistricts(franchiseId as string);
      res.json(districts);
    } catch (error) {
      console.error("Get districts error:", error);
      res.status(500).json({ error: "Failed to fetch districts" });
    }
  });

  app.get("/api/branches", authenticateToken, async (req, res) => {
    try {
      const { districtId } = req.query;
      const branches = await storage.getBranches(districtId as string);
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
      const staff = await storage.getStaffByBranch(user.branchId || "");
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

  app.post("/api/clients/merge", authenticateToken, authorize(["WRITE_CLIENTS"]), async (req, res) => {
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

  app.post("/api/clients/:id/record-consent", authenticateToken, async (req, res) => {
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

  app.post("/api/compliance/block-non-compliant", authenticateToken, authorize(["MANAGE_STAFF"]), async (req, res) => {
    try {
      const blocked = await storage.blockNonCompliantStaff();
      res.json({ blocked, count: blocked.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
