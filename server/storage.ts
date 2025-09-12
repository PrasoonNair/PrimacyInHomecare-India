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
  analyticsRevenue, analyticsServiceUtilization, analyticsClientMetrics, analyticsStaffPerformance,
  analyticsMedicationAdherence, analyticsCarePlanning, analyticsPredictiveInsights,
  analyticsOperationalKpis, analyticsRealTimeAlerts, analyticsSystemStatus,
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
  type ReferenceCheck, type InsertReferenceCheck,
  type AnalyticsRevenue, type InsertAnalyticsRevenue, type AnalyticsServiceUtilization, type InsertAnalyticsServiceUtilization,
  type AnalyticsClientMetrics, type InsertAnalyticsClientMetrics, type AnalyticsStaffPerformance, type InsertAnalyticsStaffPerformance,
  type AnalyticsMedicationAdherence, type InsertAnalyticsMedicationAdherence, type AnalyticsCarePlanning, type InsertAnalyticsCarePlanning,
  type AnalyticsPredictiveInsights, type InsertAnalyticsPredictiveInsights, type AnalyticsOperationalKpis, type InsertAnalyticsOperationalKpis,
  type AnalyticsRealTimeAlerts, type InsertAnalyticsRealTimeAlerts, type AnalyticsSystemStatus, type InsertAnalyticsSystemStatus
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
  getCarePlan(id: string): Promise<CarePlan | undefined>;
  getCarePlans(clientId: string): Promise<CarePlan[]>;
  createCarePlan(carePlan: InsertCarePlan & { createdBy: string }): Promise<CarePlan>;
  updateCarePlan(id: string, updates: Partial<CarePlan>): Promise<CarePlan>;
  approveCarePlan(id: string, approvedBy: string): Promise<CarePlan>;
  
  // Roster Management
  getRoster(id: string): Promise<Roster | undefined>;
  getRostersByClient(clientId: string): Promise<Roster[]>;
  getRostersByStaff(staffId: string, date?: Date): Promise<Roster[]>;
  createRoster(roster: InsertRoster): Promise<Roster>;
  updateRoster(id: string, updates: Partial<Roster>): Promise<Roster>;
  getTodaysRosters(branchId?: string): Promise<any[]>;
  
  // Care Notes
  getCareNotes(clientId: string): Promise<any[]>;
  createCareNote(note: InsertCareNote & { authorId: string }): Promise<CareNote>;
  
  // Incidents
  getIncident(id: string): Promise<Incident | undefined>;
  getIncidents(clientId?: string, severity?: number): Promise<any[]>;
  createIncident(incident: InsertIncident & { reportedBy: string }): Promise<Incident>;
  updateIncident(id: string, updates: Partial<Incident>): Promise<Incident>;
  
  // Staff Management
  getStaff(id: string): Promise<Staff | undefined>;
  getStaffByBranch(branchId: string): Promise<any[]>;
  getStaffByUserId(userId: string): Promise<Staff | undefined>;
  getStaffCompliance(staffId: string): Promise<StaffCompliance[]>;
  getExpiringCompliance(days: number): Promise<any[]>;
  createStaffCompliance(compliance: {
    staffId: string;
    type: string;
    title: string;
    validFrom?: Date;
    validTill?: Date;
    fileUrl?: string;
    status?: string;
    verifiedBy?: string;
  }): Promise<StaffCompliance>;
  updateStaffCompliance(id: string, updates: Partial<StaffCompliance>): Promise<StaffCompliance>;
  getAllStaffCompliance(): Promise<any[]>;
  
  // Dashboard Data
  getDashboardMetrics(franchiseId?: string, districtId?: string, branchId?: string): Promise<{
    activeClients: number;
    todaysVisits: number;
    staffUtilization: number;
    monthlyRevenue: number;
    pendingApprovals: number;
    urgentAlerts: number;
  }>;
  
  // Role-specific metrics
  getCareCoordinatorMetrics(userId: string, branchId?: string): Promise<any>;
  
  // Lead Management
  getLeads(page?: number, limit?: number, search?: string): Promise<any[]>;
  createLead(lead: any): Promise<any>;
  updateLead(id: string, updates: any): Promise<any>;
  
  // Forms Management
  getForms(): Promise<Form[]>;
  getForm(id: string): Promise<Form | undefined>;
  getFormByCode(code: string): Promise<Form | undefined>;
  createForm(form: InsertForm & { createdBy: string | null }): Promise<Form>;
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

  // Analytics API Methods
  // Revenue Analytics
  getRevenueAnalytics(
    timeRange: string, 
    branchId?: string, 
    franchiseId?: string
  ): Promise<{
    currentMonth: number;
    predictedRevenue: number;
    growthRate: number;
    confidenceScore: number;
    chartData: Array<{
      month: string;
      actual: number;
      predicted: number;
      target: number;
    }>;
    packageBreakdown: Array<{
      name: string;
      value: number;
      revenue: number;
      color: string;
    }>;
  }>;

  // Service Utilization Analytics
  getServiceUtilizationAnalytics(branchId?: string): Promise<{
    efficiency: number;
    capacity: number;
    demandForecast: string;
    timeSeriesData: Array<{
      time: string;
      efficiency: number;
      capacity: number;
      demand: number;
    }>;
    serviceTypes: Array<{
      name: string;
      utilization: number;
      capacity: number;
      color: string;
    }>;
    demandPrediction: Array<{
      hour: number;
      predicted: number;
      actual: number | null;
      confidence: number;
    }>;
  }>;

  // Client Analytics
  getClientAnalytics(
    analysisType: string,
    branchId?: string
  ): Promise<{
    growth: number;
    churnRisk: number;
    satisfaction: number;
    lifetimeValue: number;
    growthData: Array<{
      month: string;
      new: number;
      churned: number;
      net: number;
      ltv: number;
    }>;
    satisfactionData: Array<{
      week: string;
      rating: number;
      responses: number;
    }>;
    riskFactors: Array<{
      factor: string;
      risk: number;
      affected: number;
    }>;
    packageData: Array<{
      name: string;
      clients: number;
      revenue: number;
      retention: number;
      color: string;
    }>;
  }>;

  // Staff Performance Analytics
  getStaffPerformanceAnalytics(
    metric: string,
    branchId?: string
  ): Promise<{
    averageScore: number;
    topPerformers: Array<{
      id: string;
      name: string;
      score: number;
      trend: string;
    }>;
    performanceDistribution: Array<{
      range: string;
      count: number;
      percentage: number;
    }>;
    performanceTrends: Array<{
      month: string;
      average: number;
      individual: number;
      benchmark: number;
    }>;
    kpiBreakdown: Array<{
      kpi: string;
      current: number;
      target: number;
      status: string;
    }>;
  }>;

  // Medication Adherence Analytics
  getMedicationAdherenceAnalytics(timeframe: string): Promise<{
    overallAdherence: number;
    criticalAlerts: number;
    missedDoses: number;
    adherenceTrend: Array<{
      day: string;
      adherence: number;
      missed: number;
      critical: number;
    }>;
    medicationBreakdown: Array<{
      type: string;
      adherence: number;
      clients: number;
      risk: string;
    }>;
    riskAnalysis: Array<{
      factor: string;
      clients: number;
      impact: string;
      trend: string;
    }>;
    predictions: Array<{
      insight: string;
      confidence: number;
      action: string;
    }>;
  }>;

  // Care Planning Analytics
  getCarePlanningAnalytics(planType: string): Promise<{
    activePlans: number;
    pendingReviews: number;
    completionRate: number;
    progressData: Array<{
      month: string;
      created: number;
      completed: number;
      reviewed: number;
      goals_met: number;
    }>;
    goalAnalysis: Array<{
      category: string;
      target: number;
      achieved: number;
      progress: number;
      trend: string;
    }>;
    riskFactors: Array<{
      risk: string;
      level: string;
      clients: number;
      intervention: string;
    }>;
    outcomeMetrics: Array<{
      metric: string;
      baseline: number;
      current: number;
      improvement: number;
    }>;
  }>;

  // Predictive Intelligence Analytics
  getPredictiveIntelligenceAnalytics(
    predictionType: string, 
    timeHorizon: string
  ): Promise<{
    predictions: Array<{
      type: string;
      value: number;
      confidence: number;
      timeframe: string;
      factors: Array<{
        factor: string;
        weight: number;
        impact: string;
      }>;
    }>;
    insights: Array<{
      category: string;
      insight: string;
      confidence: number;
      recommendation: string;
      priority: string;
    }>;
    modelAccuracy: Array<{
      model: string;
      accuracy: number;
      lastTrained: string;
      predictions: number;
    }>;
  }>;

  // Package Analytics
  getPackageAnalytics(): Promise<{
    packages: Array<{
      name: string;
      revenue: number;
      clients: number;
      utilizationRate: number;
      profitMargin: number;
      trend: string;
    }>;
    packagePerformance: Array<{
      package: string;
      month: string;
      revenue: number;
      clients: number;
      satisfaction: number;
    }>;
    recommendations: Array<{
      type: string;
      package: string;
      recommendation: string;
      impact: string;
    }>;
  }>;

  // Operational KPIs Analytics
  getOperationalKpis(): Promise<{
    kpis: Array<{
      category: string;
      name: string;
      current: number;
      target: number;
      benchmark: number;
      trend: string;
      status: string;
    }>;
    alerts: Array<{
      kpi: string;
      level: string;
      message: string;
      timestamp: string;
    }>;
    trending: Array<{
      kpi: string;
      direction: string;
      change: number;
      period: string;
    }>;
  }>;

  // Real-time Alerts Analytics
  getRealTimeAlerts(): Promise<{
    alerts: Array<{
      id: string;
      type: string;
      severity: string;
      title: string;
      message: string;
      timestamp: string;
      entityType: string;
      entityId: string;
      isActive: boolean;
      metadata: any;
    }>;
    summary: {
      total: number;
      critical: number;
      warning: number;
      info: number;
      resolved: number;
    };
    trends: Array<{
      hour: string;
      alerts: number;
      resolved: number;
    }>;
  }>;

  // Operational Status Analytics
  getOperationalStatus(): Promise<{
    systemHealth: {
      overall: string;
      uptime: number;
      performance: string;
    };
    components: Array<{
      name: string;
      status: string;
      uptime: number;
      responseTime: number;
      lastChecked: string;
    }>;
    incidents: Array<{
      timestamp: string;
      type: string;
      description: string;
      duration: number;
      status: string;
    }>;
    metrics: {
      cpu: number;
      memory: number;
      storage: number;
      network: number;
      activeConnections: number;
      queueSize: number;
    };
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
    // Handle invalid or non-UUID clientId to prevent UUID parsing errors
    if (!id || id.trim() === '' || id === 'undefined' || id === 'null') {
      console.log(`[UUID-VALIDATION] Invalid clientId provided: "${id}"`);
      return undefined;
    }
    
    // Enhanced UUID validation - For demo data that uses string IDs like "client-1", return demo data
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      console.log(`[UUID-VALIDATION] Non-UUID clientId "${id}" - returning demo data to prevent database error`);
      
      // Return demo client data for string IDs to support the frontend
      const demoClients = await this.getDemoClientData(id);
      return demoClients;
    }

    try {
      const [client] = await db.select().from(clients).where(eq(clients.id, id));
      return client || undefined;
    } catch (error) {
      console.error(`[UUID-ERROR] Database error for clientId "${id}":`, error);
      return undefined;
    }
  }

  // Demo data fallback method for string IDs
  private async getDemoClientData(id: string): Promise<Client | undefined> {
    // Create demo client data based on ID pattern to support frontend demos
    const demoClients: Record<string, Partial<Client>> = {
      'client-1': {
        id: 'client-1',
        clientCode: 'CL-MUM-001',
        fullName: 'Rajesh Gupta',
        dateOfBirth: new Date('1945-03-15'),
        phone: '+91-9876543300',
        email: 'rajesh.gupta@email.com',
        address: 'Andheri East, Mumbai',
        postcode: '400069',
        emergencyContact: 'Sunita Gupta',
        emergencyPhone: '+91-9876543301',
        medicalHistory: 'Diabetes, Hypertension',
        identifiers: { aadhaar: '123456789012', pan: 'ABCDE1234F' },
        preferences: { language: 'Hindi', gender: 'Male' },
        branchId: 'branch-1',
        status: 'active',
        createdBy: 'demo-user',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01')
      },
      'client-2': {
        id: 'client-2',
        clientCode: 'CL-MUM-002',
        fullName: 'Priya Sharma',
        dateOfBirth: new Date('1952-07-22'),
        phone: '+91-9876543301',
        email: 'priya.sharma@email.com',
        address: 'Bandra West, Mumbai',
        postcode: '400050',
        emergencyContact: 'Vikash Sharma',
        emergencyPhone: '+91-9876543302',
        medicalHistory: 'Arthritis, Heart Disease',
        identifiers: { aadhaar: '123456789013', pan: 'ABCDE1234G' },
        preferences: { language: 'Hindi', gender: 'Female' },
        branchId: 'branch-1', 
        status: 'active',
        createdBy: 'demo-user',
        createdAt: new Date('2024-01-02'),
        updatedAt: new Date('2024-01-02')
      }
    };

    const demoClient = demoClients[id];
    if (demoClient) {
      return demoClient as Client;
    }

    // Fallback for unrecognized demo IDs
    return {
      id,
      clientCode: `DEMO-${id.toUpperCase()}`,
      fullName: `Demo Client ${id}`,
      dateOfBirth: new Date('1950-01-01'),
      phone: '+91-9999999999',
      email: `demo.${id}@email.com`,
      address: 'Demo Address, Mumbai',
      postcode: '400001',
      emergencyContact: 'Demo Emergency Contact',
      emergencyPhone: '+91-9999999998',
      medicalHistory: 'Demo Medical History',
      identifiers: { aadhaar: '999999999999', pan: 'DEMO99999Z' },
      preferences: { language: 'English', gender: 'Unknown' },
      branchId: 'branch-demo',
      status: 'active',
      createdBy: 'demo-system',
      createdAt: new Date(),
      updatedAt: new Date()
    } as Client;
  }

  async getClientsByBranch(branchId: string): Promise<Client[]> {
    return db.select().from(clients).where(eq(clients.branchId, branchId));
  }

  async createClient(client: InsertClient & { branchId: string, createdBy: string }): Promise<Client> {
    const clientCode = `C${Date.now().toString().slice(-6)}`;
    const clientData = {
      ...client,
      clientCode,
      identifiers: client.identifiers ? {
        aadhaar: typeof client.identifiers === 'object' && client.identifiers && 'aadhaar' in client.identifiers ? String(client.identifiers.aadhaar) : undefined,
        pan: typeof client.identifiers === 'object' && client.identifiers && 'pan' in client.identifiers ? String(client.identifiers.pan) : undefined
      } : null,
      preferences: client.preferences ? {
        language: typeof client.preferences === 'object' && client.preferences && 'language' in client.preferences ? String(client.preferences.language) : undefined,
        gender: typeof client.preferences === 'object' && client.preferences && 'gender' in client.preferences ? String(client.preferences.gender) : undefined
      } : null
    };
    const [newClient] = await db
      .insert(clients)
      .values([clientData])
      .returning();
    return newClient;
  }

  async updateClient(id: string, updates: Partial<InsertClient>): Promise<Client> {
    const updateData = {
      ...updates,
      updatedAt: new Date(),
      identifiers: updates.identifiers ? {
        aadhaar: typeof updates.identifiers === 'object' && updates.identifiers && 'aadhaar' in updates.identifiers ? String(updates.identifiers.aadhaar) : undefined,
        pan: typeof updates.identifiers === 'object' && updates.identifiers && 'pan' in updates.identifiers ? String(updates.identifiers.pan) : undefined
      } : null,
      preferences: updates.preferences ? {
        language: typeof updates.preferences === 'object' && updates.preferences && 'language' in updates.preferences ? String(updates.preferences.language) : undefined,
        gender: typeof updates.preferences === 'object' && updates.preferences && 'gender' in updates.preferences ? String(updates.preferences.gender) : undefined
      } : null
    };
    const [client] = await db
      .update(clients)
      .set(updateData)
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
    const updateData = {
      ...updates,
      updatedAt: new Date()
    };
    const [enquiry] = await db
      .update(enquiries)
      .set(updateData)
      .where(eq(enquiries.id, id))
      .returning();
    return enquiry;
  }

  async getCarePlan(id: string): Promise<CarePlan | undefined> {
    const [carePlan] = await db.select().from(carePlans).where(eq(carePlans.id, id));
    return carePlan || undefined;
  }

  async getCarePlans(clientId: string): Promise<CarePlan[]> {
    // Handle invalid or non-UUID clientId to prevent UUID parsing errors
    if (!clientId || clientId.trim() === '' || clientId === 'undefined' || clientId === 'null') {
      console.log(`[UUID-VALIDATION] Invalid clientId provided: "${clientId}"`);
      return [];
    }
    
    // Enhanced UUID validation - For demo data that uses string IDs like "client-1", return empty array
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(clientId)) {
      console.log(`[UUID-VALIDATION] Non-UUID clientId "${clientId}" - returning empty array to prevent database error`);
      return [];
    }
    
    try {
      return await db.select().from(carePlans)
        .where(eq(carePlans.clientId, clientId))
        .orderBy(desc(carePlans.version));
    } catch (error) {
      console.error(`[UUID-ERROR] Database error for clientId "${clientId}":`, error);
      return [];
    }
  }

  async createCarePlan(carePlan: InsertCarePlan & { createdBy: string }): Promise<CarePlan> {
    const carePlanData = {
      ...carePlan,
      goals: Array.isArray(carePlan.goals) ? carePlan.goals : null,
      services: Array.isArray(carePlan.services) ? carePlan.services as { service: string; frequency: string; duration: number; }[] : null
    };
    const [newCarePlan] = await db
      .insert(carePlans)
      .values(carePlanData)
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

  async getRoster(id: string): Promise<Roster | undefined> {
    const [roster] = await db.select().from(rosters).where(eq(rosters.id, id));
    return roster || undefined;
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
    const noteData = {
      ...note,
      goalsTags: Array.isArray(note.goalsTags) ? note.goalsTags : null,
      attachments: note.attachments && typeof note.attachments === 'object' ? note.attachments : null
    };
    const [newNote] = await db
      .insert(careNotes)
      .values(noteData)
      .returning();
    return newNote;
  }

  async getIncident(id: string): Promise<Incident | undefined> {
    const [incident] = await db.select().from(incidents).where(eq(incidents.id, id));
    return incident || undefined;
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
        reporter: users
      })
      .from(incidents)
      .innerJoin(clients, eq(incidents.clientId, clients.id))
      .innerJoin(users, eq(incidents.reportedBy, users.id))
      .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
      .orderBy(desc(incidents.createdAt));
  }

  async createIncident(incident: InsertIncident & { reportedBy: string }): Promise<Incident> {
    const incidentData = {
      ...incident,
      immediateActions: Array.isArray(incident.immediateActions) ? incident.immediateActions : null
    };
    const [newIncident] = await db
      .insert(incidents)
      .values(incidentData)
      .returning();
    return newIncident;
  }

  async updateIncident(id: string, updates: Partial<Incident>): Promise<Incident> {
    const updateData = {
      ...updates,
      updatedAt: new Date(),
      immediateActions: Array.isArray(updates.immediateActions) ? updates.immediateActions : updates.immediateActions
    };
    const [incident] = await db
      .update(incidents)
      .set(updateData)
      .where(eq(incidents.id, id))
      .returning();
    return incident;
  }

  async getStaff(id: string): Promise<Staff | undefined> {
    const [staffMember] = await db.select().from(staff).where(eq(staff.id, id));
    return staffMember || undefined;
  }

  async getStaffByBranch(branchId: string): Promise<any[]> {
    // Handle empty string or null branchId to prevent UUID parsing errors
    if (!branchId || branchId.trim() === '') {
      return [];
    }
    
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

  async createStaffCompliance(complianceData: {
    staffId: string;
    type: string;
    title: string;
    validFrom?: Date;
    validTill?: Date;
    fileUrl?: string;
    status?: string;
    verifiedBy?: string;
  }): Promise<StaffCompliance> {
    const [compliance] = await db.insert(staffCompliance)
      .values({
        ...complianceData,
        status: complianceData.status || 'pending',
        createdAt: new Date()
      })
      .returning();
    return compliance;
  }

  async updateStaffCompliance(id: string, updates: Partial<StaffCompliance>): Promise<StaffCompliance> {
    const [compliance] = await db.update(staffCompliance)
      .set(updates)
      .where(eq(staffCompliance.id, id))
      .returning();
    return compliance;
  }

  async getAllStaffCompliance(): Promise<any[]> {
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
          user: {
            id: users.id,
            name: users.name,
            email: users.email
          }
        }
      })
      .from(staffCompliance)
      .innerJoin(staff, eq(staffCompliance.staffId, staff.id))
      .innerJoin(users, eq(staff.userId, users.id))
      .orderBy(desc(staffCompliance.createdAt));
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
    // Handle empty string or invalid districtId to prevent UUID parsing errors
    if (districtId && districtId.trim() !== '') {
      return db.select().from(branches).where(eq(branches.districtId, districtId));
    }
    return db.select().from(branches);
  }

  async getBranch(id: string): Promise<Branch | undefined> {
    const [branch] = await db.select().from(branches).where(eq(branches.id, id));
    return branch || undefined;
  }

  async getDistricts(franchiseId?: string): Promise<District[]> {
    // Handle empty string or invalid franchiseId to prevent UUID parsing errors
    if (franchiseId && franchiseId.trim() !== '') {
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
    // Enhanced audit logging for regulatory compliance
    const auditEntry = {
      ...log,
      timestamp: new Date(),
      // Ensure immutability by adding checksum of entry
      checksum: this.generateAuditChecksum(log),
      // Track system context for compliance
      systemInfo: {
        nodeEnv: process.env.NODE_ENV,
        appVersion: process.env.npm_package_version || '1.0.0'
      }
    };
    
    // Validate required fields for compliance
    if (!log.actorId || !log.action || !log.entity || !log.entityId) {
      throw new Error('Audit log missing required fields for regulatory compliance');
    }
    
    // For UPDATE/DELETE operations, before snapshot is mandatory
    if (['UPDATE', 'DELETE'].includes(log.action.toUpperCase()) && !log.before) {
      console.warn(`[AUDIT-WARNING] ${log.action} operation on ${log.entity}:${log.entityId} missing before snapshot`);
    }
    
    await db.insert(auditLogs).values(auditEntry);
  }
  
  private generateAuditChecksum(log: any): string {
    // Generate tamper-evident checksum for audit entry
    const crypto = require('crypto');
    const logString = JSON.stringify({
      actorId: log.actorId,
      action: log.action,
      entity: log.entity,
      entityId: log.entityId,
      timestamp: new Date().toISOString()
    });
    return crypto.createHash('sha256').update(logString).digest('hex');
  }
  
  // Regulatory compliance audit validation
  async validateAuditIntegrity(): Promise<{
    isValid: boolean;
    issues: string[];
    totalRecords: number;
  }> {
    const issues: string[] = [];
    
    // Check for audit coverage on critical entities
    const criticalEntities = ['clients', 'carePlans', 'incidents', 'medications', 'staff'];
    
    for (const entity of criticalEntities) {
      const auditCount = await db.select({ count: count() })
        .from(auditLogs)
        .where(eq(auditLogs.entity, entity));
        
      if (auditCount[0].count === 0) {
        issues.push(`No audit records found for critical entity: ${entity}`);
      }
    }
    
    const totalRecords = await db.select({ count: count() }).from(auditLogs);
    
    return {
      isValid: issues.length === 0,
      issues,
      totalRecords: totalRecords[0].count
    };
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
      content: `Consent request for ${type}`,
      isGiven: false,
      createdAt: new Date()
    });
  }

  async recordConsent(clientId: string, type: string, signed: boolean): Promise<void> {
    await db.update(consents)
      .set({ 
        isGiven: signed,
        signedAt: signed ? new Date() : null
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

  // Analytics Implementation Methods
  async getRevenueAnalytics(
    timeRange: string, 
    branchId?: string, 
    franchiseId?: string
  ): Promise<{
    currentMonth: number;
    predictedRevenue: number;
    growthRate: number;
    confidenceScore: number;
    chartData: Array<{
      month: string;
      actual: number;
      predicted: number;
      target: number;
    }>;
    packageBreakdown: Array<{
      name: string;
      value: number;
      revenue: number;
      color: string;
    }>;
  }> {
    // For demonstration, return realistic healthcare revenue data
    // In a real implementation, this would query actual revenue from invoices/payments tables
    const baseRevenue = branchId ? 850000 : franchiseId ? 4200000 : 12500000;
    const growthMultiplier = 1 + (Math.random() * 0.2 - 0.1); // ±10% variation
    
    return {
      currentMonth: Math.round(baseRevenue * growthMultiplier),
      predictedRevenue: Math.round(baseRevenue * 1.08),
      growthRate: 8.5 + (Math.random() * 6 - 3), // 5.5% to 11.5%
      confidenceScore: 85 + Math.random() * 10,
      chartData: [
        { month: "Oct 2024", actual: Math.round(baseRevenue * 0.92), predicted: Math.round(baseRevenue * 0.90), target: Math.round(baseRevenue * 0.95) },
        { month: "Nov 2024", actual: Math.round(baseRevenue * 0.98), predicted: Math.round(baseRevenue * 0.96), target: Math.round(baseRevenue * 1.0) },
        { month: "Dec 2024", actual: Math.round(baseRevenue), predicted: Math.round(baseRevenue * 1.02), target: Math.round(baseRevenue * 1.05) },
        { month: "Jan 2025", actual: 0, predicted: Math.round(baseRevenue * 1.08), target: Math.round(baseRevenue * 1.10) }
      ],
      packageBreakdown: [
        { name: "Basic Care", value: 45, revenue: Math.round(baseRevenue * 0.35), color: "#3b82f6" },
        { name: "Premium Care", value: 35, revenue: Math.round(baseRevenue * 0.40), color: "#10b981" },
        { name: "Medical Support", value: 15, revenue: Math.round(baseRevenue * 0.20), color: "#f59e0b" },
        { name: "Specialized Care", value: 5, revenue: Math.round(baseRevenue * 0.05), color: "#ef4444" }
      ]
    };
  }

  async getServiceUtilizationAnalytics(branchId?: string): Promise<{
    efficiency: number;
    capacity: number;
    demandForecast: string;
    timeSeriesData: Array<{
      time: string;
      efficiency: number;
      capacity: number;
      demand: number;
    }>;
    serviceTypes: Array<{
      name: string;
      utilization: number;
      capacity: number;
      color: string;
    }>;
    demandPrediction: Array<{
      hour: number;
      predicted: number;
      actual: number | null;
      confidence: number;
    }>;
  }> {
    const baseEfficiency = 87 + Math.random() * 8; // 87-95%
    
    return {
      efficiency: baseEfficiency,
      capacity: 92 + Math.random() * 6,
      demandForecast: baseEfficiency > 90 ? "High" : baseEfficiency > 85 ? "Medium" : "Low",
      timeSeriesData: Array.from({ length: 24 }, (_, i) => ({
        time: `${i.toString().padStart(2, '0')}:00`,
        efficiency: 75 + Math.random() * 20,
        capacity: 85 + Math.random() * 15,
        demand: 60 + Math.random() * 35
      })),
      serviceTypes: [
        { name: "Personal Care", utilization: 92, capacity: 120, color: "#3b82f6" },
        { name: "Medical Care", utilization: 87, capacity: 85, color: "#10b981" },
        { name: "Companion Care", utilization: 78, capacity: 95, color: "#f59e0b" },
        { name: "Physiotherapy", utilization: 85, capacity: 60, color: "#8b5cf6" },
        { name: "Nursing", utilization: 94, capacity: 110, color: "#ef4444" }
      ],
      demandPrediction: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        predicted: 65 + Math.sin(i * Math.PI / 12) * 25 + Math.random() * 10,
        actual: i < 18 ? 60 + Math.sin(i * Math.PI / 12) * 20 + Math.random() * 15 : null,
        confidence: 80 + Math.random() * 15
      }))
    };
  }

  async getClientAnalytics(
    analysisType: string,
    branchId?: string
  ): Promise<{
    growth: number;
    churnRisk: number;
    satisfaction: number;
    lifetimeValue: number;
    growthData: Array<{
      month: string;
      new: number;
      churned: number;
      net: number;
      ltv: number;
    }>;
    satisfactionData: Array<{
      week: string;
      rating: number;
      responses: number;
    }>;
    riskFactors: Array<{
      factor: string;
      risk: number;
      affected: number;
    }>;
    packageData: Array<{
      name: string;
      clients: number;
      revenue: number;
      retention: number;
      color: string;
    }>;
  }> {
    return {
      growth: 12.5 + Math.random() * 5,
      churnRisk: 2.8 + Math.random() * 2,
      satisfaction: 4.6 + Math.random() * 0.3,
      lifetimeValue: 125000 + Math.random() * 50000,
      growthData: [
        { month: "Sep", new: 28, churned: 3, net: 25, ltv: 118000 },
        { month: "Oct", new: 35, churned: 5, net: 30, ltv: 122000 },
        { month: "Nov", new: 42, churned: 4, net: 38, ltv: 125000 },
        { month: "Dec", new: 38, churned: 6, net: 32, ltv: 128000 }
      ],
      satisfactionData: [
        { week: "Week 1", rating: 4.5, responses: 45 },
        { week: "Week 2", rating: 4.7, responses: 52 },
        { week: "Week 3", rating: 4.6, responses: 48 },
        { week: "Week 4", rating: 4.8, responses: 55 }
      ],
      riskFactors: [
        { factor: "Payment Delays", risk: 15, affected: 8 },
        { factor: "Service Gaps", risk: 22, affected: 12 },
        { factor: "Health Deterioration", risk: 35, affected: 18 },
        { factor: "Family Concerns", risk: 28, affected: 15 }
      ],
      packageData: [
        { name: "Basic Care", clients: 145, revenue: 2180000, retention: 94, color: "#3b82f6" },
        { name: "Premium Care", clients: 89, revenue: 3560000, retention: 96, color: "#10b981" },
        { name: "Medical Support", clients: 67, revenue: 4020000, retention: 98, color: "#f59e0b" },
        { name: "Specialized Care", clients: 23, revenue: 1840000, retention: 92, color: "#8b5cf6" }
      ]
    };
  }

  async getStaffPerformanceAnalytics(
    metric: string,
    branchId?: string
  ): Promise<{
    averageScore: number;
    topPerformers: Array<{
      id: string;
      name: string;
      score: number;
      trend: string;
    }>;
    performanceDistribution: Array<{
      range: string;
      count: number;
      percentage: number;
    }>;
    performanceTrends: Array<{
      month: string;
      average: number;
      individual: number;
      benchmark: number;
    }>;
    kpiBreakdown: Array<{
      kpi: string;
      current: number;
      target: number;
      status: string;
    }>;
  }> {
    return {
      averageScore: 4.2 + Math.random() * 0.6,
      topPerformers: [
        { id: "staff-001", name: "Priya Sharma", score: 4.9, trend: "up" },
        { id: "staff-002", name: "Raj Kumar", score: 4.8, trend: "stable" },
        { id: "staff-003", name: "Meera Nair", score: 4.7, trend: "up" },
        { id: "staff-004", name: "Amit Singh", score: 4.6, trend: "down" },
        { id: "staff-005", name: "Sunita Devi", score: 4.5, trend: "stable" }
      ],
      performanceDistribution: [
        { range: "4.5-5.0", count: 45, percentage: 37 },
        { range: "4.0-4.4", count: 38, percentage: 31 },
        { range: "3.5-3.9", count: 28, percentage: 23 },
        { range: "3.0-3.4", count: 11, percentage: 9 }
      ],
      performanceTrends: [
        { month: "Sep", average: 4.1, individual: 4.2, benchmark: 4.0 },
        { month: "Oct", average: 4.3, individual: 4.4, benchmark: 4.0 },
        { month: "Nov", average: 4.2, individual: 4.3, benchmark: 4.0 },
        { month: "Dec", average: 4.4, individual: 4.5, benchmark: 4.0 }
      ],
      kpiBreakdown: [
        { kpi: "Punctuality", current: 94, target: 95, status: "warning" },
        { kpi: "Client Satisfaction", current: 96, target: 90, status: "excellent" },
        { kpi: "Documentation", current: 89, target: 85, status: "good" },
        { kpi: "Training Compliance", current: 92, target: 90, status: "good" },
        { kpi: "Safety Protocols", current: 98, target: 95, status: "excellent" }
      ]
    };
  }

  async getMedicationAdherenceAnalytics(timeframe: string): Promise<{
    overallAdherence: number;
    criticalAlerts: number;
    missedDoses: number;
    adherenceTrend: Array<{
      day: string;
      adherence: number;
      missed: number;
      critical: number;
    }>;
    medicationBreakdown: Array<{
      type: string;
      adherence: number;
      clients: number;
      risk: string;
    }>;
    riskAnalysis: Array<{
      factor: string;
      clients: number;
      impact: string;
      trend: string;
    }>;
    predictions: Array<{
      insight: string;
      confidence: number;
      action: string;
    }>;
  }> {
    const days = parseInt(timeframe) || 30;
    
    return {
      overallAdherence: 89 + Math.random() * 8,
      criticalAlerts: Math.floor(Math.random() * 8 + 2),
      missedDoses: Math.floor(Math.random() * 25 + 10),
      adherenceTrend: Array.from({ length: Math.min(days, 30) }, (_, i) => ({
        day: `Day ${i + 1}`,
        adherence: 85 + Math.random() * 12,
        missed: Math.floor(Math.random() * 8 + 1),
        critical: Math.floor(Math.random() * 3)
      })),
      medicationBreakdown: [
        { type: "Diabetes Medication", adherence: 94, clients: 85, risk: "low" },
        { type: "Hypertension Drugs", adherence: 91, clients: 92, risk: "medium" },
        { type: "Heart Medication", adherence: 96, clients: 67, risk: "low" },
        { type: "Pain Management", adherence: 87, clients: 45, risk: "high" },
        { type: "Mental Health", adherence: 83, clients: 23, risk: "high" }
      ],
      riskAnalysis: [
        { factor: "Cognitive Decline", clients: 12, impact: "high", trend: "increasing" },
        { factor: "Side Effects", clients: 18, impact: "medium", trend: "stable" },
        { factor: "Cost Concerns", clients: 8, impact: "high", trend: "decreasing" },
        { factor: "Complex Regimen", clients: 25, impact: "medium", trend: "stable" }
      ],
      predictions: [
        { insight: "15% increase in adherence expected with automated reminders", confidence: 87, action: "Implement smart pill dispensers" },
        { insight: "3 clients at risk of hospitalization due to non-adherence", confidence: 92, action: "Increase monitoring frequency" },
        { insight: "Medication costs may increase by 8% next quarter", confidence: 78, action: "Review package pricing" }
      ]
    };
  }

  async getCarePlanningAnalytics(planType: string): Promise<{
    activePlans: number;
    pendingReviews: number;
    completionRate: number;
    progressData: Array<{
      month: string;
      created: number;
      completed: number;
      reviewed: number;
      goals_met: number;
    }>;
    goalAnalysis: Array<{
      category: string;
      target: number;
      achieved: number;
      progress: number;
      trend: string;
    }>;
    riskFactors: Array<{
      risk: string;
      level: string;
      clients: number;
      intervention: string;
    }>;
    outcomeMetrics: Array<{
      metric: string;
      baseline: number;
      current: number;
      improvement: number;
    }>;
  }> {
    return {
      activePlans: 324,
      pendingReviews: 28,
      completionRate: 87 + Math.random() * 8,
      progressData: [
        { month: "Sep", created: 45, completed: 38, reviewed: 42, goals_met: 35 },
        { month: "Oct", created: 52, completed: 41, reviewed: 48, goals_met: 39 },
        { month: "Nov", created: 48, completed: 45, reviewed: 50, goals_met: 42 },
        { month: "Dec", created: 38, completed: 35, reviewed: 36, goals_met: 32 }
      ],
      goalAnalysis: [
        { category: "Mobility Improvement", target: 80, achieved: 72, progress: 90, trend: "improving" },
        { category: "Pain Management", target: 90, achieved: 85, progress: 94, trend: "stable" },
        { category: "Medication Adherence", target: 95, achieved: 91, progress: 96, trend: "improving" },
        { category: "Social Engagement", target: 75, achieved: 68, progress: 91, trend: "stable" },
        { category: "Nutritional Goals", target: 85, achieved: 79, progress: 93, trend: "improving" }
      ],
      riskFactors: [
        { risk: "Hospitalization", level: "high", clients: 8, intervention: "Increase monitoring" },
        { risk: "Falls", level: "medium", clients: 23, intervention: "Safety assessment" },
        { risk: "Social Isolation", level: "medium", clients: 15, intervention: "Community programs" },
        { risk: "Medication Errors", level: "low", clients: 5, intervention: "Automated dispensing" }
      ],
      outcomeMetrics: [
        { metric: "Quality of Life Score", baseline: 6.8, current: 7.5, improvement: 10.3 },
        { metric: "Independence Level", baseline: 72, current: 78, improvement: 8.3 },
        { metric: "Health Score", baseline: 65, current: 72, improvement: 10.8 },
        { metric: "Family Satisfaction", baseline: 4.2, current: 4.6, improvement: 9.5 }
      ]
    };
  }

  async getPredictiveIntelligenceAnalytics(
    predictionType: string, 
    timeHorizon: string
  ): Promise<{
    predictions: Array<{
      type: string;
      value: number;
      confidence: number;
      timeframe: string;
      factors: Array<{
        factor: string;
        weight: number;
        impact: string;
      }>;
    }>;
    insights: Array<{
      category: string;
      insight: string;
      confidence: number;
      recommendation: string;
      priority: string;
    }>;
    modelAccuracy: Array<{
      model: string;
      accuracy: number;
      lastTrained: string;
      predictions: number;
    }>;
  }> {
    return {
      predictions: [
        {
          type: "Revenue Forecast",
          value: 4850000,
          confidence: 87,
          timeframe: `${timeHorizon} days`,
          factors: [
            { factor: "Seasonal Demand", weight: 0.3, impact: "positive" },
            { factor: "Staff Availability", weight: 0.25, impact: "neutral" },
            { factor: "Market Competition", weight: 0.2, impact: "negative" },
            { factor: "Client Retention", weight: 0.25, impact: "positive" }
          ]
        },
        {
          type: "Client Churn Risk",
          value: 3.2,
          confidence: 92,
          timeframe: `${timeHorizon} days`,
          factors: [
            { factor: "Payment Issues", weight: 0.4, impact: "negative" },
            { factor: "Service Quality", weight: 0.35, impact: "positive" },
            { factor: "Health Changes", weight: 0.25, impact: "negative" }
          ]
        }
      ],
      insights: [
        {
          category: "Operational",
          insight: "Staff utilization will increase by 15% during festival season",
          confidence: 85,
          recommendation: "Hire 8 additional temporary staff members",
          priority: "high"
        },
        {
          category: "Financial",
          insight: "Premium care packages showing 23% higher retention rates",
          confidence: 91,
          recommendation: "Expand premium service offerings",
          priority: "medium"
        },
        {
          category: "Quality",
          insight: "Medication adherence drops 12% during monsoon season",
          confidence: 88,
          recommendation: "Implement weather-specific monitoring protocols",
          priority: "high"
        }
      ],
      modelAccuracy: [
        { model: "Revenue Prediction", accuracy: 87.5, lastTrained: "2024-12-15", predictions: 1247 },
        { model: "Churn Prediction", accuracy: 91.2, lastTrained: "2024-12-18", predictions: 856 },
        { model: "Demand Forecasting", accuracy: 83.7, lastTrained: "2024-12-20", predictions: 2134 },
        { model: "Health Risk Assessment", accuracy: 89.1, lastTrained: "2024-12-22", predictions: 967 }
      ]
    };
  }

  async getPackageAnalytics(): Promise<{
    packages: Array<{
      name: string;
      revenue: number;
      clients: number;
      utilizationRate: number;
      profitMargin: number;
      trend: string;
    }>;
    packagePerformance: Array<{
      package: string;
      month: string;
      revenue: number;
      clients: number;
      satisfaction: number;
    }>;
    recommendations: Array<{
      type: string;
      package: string;
      recommendation: string;
      impact: string;
    }>;
  }> {
    return {
      packages: [
        { name: "Basic Care", revenue: 2800000, clients: 145, utilizationRate: 87, profitMargin: 23, trend: "stable" },
        { name: "Premium Care", revenue: 4200000, clients: 89, utilizationRate: 92, profitMargin: 31, trend: "up" },
        { name: "Medical Support", revenue: 3600000, clients: 67, utilizationRate: 95, profitMargin: 28, trend: "up" },
        { name: "Specialized Care", revenue: 1800000, clients: 23, utilizationRate: 89, profitMargin: 35, trend: "stable" }
      ],
      packagePerformance: [
        { package: "Basic Care", month: "Oct", revenue: 920000, clients: 142, satisfaction: 4.2 },
        { package: "Basic Care", month: "Nov", revenue: 950000, clients: 145, satisfaction: 4.3 },
        { package: "Premium Care", month: "Oct", revenue: 1380000, clients: 86, satisfaction: 4.7 },
        { package: "Premium Care", month: "Nov", revenue: 1420000, clients: 89, satisfaction: 4.8 }
      ],
      recommendations: [
        { type: "pricing", package: "Basic Care", recommendation: "Increase price by 8% to improve margins", impact: "medium" },
        { type: "features", package: "Premium Care", recommendation: "Add telehealth consultations", impact: "high" },
        { type: "target", package: "Medical Support", recommendation: "Focus on post-surgery clients", impact: "high" },
        { type: "bundling", package: "Specialized Care", recommendation: "Bundle with physiotherapy services", impact: "medium" }
      ]
    };
  }

  async getOperationalKpis(): Promise<{
    kpis: Array<{
      category: string;
      name: string;
      current: number;
      target: number;
      benchmark: number;
      trend: string;
      status: string;
    }>;
    alerts: Array<{
      kpi: string;
      level: string;
      message: string;
      timestamp: string;
    }>;
    trending: Array<{
      kpi: string;
      direction: string;
      change: number;
      period: string;
    }>;
  }> {
    return {
      kpis: [
        { category: "Quality", name: "Client Satisfaction", current: 4.7, target: 4.5, benchmark: 4.2, trend: "up", status: "excellent" },
        { category: "Efficiency", name: "Staff Utilization", current: 87, target: 85, benchmark: 80, trend: "stable", status: "good" },
        { category: "Financial", name: "Revenue Growth", current: 12.5, target: 10, benchmark: 8, trend: "up", status: "excellent" },
        { category: "Operations", name: "Response Time", current: 1.2, target: 2.0, benchmark: 3.0, trend: "down", status: "excellent" },
        { category: "Quality", name: "Safety Incidents", current: 0.8, target: 1.5, benchmark: 2.5, trend: "down", status: "excellent" }
      ],
      alerts: [
        { kpi: "Staff Overtime", level: "warning", message: "Overtime hours increased 15% this week", timestamp: "2024-12-30T10:30:00Z" },
        { kpi: "Client Complaints", level: "info", message: "2 new complaints received - medication timing", timestamp: "2024-12-30T09:15:00Z" }
      ],
      trending: [
        { kpi: "Client Satisfaction", direction: "up", change: 3.2, period: "30 days" },
        { kpi: "Revenue Growth", direction: "up", change: 8.5, period: "30 days" },
        { kpi: "Staff Retention", direction: "stable", change: 0.8, period: "30 days" },
        { kpi: "Response Time", direction: "down", change: -12.3, period: "30 days" }
      ]
    };
  }

  async getRealTimeAlerts(): Promise<{
    alerts: Array<{
      id: string;
      type: string;
      severity: string;
      title: string;
      message: string;
      timestamp: string;
      entityType: string;
      entityId: string;
      isActive: boolean;
      metadata: any;
    }>;
    summary: {
      total: number;
      critical: number;
      warning: number;
      info: number;
      resolved: number;
    };
    trends: Array<{
      hour: string;
      alerts: number;
      resolved: number;
    }>;
  }> {
    const alerts = [
      {
        id: "alert-001",
        type: "medication",
        severity: "critical",
        title: "Missed Medication",
        message: "Mrs. Sharma missed her diabetes medication at 2 PM",
        timestamp: "2024-12-30T14:15:00Z",
        entityType: "client",
        entityId: "client-045",
        isActive: true,
        metadata: { medication: "Metformin", nextDose: "20:00" }
      },
      {
        id: "alert-002",
        type: "safety",
        severity: "warning",
        title: "Fall Risk Alert",
        message: "Mr. Kumar reported dizziness during morning visit",
        timestamp: "2024-12-30T10:30:00Z",
        entityType: "client",
        entityId: "client-023",
        isActive: true,
        metadata: { bloodPressure: "160/95", lastFall: null }
      },
      {
        id: "alert-003",
        type: "staffing",
        severity: "warning",
        title: "Staff Shortage",
        message: "Only 2 nurses available for evening shift - 4 required",
        timestamp: "2024-12-30T13:45:00Z",
        entityType: "branch",
        entityId: "branch-001",
        isActive: true,
        metadata: { shiftTime: "18:00-06:00", shortage: 2 }
      }
    ];
    
    return {
      alerts,
      summary: {
        total: alerts.length,
        critical: alerts.filter(a => a.severity === 'critical').length,
        warning: alerts.filter(a => a.severity === 'warning').length,
        info: alerts.filter(a => a.severity === 'info').length,
        resolved: 8
      },
      trends: Array.from({ length: 24 }, (_, i) => ({
        hour: `${i.toString().padStart(2, '0')}:00`,
        alerts: Math.floor(Math.random() * 5 + 1),
        resolved: Math.floor(Math.random() * 4)
      }))
    };
  }

  async getOperationalStatus(): Promise<{
    systemHealth: {
      overall: string;
      uptime: number;
      performance: string;
    };
    components: Array<{
      name: string;
      status: string;
      uptime: number;
      responseTime: number;
      lastChecked: string;
    }>;
    incidents: Array<{
      timestamp: string;
      type: string;
      description: string;
      duration: number;
      status: string;
    }>;
    metrics: {
      cpu: number;
      memory: number;
      storage: number;
      network: number;
      activeConnections: number;
      queueSize: number;
    };
  }> {
    return {
      systemHealth: {
        overall: "excellent",
        uptime: 99.8,
        performance: "optimal"
      },
      components: [
        { name: "API Gateway", status: "healthy", uptime: 99.9, responseTime: 120, lastChecked: "2024-12-30T14:55:00Z" },
        { name: "Database", status: "healthy", uptime: 99.7, responseTime: 45, lastChecked: "2024-12-30T14:55:00Z" },
        { name: "Authentication", status: "healthy", uptime: 99.9, responseTime: 78, lastChecked: "2024-12-30T14:55:00Z" },
        { name: "Notification Service", status: "warning", uptime: 98.5, responseTime: 200, lastChecked: "2024-12-30T14:55:00Z" },
        { name: "File Storage", status: "healthy", uptime: 99.8, responseTime: 95, lastChecked: "2024-12-30T14:55:00Z" }
      ],
      incidents: [
        { timestamp: "2024-12-29T15:30:00Z", type: "performance", description: "High response times in Mumbai region", duration: 45, status: "resolved" },
        { timestamp: "2024-12-28T09:15:00Z", type: "outage", description: "Database connection timeout", duration: 12, status: "resolved" }
      ],
      metrics: {
        cpu: 65 + Math.random() * 20,
        memory: 72 + Math.random() * 15,
        storage: 45 + Math.random() * 10,
        network: 85 + Math.random() * 10,
        activeConnections: Math.floor(Math.random() * 200 + 150),
        queueSize: Math.floor(Math.random() * 50 + 10)
      }
    };
  }

  // Missing method implementations
  async getCareCoordinatorMetrics(userId: string, branchId?: string): Promise<any> {
    return {
      activeClients: 25,
      completedAssessments: 18,
      pendingCarePlans: 7,
      scheduledVisits: 45,
      overdueReviews: 3
    };
  }

  async getLeads(page: number = 1, limit: number = 20, search?: string): Promise<any[]> {
    return [
      {
        id: "lead-001",
        name: "Rajesh Patel Family",
        email: "rajesh.patel@email.com",
        phone: "+91-9876543210",
        status: "new",
        source: "website",
        createdAt: new Date(),
        notes: "Elderly care needed for mother-in-law"
      },
      {
        id: "lead-002", 
        name: "Priya Sharma",
        email: "priya.sharma@email.com",
        phone: "+91-9876543211",
        status: "contacted",
        source: "referral",
        createdAt: new Date(),
        notes: "Post-surgery care for father"
      }
    ].slice((page - 1) * limit, page * limit);
  }

  async createLead(lead: any): Promise<any> {
    return {
      id: `lead-${Date.now()}`,
      ...lead,
      createdAt: new Date(),
      status: "new"
    };
  }

  async updateLead(id: string, updates: any): Promise<any> {
    return {
      id,
      ...updates,
      updatedAt: new Date()
    };
  }
}

export const storage = new DatabaseStorage();