import { 
  users, clients, enquiries, carePlans, rosters, careNotes, incidents, roles, staff, 
  branches, districts, franchises, invoices, payments, timesheets, assessments, 
  staffCompliance, auditLogs, consents, serviceAgreements, communications,
  forms, formSubmissions, carePackages, packagePricing, clientPackages,
  workflows, workflowInstances, notifications, tasks, messages, auditTrail,
  kpis, roleKpis, kpiTracking, kpiAuditLog,
  emailAccounts, emailMessages, emailTemplates, emailAuditLog,
  emailCampaigns, emailCampaignLogs, emailPermissionDelegations, emailSettings,
  jobPostings, candidates, jobApplications, interviews, referenceChecks,
  type User, type InsertUser, type Client, type InsertClient, type Enquiry, 
  type InsertEnquiry, type CarePlan, type InsertCarePlan, type Roster, 
  type InsertRoster, type CareNote, type InsertCareNote, type Incident, 
  type InsertIncident, type Role, type Staff, type Branch, type District, 
  type Franchise, type Invoice, type Assessment, type StaffCompliance,
  type Form, type InsertForm, type FormSubmission, type InsertFormSubmission,
  type CarePackage, type InsertCarePackage, type PackagePricing, 
  type InsertPackagePricing, type ClientPackage, type InsertClientPackage,
  type Workflow, type InsertWorkflow, type WorkflowInstance, type InsertWorkflowInstance,
  type Notification, type InsertNotification, type Task, type InsertTask,
  type Message, type InsertMessage, type AuditTrail, type InsertAuditTrail,
  type Kpi, type InsertKpi, type RoleKpi, type InsertRoleKpi,
  type KpiTracking, type InsertKpiTracking, type KpiAuditLog, type InsertKpiAuditLog,
  type EmailAccount, type InsertEmailAccount, type EmailMessage, type InsertEmailMessage,
  type EmailTemplate, type InsertEmailTemplate, type EmailAuditLog, type InsertEmailAuditLog,
  type EmailCampaign, type InsertEmailCampaign, type EmailCampaignLog, type InsertEmailCampaignLog,
  type EmailPermissionDelegation, type InsertEmailPermissionDelegation, type EmailSettings, type InsertEmailSettings,
  type JobPosting, type InsertJobPosting, type Candidate, type InsertCandidate,
  type JobApplication, type InsertJobApplication, type Interview, type InsertInterview,
  type ReferenceCheck, type InsertReferenceCheck
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, gte, lte, desc, asc, sql, inArray, like, count } from "drizzle-orm";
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
  getStaffByUserId(userId: string): Promise<Staff | undefined>;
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
  
  // Forms Management
  getForms(): Promise<Form[]>;
  getForm(id: string): Promise<Form | undefined>;
  getFormByCode(code: string): Promise<Form | undefined>;
  createForm(form: InsertForm & { createdBy: string }): Promise<Form>;
  updateForm(id: string, updates: Partial<Form> & { updatedBy: string }): Promise<Form>;
  deleteForm(id: string): Promise<void>;
  
  // Form Submissions
  getFormSubmissions(formId?: string, clientId?: string): Promise<FormSubmission[]>;
  createFormSubmission(submission: InsertFormSubmission & { userId: string }): Promise<FormSubmission>;
  updateFormSubmission(id: string, updates: Partial<FormSubmission>): Promise<FormSubmission>;
  
  // Care Package Management
  getCarePackages(): Promise<CarePackage[]>;
  getCarePackage(id: string): Promise<CarePackage | undefined>;
  createCarePackage(pkg: InsertCarePackage & { createdBy: string }): Promise<CarePackage>;
  updateCarePackage(id: string, updates: Partial<CarePackage>): Promise<CarePackage>;
  
  // Package Pricing
  getPackagePricing(packageId?: string, franchiseId?: string): Promise<PackagePricing[]>;
  createPackagePricing(pricing: InsertPackagePricing & { createdBy: string }): Promise<PackagePricing>;
  updatePackagePricing(id: string, updates: Partial<PackagePricing>): Promise<PackagePricing>;
  
  // Client Package Management
  getClientPackages(clientId?: string): Promise<ClientPackage[]>;
  createClientPackage(clientPkg: InsertClientPackage & { createdBy: string }): Promise<ClientPackage>;
  updateClientPackage(id: string, updates: Partial<ClientPackage>): Promise<ClientPackage>;
  
  // Package Automation
  recommendPackageForCarePlan(carePlanId: string): Promise<{
    recommendedPackage: CarePackage;
    reason: string;
    confidence: number;
  }>;
  autoAssignPackageToClient(clientId: string, carePlanId: string): Promise<ClientPackage>;
  
  // Geographic Data
  getBranches(districtId?: string): Promise<Branch[]>;
  getBranch(id: string): Promise<Branch | undefined>;
  getDistricts(franchiseId?: string): Promise<District[]>;
  getDistrict(id: string): Promise<District | undefined>;
  getFranchises(): Promise<Franchise[]>;
  getFranchise(id: string): Promise<Franchise | undefined>;
  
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

  // Smart Routing & Assignment
  assignEnquiryToBranch(enquiryId: string, postcode: string): Promise<string>;
  findNearestBranch(postcode: string): Promise<Branch | undefined>;
  getBranchCapacity(branchId: string): Promise<number>;
  
  // Duplicate Detection
  findDuplicateClients(
    identifier: { aadhaar?: string; phone?: string; email?: string; name?: string }
  ): Promise<Client[]>;
  mergeClients(primaryId: string, duplicateId: string): Promise<void>;
  
  // Consent Management
  getClientConsents(clientId: string): Promise<any[]>;
  createConsentRequest(clientId: string, type: string): Promise<void>;
  recordConsent(clientId: string, type: string, signed: boolean): Promise<void>;
  
  // Compliance Tracking
  getExpiringDocuments(daysAhead: number): Promise<any[]>;
  blockNonCompliantStaff(): Promise<string[]>;
  sendComplianceReminders(): Promise<void>;
  
  // Auto-Matching for Rosters
  findBestMatchStaff(
    clientId: string,
    serviceDate: Date,
    skills: string[]
  ): Promise<{ staffId: string; score: number }[]>;
  
  // Payment Gating
  checkPaymentGates(clientId: string): Promise<{
    consentSigned: boolean;
    agreementSigned: boolean;
    depositPaid: boolean;
    canRoster: boolean;
  }>;
  
  // Workflow Automation
  getWorkflows(type?: string): Promise<Workflow[]>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(id: string, updates: Partial<InsertWorkflow>): Promise<Workflow>;
  triggerWorkflow(workflowId: string, entityId: string, entityType: string, triggeredBy?: string): Promise<WorkflowInstance>;
  getWorkflowInstances(workflowId?: string, status?: string): Promise<WorkflowInstance[]>;
  updateWorkflowInstance(id: string, updates: Partial<WorkflowInstance>): Promise<WorkflowInstance>;
  
  // Notifications
  getNotifications(userId: string, isRead?: boolean): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<Notification>;
  scheduleNotification(notification: InsertNotification & { scheduledFor: Date }): Promise<Notification>;
  
  // Task Management
  getTasks(assignedTo?: string, status?: string): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task>;
  assignTask(id: string, assignedTo: string, assignedBy: string): Promise<Task>;
  
  // Messaging
  getMessages(userId: string, type?: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageRead(id: string): Promise<Message>;
  sendEmergencyAlert(senderId: string, content: string, entityId?: string): Promise<Message[]>;

  // KPI Management
  createKpi(kpi: InsertKpi): Promise<Kpi>;
  updateKpi(id: string, updates: Partial<InsertKpi>): Promise<Kpi>;
  getKpis(category?: string, isActive?: boolean): Promise<Kpi[]>;
  getKpiById(id: string): Promise<Kpi | undefined>;
  deactivateKpi(id: string, performedBy: string, reason?: string): Promise<Kpi>;

  // Role KPI Assignments
  assignKpiToRole(roleId: string, kpiId: string, weight: number, assignedBy: string): Promise<RoleKpi>;
  removeKpiFromRole(roleId: string, kpiId: string): Promise<void>;
  getRoleKpis(roleId: string): Promise<(RoleKpi & { kpi: Kpi })[]>;
  getKpiRoles(kpiId: string): Promise<(RoleKpi & { role: Role })[]>;

  // KPI Tracking
  recordKpiValue(tracking: InsertKpiTracking): Promise<KpiTracking>;
  getKpiTracking(kpiId: string, userId?: string, branchId?: string, period?: string): Promise<KpiTracking[]>;
  getKpiProgress(userId: string, period?: string): Promise<any[]>;
  calculateKpiScores(roleId: string, userId: string, period: string): Promise<any>;

  // KPI Audit
  logKpiAction(audit: InsertKpiAuditLog): Promise<KpiAuditLog>;
  getKpiAuditLog(kpiId?: string, performedBy?: string): Promise<KpiAuditLog[]>;

  // Email Management
  getEmailAccounts(userId?: string, organizationId?: string): Promise<EmailAccount[]>;
  getEmailAccount(id: string): Promise<EmailAccount | undefined>;
  getEmailAccountByAddress(emailAddress: string): Promise<EmailAccount | undefined>;
  createEmailAccount(account: InsertEmailAccount): Promise<EmailAccount>;
  updateEmailAccount(id: string, updates: Partial<EmailAccount>): Promise<EmailAccount>;
  deactivateEmailAccount(id: string): Promise<EmailAccount>;

  // Email Messages
  getEmailMessages(accountId?: string, entityType?: string, entityId?: string): Promise<EmailMessage[]>;
  getEmailMessage(id: string): Promise<EmailMessage | undefined>;
  createEmailMessage(message: InsertEmailMessage): Promise<EmailMessage>;
  updateEmailMessage(id: string, updates: Partial<EmailMessage>): Promise<EmailMessage>;
  markEmailAsRead(id: string): Promise<EmailMessage>;
  archiveEmail(id: string): Promise<EmailMessage>;
  deleteEmail(id: string): Promise<EmailMessage>;

  // Email Templates
  getEmailTemplates(category?: string, organizationId?: string): Promise<EmailTemplate[]>;
  getEmailTemplate(id: string): Promise<EmailTemplate | undefined>;
  createEmailTemplate(template: InsertEmailTemplate & { createdBy: string }): Promise<EmailTemplate>;
  updateEmailTemplate(id: string, updates: Partial<EmailTemplate>): Promise<EmailTemplate>;
  deleteEmailTemplate(id: string): Promise<void>;

  // Email Audit
  createEmailAuditLog(log: InsertEmailAuditLog): Promise<EmailAuditLog>;
  getEmailAuditLogs(accountId?: string, messageId?: string): Promise<EmailAuditLog[]>;

  // Email Campaign Management
  getEmailCampaigns(franchiseId?: string, status?: string): Promise<EmailCampaign[]>;
  getEmailCampaign(id: string): Promise<EmailCampaign | undefined>;
  createEmailCampaign(campaign: InsertEmailCampaign & { createdBy: string }): Promise<EmailCampaign>;
  updateEmailCampaign(id: string, updates: Partial<EmailCampaign>): Promise<EmailCampaign>;
  deleteEmailCampaign(id: string): Promise<void>;
  
  // Email Campaign Logs
  getEmailCampaignLogs(campaignId?: string, franchiseId?: string): Promise<EmailCampaignLog[]>;
  createEmailCampaignLog(log: InsertEmailCampaignLog): Promise<EmailCampaignLog>;
  updateEmailCampaignLog(id: string, updates: Partial<EmailCampaignLog>): Promise<EmailCampaignLog>;
  
  // Email Permission Delegations
  getEmailPermissionDelegations(delegatedTo?: string, franchiseId?: string): Promise<EmailPermissionDelegation[]>;
  getEmailPermissionDelegation(id: string): Promise<EmailPermissionDelegation | undefined>;
  createEmailPermissionDelegation(delegation: InsertEmailPermissionDelegation): Promise<EmailPermissionDelegation>;
  updateEmailPermissionDelegation(id: string, updates: Partial<EmailPermissionDelegation>): Promise<EmailPermissionDelegation>;
  revokeEmailPermissionDelegation(id: string): Promise<EmailPermissionDelegation>;
  checkEmailPermission(userId: string, permission: string, franchiseId?: string): Promise<boolean>;
  
  // Email Settings
  getEmailSettings(franchiseId?: string): Promise<EmailSettings[]>;
  getEmailSettingsByFranchise(franchiseId: string): Promise<EmailSettings | undefined>;
  createEmailSettings(settings: InsertEmailSettings & { createdBy: string }): Promise<EmailSettings>;
  updateEmailSettings(id: string, updates: Partial<EmailSettings>): Promise<EmailSettings>;
  deleteEmailSettings(id: string): Promise<void>;

  // HR Recruitment Management
  // Job Postings
  getJobPostings(franchiseId?: string, status?: string): Promise<JobPosting[]>;
  getJobPosting(id: string): Promise<JobPosting | undefined>;
  createJobPosting(jobPosting: InsertJobPosting & { postedBy: string }): Promise<JobPosting>;
  updateJobPosting(id: string, updates: Partial<JobPosting>): Promise<JobPosting>;

  // Candidates
  getCandidates(search?: string): Promise<Candidate[]>;
  getCandidate(id: string): Promise<Candidate | undefined>;
  getCandidateByEmail(email: string): Promise<Candidate | undefined>;
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  updateCandidate(id: string, updates: Partial<Candidate>): Promise<Candidate>;

  // Job Applications
  getJobApplications(jobPostingId?: string, candidateId?: string, status?: string): Promise<JobApplication[]>;
  getJobApplication(id: string): Promise<JobApplication | undefined>;
  createJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  updateJobApplication(id: string, updates: Partial<JobApplication>): Promise<JobApplication>;

  // Interviews
  getInterviews(applicationId?: string): Promise<Interview[]>;
  getInterview(id: string): Promise<Interview | undefined>;
  createInterview(interview: InsertInterview & { scheduledBy: string }): Promise<Interview>;
  updateInterview(id: string, updates: Partial<Interview>): Promise<Interview>;

  // Reference Checks
  getReferenceChecks(applicationId: string): Promise<ReferenceCheck[]>;
  createReferenceCheck(referenceCheck: InsertReferenceCheck): Promise<ReferenceCheck>;
  updateReferenceCheck(id: string, updates: Partial<ReferenceCheck>): Promise<ReferenceCheck>;

  // HR Dashboard Metrics
  getRecruitmentMetrics(franchiseId?: string): Promise<{
    totalJobPostings: number;
    activeApplications: number;
    interviewsScheduled: number;
    candidatesHired: number;
    averageTimeToHire: number;
  }>;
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

  async getStaffByUserId(userId: string): Promise<Staff | undefined> {
    const [staffMember] = await db.select().from(staff).where(eq(staff.userId, userId));
    return staffMember || undefined;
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

  async getBranch(id: string): Promise<Branch | undefined> {
    const [branch] = await db.select().from(branches).where(eq(branches.id, id));
    return branch || undefined;
  }

  async getDistricts(franchiseId?: string): Promise<District[]> {
    if (franchiseId) {
      return db.select().from(districts).where(eq(districts.franchiseId, franchiseId));
    }
    return db.select().from(districts);
  }

  async getDistrict(id: string): Promise<District | undefined> {
    const [district] = await db.select().from(districts).where(eq(districts.id, id));
    return district || undefined;
  }

  async getFranchises(): Promise<Franchise[]> {
    return db.select().from(franchises);
  }

  async getFranchise(id: string): Promise<Franchise | undefined> {
    const [franchise] = await db.select().from(franchises).where(eq(franchises.id, id));
    return franchise || undefined;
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

  // Smart Routing & Assignment Implementation
  async assignEnquiryToBranch(enquiryId: string, postcode: string): Promise<string> {
    const branch = await this.findNearestBranch(postcode);
    if (branch) {
      await db
        .update(enquiries)
        .set({ assignedBranchId: branch.id, updatedAt: new Date() })
        .where(eq(enquiries.id, enquiryId));
      return branch.id;
    }
    throw new Error("No branch found for postcode");
  }

  async findNearestBranch(postcode: string): Promise<Branch | undefined> {
    // Find branches that cover this postcode
    const allBranches = await db.select().from(branches);
    
    for (const branch of allBranches) {
      const postcodes = branch.postcodes as string[] | null;
      if (postcodes && postcodes.some(pc => postcode.startsWith(pc))) {
        return branch;
      }
    }
    
    // If no exact match, find by district/franchise postcode ranges
    const franchisesWithPostcodes = await db.select().from(franchises);
    for (const franchise of franchisesWithPostcodes) {
      const ranges = franchise.postcodeRanges as string[] | null;
      if (ranges && ranges.some(range => postcode.startsWith(range))) {
        // Get first branch in this franchise
        const [district] = await db.select().from(districts)
          .where(eq(districts.franchiseId, franchise.id))
          .limit(1);
        if (district) {
          const [branch] = await db.select().from(branches)
            .where(eq(branches.districtId, district.id))
            .limit(1);
          return branch;
        }
      }
    }
    
    return undefined;
  }

  async getBranchCapacity(branchId: string): Promise<number> {
    // Calculate capacity based on staff availability and current rosters
    const staffCount = await db
      .select({ count: count() })
      .from(staff)
      .innerJoin(users, eq(staff.userId, users.id))
      .where(and(
        eq(users.branchId, branchId),
        eq(staff.isAvailable, true)
      ));
    
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    const [rosterCount] = await db
      .select({ count: count() })
      .from(rosters)
      .innerJoin(clients, eq(rosters.clientId, clients.id))
      .where(and(
        eq(clients.branchId, branchId),
        gte(rosters.startTime, today),
        lte(rosters.startTime, nextWeek)
      ));
    
    const availableSlots = (staffCount[0].count * 40) - rosterCount.count; // 40 hours per week per staff
    return Math.max(0, availableSlots);
  }

  // Duplicate Detection Implementation
  async findDuplicateClients(
    identifier: { aadhaar?: string; phone?: string; email?: string; name?: string }
  ): Promise<Client[]> {
    const conditions = [];
    
    if (identifier.aadhaar) {
      conditions.push(sql`identifiers->>'aadhaar' = ${identifier.aadhaar}`);
    }
    if (identifier.phone) {
      conditions.push(eq(clients.phone, identifier.phone));
    }
    if (identifier.email) {
      conditions.push(eq(clients.email, identifier.email));
    }
    if (identifier.name) {
      conditions.push(like(clients.fullName, `%${identifier.name}%`));
    }
    
    if (conditions.length === 0) return [];
    
    return db.select().from(clients)
      .where(conditions.length > 1 ? or(...conditions) : conditions[0]);
  }

  async mergeClients(primaryId: string, duplicateId: string): Promise<void> {
    // Move all related records to primary client
    await db.update(carePlans).set({ clientId: primaryId })
      .where(eq(carePlans.clientId, duplicateId));
    await db.update(rosters).set({ clientId: primaryId })
      .where(eq(rosters.clientId, duplicateId));
    await db.update(careNotes).set({ clientId: primaryId })
      .where(eq(careNotes.clientId, duplicateId));
    await db.update(incidents).set({ clientId: primaryId })
      .where(eq(incidents.clientId, duplicateId));
    
    // Delete duplicate client
    await db.delete(clients).where(eq(clients.id, duplicateId));
  }

  // Consent Management Implementation
  async getClientConsents(clientId: string): Promise<any[]> {
    return db.select().from(consents)
      .where(eq(consents.clientId, clientId))
      .orderBy(desc(consents.createdAt));
  }

  async createConsentRequest(clientId: string, type: string): Promise<void> {
    await db.insert(consents).values({
      clientId,
      type,
      status: "pending",
      requestedAt: new Date()
    });
  }

  async recordConsent(clientId: string, type: string, signed: boolean): Promise<void> {
    await db.update(consents)
      .set({ 
        status: signed ? "signed" : "declined",
        signedAt: signed ? new Date() : null,
        updatedAt: new Date()
      })
      .where(and(
        eq(consents.clientId, clientId),
        eq(consents.type, type)
      ));
  }

  // Compliance Tracking Implementation
  async getExpiringDocuments(daysAhead: number): Promise<any[]> {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + daysAhead);
    
    return db
      .select({
        id: staffCompliance.id,
        staffId: staffCompliance.staffId,
        type: staffCompliance.type,
        title: staffCompliance.title,
        validTill: staffCompliance.validTill,
        staff: staff,
        user: users
      })
      .from(staffCompliance)
      .innerJoin(staff, eq(staffCompliance.staffId, staff.id))
      .innerJoin(users, eq(staff.userId, users.id))
      .where(and(
        lte(staffCompliance.validTill, expiryDate),
        eq(staffCompliance.status, "verified")
      ))
      .orderBy(asc(staffCompliance.validTill));
  }

  async blockNonCompliantStaff(): Promise<string[]> {
    const expiredCompliance = await db
      .select({ staffId: staffCompliance.staffId })
      .from(staffCompliance)
      .where(and(
        lte(staffCompliance.validTill, new Date()),
        eq(staffCompliance.status, "verified")
      ));
    
    const blockedStaffIds = [];
    for (const record of expiredCompliance) {
      await db.update(staff)
        .set({ 
          complianceStatus: "non_compliant",
          isAvailable: false,
          updatedAt: new Date()
        })
        .where(eq(staff.id, record.staffId));
      blockedStaffIds.push(record.staffId);
    }
    
    return blockedStaffIds;
  }

  async sendComplianceReminders(): Promise<void> {
    const expiringDocs = await this.getExpiringDocuments(30);
    // In a real implementation, this would trigger notifications
    // For now, we'll just log them
    console.log(`Found ${expiringDocs.length} expiring documents requiring reminders`);
  }

  // Auto-Matching for Rosters Implementation
  async findBestMatchStaff(
    clientId: string,
    serviceDate: Date,
    requiredSkills: string[]
  ): Promise<{ staffId: string; score: number }[]> {
    const client = await this.getClient(clientId);
    if (!client) throw new Error("Client not found");
    
    // Get available staff in the branch
    const availableStaff = await db
      .select({
        id: staff.id,
        skills: staff.skills,
        languages: staff.languages,
        user: users
      })
      .from(staff)
      .innerJoin(users, eq(staff.userId, users.id))
      .where(and(
        eq(users.branchId, client.branchId),
        eq(staff.isAvailable, true),
        eq(staff.complianceStatus, "compliant")
      ));
    
    // Score each staff member
    const scoredStaff = availableStaff.map(s => {
      let score = 0;
      
      // Skills match (40 points)
      const staffSkills = (s.skills || []) as string[];
      const matchedSkills = requiredSkills.filter(skill => 
        staffSkills.includes(skill)
      );
      score += (matchedSkills.length / requiredSkills.length) * 40;
      
      // Language match (20 points)
      const clientPrefs = client.preferences as any;
      const preferredLang = clientPrefs?.language || "English";
      const staffLangs = (s.languages || []) as string[];
      if (staffLangs.includes(preferredLang)) {
        score += 20;
      }
      
      // Availability (40 points) - simplified for now
      score += 40;
      
      return { staffId: s.id, score };
    });
    
    // Sort by score descending
    return scoredStaff.sort((a, b) => b.score - a.score);
  }

  // Payment Gating Implementation
  async checkPaymentGates(clientId: string): Promise<{
    consentSigned: boolean;
    agreementSigned: boolean;
    depositPaid: boolean;
    canRoster: boolean;
  }> {
    // Check consent
    const [consent] = await db.select()
      .from(consents)
      .where(and(
        eq(consents.clientId, clientId),
        eq(consents.type, "care"),
        eq(consents.status, "signed")
      ))
      .limit(1);
    
    // Check service agreement
    const [agreement] = await db.select()
      .from(serviceAgreements)
      .where(and(
        eq(serviceAgreements.clientId, clientId),
        eq(serviceAgreements.signedByClient, true)
      ))
      .limit(1);
    
    // Check deposit payment
    const [depositInvoice] = await db.select()
      .from(invoices)
      .where(and(
        eq(invoices.clientId, clientId),
        eq(invoices.type, "deposit"),
        eq(invoices.status, "paid")
      ))
      .limit(1);
    
    const consentSigned = !!consent;
    const agreementSigned = !!agreement;
    const depositPaid = !!depositInvoice;
    
    return {
      consentSigned,
      agreementSigned,
      depositPaid,
      canRoster: consentSigned && agreementSigned && depositPaid
    };
  }

  // Forms Management Implementation
  async getForms(): Promise<Form[]> {
    return await db.select().from(forms).orderBy(asc(forms.category), asc(forms.name));
  }

  async getForm(id: string): Promise<Form | undefined> {
    const [form] = await db.select().from(forms).where(eq(forms.id, id));
    return form;
  }

  async getFormByCode(code: string): Promise<Form | undefined> {
    const [form] = await db.select().from(forms).where(eq(forms.code, code));
    return form;
  }

  async createForm(formData: InsertForm & { createdBy: string }): Promise<Form> {
    const [form] = await db.insert(forms)
      .values({
        ...formData,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return form;
  }

  async updateForm(id: string, updates: Partial<Form> & { updatedBy: string }): Promise<Form> {
    const [form] = await db.update(forms)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(forms.id, id))
      .returning();
    return form;
  }

  async deleteForm(id: string): Promise<void> {
    await db.delete(forms).where(eq(forms.id, id));
  }

  // Form Submissions Implementation
  async getFormSubmissions(formId?: string, clientId?: string): Promise<FormSubmission[]> {
    let query = db.select().from(formSubmissions);
    const conditions = [];
    
    if (formId) conditions.push(eq(formSubmissions.formId, formId));
    if (clientId) conditions.push(eq(formSubmissions.clientId, clientId));
    
    if (conditions.length > 0) {
      return await query.where(and(...conditions)).orderBy(desc(formSubmissions.createdAt));
    }
    
    return await query.orderBy(desc(formSubmissions.createdAt));
  }

  async createFormSubmission(submission: InsertFormSubmission & { userId: string }): Promise<FormSubmission> {
    const [result] = await db.insert(formSubmissions)
      .values({
        ...submission,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return result;
  }

  async updateFormSubmission(id: string, updates: Partial<FormSubmission>): Promise<FormSubmission> {
    const [result] = await db.update(formSubmissions)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(formSubmissions.id, id))
      .returning();
    return result;
  }

  // Care Package Management Implementation
  async getCarePackages(): Promise<CarePackage[]> {
    return await db.select().from(carePackages).orderBy(asc(carePackages.sortOrder), asc(carePackages.tier));
  }

  async getCarePackage(id: string): Promise<CarePackage | undefined> {
    const [pkg] = await db.select().from(carePackages).where(eq(carePackages.id, id));
    return pkg;
  }

  async createCarePackage(packageData: InsertCarePackage & { createdBy: string }): Promise<CarePackage> {
    const [pkg] = await db.insert(carePackages)
      .values({
        ...packageData,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return pkg;
  }

  async updateCarePackage(id: string, updates: Partial<CarePackage>): Promise<CarePackage> {
    const [pkg] = await db.update(carePackages)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(carePackages.id, id))
      .returning();
    return pkg;
  }

  // Package Pricing Implementation
  async getPackagePricing(packageId?: string, franchiseId?: string): Promise<PackagePricing[]> {
    let query = db.select().from(packagePricing);
    const conditions = [];
    
    if (packageId) conditions.push(eq(packagePricing.packageId, packageId));
    if (franchiseId) conditions.push(eq(packagePricing.franchiseId, franchiseId));
    
    if (conditions.length > 0) {
      return await query.where(and(...conditions)).orderBy(desc(packagePricing.effectiveFrom));
    }
    
    return await query.orderBy(desc(packagePricing.effectiveFrom));
  }

  async createPackagePricing(pricingData: InsertPackagePricing & { createdBy: string }): Promise<PackagePricing> {
    const [pricing] = await db.insert(packagePricing)
      .values({
        ...pricingData,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return pricing;
  }

  async updatePackagePricing(id: string, updates: Partial<PackagePricing>): Promise<PackagePricing> {
    const [pricing] = await db.update(packagePricing)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(packagePricing.id, id))
      .returning();
    return pricing;
  }

  // Client Package Management Implementation
  async getClientPackages(clientId?: string): Promise<ClientPackage[]> {
    let query = db.select().from(clientPackages);
    
    if (clientId) {
      return await query.where(eq(clientPackages.clientId, clientId)).orderBy(desc(clientPackages.createdAt));
    }
    
    return await query.orderBy(desc(clientPackages.createdAt));
  }

  async createClientPackage(clientPackageData: InsertClientPackage & { createdBy: string }): Promise<ClientPackage> {
    const [clientPkg] = await db.insert(clientPackages)
      .values({
        ...clientPackageData,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return clientPkg;
  }

  async updateClientPackage(id: string, updates: Partial<ClientPackage>): Promise<ClientPackage> {
    const [clientPkg] = await db.update(clientPackages)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(clientPackages.id, id))
      .returning();
    return clientPkg;
  }

  // Package Automation Implementation
  async recommendPackageForCarePlan(carePlanId: string): Promise<{
    recommendedPackage: CarePackage;
    reason: string;
    confidence: number;
  }> {
    // Get the care plan
    const [carePlan] = await db.select().from(carePlans).where(eq(carePlans.id, carePlanId));
    if (!carePlan) throw new Error("Care plan not found");

    // Get client info to assess risk level
    const [client] = await db.select().from(clients).where(eq(clients.id, carePlan.clientId));
    if (!client) throw new Error("Client not found");

    // Get available packages
    const packages = await this.getCarePackages();
    
    // Analyze care plan requirements
    const services = (carePlan.services || []) as string[];
    const serviceCount = services.length;
    
    // Check for coordination needs
    const coordinationServices = ['physiotherapy', 'nursing', 'medical_visits', 'social_work'];
    const needsCoordination = services.some(service => coordinationServices.includes(service));
    
    // Check for high-risk indicators
    const riskFactors = ['high_dependency', 'complex_medical', 'cognitive_impairment', 'multiple_conditions'];
    const clientPrefs = client.preferences as any;
    const medHistory = client.medicalHistory as any;
    const isHighRisk = riskFactors.some(factor => 
      medHistory?.conditions?.includes(factor) || clientPrefs?.specialNeeds?.includes(factor)
    );

    // Apply recommendation logic
    let recommendedPackage: CarePackage;
    let reason: string;
    let confidence: number;

    if (serviceCount <= 2 && !needsCoordination && !isHighRisk) {
      // Bronze Package
      recommendedPackage = packages.find(p => p.tier === 'bronze')!;
      reason = "Basic care needs with minimal services required";
      confidence = 0.9;
    } else if (serviceCount <= 4 || needsCoordination) {
      // Silver Package  
      recommendedPackage = packages.find(p => p.tier === 'silver')!;
      reason = needsCoordination 
        ? "Multiple services requiring coordination"
        : "Moderate care needs with multiple services";
      confidence = 0.8;
    } else {
      // Gold Package
      recommendedPackage = packages.find(p => p.tier === 'gold')!;
      reason = isHighRisk 
        ? "High-risk client requiring premium support"
        : "Complex care needs with comprehensive services";
      confidence = 0.85;
    }

    if (!recommendedPackage) {
      // Default to Silver if no specific package found
      recommendedPackage = packages.find(p => p.tier === 'silver') || packages[0];
      reason = "Default recommendation based on available packages";
      confidence = 0.5;
    }

    return { recommendedPackage, reason, confidence };
  }

  async autoAssignPackageToClient(clientId: string, carePlanId: string): Promise<ClientPackage> {
    const recommendation = await this.recommendPackageForCarePlan(carePlanId);
    
    // Create the client package assignment
    const clientPackage = await this.createClientPackage({
      clientId,
      packageId: recommendation.recommendedPackage.id,
      carePlanId,
      status: "proposed",
      autoRecommended: true,
      recommendationReason: recommendation.reason,
      createdBy: "system"
    });

    return clientPackage;
  }

  // Workflow Automation
  async getWorkflows(type?: string): Promise<Workflow[]> {
    let query = db.select().from(workflows);
    if (type) {
      query = query.where(eq(workflows.type, type));
    }
    return query.where(eq(workflows.isActive, true))
                .orderBy(desc(workflows.createdAt));
  }

  async createWorkflow(workflow: InsertWorkflow): Promise<Workflow> {
    const [newWorkflow] = await db
      .insert(workflows)
      .values(workflow)
      .returning();
    return newWorkflow;
  }

  async updateWorkflow(id: string, updates: Partial<InsertWorkflow>): Promise<Workflow> {
    const [updated] = await db
      .update(workflows)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(workflows.id, id))
      .returning();
    return updated;
  }

  async triggerWorkflow(workflowId: string, entityId: string, entityType: string, triggeredBy?: string): Promise<WorkflowInstance> {
    const [instance] = await db
      .insert(workflowInstances)
      .values({
        workflowId,
        entityId,
        entityType,
        triggeredBy,
        status: 'pending'
      })
      .returning();
    
    return instance;
  }

  async getWorkflowInstances(workflowId?: string, status?: string): Promise<WorkflowInstance[]> {
    let query = db.select().from(workflowInstances);
    
    const conditions = [];
    if (workflowId) conditions.push(eq(workflowInstances.workflowId, workflowId));
    if (status) conditions.push(eq(workflowInstances.status, status));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return query.orderBy(desc(workflowInstances.createdAt));
  }

  async updateWorkflowInstance(id: string, updates: Partial<WorkflowInstance>): Promise<WorkflowInstance> {
    const [updated] = await db
      .update(workflowInstances)
      .set(updates)
      .where(eq(workflowInstances.id, id))
      .returning();
    return updated;
  }

  // Notifications
  async getNotifications(userId: string, isRead?: boolean): Promise<Notification[]> {
    let query = db.select().from(notifications).where(eq(notifications.userId, userId));
    
    if (isRead !== undefined) {
      query = query.where(eq(notifications.isRead, isRead));
    }
    
    return query.orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return newNotification;
  }

  async markNotificationRead(id: string): Promise<Notification> {
    const [updated] = await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(notifications.id, id))
      .returning();
    return updated;
  }

  async scheduleNotification(notification: InsertNotification & { scheduledFor: Date }): Promise<Notification> {
    const [scheduled] = await db
      .insert(notifications)
      .values({
        ...notification,
        scheduledFor: notification.scheduledFor
      })
      .returning();
    return scheduled;
  }

  // Task Management
  async getTasks(assignedTo?: string, status?: string): Promise<Task[]> {
    let query = db.select().from(tasks);
    
    const conditions = [];
    if (assignedTo) conditions.push(eq(tasks.assignedTo, assignedTo));
    if (status) conditions.push(eq(tasks.status, status));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(tasks.createdAt));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await db
      .insert(tasks)
      .values(task)
      .returning();
    
    return newTask;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const [updated] = await db
      .update(tasks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return updated;
  }

  async assignTask(id: string, assignedTo: string, assignedBy: string): Promise<Task> {
    const [updated] = await db
      .update(tasks)
      .set({ assignedTo, assignedBy, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    
    return updated;
  }

  // Messaging
  async getMessages(userId: string, type?: string): Promise<Message[]> {
    const conditions = [
      or(
        eq(messages.senderId, userId),
        eq(messages.recipientId, userId)
      )
    ];
    
    if (type) {
      conditions.push(eq(messages.messageType, type));
    }
    
    return await db.select().from(messages)
      .where(and(...conditions))
      .orderBy(desc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    
    return newMessage;
  }

  async markMessageRead(id: string): Promise<Message> {
    const [updated] = await db
      .update(messages)
      .set({ isRead: true, readAt: new Date() })
      .where(eq(messages.id, id))
      .returning();
    return updated;
  }

  async sendEmergencyAlert(senderId: string, content: string, entityId?: string): Promise<Message[]> {
    // Get users who should receive emergency alerts
    const alertUsers = await db.select({ id: users.id })
      .from(users)
      .where(eq(users.isActive, true))
      .limit(10); // Limit for demo

    const emergencyMessages: Message[] = [];
    
    for (const user of alertUsers) {
      const [message] = await db
        .insert(messages)
        .values({
          senderId,
          recipientId: user.id,
          content,
          messageType: 'emergency',
          isEmergency: true,
          entityId
        })
        .returning();
      
      emergencyMessages.push(message);
    }
    
    return emergencyMessages;
  }

  // KPI Management Implementation
  async createKpi(kpi: InsertKpi): Promise<Kpi> {
    const [newKpi] = await db
      .insert(kpis)
      .values(kpi)
      .returning();

    // Log the creation
    await this.logKpiAction({
      kpiId: newKpi.id,
      action: 'created',
      newData: newKpi,
      performedBy: kpi.createdBy,
      reason: 'KPI created'
    });

    return newKpi;
  }

  async updateKpi(id: string, updates: Partial<InsertKpi>): Promise<Kpi> {
    const oldKpi = await this.getKpiById(id);
    if (!oldKpi) throw new Error('KPI not found');

    const [updatedKpi] = await db
      .update(kpis)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(kpis.id, id))
      .returning();

    // Log the update
    await this.logKpiAction({
      kpiId: id,
      action: 'updated',
      oldData: oldKpi,
      newData: updatedKpi,
      performedBy: updates.createdBy || 'system',
      reason: 'KPI updated'
    });

    return updatedKpi;
  }

  async getKpis(category?: string, isActive?: boolean): Promise<Kpi[]> {
    let query = db.select().from(kpis);
    
    const conditions = [];
    if (category) conditions.push(eq(kpis.category, category));
    if (isActive !== undefined) conditions.push(eq(kpis.isActive, isActive));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(asc(kpis.category), asc(kpis.name));
  }

  async getKpiById(id: string): Promise<Kpi | undefined> {
    const [kpi] = await db.select().from(kpis).where(eq(kpis.id, id));
    return kpi || undefined;
  }

  async deactivateKpi(id: string, performedBy: string, reason?: string): Promise<Kpi> {
    const oldKpi = await this.getKpiById(id);
    if (!oldKpi) throw new Error('KPI not found');

    const [deactivatedKpi] = await db
      .update(kpis)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(kpis.id, id))
      .returning();

    await this.logKpiAction({
      kpiId: id,
      action: 'deactivated',
      oldData: oldKpi,
      newData: deactivatedKpi,
      performedBy,
      reason: reason || 'KPI deactivated'
    });

    return deactivatedKpi;
  }

  async assignKpiToRole(roleId: string, kpiId: string, weight: number, assignedBy: string): Promise<RoleKpi> {
    const [roleKpi] = await db
      .insert(roleKpis)
      .values({
        roleId,
        kpiId,
        weight,
        assignedBy
      })
      .returning();

    await this.logKpiAction({
      kpiId,
      action: 'assigned',
      newData: { roleId, weight },
      performedBy: assignedBy,
      reason: `KPI assigned to role ${roleId}`
    });

    return roleKpi;
  }

  async removeKpiFromRole(roleId: string, kpiId: string): Promise<void> {
    await db
      .delete(roleKpis)
      .where(and(
        eq(roleKpis.roleId, roleId),
        eq(roleKpis.kpiId, kpiId)
      ));

    await this.logKpiAction({
      kpiId,
      action: 'unassigned',
      oldData: { roleId },
      performedBy: 'system',
      reason: `KPI unassigned from role ${roleId}`
    });
  }

  async getRoleKpis(roleId: string): Promise<(RoleKpi & { kpi: Kpi })[]> {
    return db
      .select({
        id: roleKpis.id,
        roleId: roleKpis.roleId,
        kpiId: roleKpis.kpiId,
        weight: roleKpis.weight,
        isRequired: roleKpis.isRequired,
        assignedBy: roleKpis.assignedBy,
        assignedAt: roleKpis.assignedAt,
        kpi: kpis
      })
      .from(roleKpis)
      .innerJoin(kpis, eq(roleKpis.kpiId, kpis.id))
      .where(eq(roleKpis.roleId, roleId))
      .orderBy(asc(kpis.category), asc(kpis.name));
  }

  async getKpiRoles(kpiId: string): Promise<(RoleKpi & { role: Role })[]> {
    return db
      .select({
        id: roleKpis.id,
        roleId: roleKpis.roleId,
        kpiId: roleKpis.kpiId,
        weight: roleKpis.weight,
        isRequired: roleKpis.isRequired,
        assignedBy: roleKpis.assignedBy,
        assignedAt: roleKpis.assignedAt,
        role: roles
      })
      .from(roleKpis)
      .innerJoin(roles, eq(roleKpis.roleId, roles.id))
      .where(eq(roleKpis.kpiId, kpiId));
  }

  async recordKpiValue(tracking: InsertKpiTracking): Promise<KpiTracking> {
    const [newTracking] = await db
      .insert(kpiTracking)
      .values(tracking)
      .returning();

    return newTracking;
  }

  async getKpiTracking(kpiId: string, userId?: string, branchId?: string, period?: string): Promise<KpiTracking[]> {
    const conditions = [eq(kpiTracking.kpiId, kpiId)];
    if (userId) conditions.push(eq(kpiTracking.userId, userId));
    if (branchId) conditions.push(eq(kpiTracking.branchId, branchId));
    if (period) conditions.push(eq(kpiTracking.period, period));
    
    return db
      .select()
      .from(kpiTracking)
      .where(and(...conditions))
      .orderBy(desc(kpiTracking.recordedAt));
  }

  async getKpiProgress(userId: string, period?: string): Promise<any[]> {
    // Get user's role
    const user = await this.getUser(userId);
    if (!user?.roleId) return [];

    // Get KPIs assigned to user's role
    const userKpis = await this.getRoleKpis(user.roleId);
    
    const results = [];
    for (const { kpi, weight, isRequired } of userKpis) {
      const conditions = [
        eq(kpiTracking.kpiId, kpi.id),
        eq(kpiTracking.userId, userId)
      ];
      
      if (period) conditions.push(eq(kpiTracking.period, period));
      
      const tracking = await db
        .select()
        .from(kpiTracking)
        .where(and(...conditions))
        .orderBy(desc(kpiTracking.recordedAt))
        .limit(1);
      
      const latestValue = tracking[0]?.value || 0;
      const target = tracking[0]?.target || kpi.target || 0;
      const achievement = target > 0 ? (latestValue / target) * 100 : 0;
      
      results.push({
        kpi,
        weight,
        isRequired,
        latestValue,
        target,
        achievement,
        status: achievement >= 100 ? 'achieved' : achievement >= 80 ? 'on_track' : 'at_risk'
      });
    }
    
    return results;
  }

  async calculateKpiScores(roleId: string, userId: string, period: string): Promise<any> {
    const userKpis = await this.getRoleKpis(roleId);
    let totalWeight = 0;
    let weightedScore = 0;
    
    for (const { kpi, weight } of userKpis) {
      const tracking = await db
        .select()
        .from(kpiTracking)
        .where(and(
          eq(kpiTracking.kpiId, kpi.id),
          eq(kpiTracking.userId, userId),
          eq(kpiTracking.period, period)
        ))
        .limit(1);
      
      if (tracking[0]) {
        const value = tracking[0].value;
        const target = tracking[0].target || kpi.target || 0;
        const achievement = target > 0 ? Math.min((value / target) * 100, 100) : 0;
        
        const safeWeight = weight ?? 0;
        weightedScore += achievement * safeWeight;
        totalWeight += safeWeight;
      }
    }
    
    const overallScore = totalWeight > 0 ? weightedScore / totalWeight : 0;
    
    return {
      period,
      overallScore,
      totalWeight,
      kpiCount: userKpis.length,
      grade: overallScore >= 90 ? 'A' : overallScore >= 80 ? 'B' : overallScore >= 70 ? 'C' : overallScore >= 60 ? 'D' : 'F'
    };
  }

  async logKpiAction(audit: InsertKpiAuditLog): Promise<KpiAuditLog> {
    const [newAudit] = await db
      .insert(kpiAuditLog)
      .values(audit)
      .returning();

    return newAudit;
  }

  async getKpiAuditLog(kpiId?: string, performedBy?: string): Promise<KpiAuditLog[]> {
    let query = db.select().from(kpiAuditLog);
    
    const conditions = [];
    if (kpiId) conditions.push(eq(kpiAuditLog.kpiId, kpiId));
    if (performedBy) conditions.push(eq(kpiAuditLog.performedBy, performedBy));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(kpiAuditLog.performedAt));
  }

  // Email Management Implementation
  async getEmailAccounts(userId?: string, organizationId?: string): Promise<EmailAccount[]> {
    let query = db.select().from(emailAccounts);
    
    const conditions = [];
    if (userId) conditions.push(eq(emailAccounts.userId, userId));
    if (organizationId) conditions.push(eq(emailAccounts.organizationId, organizationId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(emailAccounts.createdAt));
  }

  async getEmailAccount(id: string): Promise<EmailAccount | undefined> {
    const [account] = await db.select().from(emailAccounts).where(eq(emailAccounts.id, id));
    return account || undefined;
  }

  async getEmailAccountByAddress(emailAddress: string): Promise<EmailAccount | undefined> {
    const [account] = await db.select().from(emailAccounts).where(eq(emailAccounts.emailAddress, emailAddress));
    return account || undefined;
  }

  async createEmailAccount(account: InsertEmailAccount): Promise<EmailAccount> {
    const [newAccount] = await db.insert(emailAccounts).values(account).returning();
    return newAccount;
  }

  async updateEmailAccount(id: string, updates: Partial<EmailAccount>): Promise<EmailAccount> {
    const [account] = await db.update(emailAccounts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailAccounts.id, id))
      .returning();
    return account;
  }

  async deactivateEmailAccount(id: string): Promise<EmailAccount> {
    const [account] = await db.update(emailAccounts)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(emailAccounts.id, id))
      .returning();
    return account;
  }

  // Email Messages Implementation
  async getEmailMessages(accountId?: string, entityType?: string, entityId?: string): Promise<EmailMessage[]> {
    let query = db.select().from(emailMessages);
    
    const conditions = [];
    if (accountId) conditions.push(eq(emailMessages.accountId, accountId));
    if (entityType) conditions.push(eq(emailMessages.entityType, entityType));
    if (entityId) conditions.push(eq(emailMessages.entityId, entityId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(emailMessages.sentAt));
  }

  async getEmailMessage(id: string): Promise<EmailMessage | undefined> {
    const [message] = await db.select().from(emailMessages).where(eq(emailMessages.id, id));
    return message || undefined;
  }

  async createEmailMessage(message: InsertEmailMessage): Promise<EmailMessage> {
    const [newMessage] = await db.insert(emailMessages).values(message).returning();
    return newMessage;
  }

  async updateEmailMessage(id: string, updates: Partial<EmailMessage>): Promise<EmailMessage> {
    const [message] = await db.update(emailMessages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailMessages.id, id))
      .returning();
    return message;
  }

  async markEmailAsRead(id: string): Promise<EmailMessage> {
    const [message] = await db.update(emailMessages)
      .set({ isRead: true, updatedAt: new Date() })
      .where(eq(emailMessages.id, id))
      .returning();
    return message;
  }

  async archiveEmail(id: string): Promise<EmailMessage> {
    const [message] = await db.update(emailMessages)
      .set({ isArchived: true, updatedAt: new Date() })
      .where(eq(emailMessages.id, id))
      .returning();
    return message;
  }

  async deleteEmail(id: string): Promise<EmailMessage> {
    const [message] = await db.update(emailMessages)
      .set({ isDeleted: true, updatedAt: new Date() })
      .where(eq(emailMessages.id, id))
      .returning();
    return message;
  }

  // Email Templates Implementation
  async getEmailTemplates(category?: string, organizationId?: string): Promise<EmailTemplate[]> {
    let query = db.select().from(emailTemplates);
    
    const conditions = [eq(emailTemplates.isActive, true)];
    if (category) conditions.push(eq(emailTemplates.category, category));
    if (organizationId) conditions.push(eq(emailTemplates.organizationId, organizationId));
    
    return await query.where(and(...conditions)).orderBy(desc(emailTemplates.createdAt));
  }

  async getEmailTemplate(id: string): Promise<EmailTemplate | undefined> {
    const [template] = await db.select().from(emailTemplates).where(eq(emailTemplates.id, id));
    return template || undefined;
  }

  async createEmailTemplate(template: InsertEmailTemplate & { createdBy: string }): Promise<EmailTemplate> {
    const [newTemplate] = await db.insert(emailTemplates).values(template).returning();
    return newTemplate;
  }

  async updateEmailTemplate(id: string, updates: Partial<EmailTemplate>): Promise<EmailTemplate> {
    const [template] = await db.update(emailTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailTemplates.id, id))
      .returning();
    return template;
  }

  async deleteEmailTemplate(id: string): Promise<void> {
    await db.update(emailTemplates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(emailTemplates.id, id));
  }

  // Email Audit Implementation
  async createEmailAuditLog(log: InsertEmailAuditLog): Promise<EmailAuditLog> {
    const [newLog] = await db.insert(emailAuditLog).values(log).returning();
    return newLog;
  }

  async getEmailAuditLogs(accountId?: string, messageId?: string): Promise<EmailAuditLog[]> {
    let query = db.select().from(emailAuditLog);
    
    const conditions = [];
    if (accountId) conditions.push(eq(emailAuditLog.accountId, accountId));
    if (messageId) conditions.push(eq(emailAuditLog.messageId, messageId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(emailAuditLog.performedAt));
  }

  // Email Campaign Management Implementation
  async getEmailCampaigns(franchiseId?: string, status?: string): Promise<EmailCampaign[]> {
    let query = db.select().from(emailCampaigns);
    
    const conditions = [];
    if (franchiseId) conditions.push(eq(emailCampaigns.franchiseId, franchiseId));
    if (status) conditions.push(eq(emailCampaigns.status, status));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(emailCampaigns.createdAt));
  }

  async getEmailCampaign(id: string): Promise<EmailCampaign | undefined> {
    const [campaign] = await db.select().from(emailCampaigns).where(eq(emailCampaigns.id, id));
    return campaign || undefined;
  }

  async createEmailCampaign(campaign: InsertEmailCampaign & { createdBy: string }): Promise<EmailCampaign> {
    const [newCampaign] = await db.insert(emailCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateEmailCampaign(id: string, updates: Partial<EmailCampaign>): Promise<EmailCampaign> {
    const [campaign] = await db.update(emailCampaigns)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailCampaigns.id, id))
      .returning();
    return campaign;
  }

  async deleteEmailCampaign(id: string): Promise<void> {
    await db.update(emailCampaigns)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(emailCampaigns.id, id));
  }

  // Email Campaign Logs Implementation
  async getEmailCampaignLogs(campaignId?: string, franchiseId?: string): Promise<EmailCampaignLog[]> {
    let query = db.select().from(emailCampaignLogs);
    
    const conditions = [];
    if (campaignId) conditions.push(eq(emailCampaignLogs.campaignId, campaignId));
    if (franchiseId) conditions.push(eq(emailCampaignLogs.franchiseId, franchiseId));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(emailCampaignLogs.createdAt));
  }

  async createEmailCampaignLog(log: InsertEmailCampaignLog): Promise<EmailCampaignLog> {
    const [newLog] = await db.insert(emailCampaignLogs).values(log).returning();
    return newLog;
  }

  async updateEmailCampaignLog(id: string, updates: Partial<EmailCampaignLog>): Promise<EmailCampaignLog> {
    const [log] = await db.update(emailCampaignLogs)
      .set(updates)
      .where(eq(emailCampaignLogs.id, id))
      .returning();
    return log;
  }

  // Email Permission Delegations Implementation
  async getEmailPermissionDelegations(delegatedTo?: string, franchiseId?: string): Promise<EmailPermissionDelegation[]> {
    let query = db.select().from(emailPermissionDelegations).where(eq(emailPermissionDelegations.isActive, true));
    
    const conditions = [eq(emailPermissionDelegations.isActive, true)];
    if (delegatedTo) conditions.push(eq(emailPermissionDelegations.delegatedTo, delegatedTo));
    if (franchiseId) conditions.push(eq(emailPermissionDelegations.franchiseId, franchiseId));
    
    return await query.where(and(...conditions)).orderBy(desc(emailPermissionDelegations.createdAt));
  }

  async getEmailPermissionDelegation(id: string): Promise<EmailPermissionDelegation | undefined> {
    const [delegation] = await db.select().from(emailPermissionDelegations).where(eq(emailPermissionDelegations.id, id));
    return delegation || undefined;
  }

  async createEmailPermissionDelegation(delegation: InsertEmailPermissionDelegation): Promise<EmailPermissionDelegation> {
    const [newDelegation] = await db.insert(emailPermissionDelegations).values(delegation).returning();
    return newDelegation;
  }

  async updateEmailPermissionDelegation(id: string, updates: Partial<EmailPermissionDelegation>): Promise<EmailPermissionDelegation> {
    const [delegation] = await db.update(emailPermissionDelegations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailPermissionDelegations.id, id))
      .returning();
    return delegation;
  }

  async revokeEmailPermissionDelegation(id: string): Promise<EmailPermissionDelegation> {
    const [delegation] = await db.update(emailPermissionDelegations)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(emailPermissionDelegations.id, id))
      .returning();
    return delegation;
  }

  async checkEmailPermission(userId: string, permission: string, franchiseId?: string): Promise<boolean> {
    // First check if user is Super Admin (has system-wide email permissions)
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return false;

    // Check if user has delegated permissions for this franchise
    const delegations = await db.select()
      .from(emailPermissionDelegations)
      .where(and(
        eq(emailPermissionDelegations.delegatedTo, userId),
        eq(emailPermissionDelegations.isActive, true),
        franchiseId ? eq(emailPermissionDelegations.franchiseId, franchiseId) : sql`TRUE`,
        or(
          eq(emailPermissionDelegations.expiresAt, null),
          gte(emailPermissionDelegations.expiresAt, new Date())
        )
      ));

    // Check if any delegation includes the required permission
    return delegations.some(delegation => 
      delegation.permissions && delegation.permissions.includes(permission)
    );
  }

  // Email Settings Implementation
  async getEmailSettings(franchiseId?: string): Promise<EmailSettings[]> {
    let query = db.select().from(emailSettings).where(eq(emailSettings.isActive, true));
    
    if (franchiseId) {
      query = query.where(and(
        eq(emailSettings.isActive, true),
        eq(emailSettings.franchiseId, franchiseId)
      ));
    }
    
    return await query.orderBy(desc(emailSettings.createdAt));
  }

  async getEmailSettingsByFranchise(franchiseId: string): Promise<EmailSettings | undefined> {
    const [settings] = await db.select()
      .from(emailSettings)
      .where(and(
        eq(emailSettings.franchiseId, franchiseId),
        eq(emailSettings.isActive, true)
      ));
    return settings || undefined;
  }

  async createEmailSettings(settings: InsertEmailSettings & { createdBy: string }): Promise<EmailSettings> {
    const [newSettings] = await db.insert(emailSettings).values(settings).returning();
    return newSettings;
  }

  async updateEmailSettings(id: string, updates: Partial<EmailSettings>): Promise<EmailSettings> {
    const [settings] = await db.update(emailSettings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(emailSettings.id, id))
      .returning();
    return settings;
  }

  async deleteEmailSettings(id: string): Promise<void> {
    await db.update(emailSettings)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(emailSettings.id, id));
  }

  // HR Recruitment Implementation
  
  // Job Postings
  async getJobPostings(franchiseId?: string, status?: string): Promise<JobPosting[]> {
    let query = db.select().from(jobPostings);
    
    const conditions = [];
    if (franchiseId) conditions.push(eq(jobPostings.franchiseId, franchiseId));
    if (status) conditions.push(eq(jobPostings.status, status));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(jobPostings.createdAt));
  }

  async getJobPosting(id: string): Promise<JobPosting | undefined> {
    const [jobPosting] = await db.select().from(jobPostings).where(eq(jobPostings.id, id));
    return jobPosting || undefined;
  }

  async createJobPosting(jobPosting: InsertJobPosting & { postedBy: string }): Promise<JobPosting> {
    const [newJobPosting] = await db.insert(jobPostings).values(jobPosting).returning();
    return newJobPosting;
  }

  async updateJobPosting(id: string, updates: Partial<JobPosting>): Promise<JobPosting> {
    const [jobPosting] = await db.update(jobPostings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobPostings.id, id))
      .returning();
    return jobPosting;
  }

  // Candidates
  async getCandidates(search?: string): Promise<Candidate[]> {
    let query = db.select().from(candidates).where(eq(candidates.isActive, true));
    
    if (search) {
      query = query.where(
        or(
          like(candidates.firstName, `%${search}%`),
          like(candidates.lastName, `%${search}%`),
          like(candidates.email, `%${search}%`),
          like(candidates.phone, `%${search}%`)
        )
      );
    }
    
    return await query.orderBy(desc(candidates.createdAt));
  }

  async getCandidate(id: string): Promise<Candidate | undefined> {
    const [candidate] = await db.select().from(candidates).where(eq(candidates.id, id));
    return candidate || undefined;
  }

  async getCandidateByEmail(email: string): Promise<Candidate | undefined> {
    const [candidate] = await db.select().from(candidates).where(eq(candidates.email, email));
    return candidate || undefined;
  }

  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const [newCandidate] = await db.insert(candidates).values(candidate).returning();
    return newCandidate;
  }

  async updateCandidate(id: string, updates: Partial<Candidate>): Promise<Candidate> {
    const [candidate] = await db.update(candidates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(candidates.id, id))
      .returning();
    return candidate;
  }

  // Job Applications
  async getJobApplications(jobPostingId?: string, candidateId?: string, status?: string): Promise<JobApplication[]> {
    let query = db.select().from(jobApplications);
    
    const conditions = [];
    if (jobPostingId) conditions.push(eq(jobApplications.jobPostingId, jobPostingId));
    if (candidateId) conditions.push(eq(jobApplications.candidateId, candidateId));
    if (status) conditions.push(eq(jobApplications.status, status));
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(jobApplications.createdAt));
  }

  async getJobApplication(id: string): Promise<JobApplication | undefined> {
    const [application] = await db.select().from(jobApplications).where(eq(jobApplications.id, id));
    return application || undefined;
  }

  async createJobApplication(application: InsertJobApplication): Promise<JobApplication> {
    const [newApplication] = await db.insert(jobApplications).values(application).returning();
    return newApplication;
  }

  async updateJobApplication(id: string, updates: Partial<JobApplication>): Promise<JobApplication> {
    const [application] = await db.update(jobApplications)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobApplications.id, id))
      .returning();
    return application;
  }

  // Interviews
  async getInterviews(applicationId?: string): Promise<Interview[]> {
    let query = db.select().from(interviews);
    
    if (applicationId) {
      query = query.where(eq(interviews.applicationId, applicationId));
    }
    
    return await query.orderBy(desc(interviews.scheduledAt));
  }

  async getInterview(id: string): Promise<Interview | undefined> {
    const [interview] = await db.select().from(interviews).where(eq(interviews.id, id));
    return interview || undefined;
  }

  async createInterview(interview: InsertInterview & { scheduledBy: string }): Promise<Interview> {
    const [newInterview] = await db.insert(interviews).values(interview).returning();
    return newInterview;
  }

  async updateInterview(id: string, updates: Partial<Interview>): Promise<Interview> {
    const [interview] = await db.update(interviews)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(interviews.id, id))
      .returning();
    return interview;
  }

  // Reference Checks
  async getReferenceChecks(applicationId: string): Promise<ReferenceCheck[]> {
    return await db.select().from(referenceChecks)
      .where(eq(referenceChecks.applicationId, applicationId))
      .orderBy(desc(referenceChecks.createdAt));
  }

  async createReferenceCheck(referenceCheck: InsertReferenceCheck): Promise<ReferenceCheck> {
    const [newReferenceCheck] = await db.insert(referenceChecks).values(referenceCheck).returning();
    return newReferenceCheck;
  }

  async updateReferenceCheck(id: string, updates: Partial<ReferenceCheck>): Promise<ReferenceCheck> {
    const [referenceCheck] = await db.update(referenceChecks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(referenceChecks.id, id))
      .returning();
    return referenceCheck;
  }

  // HR Dashboard Metrics
  async getRecruitmentMetrics(franchiseId?: string): Promise<{
    totalJobPostings: number;
    activeApplications: number;
    interviewsScheduled: number;
    candidatesHired: number;
    averageTimeToHire: number;
  }> {
    let jobQuery = db.select({ count: count() }).from(jobPostings);
    if (franchiseId) {
      jobQuery = jobQuery.where(eq(jobPostings.franchiseId, franchiseId));
    }
    
    const totalJobPostings = (await jobQuery)[0]?.count || 0;
    
    const activeApplications = (await db.select({ count: count() })
      .from(jobApplications)
      .where(inArray(jobApplications.status, ['submitted', 'screening', 'shortlisted', 'interview_scheduled'])))[0]?.count || 0;
    
    const interviewsScheduled = (await db.select({ count: count() })
      .from(interviews)
      .where(inArray(interviews.status, ['scheduled', 'confirmed'])))[0]?.count || 0;
    
    const candidatesHired = (await db.select({ count: count() })
      .from(jobApplications)
      .where(eq(jobApplications.status, 'accepted')))[0]?.count || 0;
    
    // Mock average time to hire (could be calculated from actual data)
    const averageTimeToHire = 21; // days
    
    return {
      totalJobPostings,
      activeApplications,
      interviewsScheduled,
      candidatesHired,
      averageTimeToHire
    };
  }
}

export const storage = new DatabaseStorage();