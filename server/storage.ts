import {
  users,
  clients,
  referrals,
  carePlans,
  visits,
  alerts,
  invoices,
  staffCertifications,
  documents,
  familyMemberAccess,
  shifts,
  dailyShiftReports,
  districts,
  districtAccessPermissions,
  districtAuditLogs,
  rolePermissionTemplates,
  assessments,
  carePackages,
  serviceAgreements,
  careWorkerAvailability,
  careWorkerAllocations,
  notifications,
  type User,
  type UpsertUser,
  type Client,
  type Referral,
  type CarePlan,
  type Visit,
  type Alert,
  type Invoice,
  type Shift,
  type DailyShiftReport,
  type District,
  type DistrictAccessPermission,
  type DistrictAuditLog,
  type RolePermissionTemplate,
  type Assessment,
  type CarePackage,
  type ServiceAgreement,
  type CareWorkerAvailability,
  type CareWorkerAllocation,
  type Notification,
  type InsertClient,
  type InsertReferral,
  type InsertCarePlan,
  type InsertVisit,
  type InsertAlert,
  type InsertInvoice,
  type InsertShift,
  type InsertDailyShiftReport,
  type InsertDistrict,
  type InsertDistrictAccessPermission,
  type InsertDistrictAuditLog,
  type InsertRolePermissionTemplate,
  type InsertAssessment,
  type InsertCarePackage,
  type InsertServiceAgreement,
  type InsertCareWorkerAvailability,
  type InsertCareWorkerAllocation,
  type InsertNotification,
  tasks,
  type Task,
  type InsertTask,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, count, gte, lte, like, isNull, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser, userId?: string): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;
  getUsersByEmail(email: string): Promise<User[]>;
  getUserByEmailAndRole(email: string, role: string): Promise<User | undefined>;
  createUserWithRole(userData: UpsertUser & { grantedBy?: string }): Promise<User>;
  revokeUserRole(email: string, role: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  updateUserDistrict(userId: string, newDistrict: string, reason: string, changedBy: string): Promise<User>;
  
  // District operations
  createDistrict(district: InsertDistrict): Promise<District>;
  getDistricts(): Promise<District[]>;
  getActiveDistricts(): Promise<District[]>;
  updateDistrict(id: string, updates: Partial<District>): Promise<District | null>;
  deactivateDistrict(id: string): Promise<boolean>;
  
  // Advanced Role Permission operations
  getDistrictPermissions(): Promise<DistrictAccessPermission[]>;
  createDistrictPermission(permission: InsertDistrictAccessPermission): Promise<DistrictAccessPermission>;
  getDistrictPermissionById(id: string): Promise<DistrictAccessPermission | null>;
  updateDistrictPermission(id: string, updates: Partial<DistrictAccessPermission>): Promise<DistrictAccessPermission | null>;
  revokeDistrictPermission(id: string): Promise<boolean>;
  validateDistrictPermission(userId: string, districtId: string, operation: string, method: string): Promise<boolean>;
  updateLastAccessed(userId: string, districtId: string): Promise<void>;
  
  // Audit log operations
  logDistrictAction(districtId: string, userId: string, action: string, details: any): Promise<void>;
  getDistrictAuditLogs(districtId: string, options?: { page?: number; limit?: number }): Promise<DistrictAuditLog[]>;
  updateDistrict(id: string, updates: Partial<District>): Promise<District | undefined>;
  deactivateDistrict(id: string): Promise<boolean>;

  // Assessment operations
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessment(id: string): Promise<Assessment | undefined>;
  getAssessmentByReferralId(referralId: string): Promise<Assessment | undefined>;
  updateAssessment(id: string, updates: Partial<Assessment>): Promise<Assessment | undefined>;
  getAssessmentsByImplementor(implementorId: string): Promise<Assessment[]>;

  // Care package operations
  createCarePackage(packageData: InsertCarePackage): Promise<CarePackage>;
  getCarePackages(): Promise<CarePackage[]>;
  getActiveCarePackages(): Promise<CarePackage[]>;
  getCarePackage(id: string): Promise<CarePackage | undefined>;
  updateCarePackage(id: string, updates: Partial<CarePackage>): Promise<CarePackage | undefined>;

  // Service agreement operations
  createServiceAgreement(agreement: InsertServiceAgreement): Promise<ServiceAgreement>;
  getServiceAgreement(id: string): Promise<ServiceAgreement | undefined>;
  getServiceAgreementByReferralId(referralId: string): Promise<ServiceAgreement | undefined>;
  updateServiceAgreement(id: string, updates: Partial<ServiceAgreement>): Promise<ServiceAgreement | undefined>;
  signServiceAgreement(id: string, signature: string, isGuardian?: boolean): Promise<ServiceAgreement | undefined>;

  // Care worker availability operations
  createCareWorkerAvailability(availability: InsertCareWorkerAvailability): Promise<CareWorkerAvailability>;
  getCareWorkerAvailability(careWorkerId: string): Promise<CareWorkerAvailability[]>;
  getAvailableCareWorkers(location: string, dayOfWeek: number, startTime: string, endTime: string): Promise<User[]>;

  // Care worker allocation operations
  createCareWorkerAllocation(allocation: InsertCareWorkerAllocation): Promise<CareWorkerAllocation>;
  getCareWorkerAllocations(serviceAgreementId: string): Promise<CareWorkerAllocation[]>;
  getAllocationsByCareWorker(careWorkerId: string): Promise<CareWorkerAllocation[]>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<boolean>;
  getUnreadNotificationCount(userId: string): Promise<number>;

  // Client operations
  createClient(client: InsertClient): Promise<Client>;
  getClient(id: string): Promise<Client | undefined>;
  getClientByUserId(userId: string): Promise<Client | undefined>;
  getClients(): Promise<Client[]>;
  updateClient(id: string, updates: Partial<Client>): Promise<Client | undefined>;

  // Referral operations
  createReferral(referral: InsertReferral): Promise<Referral>;
  getReferral(id: string): Promise<Referral | undefined>;
  getReferrals(): Promise<Referral[]>;
  getReferralsByStatus(status: string): Promise<Referral[]>;
  getReferralsByImplementor(implementorId: string): Promise<Referral[]>;
  updateReferral(id: string, updates: Partial<Referral>): Promise<Referral | undefined>;

  // Care plan operations
  createCarePlan(carePlan: InsertCarePlan): Promise<CarePlan>;
  getCarePlan(id: string): Promise<CarePlan | undefined>;
  getCarePlansByClient(clientId: string): Promise<CarePlan[]>;
  updateCarePlan(id: string, updates: Partial<CarePlan>): Promise<CarePlan | undefined>;

  // Visit operations
  createVisit(visit: InsertVisit): Promise<Visit>;
  getVisit(id: string): Promise<Visit | undefined>;
  getVisitsByCarePlan(carePlanId: string): Promise<Visit[]>;
  getVisitsByDate(date: Date): Promise<Visit[]>;
  updateVisit(id: string, updates: Partial<Visit>): Promise<Visit | undefined>;

  // Alert operations
  createAlert(alert: InsertAlert): Promise<Alert>;
  getAlert(id: string): Promise<Alert | undefined>;
  getActiveAlerts(): Promise<Alert[]>;
  getAlertsByUser(userId: string): Promise<Alert[]>;
  updateAlert(id: string, updates: Partial<Alert>): Promise<Alert | undefined>;

  // Assessment operations
  getAssessments(): Promise<any[]>;
  createAssessment(assessmentData: any): Promise<any>;

  // Invoice operations
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  getInvoicesByClient(clientId: string): Promise<Invoice[]>;
  getOverdueInvoices(): Promise<Invoice[]>;
  updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice | undefined>;

  // Shift operations
  getShifts(filters: { date?: string; district?: string; caregiverId?: string }): Promise<Shift[]>;
  createShift(shift: InsertShift): Promise<Shift>;
  updateShift(id: string, updates: Partial<Shift>): Promise<Shift | undefined>;

  // Daily shift report operations
  getDailyShiftReport(params: { date: string; district?: string; generatedBy: string }): Promise<any>;
  generateDailyShiftReport(params: { date: string; district?: string; generatedBy: string }): Promise<any>;

  // Task operations
  createTask(task: InsertTask): Promise<Task>;
  getTask(id: string): Promise<Task | undefined>;
  getTasks(): Promise<Task[]>;
  getTasksByAssignee(assigneeId: string): Promise<Task[]>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;

  // Dashboard analytics
  getDashboardStats(): Promise<{
    activeClients: number;
    careTeamMembers: number;
    pendingReferrals: number;
    totalRevenue: number;
  }>;

  // KPI metrics
  getKPIMetrics(): Promise<{
    referralSLA: number;
    clientSatisfaction: number;
    staffCompliance: number;
    paymentCollection: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.replitUserId, id));
    return user;
  }

  async getUserByEmailAndRole(email: string, role: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(
      and(eq(users.email, email), eq(users.role, role))
    );
    return user;
  }

  async upsertUser(userData: UpsertUser, userId?: string): Promise<User> {
    const userDataWithId = userId ? { ...userData, id: userId } : userData;
    const [user] = await db
      .insert(users)
      .values(userDataWithId)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role as any));
  }

  async getUsersByEmail(email: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.email, email));
  }



  async createUserWithRole(userData: UpsertUser & { grantedBy?: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        id: `${userData.replitUserId}_${userData.role}`, // Composite ID with role
      })
      .returning();
    return user;
  }

  async revokeUserRole(email: string, role: string): Promise<boolean> {
    const result = await db
      .delete(users)
      .where(and(eq(users.email, email), eq(users.role, role as any)));
    return result.rowCount > 0;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async updateUserDistrict(userId: string, newDistrict: string, reason: string, changedBy: string): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ 
        district: newDistrict,
        updatedAt: new Date(),
        // You could add audit fields here if needed
      })
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  }

  // District operations
  async createDistrict(districtData: InsertDistrict): Promise<District> {
    const [district] = await db
      .insert(districts)
      .values(districtData)
      .returning();
    return district;
  }

  async getDistricts(): Promise<District[]> {
    return await db.select().from(districts).orderBy(districts.name);
  }

  async getActiveDistricts(): Promise<District[]> {
    return await db.select().from(districts).where(eq(districts.isActive, true)).orderBy(districts.name);
  }

  async updateDistrict(id: string, updates: Partial<District>): Promise<District | undefined> {
    const [updatedDistrict] = await db
      .update(districts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(districts.id, id))
      .returning();
    return updatedDistrict;
  }

  async deactivateDistrict(id: string): Promise<boolean> {
    const result = await db
      .update(districts)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(districts.id, id));
    return result.rowCount > 0;
  }

  // Assessment operations
  async createAssessment(assessmentData: InsertAssessment): Promise<Assessment> {
    const [assessment] = await db
      .insert(assessments)
      .values(assessmentData)
      .returning();
    return assessment;
  }

  async getAssessment(id: string): Promise<Assessment | undefined> {
    const [assessment] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.id, id));
    return assessment;
  }

  async getAssessmentByReferralId(referralId: string): Promise<Assessment | undefined> {
    const [assessment] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.referralId, referralId));
    return assessment;
  }

  async updateAssessment(id: string, updates: Partial<Assessment>): Promise<Assessment | undefined> {
    const [updatedAssessment] = await db
      .update(assessments)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(assessments.id, id))
      .returning();
    return updatedAssessment;
  }

  async getAssessmentsByImplementor(implementorId: string): Promise<Assessment[]> {
    return await db
      .select()
      .from(assessments)
      .where(eq(assessments.implementorId, implementorId))
      .orderBy(desc(assessments.createdAt));
  }

  // Care package operations
  async createCarePackage(packageData: InsertCarePackage): Promise<CarePackage> {
    const [carePackage] = await db
      .insert(carePackages)
      .values(packageData)
      .returning();
    return carePackage;
  }

  async getCarePackages(): Promise<CarePackage[]> {
    return await db
      .select()
      .from(carePackages)
      .orderBy(carePackages.name);
  }

  async getActiveCarePackages(): Promise<CarePackage[]> {
    return await db
      .select()
      .from(carePackages)
      .where(eq(carePackages.isActive, true))
      .orderBy(carePackages.name);
  }

  async getCarePackage(id: string): Promise<CarePackage | undefined> {
    const [carePackage] = await db
      .select()
      .from(carePackages)
      .where(eq(carePackages.id, id));
    return carePackage;
  }

  async updateCarePackage(id: string, updates: Partial<CarePackage>): Promise<CarePackage | undefined> {
    const [updatedPackage] = await db
      .update(carePackages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(carePackages.id, id))
      .returning();
    return updatedPackage;
  }

  // Service agreement operations
  async createServiceAgreement(agreementData: InsertServiceAgreement): Promise<ServiceAgreement> {
    const [agreement] = await db
      .insert(serviceAgreements)
      .values(agreementData)
      .returning();
    return agreement;
  }

  async getServiceAgreement(id: string): Promise<ServiceAgreement | undefined> {
    const [agreement] = await db
      .select()
      .from(serviceAgreements)
      .where(eq(serviceAgreements.id, id));
    return agreement;
  }

  async getServiceAgreementByReferralId(referralId: string): Promise<ServiceAgreement | undefined> {
    const [agreement] = await db
      .select()
      .from(serviceAgreements)
      .where(eq(serviceAgreements.referralId, referralId));
    return agreement;
  }

  async updateServiceAgreement(id: string, updates: Partial<ServiceAgreement>): Promise<ServiceAgreement | undefined> {
    const [updatedAgreement] = await db
      .update(serviceAgreements)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(serviceAgreements.id, id))
      .returning();
    return updatedAgreement;
  }

  async signServiceAgreement(id: string, signature: string, isGuardian: boolean = false): Promise<ServiceAgreement | undefined> {
    const updates = isGuardian 
      ? { guardianSignature: signature, guardianSignedAt: new Date(), isSigned: true }
      : { clientSignature: signature, clientSignedAt: new Date(), isSigned: true };
    
    const [signedAgreement] = await db
      .update(serviceAgreements)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(serviceAgreements.id, id))
      .returning();
    return signedAgreement;
  }

  // Care worker availability operations
  async createCareWorkerAvailability(availabilityData: InsertCareWorkerAvailability): Promise<CareWorkerAvailability> {
    const [availability] = await db
      .insert(careWorkerAvailability)
      .values(availabilityData)
      .returning();
    return availability;
  }

  async getCareWorkerAvailability(careWorkerId: string): Promise<CareWorkerAvailability[]> {
    return await db
      .select()
      .from(careWorkerAvailability)
      .where(and(eq(careWorkerAvailability.careWorkerId, careWorkerId), eq(careWorkerAvailability.isActive, true)))
      .orderBy(careWorkerAvailability.dayOfWeek, careWorkerAvailability.startTime);
  }

  async getAvailableCareWorkers(location: string, dayOfWeek: number, startTime: string, endTime: string): Promise<User[]> {
    // This is a simplified version - in production, you'd use geospatial queries for distance calculation
    const availableWorkers = await db
      .select({
        user: users,
        availability: careWorkerAvailability
      })
      .from(users)
      .innerJoin(careWorkerAvailability, eq(users.id, careWorkerAvailability.careWorkerId))
      .where(and(
        eq(users.role, 'care_team_member'),
        eq(users.status, 'active'),
        eq(careWorkerAvailability.isActive, true),
        eq(careWorkerAvailability.dayOfWeek, dayOfWeek),
        lte(careWorkerAvailability.startTime, startTime),
        gte(careWorkerAvailability.endTime, endTime)
      ));
    
    return availableWorkers.map(row => row.user);
  }

  // Care worker allocation operations
  async createCareWorkerAllocation(allocationData: InsertCareWorkerAllocation): Promise<CareWorkerAllocation> {
    const [allocation] = await db
      .insert(careWorkerAllocations)
      .values(allocationData)
      .returning();
    return allocation;
  }

  async getCareWorkerAllocations(serviceAgreementId: string): Promise<CareWorkerAllocation[]> {
    return await db
      .select()
      .from(careWorkerAllocations)
      .where(eq(careWorkerAllocations.serviceAgreementId, serviceAgreementId))
      .orderBy(desc(careWorkerAllocations.isPrimary), careWorkerAllocations.createdAt);
  }

  async getAllocationsByCareWorker(careWorkerId: string): Promise<CareWorkerAllocation[]> {
    return await db
      .select()
      .from(careWorkerAllocations)
      .where(eq(careWorkerAllocations.careWorkerId, careWorkerId))
      .orderBy(desc(careWorkerAllocations.createdAt));
  }

  // Notification operations
  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const [notification] = await db
      .insert(notifications)
      .values(notificationData)
      .returning();
    return notification;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));
    return result.rowCount > 0;
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const [result] = await db
      .select({ count: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return result.count;
  }

  // Client operations
  async createClient(clientData: InsertClient): Promise<Client> {
    const [client] = await db.insert(clients).values(clientData).returning();
    return client;
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async getClientByUserId(userId: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.userId, userId));
    return client;
  }

  async getClients(): Promise<Client[]> {
    return await db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async updateClient(id: string, updates: Partial<Client>): Promise<Client | undefined> {
    const [client] = await db
      .update(clients)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  // Referral operations
  async createReferral(referralData: InsertReferral): Promise<Referral> {
    const [referral] = await db.insert(referrals).values(referralData).returning();
    return referral;
  }

  async getReferral(id: string): Promise<Referral | undefined> {
    const [referral] = await db.select().from(referrals).where(eq(referrals.id, id));
    return referral;
  }

  async getReferrals(): Promise<Referral[]> {
    return await db.select().from(referrals).orderBy(desc(referrals.createdAt));
  }

  async getReferralsByStatus(status: string): Promise<Referral[]> {
    return await db.select().from(referrals).where(eq(referrals.status, status as any));
  }

  async getReferralsByImplementor(implementorId: string): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.implementorId, implementorId))
      .orderBy(desc(referrals.createdAt));
  }

  async updateReferral(id: string, updates: Partial<Referral>): Promise<Referral | undefined> {
    const [referral] = await db
      .update(referrals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(referrals.id, id))
      .returning();
    return referral;
  }

  // Care plan operations
  async createCarePlan(carePlanData: InsertCarePlan): Promise<CarePlan> {
    const [carePlan] = await db.insert(carePlans).values(carePlanData).returning();
    return carePlan;
  }

  async getCarePlan(id: string): Promise<CarePlan | undefined> {
    const [carePlan] = await db.select().from(carePlans).where(eq(carePlans.id, id));
    return carePlan;
  }

  async getCarePlansByClient(clientId: string): Promise<CarePlan[]> {
    return await db.select().from(carePlans).where(eq(carePlans.clientId, clientId));
  }

  async updateCarePlan(id: string, updates: Partial<CarePlan>): Promise<CarePlan | undefined> {
    const [carePlan] = await db
      .update(carePlans)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(carePlans.id, id))
      .returning();
    return carePlan;
  }

  // Visit operations
  async createVisit(visitData: InsertVisit): Promise<Visit> {
    const [visit] = await db.insert(visits).values(visitData).returning();
    return visit;
  }

  async getVisit(id: string): Promise<Visit | undefined> {
    const [visit] = await db.select().from(visits).where(eq(visits.id, id));
    return visit;
  }

  async getVisitsByCarePlan(carePlanId: string): Promise<Visit[]> {
    return await db.select().from(visits).where(eq(visits.carePlanId, carePlanId));
  }

  async getVisitsByDate(date: Date): Promise<Visit[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await db
      .select()
      .from(visits)
      .where(and(gte(visits.scheduledDate, startOfDay), lte(visits.scheduledDate, endOfDay)));
  }

  async updateVisit(id: string, updates: Partial<Visit>): Promise<Visit | undefined> {
    const [visit] = await db
      .update(visits)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(visits.id, id))
      .returning();
    return visit;
  }

  // Alert operations
  async createAlert(alertData: InsertAlert): Promise<Alert> {
    const [alert] = await db.insert(alerts).values(alertData).returning();
    return alert;
  }

  async getAlert(id: string): Promise<Alert | undefined> {
    const [alert] = await db.select().from(alerts).where(eq(alerts.id, id));
    return alert;
  }

  async getActiveAlerts(): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(eq(alerts.status, "active"))
      .orderBy(desc(alerts.createdAt));
  }

  async getAlertsByUser(userId: string): Promise<Alert[]> {
    return await db
      .select()
      .from(alerts)
      .where(
        or(
          eq(alerts.targetUserId, userId),
          and(isNull(alerts.targetUserId), eq(alerts.targetRole, "administrator"))
        )
      )
      .orderBy(desc(alerts.createdAt));
  }

  async updateAlert(id: string, updates: Partial<Alert>): Promise<Alert | undefined> {
    const [alert] = await db
      .update(alerts)
      .set(updates)
      .where(eq(alerts.id, id))
      .returning();
    return alert;
  }

  // Invoice operations
  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db.insert(invoices).values(invoiceData).returning();
    return invoice;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async getInvoicesByClient(clientId: string): Promise<Invoice[]> {
    return await db
      .select()
      .from(invoices)
      .where(eq(invoices.clientId, clientId))
      .orderBy(desc(invoices.createdAt));
  }

  async getOverdueInvoices(): Promise<Invoice[]> {
    const today = new Date();
    return await db
      .select()
      .from(invoices)
      .where(and(eq(invoices.status, "sent"), lte(invoices.dueDate, today)));
  }

  async updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice | undefined> {
    const [invoice] = await db
      .update(invoices)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return invoice;
  }

  // Task operations
  async createTask(taskData: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(taskData).returning();
    return task;
  }

  async getTask(id: string): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async getTasks(): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .orderBy(desc(tasks.createdAt));
  }

  async getTasksByAssignee(assigneeId: string): Promise<Task[]> {
    return await db
      .select()
      .from(tasks)
      .where(eq(tasks.assignedToId, assigneeId))
      .orderBy(desc(tasks.createdAt));
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const [task] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: string): Promise<boolean> {
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return result.rowCount > 0;
  }

  // Dashboard analytics
  async getDashboardStats(): Promise<{
    activeClients: number;
    careTeamMembers: number;
    pendingReferrals: number;
    totalRevenue: number;
  }> {
    const [activeClientsCount] = await db
      .select({ count: count() })
      .from(clients);

    const [careTeamMembersCount] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "care_team_member"));

    const [pendingReferralsCount] = await db
      .select({ count: count() })
      .from(referrals)
      .where(or(eq(referrals.status, "new"), eq(referrals.status, "assigned")));

    // Calculate total revenue from paid invoices
    const paidInvoices = await db
      .select()
      .from(invoices)
      .where(eq(invoices.status, "paid"));

    const totalRevenue = paidInvoices.reduce((sum, invoice) => {
      return sum + parseFloat(invoice.totalAmount || "0");
    }, 0);

    return {
      activeClients: activeClientsCount.count,
      careTeamMembers: careTeamMembersCount.count,
      pendingReferrals: pendingReferralsCount.count,
      totalRevenue,
    };
  }

  // KPI metrics
  async getKPIMetrics(): Promise<{
    referralSLA: number;
    clientSatisfaction: number;
    staffCompliance: number;
    paymentCollection: number;
  }> {
    // Calculate referral SLA (% assigned within 24 hours)
    const totalReferrals = await db.select({ count: count() }).from(referrals);
    const onTimeReferrals = await db
      .select({ count: count() })
      .from(referrals)
      .where(
        and(
          eq(referrals.status, "assigned"),
          // Add logic to check if assigned within 24 hours
        )
      );

    const referralSLA = totalReferrals[0].count > 0 
      ? (onTimeReferrals[0].count / totalReferrals[0].count) * 100 
      : 0;

    // Mock other KPIs for now - these would need more complex calculations
    const clientSatisfaction = 85;
    const staffCompliance = 95;

    // Calculate payment collection rate
    const totalInvoices = await db.select({ count: count() }).from(invoices);
    const paidInvoices = await db
      .select({ count: count() })
      .from(invoices)
      .where(eq(invoices.status, "paid"));

    const paymentCollection = totalInvoices[0].count > 0
      ? (paidInvoices[0].count / totalInvoices[0].count) * 100
      : 0;

    return {
      referralSLA,
      clientSatisfaction,
      staffCompliance,
      paymentCollection,
    };
  }

  // Assessment operations
  async getAssessments(): Promise<any[]> {
    // Mock implementation - return empty array for now
    return [];
  }

  async createAssessment(assessmentData: any): Promise<any> {
    // Mock implementation - return mock assessment
    return {
      id: "assessment-" + Date.now(),
      ...assessmentData,
      createdAt: new Date().toISOString(),
    };
  }

  // Invoice operations
  async createInvoice(invoiceData: InsertInvoice): Promise<Invoice> {
    const [invoice] = await db.insert(invoices).values(invoiceData).returning();
    return invoice;
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id));
    return invoice;
  }

  async getInvoicesByClient(clientId: string): Promise<Invoice[]> {
    return await db
      .select()
      .from(invoices)
      .where(eq(invoices.clientId, clientId))
      .orderBy(desc(invoices.createdAt));
  }

  async getOverdueInvoices(): Promise<Invoice[]> {
    const today = new Date();
    return await db
      .select()
      .from(invoices)
      .where(
        and(
          eq(invoices.status, "sent"),
          lte(invoices.dueDate, today)
        )
      )
      .orderBy(desc(invoices.dueDate));
  }

  async updateInvoice(id: string, updates: Partial<Invoice>): Promise<Invoice | undefined> {
    const [invoice] = await db
      .update(invoices)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return invoice;
  }

  // Shift operations
  async getShifts(filters: { date?: string; district?: string; caregiverId?: string }): Promise<Shift[]> {
    let query = db.select().from(shifts);
    const conditions = [];

    if (filters.date) {
      const startDate = new Date(filters.date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      
      conditions.push(
        and(
          gte(shifts.shiftDate, startDate),
          lte(shifts.shiftDate, endDate)
        )
      );
    }

    if (filters.caregiverId) {
      conditions.push(eq(shifts.caregiverId, filters.caregiverId));
    }

    if (filters.district) {
      // Join with users table to filter by district
      query = db
        .select()
        .from(shifts)
        .leftJoin(users, eq(shifts.caregiverId, users.id))
        .where(eq(users.district, filters.district)) as any;
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await (query as any).orderBy(desc(shifts.shiftDate));
  }

  async createShift(shiftData: InsertShift): Promise<Shift> {
    const [shift] = await db.insert(shifts).values(shiftData).returning();
    return shift;
  }

  async updateShift(id: string, updates: Partial<Shift>): Promise<Shift | undefined> {
    const [shift] = await db
      .update(shifts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(shifts.id, id))
      .returning();
    return shift;
  }

  // Daily shift report operations
  async getDailyShiftReport(params: { date: string; district?: string; generatedBy: string }): Promise<any> {
    const reportDate = new Date(params.date);
    const startDate = new Date(reportDate);
    const endDate = new Date(reportDate);
    endDate.setDate(endDate.getDate() + 1);

    // Get shifts for the specified date
    let shiftsQuery = db
      .select({
        shift: shifts,
        caregiver: users,
        client: clients,
      })
      .from(shifts)
      .leftJoin(users, eq(shifts.caregiverId, users.id))
      .leftJoin(clients, eq(shifts.clientId, clients.id))
      .where(
        and(
          gte(shifts.shiftDate, startDate),
          lte(shifts.shiftDate, endDate)
        )
      );

    if (params.district && params.district !== 'all') {
      shiftsQuery = shiftsQuery.where(eq(users.district, params.district)) as any;
    }

    const shiftsData = await shiftsQuery.orderBy(shifts.startTime);

    // Calculate summary statistics
    const summary = {
      totalScheduled: shiftsData.length,
      completed: shiftsData.filter(s => s.shift.status === 'completed').length,
      missed: shiftsData.filter(s => s.shift.status === 'missed').length,
      cancelled: shiftsData.filter(s => s.shift.status === 'cancelled').length,
      inProgress: shiftsData.filter(s => s.shift.status === 'started').length,
      totalHours: shiftsData.reduce((sum, s) => {
        if (s.shift.actualStartTime && s.shift.actualEndTime) {
          const hours = (new Date(s.shift.actualEndTime).getTime() - new Date(s.shift.actualStartTime).getTime()) / (1000 * 60 * 60);
          return sum + hours;
        } else if (s.shift.totalHours) {
          return sum + parseFloat(s.shift.totalHours.toString());
        }
        return sum;
      }, 0),
      averageDuration: 0,
    };

    summary.averageDuration = summary.totalScheduled > 0 ? summary.totalHours / summary.totalScheduled : 0;

    // Format shifts for the frontend
    const shifts = shiftsData.map(item => ({
      id: item.shift.id,
      caregiverName: `${item.caregiver?.firstName || ''} ${item.caregiver?.lastName || ''}`.trim() || 'Unknown Caregiver',
      clientName: item.client ? `${item.client.userId}` : 'Unknown Client', // Using userId as name placeholder
      shiftType: item.shift.shiftType,
      startTime: item.shift.startTime.toISOString(),
      endTime: item.shift.endTime.toISOString(),
      status: item.shift.status,
      location: item.shift.location || '',
      actualHours: item.shift.actualStartTime && item.shift.actualEndTime 
        ? Math.round(((new Date(item.shift.actualEndTime).getTime() - new Date(item.shift.actualStartTime).getTime()) / (1000 * 60 * 60)) * 100) / 100
        : undefined,
      notes: item.shift.notes || '',
    }));

    return {
      reportDate: params.date,
      district: params.district || 'All Districts',
      summary,
      shifts,
      generatedAt: new Date().toISOString(),
      generatedBy: params.generatedBy,
    };
  }

  async generateDailyShiftReport(params: { date: string; district?: string; generatedBy: string }): Promise<any> {
    // For now, this is the same as getDailyShiftReport
    // In the future, this could save the report to the dailyShiftReports table
    const reportData = await this.getDailyShiftReport(params);
    
    // Optionally save the report summary
    try {
      await db.insert(dailyShiftReports).values({
        reportDate: new Date(params.date),
        districtId: params.district || null,
        totalScheduledShifts: reportData.summary.totalScheduled,
        completedShifts: reportData.summary.completed,
        missedShifts: reportData.summary.missed,
        cancelledShifts: reportData.summary.cancelled,
        totalCaregivers: new Set(reportData.shifts.map((s: any) => s.caregiverName)).size,
        totalClients: new Set(reportData.shifts.map((s: any) => s.clientName)).size,
        totalHours: reportData.summary.totalHours.toString(),
        averageShiftDuration: reportData.summary.averageDuration.toString(),
        reportData: reportData,
        generatedBy: params.generatedBy,
      });
    } catch (error) {
      console.error("Error saving shift report:", error);
      // Continue even if saving fails
    }

    return reportData;
  }
  // District management operations
  async updateDistrict(id: string, updates: Partial<District>): Promise<District | null> {
    const [updatedDistrict] = await db
      .update(districts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(districts.id, id))
      .returning();
    return updatedDistrict || null;
  }

  async deactivateDistrict(id: string): Promise<boolean> {
    const [updatedDistrict] = await db
      .update(districts)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(districts.id, id))
      .returning();
    return !!updatedDistrict;
  }

  // Advanced Role Permission operations
  async getDistrictPermissions(): Promise<DistrictAccessPermission[]> {
    return await db
      .select({
        id: districtAccessPermissions.id,
        districtId: districtAccessPermissions.districtId,
        userId: districtAccessPermissions.userId,
        role: districtAccessPermissions.role,
        permissions: districtAccessPermissions.permissions,
        accessLevel: districtAccessPermissions.accessLevel,
        canCreateReferrals: districtAccessPermissions.canCreateReferrals,
        canAssignStaff: districtAccessPermissions.canAssignStaff,
        canViewReports: districtAccessPermissions.canViewReports,
        canManageUsers: districtAccessPermissions.canManageUsers,
        canAccessFinancials: districtAccessPermissions.canAccessFinancials,
        canModifySettings: districtAccessPermissions.canModifySettings,
        dataAccessScope: districtAccessPermissions.dataAccessScope,
        temporaryAccess: districtAccessPermissions.temporaryAccess,
        accessStartDate: districtAccessPermissions.accessStartDate,
        accessEndDate: districtAccessPermissions.accessEndDate,
        grantedBy: districtAccessPermissions.grantedBy,
        isActive: districtAccessPermissions.isActive,
        lastAccessedAt: districtAccessPermissions.lastAccessedAt,
        createdAt: districtAccessPermissions.createdAt,
        updatedAt: districtAccessPermissions.updatedAt,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
        },
        district: {
          id: districts.id,
          name: districts.name,
          code: districts.code,
        }
      })
      .from(districtAccessPermissions)
      .leftJoin(users, eq(districtAccessPermissions.userId, users.id))
      .leftJoin(districts, eq(districtAccessPermissions.districtId, districts.id))
      .where(eq(districtAccessPermissions.isActive, true))
      .orderBy(desc(districtAccessPermissions.createdAt));
  }

  async createDistrictPermission(permission: InsertDistrictAccessPermission): Promise<DistrictAccessPermission> {
    const [newPermission] = await db
      .insert(districtAccessPermissions)
      .values(permission)
      .returning();
    return newPermission;
  }

  async getDistrictPermissionById(id: string): Promise<DistrictAccessPermission | null> {
    const [permission] = await db
      .select()
      .from(districtAccessPermissions)
      .where(eq(districtAccessPermissions.id, id));
    return permission || null;
  }

  async updateDistrictPermission(id: string, updates: Partial<DistrictAccessPermission>): Promise<DistrictAccessPermission | null> {
    const [updatedPermission] = await db
      .update(districtAccessPermissions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(districtAccessPermissions.id, id))
      .returning();
    return updatedPermission || null;
  }

  async revokeDistrictPermission(id: string): Promise<boolean> {
    const [revokedPermission] = await db
      .update(districtAccessPermissions)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(districtAccessPermissions.id, id))
      .returning();
    return !!revokedPermission;
  }

  async validateDistrictPermission(userId: string, districtId: string, operation: string, method: string): Promise<boolean> {
    // Get user's permissions for this district
    const [permission] = await db
      .select()
      .from(districtAccessPermissions)
      .where(and(
        eq(districtAccessPermissions.userId, userId),
        eq(districtAccessPermissions.districtId, districtId),
        eq(districtAccessPermissions.isActive, true)
      ));

    if (!permission) {
      return false;
    }

    // Check if temporary access has expired
    if (permission.temporaryAccess && permission.accessEndDate) {
      if (new Date() > permission.accessEndDate) {
        return false;
      }
    }

    // Basic access level checks
    if (permission.accessLevel === 'owner') {
      return true; // Owner can do anything
    }

    if (method === 'GET' && permission.accessLevel === 'read') {
      return true; // Read access for GET requests
    }

    if (['POST', 'PUT', 'PATCH'].includes(method) && ['write', 'admin'].includes(permission.accessLevel)) {
      return true; // Write access for modification requests
    }

    if (method === 'DELETE' && permission.accessLevel === 'admin') {
      return true; // Admin access for delete requests
    }

    // Operation-specific permission checks
    if (operation.includes('referral') && permission.canCreateReferrals) {
      return true;
    }

    if (operation.includes('staff') && permission.canAssignStaff) {
      return true;
    }

    if (operation.includes('report') && permission.canViewReports) {
      return true;
    }

    if (operation.includes('user') && permission.canManageUsers) {
      return true;
    }

    if (operation.includes('financial') && permission.canAccessFinancials) {
      return true;
    }

    if (operation.includes('setting') && permission.canModifySettings) {
      return true;
    }

    return false;
  }

  async updateLastAccessed(userId: string, districtId: string): Promise<void> {
    await db
      .update(districtAccessPermissions)
      .set({ lastAccessedAt: new Date() })
      .where(and(
        eq(districtAccessPermissions.userId, userId),
        eq(districtAccessPermissions.districtId, districtId)
      ));
  }

  // Audit log operations
  async logDistrictAction(districtId: string, userId: string, action: string, details: any): Promise<void> {
    await db
      .insert(districtAuditLogs)
      .values({
        districtId,
        userId,
        action,
        entityType: details.entityType || 'unknown',
        entityId: details.entityId,
        oldValues: details.oldValues,
        newValues: details.newValues,
        ipAddress: details.ipAddress,
        userAgent: details.userAgent,
        complianceFlags: details.complianceFlags || [],
        riskLevel: details.riskLevel || 'low',
      });
  }

  async getDistrictAuditLogs(districtId: string, options?: { page?: number; limit?: number }): Promise<DistrictAuditLog[]> {
    const { page = 1, limit = 50 } = options || {};
    const offset = (page - 1) * limit;

    return await db
      .select({
        id: districtAuditLogs.id,
        districtId: districtAuditLogs.districtId,
        userId: districtAuditLogs.userId,
        action: districtAuditLogs.action,
        entityType: districtAuditLogs.entityType,
        entityId: districtAuditLogs.entityId,
        oldValues: districtAuditLogs.oldValues,
        newValues: districtAuditLogs.newValues,
        ipAddress: districtAuditLogs.ipAddress,
        userAgent: districtAuditLogs.userAgent,
        complianceFlags: districtAuditLogs.complianceFlags,
        riskLevel: districtAuditLogs.riskLevel,
        timestamp: districtAuditLogs.timestamp,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
        }
      })
      .from(districtAuditLogs)
      .leftJoin(users, eq(districtAuditLogs.userId, users.id))
      .where(eq(districtAuditLogs.districtId, districtId))
      .orderBy(desc(districtAuditLogs.timestamp))
      .limit(limit)
      .offset(offset);
  }
}

export const storage = new DatabaseStorage();
