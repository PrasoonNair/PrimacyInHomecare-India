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
  type User,
  type UpsertUser,
  type Client,
  type Referral,
  type CarePlan,
  type Visit,
  type Alert,
  type Invoice,
  type InsertClient,
  type InsertReferral,
  type InsertCarePlan,
  type InsertVisit,
  type InsertAlert,
  type InsertInvoice,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, count, gte, lte, like, isNull } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser, userId?: string): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;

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
    const [user] = await db.select().from(users).where(eq(users.id, id));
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
}

export const storage = new DatabaseStorage();
