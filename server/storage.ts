import { 
  users, clients, enquiries, carePlans, rosters, careNotes, incidents, roles, staff, 
  branches, districts, franchises, invoices, payments, timesheets, assessments, 
  staffCompliance, auditLogs, consents, serviceAgreements, communications,
  type User, type InsertUser, type Client, type InsertClient, type Enquiry, 
  type InsertEnquiry, type CarePlan, type InsertCarePlan, type Roster, 
  type InsertRoster, type CareNote, type InsertCareNote, type Incident, 
  type InsertIncident, type Role, type Staff, type Branch, type District, 
  type Franchise, type Invoice, type Assessment, type StaffCompliance
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, asc, sql, inArray, like, count } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User Management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  
  // Authentication
  validatePassword(password: string, hash: string): Promise<boolean>;
  hashPassword(password: string): Promise<string>;
  
  // Client Management
  getClient(id: string): Promise<Client | undefined>;
  getClientsByBranch(branchId: string): Promise<Client[]>;
  createClient(client: InsertClient & { branchId: string, createdBy: string }): Promise<Client>;
  updateClient(id: string, updates: Partial<InsertClient>): Promise<Client>;
  searchClients(query: string, franchiseId?: string): Promise<Client[]>;
  
  // Enquiry Management
  createEnquiry(enquiry: InsertEnquiry & { createdBy: string }): Promise<Enquiry>;
  getEnquiriesByBranch(branchId: string): Promise<Enquiry[]>;
  updateEnquiry(id: string, updates: Partial<Enquiry>): Promise<Enquiry>;
  
  // Care Plan Management
  getCarePlans(clientId: string): Promise<CarePlan[]>;
  createCarePlan(carePlan: InsertCarePlan & { createdBy: string }): Promise<CarePlan>;
  updateCarePlan(id: string, updates: Partial<CarePlan>): Promise<CarePlan>;
  approveCarePlan(id: string, approvedBy: string): Promise<CarePlan>;
  
  // Roster Management
  getRostersByClient(clientId: string): Promise<Roster[]>;
  getRostersByStaff(staffId: string, date?: Date): Promise<Roster[]>;
  createRoster(roster: InsertRoster): Promise<Roster>;
  updateRoster(id: string, updates: Partial<Roster>): Promise<Roster>;
  getTodaysRosters(branchId?: string): Promise<any[]>;
  
  // Care Notes
  getCareNotes(clientId: string): Promise<any[]>;
  createCareNote(note: InsertCareNote & { authorId: string }): Promise<CareNote>;
  
  // Incidents
  getIncidents(clientId?: string, severity?: number): Promise<any[]>;
  createIncident(incident: InsertIncident & { reportedBy: string }): Promise<Incident>;
  updateIncident(id: string, updates: Partial<Incident>): Promise<Incident>;
  
  // Staff Management
  getStaffByBranch(branchId: string): Promise<any[]>;
  getStaffCompliance(staffId: string): Promise<StaffCompliance[]>;
  getExpiringCompliance(days: number): Promise<any[]>;
  
  // Dashboard Data
  getDashboardMetrics(franchiseId?: string, districtId?: string, branchId?: string): Promise<{
    activeClients: number;
    todaysVisits: number;
    staffUtilization: number;
    monthlyRevenue: number;
    pendingApprovals: number;
    urgentAlerts: number;
  }>;
  
  // Geographic Data
  getBranches(districtId?: string): Promise<Branch[]>;
  getDistricts(franchiseId?: string): Promise<District[]>;
  getFranchises(): Promise<Franchise[]>;
  
  // Roles
  getRoles(): Promise<Role[]>;
  getRole(id: string): Promise<Role | undefined>;
  
  // Audit
  createAuditLog(log: {
    actorId: string;
    action: string;
    entity: string;
    entityId: string;
    before?: any;
    after?: any;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const hashedPassword = await this.hashPassword(user.password);
    const [newUser] = await db
      .insert(users)
      .values({ ...user, password: hashedPassword })
      .returning();
    return newUser;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const updateData = { ...updates };
    if (updateData.password) {
      updateData.password = await this.hashPassword(updateData.password);
    }
    const [user] = await db
      .update(users)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async validatePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async getClientsByBranch(branchId: string): Promise<Client[]> {
    return db.select().from(clients).where(eq(clients.branchId, branchId));
  }

  async createClient(client: InsertClient & { branchId: string, createdBy: string }): Promise<Client> {
    const clientCode = `C${Date.now().toString().slice(-6)}`;
    const [newClient] = await db
      .insert(clients)
      .values({ ...client, clientCode })
      .returning();
    return newClient;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client> {
    const [client] = await db
      .update(clients)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  async searchClients(query: string, franchiseId?: string): Promise<Client[]> {
    if (franchiseId) {
      const result = await db
        .select({
          id: clients.id,
          clientCode: clients.clientCode,
          fullName: clients.fullName,
          dateOfBirth: clients.dateOfBirth,
          phone: clients.phone,
          email: clients.email,
          address: clients.address,
          postcode: clients.postcode,
          emergencyContact: clients.emergencyContact,
          emergencyPhone: clients.emergencyPhone,
          medicalHistory: clients.medicalHistory,
          identifiers: clients.identifiers,
          preferences: clients.preferences,
          branchId: clients.branchId,
          status: clients.status,
          createdBy: clients.createdBy,
          createdAt: clients.createdAt,
          updatedAt: clients.updatedAt
        })
        .from(clients)
        .innerJoin(branches, eq(clients.branchId, branches.id))
        .innerJoin(districts, eq(branches.districtId, districts.id))
        .where(
          and(
            eq(districts.franchiseId, franchiseId),
            like(clients.fullName, `%${query}%`)
          )
        );
      return result;
    } else {
      return await db.select().from(clients).where(like(clients.fullName, `%${query}%`));
    }
  }

  async createEnquiry(enquiry: InsertEnquiry & { createdBy: string }): Promise<Enquiry> {
    const [newEnquiry] = await db
      .insert(enquiries)
      .values(enquiry)
      .returning();
    return newEnquiry;
  }

  async getEnquiriesByBranch(branchId: string): Promise<Enquiry[]> {
    return db.select().from(enquiries).where(eq(enquiries.assignedBranchId, branchId));
  }

  async updateEnquiry(id: string, updates: Partial<Enquiry>): Promise<Enquiry> {
    const [enquiry] = await db
      .update(enquiries)
      .set(updates)
      .where(eq(enquiries.id, id))
      .returning();
    return enquiry;
  }

  async getCarePlans(clientId: string): Promise<CarePlan[]> {
    return db.select().from(carePlans)
      .where(eq(carePlans.clientId, clientId))
      .orderBy(desc(carePlans.version));
  }

  async createCarePlan(carePlan: InsertCarePlan & { createdBy: string }): Promise<CarePlan> {
    const [newCarePlan] = await db
      .insert(carePlans)
      .values(carePlan)
      .returning();
    return newCarePlan;
  }

  async updateCarePlan(id: string, updates: Partial<CarePlan>): Promise<CarePlan> {
    const [carePlan] = await db
      .update(carePlans)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(carePlans.id, id))
      .returning();
    return carePlan;
  }

  async approveCarePlan(id: string, approvedBy: string): Promise<CarePlan> {
    const [carePlan] = await db
      .update(carePlans)
      .set({ 
        status: "approved", 
        approvedBy, 
        approvedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(carePlans.id, id))
      .returning();
    return carePlan;
  }

  async getRostersByClient(clientId: string): Promise<Roster[]> {
    return db.select().from(rosters)
      .where(eq(rosters.clientId, clientId))
      .orderBy(desc(rosters.startTime));
  }

  async getRostersByStaff(staffId: string, date?: Date): Promise<Roster[]> {
    let query = db.select().from(rosters).where(eq(rosters.staffId, staffId));
    
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      query = db.select().from(rosters).where(
        and(
          eq(rosters.staffId, staffId),
          gte(rosters.startTime, startOfDay),
          lte(rosters.startTime, endOfDay)
        )
      );
    }
    
    return query.orderBy(asc(rosters.startTime));
  }

  async createRoster(roster: InsertRoster): Promise<Roster> {
    const [newRoster] = await db
      .insert(rosters)
      .values(roster)
      .returning();
    return newRoster;
  }

  async updateRoster(id: string, updates: Partial<Roster>): Promise<Roster> {
    const [roster] = await db
      .update(rosters)
      .set(updates)
      .where(eq(rosters.id, id))
      .returning();
    return roster;
  }

  async getTodaysRosters(branchId?: string): Promise<any[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    let query = db
      .select({
        id: rosters.id,
        clientId: rosters.clientId,
        staffId: rosters.staffId,
        carePlanId: rosters.carePlanId,
        serviceCode: rosters.serviceCode,
        startTime: rosters.startTime,
        endTime: rosters.endTime,
        status: rosters.status,
        notes: rosters.notes,
        approvedBy: rosters.approvedBy,
        approvedAt: rosters.approvedAt,
        createdAt: rosters.createdAt,
        client: clients,
        staff: staff
      })
      .from(rosters)
      .innerJoin(clients, eq(rosters.clientId, clients.id))
      .innerJoin(staff, eq(rosters.staffId, staff.id))
      .where(
        and(
          gte(rosters.startTime, today),
          lte(rosters.startTime, endOfDay)
        )
      );

    if (branchId) {
      query = db
        .select({
          id: rosters.id,
          clientId: rosters.clientId,
          staffId: rosters.staffId,
          carePlanId: rosters.carePlanId,
          serviceCode: rosters.serviceCode,
          startTime: rosters.startTime,
          endTime: rosters.endTime,
          status: rosters.status,
          notes: rosters.notes,
          approvedBy: rosters.approvedBy,
          approvedAt: rosters.approvedAt,
          createdAt: rosters.createdAt,
          client: clients,
          staff: staff
        })
        .from(rosters)
        .innerJoin(clients, eq(rosters.clientId, clients.id))
        .innerJoin(staff, eq(rosters.staffId, staff.id))
        .where(
          and(
            eq(clients.branchId, branchId),
            gte(rosters.startTime, today),
            lte(rosters.startTime, endOfDay)
          )
        );
    }

    return query.orderBy(asc(rosters.startTime));
  }

  async getCareNotes(clientId: string): Promise<any[]> {
    return db
      .select({
        id: careNotes.id,
        rosterId: careNotes.rosterId,
        clientId: careNotes.clientId,
        authorId: careNotes.authorId,
        noteType: careNotes.noteType,
        content: careNotes.content,
        goalsTags: careNotes.goalsTags,
        attachments: careNotes.attachments,
        isPrivate: careNotes.isPrivate,
        createdAt: careNotes.createdAt,
        author: users
      })
      .from(careNotes)
      .innerJoin(users, eq(careNotes.authorId, users.id))
      .where(eq(careNotes.clientId, clientId))
      .orderBy(desc(careNotes.createdAt));
  }

  async createCareNote(note: InsertCareNote & { authorId: string }): Promise<CareNote> {
    const [newNote] = await db
      .insert(careNotes)
      .values(note)
      .returning();
    return newNote;
  }

  async getIncidents(clientId?: string, severity?: number): Promise<any[]> {
    let whereConditions = [];
    
    if (clientId) {
      whereConditions.push(eq(incidents.clientId, clientId));
    }
    if (severity) {
      whereConditions.push(gte(incidents.severity, severity));
    }

    return db
      .select({
        id: incidents.id,
        clientId: incidents.clientId,
        rosterId: incidents.rosterId,
        type: incidents.type,
        severity: incidents.severity,
        title: incidents.title,
        description: incidents.description,
        immediateActions: incidents.immediateActions,
        status: incidents.status,
        reportedBy: incidents.reportedBy,
        assignedTo: incidents.assignedTo,
        resolvedAt: incidents.resolvedAt,
        createdAt: incidents.createdAt,
        updatedAt: incidents.updatedAt,
        client: clients,
        reportedBy: users
      })
      .from(incidents)
      .innerJoin(clients, eq(incidents.clientId, clients.id))
      .innerJoin(users, eq(incidents.reportedBy, users.id))
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
      .orderBy(desc(incidents.createdAt));
  }

  async createIncident(incident: InsertIncident & { reportedBy: string }): Promise<Incident> {
    const [newIncident] = await db
      .insert(incidents)
      .values(incident)
      .returning();
    return newIncident;
  }

  async updateIncident(id: string, updates: Partial<Incident>): Promise<Incident> {
    const [incident] = await db
      .update(incidents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(incidents.id, id))
      .returning();
    return incident;
  }

  async getStaffByBranch(branchId: string): Promise<any[]> {
    return db
      .select({
        id: staff.id,
        userId: staff.userId,
        employeeCode: staff.employeeCode,
        roleType: staff.roleType,
        skills: staff.skills,
        languages: staff.languages,
        maxHoursPerWeek: staff.maxHoursPerWeek,
        complianceStatus: staff.complianceStatus,
        isAvailable: staff.isAvailable,
        createdAt: staff.createdAt,
        updatedAt: staff.updatedAt,
        user: users
      })
      .from(staff)
      .innerJoin(users, eq(staff.userId, users.id))
      .where(eq(users.branchId, branchId));
  }

  async getStaffCompliance(staffId: string): Promise<StaffCompliance[]> {
    return db.select().from(staffCompliance)
      .where(eq(staffCompliance.staffId, staffId))
      .orderBy(asc(staffCompliance.validTill));
  }

  async getExpiringCompliance(days: number): Promise<any[]> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);

    return db
      .select({
        id: staffCompliance.id,
        staffId: staffCompliance.staffId,
        type: staffCompliance.type,
        title: staffCompliance.title,
        validFrom: staffCompliance.validFrom,
        validTill: staffCompliance.validTill,
        fileUrl: staffCompliance.fileUrl,
        status: staffCompliance.status,
        verifiedBy: staffCompliance.verifiedBy,
        verifiedAt: staffCompliance.verifiedAt,
        createdAt: staffCompliance.createdAt,
        staff: {
          id: staff.id,
          userId: staff.userId,
          employeeCode: staff.employeeCode,
          roleType: staff.roleType,
          skills: staff.skills,
          languages: staff.languages,
          maxHoursPerWeek: staff.maxHoursPerWeek,
          complianceStatus: staff.complianceStatus,
          isAvailable: staff.isAvailable,
          createdAt: staff.createdAt,
          updatedAt: staff.updatedAt,
          user: users
        }
      })
      .from(staffCompliance)
      .innerJoin(staff, eq(staffCompliance.staffId, staff.id))
      .innerJoin(users, eq(staff.userId, users.id))
      .where(lte(staffCompliance.validTill, expiryDate));
  }

  async getDashboardMetrics(franchiseId?: string, districtId?: string, branchId?: string): Promise<{
    activeClients: number;
    todaysVisits: number;
    staffUtilization: number;
    monthlyRevenue: number;
    pendingApprovals: number;
    urgentAlerts: number;
  }> {
    // Build where conditions based on scope
    let clientFilter = sql`1=1`;
    let rosterFilter = sql`1=1`;
    
    if (branchId) {
      clientFilter = eq(clients.branchId, branchId);
      rosterFilter = sql`${clients.branchId} = ${branchId}`;
    } else if (districtId) {
      clientFilter = sql`${branches.districtId} = ${districtId}`;
      rosterFilter = sql`${branches.districtId} = ${districtId}`;
    } else if (franchiseId) {
      clientFilter = sql`${districts.franchiseId} = ${franchiseId}`;
      rosterFilter = sql`${districts.franchiseId} = ${franchiseId}`;
    }

    // Active clients count
    const [activeClientsResult] = await db
      .select({ count: count() })
      .from(clients)
      .leftJoin(branches, eq(clients.branchId, branches.id))
      .leftJoin(districts, eq(branches.districtId, districts.id))
      .where(and(eq(clients.status, "active"), clientFilter));

    // Today's visits count
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const [todaysVisitsResult] = await db
      .select({ count: count() })
      .from(rosters)
      .innerJoin(clients, eq(rosters.clientId, clients.id))
      .leftJoin(branches, eq(clients.branchId, branches.id))
      .leftJoin(districts, eq(branches.districtId, districts.id))
      .where(
        and(
          gte(rosters.startTime, today),
          lte(rosters.startTime, endOfDay),
          rosterFilter
        )
      );

    // Pending approvals count
    const [pendingApprovalsResult] = await db
      .select({ count: count() })
      .from(carePlans)
      .innerJoin(clients, eq(carePlans.clientId, clients.id))
      .leftJoin(branches, eq(clients.branchId, branches.id))
      .leftJoin(districts, eq(branches.districtId, districts.id))
      .where(and(eq(carePlans.status, "pending_approval"), clientFilter));

    // Urgent incidents count (severity >= 4)
    const [urgentAlertsResult] = await db
      .select({ count: count() })
      .from(incidents)
      .innerJoin(clients, eq(incidents.clientId, clients.id))
      .leftJoin(branches, eq(clients.branchId, branches.id))
      .leftJoin(districts, eq(branches.districtId, districts.id))
      .where(
        and(
          gte(incidents.severity, 4),
          eq(incidents.status, "open"),
          clientFilter
        )
      );

    return {
      activeClients: activeClientsResult.count,
      todaysVisits: todaysVisitsResult.count,
      staffUtilization: 87, // TODO: Calculate actual utilization
      monthlyRevenue: 420000, // TODO: Calculate from invoices
      pendingApprovals: pendingApprovalsResult.count,
      urgentAlerts: urgentAlertsResult.count
    };
  }

  async getBranches(districtId?: string): Promise<Branch[]> {
    if (districtId) {
      return db.select().from(branches).where(eq(branches.districtId, districtId));
    }
    return db.select().from(branches);
  }

  async getDistricts(franchiseId?: string): Promise<District[]> {
    if (franchiseId) {
      return db.select().from(districts).where(eq(districts.franchiseId, franchiseId));
    }
    return db.select().from(districts);
  }

  async getFranchises(): Promise<Franchise[]> {
    return db.select().from(franchises);
  }

  async getRoles(): Promise<Role[]> {
    return db.select().from(roles).orderBy(asc(roles.level));
  }

  async getRole(id: string): Promise<Role | undefined> {
    const [role] = await db.select().from(roles).where(eq(roles.id, id));
    return role || undefined;
  }

  async createAuditLog(log: {
    actorId: string;
    action: string;
    entity: string;
    entityId: string;
    before?: any;
    after?: any;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await db.insert(auditLogs).values(log);
  }
}

export const storage = new DatabaseStorage();