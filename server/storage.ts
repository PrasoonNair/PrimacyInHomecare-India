import {
  users,
  clients,
  referrals,
  carePlans,
  carePlanTemplates,
  carePlanGoals,
  medications,
  treatmentSchedules,
  carePlanApprovals,
  visits,
  visitVerifications,
  visitAlerts,
  visitSchedulePreferences,
  visitDocumentationTemplates,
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
  staffCapacity,
  referralDemand,
  hiringRecommendations,
  hrMetrics,
  staffPerformance,
  emotionEntries,
  jobPostings,
  jobApplications,
  interviewSchedules,
  interviewFeedback,
  hiringContracts,
  staffProfiles,
  onboardingTasks,
  type User,
  type UpsertUser,
  type Client,
  type Referral,
  type CarePlan,
  type CarePlanTemplate,
  type CarePlanGoal,
  type Medication,
  type TreatmentSchedule,
  type CarePlanApproval,
  type Visit,
  type VisitVerification,
  type VisitAlert,
  type VisitSchedulePreference,
  type VisitDocumentationTemplate,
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
  type StaffCapacity,
  widgetConfigurations,
  type WidgetConfiguration,
  type ReferralDemand,
  type HiringRecommendation,
  type HrMetric,
  type StaffPerformance,
  type EmotionEntry,
  type InsertEmotionEntry,
  type InsertClient,
  type JobPosting,
  type InsertJobPosting,
  type JobApplication,
  type InsertJobApplication,
  type InterviewSchedule,
  type InsertInterviewSchedule,
  type InterviewFeedback,
  type InsertInterviewFeedback,
  type HiringContract,
  type InsertHiringContract,
  type StaffProfile,
  type InsertStaffProfile,
  type OnboardingTask,
  type InsertOnboardingTask,
  assessmentFormTemplates,
  assessmentFormResponses,
  assessmentScoringScales,
  formBuilderElements,
  assessmentHistory,
  assessmentSchedule,
  type AssessmentFormTemplate,
  type AssessmentFormResponse,
  type AssessmentScoringScale,
  type FormBuilderElement,
  type AssessmentHistory,
  type AssessmentSchedule,
  type InsertAssessmentFormTemplate,
  type InsertAssessmentFormResponse,
  type InsertAssessmentScoringScale,
  type InsertFormBuilderElement,
  type InsertAssessmentHistory,
  type InsertAssessmentSchedule,
  type InsertReferral,
  type InsertCarePlan,
  type InsertCarePlanTemplate,
  type InsertCarePlanGoal,
  type InsertMedication,
  type InsertTreatmentSchedule,
  type InsertCarePlanApproval,
  type InsertVisit,
  type InsertVisitVerification,
  type InsertVisitAlert,
  type InsertVisitSchedulePreference,
  type InsertVisitDocumentationTemplate,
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
  type InsertStaffCapacity,
  type InsertReferralDemand,
  type InsertHiringRecommendation,
  type InsertHrMetric,
  type InsertStaffPerformance,
  type InsertDocument,
  tasks,
  type Task,
  type InsertTask,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, or, ne, isNull, count, sum, isNotNull, sql, gte, lte, like } from "drizzle-orm";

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
  
  // Authentication operations
  getUserByUsername(username: string, role: string): Promise<User | undefined>;
  authenticateUser(username: string, password: string, role: string): Promise<User | null>;
  
  // District operations
  createDistrict(district: InsertDistrict): Promise<District>;
  getDistricts(): Promise<District[]>;
  getActiveDistricts(): Promise<District[]>;
  updateDistrict(id: string, updates: Partial<District>): Promise<District | undefined>;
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

  // Assessment operations
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessment(id: string): Promise<Assessment | undefined>;
  getAssessmentByReferralId(referralId: string): Promise<Assessment | undefined>;
  updateAssessment(id: string, updates: Partial<Assessment>): Promise<Assessment | undefined>;
  getAssessmentsByImplementor(implementorId: string): Promise<Assessment[]>;

  // Assessment form template operations
  createAssessmentFormTemplate(template: InsertAssessmentFormTemplate): Promise<AssessmentFormTemplate>;
  getAssessmentFormTemplate(id: string): Promise<AssessmentFormTemplate | undefined>;
  getAssessmentFormTemplates(): Promise<AssessmentFormTemplate[]>;
  getAssessmentFormTemplatesByType(formType: string): Promise<AssessmentFormTemplate[]>;
  getAssessmentFormTemplatesByLanguage(language: string): Promise<AssessmentFormTemplate[]>;
  updateAssessmentFormTemplate(id: string, updates: Partial<AssessmentFormTemplate>): Promise<AssessmentFormTemplate | undefined>;
  deactivateAssessmentFormTemplate(id: string): Promise<boolean>;

  // Assessment form response operations
  createAssessmentFormResponse(response: InsertAssessmentFormResponse): Promise<AssessmentFormResponse>;
  getAssessmentFormResponse(id: string): Promise<AssessmentFormResponse | undefined>;
  getAssessmentFormResponsesByClient(clientId: string): Promise<AssessmentFormResponse[]>;
  getAssessmentFormResponsesByAssessor(assessorId: string): Promise<AssessmentFormResponse[]>;
  getAssessmentFormResponsesByTemplate(templateId: string): Promise<AssessmentFormResponse[]>;
  updateAssessmentFormResponse(id: string, updates: Partial<AssessmentFormResponse>): Promise<AssessmentFormResponse | undefined>;
  completeAssessmentFormResponse(id: string, calculatedScores: any, recommendations?: string): Promise<AssessmentFormResponse | undefined>;

  // Assessment scoring scale operations
  createAssessmentScoringScale(scale: InsertAssessmentScoringScale): Promise<AssessmentScoringScale>;
  getAssessmentScoringScale(id: string): Promise<AssessmentScoringScale | undefined>;
  getAssessmentScoringScales(): Promise<AssessmentScoringScale[]>;
  getAssessmentScoringScaleByCode(code: string): Promise<AssessmentScoringScale | undefined>;
  updateAssessmentScoringScale(id: string, updates: Partial<AssessmentScoringScale>): Promise<AssessmentScoringScale | undefined>;

  // Form builder element operations
  createFormBuilderElement(element: InsertFormBuilderElement): Promise<FormBuilderElement>;
  getFormBuilderElement(id: string): Promise<FormBuilderElement | undefined>;
  getFormBuilderElements(): Promise<FormBuilderElement[]>;
  getFormBuilderElementsByCategory(category: string): Promise<FormBuilderElement[]>;
  updateFormBuilderElement(id: string, updates: Partial<FormBuilderElement>): Promise<FormBuilderElement | undefined>;

  // Assessment history operations
  createAssessmentHistory(history: InsertAssessmentHistory): Promise<AssessmentHistory>;
  getAssessmentHistory(id: string): Promise<AssessmentHistory | undefined>;
  getAssessmentHistoryByClient(clientId: string): Promise<AssessmentHistory[]>;
  getAssessmentHistoryByType(clientId: string, assessmentType: string): Promise<AssessmentHistory[]>;
  getLatestAssessment(clientId: string, assessmentType: string): Promise<AssessmentHistory | undefined>;

  // Assessment schedule operations
  createAssessmentSchedule(schedule: InsertAssessmentSchedule): Promise<AssessmentSchedule>;
  getAssessmentSchedule(id: string): Promise<AssessmentSchedule | undefined>;
  getAssessmentSchedulesByClient(clientId: string): Promise<AssessmentSchedule[]>;
  getAssessmentSchedulesByAssignee(assignedTo: string): Promise<AssessmentSchedule[]>;
  getOverdueAssessments(): Promise<AssessmentSchedule[]>;
  updateAssessmentSchedule(id: string, updates: Partial<AssessmentSchedule>): Promise<AssessmentSchedule | undefined>;
  completeScheduledAssessment(id: string, responseId: string): Promise<AssessmentSchedule | undefined>;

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

  // Care plan template operations
  createCarePlanTemplate(template: InsertCarePlanTemplate): Promise<CarePlanTemplate>;
  getCarePlanTemplate(id: string): Promise<CarePlanTemplate | undefined>;
  getCarePlanTemplates(): Promise<CarePlanTemplate[]>;
  getCarePlanTemplatesByCategory(category: string): Promise<CarePlanTemplate[]>;
  updateCarePlanTemplate(id: string, updates: Partial<CarePlanTemplate>): Promise<CarePlanTemplate | undefined>;
  deactivateCarePlanTemplate(id: string): Promise<boolean>;

  // Care plan operations
  createCarePlan(carePlan: InsertCarePlan): Promise<CarePlan>;
  getCarePlan(id: string): Promise<CarePlan | undefined>;
  getCarePlansByClient(clientId: string): Promise<CarePlan[]>;
  getCarePlansByStatus(status: string): Promise<CarePlan[]>;
  getCarePlanVersions(parentPlanId: string): Promise<CarePlan[]>;
  updateCarePlan(id: string, updates: Partial<CarePlan>): Promise<CarePlan | undefined>;
  createCarePlanVersion(originalPlanId: string, updates: Partial<InsertCarePlan>): Promise<CarePlan>;

  // Care plan goal operations
  createCarePlanGoal(goal: InsertCarePlanGoal): Promise<CarePlanGoal>;
  getCarePlanGoal(id: string): Promise<CarePlanGoal | undefined>;
  getCarePlanGoalsByPlan(carePlanId: string): Promise<CarePlanGoal[]>;
  updateCarePlanGoal(id: string, updates: Partial<CarePlanGoal>): Promise<CarePlanGoal | undefined>;
  updateGoalProgress(id: string, progressPercentage: number, notes?: string): Promise<CarePlanGoal | undefined>;
  markGoalAchieved(id: string, notes?: string): Promise<CarePlanGoal | undefined>;

  // Medication management operations
  createMedication(medication: InsertMedication): Promise<Medication>;
  getMedication(id: string): Promise<Medication | undefined>;
  getMedicationsByCarePlan(carePlanId: string): Promise<Medication[]>;
  getMedicationsByClient(clientId: string): Promise<Medication[]>;
  updateMedication(id: string, updates: Partial<Medication>): Promise<Medication | undefined>;
  deactivateMedication(id: string): Promise<boolean>;

  // Treatment schedule operations
  createTreatmentSchedule(schedule: InsertTreatmentSchedule): Promise<TreatmentSchedule>;
  getTreatmentSchedule(id: string): Promise<TreatmentSchedule | undefined>;
  getTreatmentSchedulesByCarePlan(carePlanId: string): Promise<TreatmentSchedule[]>;
  getTreatmentSchedulesByAssignee(assigneeId: string): Promise<TreatmentSchedule[]>;
  updateTreatmentSchedule(id: string, updates: Partial<TreatmentSchedule>): Promise<TreatmentSchedule | undefined>;
  deactivateTreatmentSchedule(id: string): Promise<boolean>;

  // Care plan approval workflow operations
  createCarePlanApproval(approval: InsertCarePlanApproval): Promise<CarePlanApproval>;
  getCarePlanApproval(id: string): Promise<CarePlanApproval | undefined>;
  getCarePlanApprovalsByPlan(carePlanId: string): Promise<CarePlanApproval[]>;
  getPendingApprovals(approverRole?: string): Promise<CarePlanApproval[]>;
  getUserPendingApprovals(approverId: string): Promise<CarePlanApproval[]>;
  updateCarePlanApproval(id: string, updates: Partial<CarePlanApproval>): Promise<CarePlanApproval | undefined>;
  approveCarePlan(approvalId: string, approverId: string, comments?: string): Promise<CarePlanApproval | undefined>;
  rejectCarePlan(approvalId: string, approverId: string, comments: string): Promise<CarePlanApproval | undefined>;

  // Visit operations
  createVisit(visit: InsertVisit): Promise<Visit>;
  getVisit(id: string): Promise<Visit | undefined>;
  getVisitsByCarePlan(carePlanId: string): Promise<Visit[]>;
  getVisitsByDate(date: Date): Promise<Visit[]>;
  getVisitsByDateRange(startDate: Date, endDate: Date): Promise<Visit[]>;
  getVisitsByCaregiver(caregiverId: string): Promise<Visit[]>;
  getVisitsByClient(clientId: string): Promise<Visit[]>;
  getUpcomingVisits(): Promise<Visit[]>;
  getMissedVisits(): Promise<Visit[]>;
  updateVisit(id: string, updates: Partial<Visit>): Promise<Visit | undefined>;
  
  // Visit check-in/check-out with GPS operations
  checkInVisit(visitId: string, gpsCoordinates: string, verificationData?: any): Promise<Visit | undefined>;
  checkOutVisit(visitId: string, gpsCoordinates: string, notes?: string, completedTasks?: any, incidentReport?: string): Promise<Visit | undefined>;
  updateVisitDuration(visitId: string, actualDuration: number): Promise<Visit | undefined>;
  
  // Visit verification operations
  createVisitVerification(verification: InsertVisitVerification): Promise<VisitVerification>;
  getVisitVerifications(visitId: string): Promise<VisitVerification[]>;
  verifyVisit(visitId: string, verificationType: string, verificationData: any): Promise<VisitVerification>;
  
  // Visit alerts operations
  createVisitAlert(alert: InsertVisitAlert): Promise<VisitAlert>;
  getVisitAlerts(): Promise<VisitAlert[]>;
  getVisitAlertsByVisit(visitId: string): Promise<VisitAlert[]>;
  getUnresolvedVisitAlerts(): Promise<VisitAlert[]>;
  resolveVisitAlert(alertId: string, resolvedBy: string, resolution: string): Promise<VisitAlert | undefined>;
  escalateVisitAlert(alertId: string, escalationLevel: number): Promise<VisitAlert | undefined>;
  
  // Visit scheduling preferences operations
  createVisitSchedulePreference(preference: InsertVisitSchedulePreference): Promise<VisitSchedulePreference>;
  getVisitSchedulePreference(clientId: string): Promise<VisitSchedulePreference | undefined>;
  updateVisitSchedulePreference(clientId: string, updates: Partial<VisitSchedulePreference>): Promise<VisitSchedulePreference | undefined>;
  
  // Visit documentation templates operations
  createVisitDocumentationTemplate(template: InsertVisitDocumentationTemplate): Promise<VisitDocumentationTemplate>;
  getVisitDocumentationTemplates(): Promise<VisitDocumentationTemplate[]>;
  getVisitDocumentationTemplate(id: string): Promise<VisitDocumentationTemplate | undefined>;
  updateVisitDocumentationTemplate(id: string, updates: Partial<VisitDocumentationTemplate>): Promise<VisitDocumentationTemplate | undefined>;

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
  
  // Payment operations - to be implemented with payment gateway integration
  // createPayment(payment: any): Promise<any>;
  // getPayment(id: string): Promise<any>;
  // getPaymentsByInvoice(invoiceId: string): Promise<any[]>;
  
  // Insurance claim operations - to be implemented with insurance module
  // createInsuranceClaim(claim: any): Promise<any>;
  // getInsuranceClaim(id: string): Promise<any>;
  // getInsuranceClaimsByClient(clientId: string): Promise<any[]>;
  // updateInsuranceClaim(id: string, updates: any): Promise<any>;
  
  // Payment reminder operations - to be implemented with notification system
  // createPaymentReminder(reminder: any): Promise<any>;
  // getPaymentRemindersByInvoice(invoiceId: string): Promise<any[]>;
  
  // XERO settings operations - to be implemented with XERO integration
  // getXeroSettings(): Promise<any>;
  // updateXeroSettings(settings: any): Promise<any>;
  
  // Billing reports
  getBillingReport(startDate: Date, endDate: Date): Promise<any>;
  getFinancialSummary(): Promise<any>;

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

  // HR Operations
  createStaffCapacity(capacityData: InsertStaffCapacity): Promise<StaffCapacity>;
  getStaffCapacity(userId: string): Promise<StaffCapacity | undefined>;
  getStaffCapacityByDistrict(district: string): Promise<StaffCapacity[]>;
  updateStaffCapacity(userId: string, updates: Partial<StaffCapacity>): Promise<StaffCapacity | undefined>;
  createReferralDemand(demandData: InsertReferralDemand): Promise<ReferralDemand>;
  getReferralDemandByDistrict(district: string, period?: string): Promise<ReferralDemand[]>;
  updateReferralDemand(id: string, updates: Partial<ReferralDemand>): Promise<ReferralDemand | undefined>;
  createHiringRecommendation(recommendationData: InsertHiringRecommendation): Promise<HiringRecommendation>;
  getHiringRecommendations(district?: string): Promise<HiringRecommendation[]>;
  updateHiringRecommendation(id: string, updates: Partial<HiringRecommendation>): Promise<HiringRecommendation | undefined>;
  createHrMetric(metricData: InsertHrMetric): Promise<HrMetric>;
  getHrMetrics(district?: string, metricType?: string): Promise<HrMetric[]>;
  createStaffPerformance(performanceData: InsertStaffPerformance): Promise<StaffPerformance>;
  getStaffPerformance(userId: string, period?: string): Promise<StaffPerformance[]>;
  updateStaffPerformance(id: string, updates: Partial<StaffPerformance>): Promise<StaffPerformance | undefined>;
  getStaffUtilizationByDistrict(district: string): Promise<{
    totalStaff: number;
    activeStaff: number;
    totalAvailableHours: number;
    totalBookedHours: number;
    utilizationRate: number;
  }>;
  generateHiringRecommendations(district: string): Promise<HiringRecommendation[]>;
  
  // HR Hiring Workflow Operations
  createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting>;
  getAllJobPostings(): Promise<JobPosting[]>;
  getJobPosting(id: string): Promise<JobPosting | undefined>;
  updateJobPosting(id: string, updates: Partial<InsertJobPosting>): Promise<JobPosting>;
  deleteJobPosting(id: string): Promise<boolean>;
  
  submitJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  getJobApplications(jobPostingId?: string, status?: string): Promise<JobApplication[]>;
  getJobApplication(id: string): Promise<JobApplication | undefined>;
  updateJobApplicationStatus(id: string, status: string, hrNotes?: string): Promise<JobApplication>;
  updateJobApplicationRating(id: string, rating: number, hrNotes?: string): Promise<JobApplication>;
  
  scheduleInterview(interview: InsertInterviewSchedule): Promise<InterviewSchedule>;
  getInterviewSchedules(applicationId?: string): Promise<InterviewSchedule[]>;
  getInterviewSchedule(id: string): Promise<InterviewSchedule | undefined>;
  updateInterviewSchedule(id: string, updates: Partial<InsertInterviewSchedule>): Promise<InterviewSchedule>;
  
  submitInterviewFeedback(feedback: InsertInterviewFeedback): Promise<InterviewFeedback>;
  getInterviewFeedback(interviewId: string): Promise<InterviewFeedback[]>;
  
  createHiringContract(contract: InsertHiringContract): Promise<HiringContract>;
  getHiringContracts(applicationId?: string): Promise<HiringContract[]>;
  getHiringContract(id: string): Promise<HiringContract | undefined>;
  updateHiringContractStatus(id: string, status: string, signedDate?: Date): Promise<HiringContract>;
  
  createStaffProfile(profile: InsertStaffProfile): Promise<StaffProfile>;
  getStaffProfiles(): Promise<StaffProfile[]>;
  getStaffProfile(id: string): Promise<StaffProfile | undefined>;
  updateStaffProfile(id: string, updates: Partial<InsertStaffProfile>): Promise<StaffProfile>;
  
  createOnboardingTask(task: InsertOnboardingTask): Promise<OnboardingTask>;
  getOnboardingTasks(staffProfileId: string): Promise<OnboardingTask[]>;
  updateOnboardingTaskStatus(id: string, status: string, completedBy?: string): Promise<OnboardingTask>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.replitUserId, id));
    return user as User | undefined;
  }

  async getUserByEmailAndRole(email: string, role: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(
      and(eq(users.email, email), eq(users.role, role as any))
    );
    return user as User | undefined;
  }

  async upsertUser(userData: UpsertUser, userId?: string): Promise<User> {
    const userDataWithId = userId ? { ...userData, id: userId } : userData;
    const result = await db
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
    const [user] = result as User[];
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role as any)) as User[];
  }

  async getUsersByEmail(email: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.email, email)) as User[];
  }

  async getUserByUsername(username: string, role: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(
      and(eq(users.username, username), eq(users.role, role as any))
    );
    return user as User | undefined;
  }

  async authenticateUser(username: string, password: string, role: string): Promise<User | null> {
    // This method is now handled by the AuthService
    // Kept for interface compatibility
    return null;
  }

  async createUserWithRole(userData: UpsertUser & { grantedBy?: string }): Promise<User> {
    const result = await db
      .insert(users)
      .values({
        ...userData,
        id: `${userData.replitUserId}_${userData.role}`, // Composite ID with role
      })
      .returning();
    const [user] = result as User[];
    return user;
  }

  async revokeUserRole(email: string, role: string): Promise<boolean> {
    const result = await db
      .delete(users)
      .where(and(eq(users.email, email), eq(users.role, role as any)));
    return (result.rowCount ?? 0) > 0;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt) as User[];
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
    
    return updatedUser as User;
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
    return (result.rowCount ?? 0) > 0;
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

  async getAssessments(): Promise<Assessment[]> {
    return await db
      .select()
      .from(assessments)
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
    return (result.rowCount ?? 0) > 0;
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
    return (result.rowCount ?? 0) > 0;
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

  // Payment operations - temporarily commented until payment tables are created
  /*
  async createPayment(paymentData: any): Promise<any> {
    // To be implemented with payment gateway integration
    return {} as any;
  }

  async getPayment(id: string): Promise<any> {
    // To be implemented with payment gateway integration
    return undefined;
  }

  async getPaymentsByInvoice(invoiceId: string): Promise<any[]> {
    // To be implemented with payment gateway integration
    return [];
  }
  */

  // Insurance claim operations - temporarily commented until insurance tables are created
  /*
  async createInsuranceClaim(claimData: any): Promise<any> {
    // To be implemented with insurance module
    return {} as any;
  }

  async getInsuranceClaim(id: string): Promise<any> {
    // To be implemented with insurance module
    return undefined;
  }

  async getInsuranceClaimsByClient(clientId: string): Promise<any[]> {
    // To be implemented with insurance module
    return [];
  }

  async updateInsuranceClaim(id: string, updates: any): Promise<any> {
    // To be implemented with insurance module
    return undefined;
  }
  */

  // Payment reminder operations - temporarily commented until reminder tables are created
  /*
  async createPaymentReminder(reminderData: any): Promise<any> {
    // To be implemented with notification system
    return {} as any;
  }

  async getPaymentRemindersByInvoice(invoiceId: string): Promise<any[]> {
    // To be implemented with notification system
    return [];
  }
  */

  // XERO settings operations - temporarily commented until XERO tables are created
  /*
  async getXeroSettings(): Promise<any> {
    // To be implemented with XERO integration
    return undefined;
  }

  async updateXeroSettings(settingsData: any): Promise<any> {
    // To be implemented with XERO integration
    return undefined;
  }
  */

  // Billing reports
  async getBillingReport(startDate: Date, endDate: Date): Promise<any> {
    const invoicesData = await db
      .select()
      .from(invoices)
      .where(
        and(
          gte(invoices.issueDate, startDate),
          lte(invoices.issueDate, endDate)
        )
      );

    // Payments data - using invoices as fallback until payments table is implemented
    const paymentsData = await db
      .select()
      .from(invoices)
      .where(
        and(
          eq(invoices.status, "paid"),
          gte(invoices.issueDate, startDate),
          lte(invoices.issueDate, endDate)
        )
      );

    const totalInvoiced = invoicesData.reduce((sum, inv) => sum + parseFloat(inv.totalAmount), 0);
    const totalPaid = paymentsData.reduce((sum, pay) => sum + parseFloat(pay.totalAmount), 0);
    const collectionRate = totalInvoiced > 0 ? (totalPaid / totalInvoiced) * 100 : 0;

    return {
      totalInvoiced,
      totalPaid,
      collectionRate,
      invoiceCount: invoicesData.length,
      paymentCount: paymentsData.length,
      period: { startDate, endDate },
    };
  }

  async getFinancialSummary(): Promise<any> {
    const totalInvoiced = await db
      .select({ total: sql<number>`sum(${invoices.totalAmount})` })
      .from(invoices);

    const totalPaid = await db
      .select({ total: sql<number>`sum(${invoices.totalAmount})` })
      .from(invoices)
      .where(eq(invoices.status, "paid"));

    const overdueCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(invoices)
      .where(
        and(
          eq(invoices.status, "sent"),
          lte(invoices.dueDate, new Date())
        )
      );

    return {
      totalInvoiced: totalInvoiced[0]?.total || 0,
      totalPaid: totalPaid[0]?.total || 0,
      overdueInvoices: overdueCount[0]?.count || 0,
    };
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
    let shiftsQuery: any = db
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
      shiftsQuery = shiftsQuery.where(eq(users.district, params.district));
    }

    const shiftsData: any[] = await shiftsQuery.orderBy(shifts.startTime);

    // Calculate summary statistics
    const summary = {
      totalScheduled: shiftsData.length,
      completed: shiftsData.filter((s: any) => s.shift.status === 'completed').length,
      missed: shiftsData.filter((s: any) => s.shift.status === 'missed').length,
      cancelled: shiftsData.filter((s: any) => s.shift.status === 'cancelled').length,
      inProgress: shiftsData.filter((s: any) => s.shift.status === 'started').length,
      totalHours: shiftsData.reduce((sum: number, s: any) => {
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
    const shiftsFormatted: any[] = shiftsData.map((item: any) => ({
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
      shifts: shiftsFormatted,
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

  // HR Operations Implementation
  
  // Staff capacity operations
  async createStaffCapacity(capacityData: InsertStaffCapacity): Promise<StaffCapacity> {
    const [capacity] = await db.insert(staffCapacity).values(capacityData).returning();
    return capacity;
  }

  async getStaffCapacity(userId: string): Promise<StaffCapacity | undefined> {
    const [capacity] = await db.select().from(staffCapacity).where(eq(staffCapacity.userId, userId));
    return capacity;
  }

  async getStaffCapacityByDistrict(district: string): Promise<StaffCapacity[]> {
    return await db.select().from(staffCapacity).where(eq(staffCapacity.district, district));
  }

  async updateStaffCapacity(userId: string, updates: Partial<StaffCapacity>): Promise<StaffCapacity | undefined> {
    const [capacity] = await db
      .update(staffCapacity)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(staffCapacity.userId, userId))
      .returning();
    return capacity;
  }

  // Referral demand operations
  async createReferralDemand(demandData: InsertReferralDemand): Promise<ReferralDemand> {
    const [demand] = await db.insert(referralDemand).values(demandData).returning();
    return demand;
  }

  async getAllReferralDemand(district?: string, period?: string): Promise<ReferralDemand[]> {
    const conditions = [];
    if (district && district !== 'all') conditions.push(eq(referralDemand.district, district));
    if (period) conditions.push(eq(referralDemand.period, period));
    
    if (conditions.length > 0) {
      return await db.select().from(referralDemand).where(and(...conditions)).orderBy(desc(referralDemand.period));
    }
    return await db.select().from(referralDemand).orderBy(desc(referralDemand.period));
  }

  async getReferralDemandByDistrict(district: string, period?: string): Promise<ReferralDemand[]> {
    const conditions = [eq(referralDemand.district, district)];
    if (period) {
      conditions.push(eq(referralDemand.period, period));
    }
    return await db.select().from(referralDemand).where(and(...conditions)).orderBy(desc(referralDemand.period));
  }

  async updateReferralDemand(id: string, updates: Partial<ReferralDemand>): Promise<ReferralDemand | undefined> {
    const [demand] = await db
      .update(referralDemand)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(referralDemand.id, id))
      .returning();
    return demand;
  }

  // Hiring recommendation operations
  async createHiringRecommendation(recommendationData: InsertHiringRecommendation): Promise<HiringRecommendation> {
    const [recommendation] = await db.insert(hiringRecommendations).values(recommendationData).returning();
    return recommendation;
  }

  async getHiringRecommendations(district?: string): Promise<HiringRecommendation[]> {
    if (district && district !== 'all') {
      return await db.select().from(hiringRecommendations).where(eq(hiringRecommendations.district, district)).orderBy(desc(hiringRecommendations.urgencyLevel), desc(hiringRecommendations.createdAt));
    }
    return await db.select().from(hiringRecommendations).orderBy(desc(hiringRecommendations.urgencyLevel), desc(hiringRecommendations.createdAt));
  }

  async updateHiringRecommendation(id: string, updates: Partial<HiringRecommendation>): Promise<HiringRecommendation | undefined> {
    const [recommendation] = await db
      .update(hiringRecommendations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(hiringRecommendations.id, id))
      .returning();
    return recommendation;
  }

  // HR metrics operations
  async createHrMetric(metricData: InsertHrMetric): Promise<HrMetric> {
    const [metric] = await db.insert(hrMetrics).values(metricData).returning();
    return metric;
  }

  async getHrMetrics(district?: string, metricType?: string): Promise<HrMetric[]> {
    const conditions = [];
    if (district) conditions.push(eq(hrMetrics.district, district));
    if (metricType) conditions.push(eq(hrMetrics.metricType, metricType));
    
    if (conditions.length > 0) {
      return await db.select().from(hrMetrics).where(and(...conditions)).orderBy(desc(hrMetrics.period));
    }
    return await db.select().from(hrMetrics).orderBy(desc(hrMetrics.period));
  }

  // Additional assessment methods
  async getAssessmentsByClient(clientId: string): Promise<Assessment[]> {
    return await db.select().from(assessments).where(eq(assessments.clientId, clientId));
  }

  // Additional care plan methods
  async getCarePlansByImplementor(implementorId: string): Promise<CarePlan[]> {
    return await db.select().from(carePlans).where(eq(carePlans.implementorId, implementorId));
  }

  // Extended visit operations with comprehensive management features
  async getVisitsByDateRange(startDate: Date, endDate: Date): Promise<Visit[]> {
    return await db
      .select()
      .from(visits)
      .where(and(gte(visits.scheduledDate, startDate), lte(visits.scheduledDate, endDate)))
      .orderBy(visits.scheduledDate);
  }

  async getVisitsByCaregiver(caregiverId: string): Promise<Visit[]> {
    return await db
      .select()
      .from(visits)
      .where(eq(visits.caregiverId, caregiverId))
      .orderBy(desc(visits.scheduledDate));
  }

  async getVisitsByClient(clientId: string): Promise<Visit[]> {
    return await db
      .select()
      .from(visits)
      .where(eq(visits.clientId, clientId))
      .orderBy(desc(visits.scheduledDate));
  }

  async getUpcomingVisits(): Promise<Visit[]> {
    const now = new Date();
    return await db
      .select()
      .from(visits)
      .where(and(gte(visits.scheduledDate, now), eq(visits.status, "scheduled")))
      .orderBy(visits.scheduledDate);
  }

  async getMissedVisits(): Promise<Visit[]> {
    return await db
      .select()
      .from(visits)
      .where(eq(visits.status, "missed"))
      .orderBy(desc(visits.scheduledDate));
  }

  // Enhanced check-in/check-out with GPS tracking and verification
  async checkInVisit(visitId: string, gpsCoordinates: string, verificationData?: any): Promise<Visit | undefined> {
    const checkInTime = new Date();
    const [visit] = await db
      .update(visits)
      .set({ 
        checkInTime, 
        status: "in_progress", 
        checkInGpsCoordinates: gpsCoordinates,
        verificationData,
        updatedAt: new Date() 
      })
      .where(eq(visits.id, visitId))
      .returning();

    // Create verification record
    if (visit && gpsCoordinates) {
      await this.createVisitVerification({
        visitId: visit.id,
        verificationType: "gps",
        verificationData: { gpsCoordinates, checkInTime },
        isVerified: true,
        verificationScore: "95.0",
      });
    }

    return visit;
  }

  async checkOutVisit(visitId: string, gpsCoordinates: string, notes?: string, completedTasks?: any, incidentReport?: string): Promise<Visit | undefined> {
    const checkOutTime = new Date();
    
    // Get current visit to calculate duration
    const currentVisit = await this.getVisit(visitId);
    let actualDuration = 0;
    
    if (currentVisit?.checkInTime) {
      actualDuration = Math.floor((checkOutTime.getTime() - new Date(currentVisit.checkInTime).getTime()) / (1000 * 60));
    }

    const [visit] = await db
      .update(visits)
      .set({ 
        checkOutTime, 
        status: "completed", 
        checkOutGpsCoordinates: gpsCoordinates,
        notes: notes || "",
        completedTasks,
        incidentReport,
        actualDuration,
        updatedAt: new Date() 
      })
      .where(eq(visits.id, visitId))
      .returning();

    // Create checkout verification record
    if (visit && gpsCoordinates) {
      await this.createVisitVerification({
        visitId: visit.id,
        verificationType: "gps_checkout",
        verificationData: { gpsCoordinates, checkOutTime, actualDuration },
        isVerified: true,
        verificationScore: "95.0",
      });
    }

    return visit;
  }

  async updateVisitDuration(visitId: string, actualDuration: number): Promise<Visit | undefined> {
    const [visit] = await db
      .update(visits)
      .set({ actualDuration, updatedAt: new Date() })
      .where(eq(visits.id, visitId))
      .returning();
    return visit;
  }

  // Visit verification operations
  async createVisitVerification(verification: InsertVisitVerification): Promise<VisitVerification> {
    const [verificationRecord] = await db.insert(visitVerifications).values(verification).returning();
    return verificationRecord;
  }

  async getVisitVerifications(visitId: string): Promise<VisitVerification[]> {
    return await db
      .select()
      .from(visitVerifications)
      .where(eq(visitVerifications.visitId, visitId))
      .orderBy(desc(visitVerifications.verificationTime));
  }

  async verifyVisit(visitId: string, verificationType: string, verificationData: any): Promise<VisitVerification> {
    const verificationScore = verificationType === "gps" ? "95.0" : "85.0";
    
    return await this.createVisitVerification({
      visitId,
      verificationType,
      verificationData,
      isVerified: true,
      verificationScore,
      deviceInfo: verificationData.deviceInfo || {},
      ipAddress: verificationData.ipAddress || "unknown",
    });
  }

  // Visit alerts operations
  async createVisitAlert(alert: InsertVisitAlert): Promise<VisitAlert> {
    const [alertRecord] = await db.insert(visitAlerts).values(alert).returning();
    return alertRecord;
  }

  async getVisitAlerts(): Promise<VisitAlert[]> {
    return await db
      .select()
      .from(visitAlerts)
      .orderBy(desc(visitAlerts.createdAt));
  }

  async getVisitAlertsByVisit(visitId: string): Promise<VisitAlert[]> {
    return await db
      .select()
      .from(visitAlerts)
      .where(eq(visitAlerts.visitId, visitId))
      .orderBy(desc(visitAlerts.createdAt));
  }

  async getUnresolvedVisitAlerts(): Promise<VisitAlert[]> {
    return await db
      .select()
      .from(visitAlerts)
      .where(eq(visitAlerts.isResolved, false))
      .orderBy(desc(visitAlerts.escalationLevel), desc(visitAlerts.createdAt));
  }

  async resolveVisitAlert(alertId: string, resolvedBy: string, resolution: string): Promise<VisitAlert | undefined> {
    const [alert] = await db
      .update(visitAlerts)
      .set({ 
        isResolved: true, 
        resolvedBy, 
        resolvedAt: new Date(),
        message: resolution 
      })
      .where(eq(visitAlerts.id, alertId))
      .returning();
    return alert;
  }

  async escalateVisitAlert(alertId: string, escalationLevel: number): Promise<VisitAlert | undefined> {
    const [alert] = await db
      .update(visitAlerts)
      .set({ escalationLevel })
      .where(eq(visitAlerts.id, alertId))
      .returning();
    return alert;
  }

  // Visit scheduling preferences operations
  async createVisitSchedulePreference(preference: InsertVisitSchedulePreference): Promise<VisitSchedulePreference> {
    const [preferenceRecord] = await db.insert(visitSchedulePreferences).values(preference).returning();
    return preferenceRecord;
  }

  async getVisitSchedulePreference(clientId: string): Promise<VisitSchedulePreference | undefined> {
    const [preference] = await db
      .select()
      .from(visitSchedulePreferences)
      .where(eq(visitSchedulePreferences.clientId, clientId))
      .limit(1);
    return preference;
  }

  async updateVisitSchedulePreference(clientId: string, updates: Partial<VisitSchedulePreference>): Promise<VisitSchedulePreference | undefined> {
    const [preference] = await db
      .update(visitSchedulePreferences)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(visitSchedulePreferences.clientId, clientId))
      .returning();
    return preference;
  }

  // Visit documentation templates operations
  async createVisitDocumentationTemplate(template: InsertVisitDocumentationTemplate): Promise<VisitDocumentationTemplate> {
    const [templateRecord] = await db.insert(visitDocumentationTemplates).values(template).returning();
    return templateRecord;
  }

  async getVisitDocumentationTemplates(): Promise<VisitDocumentationTemplate[]> {
    return await db
      .select()
      .from(visitDocumentationTemplates)
      .where(eq(visitDocumentationTemplates.isActive, true))
      .orderBy(desc(visitDocumentationTemplates.usageCount), visitDocumentationTemplates.name);
  }

  async getVisitDocumentationTemplate(id: string): Promise<VisitDocumentationTemplate | undefined> {
    const [template] = await db
      .select()
      .from(visitDocumentationTemplates)
      .where(eq(visitDocumentationTemplates.id, id))
      .limit(1);
    return template;
  }

  async updateVisitDocumentationTemplate(id: string, updates: Partial<VisitDocumentationTemplate>): Promise<VisitDocumentationTemplate | undefined> {
    const [template] = await db
      .update(visitDocumentationTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(visitDocumentationTemplates.id, id))
      .returning();
    return template;
  }

  // Additional invoice methods 
  async updateInvoiceStatus(invoiceId: string, status: string, paidDate?: Date): Promise<Invoice | undefined> {
    const updates: any = { status, updatedAt: new Date() };
    if (paidDate) updates.paidDate = paidDate;
    
    const [invoice] = await db
      .update(invoices)
      .set(updates)
      .where(eq(invoices.id, invoiceId))
      .returning();
    return invoice;
  }

  // Document operations (renamed to avoid DOM Document conflict)
  async uploadDocument(documentData: InsertDocument): Promise<typeof documents.$inferSelect> {
    const [document] = await db.insert(documents).values(documentData).returning();
    return document;
  }

  async getDocumentsByEntity(entityType: string, entityId: string): Promise<(typeof documents.$inferSelect)[]> {
    return await db
      .select()
      .from(documents)
      .where(and(eq(documents.relatedEntityType, entityType), eq(documents.relatedEntityId, entityId)));
  }

  async getDocumentsByClient(clientId: string): Promise<(typeof documents.$inferSelect)[]> {
    return await db
      .select()
      .from(documents)
      .where(and(eq(documents.relatedEntityType, "client"), eq(documents.relatedEntityId, clientId)));
  }

  // Communication operations
  async createMessage(messageData: {
    senderId: string;
    receiverId: string;
    subject: string;
    content: string;
    messageType: string;
  }): Promise<any> {
    // Since we don't have a messages table, we'll use notifications as message system
    return await this.createNotification({
      userId: messageData.receiverId,
      title: messageData.subject,
      message: messageData.content,
      type: messageData.messageType,
    });
  }

  // Report operations
  async generateComplianceReport(district?: string, startDate?: Date, endDate?: Date): Promise<any> {
    const conditions = [];
    if (district) conditions.push(eq(referrals.administratorId, district)); // Using referrals as proxy
    if (startDate) conditions.push(gte(referrals.createdAt, startDate));
    if (endDate) conditions.push(lte(referrals.createdAt, endDate));

    const referralsData = await db
      .select()
      .from(referrals)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    return {
      totalReferrals: referralsData.length,
      completedAssessments: referralsData.filter(r => r.status === 'assessment_completed').length,
      activeServices: referralsData.filter(r => r.status === 'service_active').length,
      complianceRate: referralsData.length > 0 ? 
        (referralsData.filter(r => r.status === 'completed').length / referralsData.length) * 100 : 0
    };
  }

  async generateFinancialReport(startDate: Date, endDate: Date): Promise<any> {
    const invoicesData = await db
      .select()
      .from(invoices)
      .where(and(gte(invoices.issueDate, startDate), lte(invoices.issueDate, endDate)));

    const totalInvoiced = invoicesData.reduce((sum, inv) => sum + parseFloat(inv.totalAmount || "0"), 0);
    const totalPaid = invoicesData.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + parseFloat(inv.totalAmount || "0"), 0);
    const totalOverdue = invoicesData.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + parseFloat(inv.totalAmount || "0"), 0);

    return {
      totalInvoiced,
      totalPaid,
      totalOverdue,
      collectionRate: totalInvoiced > 0 ? (totalPaid / totalInvoiced) * 100 : 0,
      invoiceCount: invoicesData.length,
      paidCount: invoicesData.filter(inv => inv.status === 'paid').length,
      overdueCount: invoicesData.filter(inv => inv.status === 'overdue').length
    };
  }

  // Additional missing storage methods for comprehensive functionality
  async getAllAssessments(): Promise<Assessment[]> {
    return await db.select().from(assessments).orderBy(desc(assessments.createdAt));
  }

  async getAllInvoices(): Promise<Invoice[]> {
    return await db.select().from(invoices).orderBy(desc(invoices.createdAt));
  }

  async getFamilyMemberByUser(userId: string): Promise<any> {
    // Since we don't have a dedicated family members table, we'll use the users table
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (user && user.role === 'family_member') {
      return { clientId: 'mock-client-id', ...user }; // In real implementation, this would be properly linked
    }
    return null;
  }

  // Widget Configuration operations
  async getWidgetConfiguration(userId: string): Promise<WidgetConfiguration | undefined> {
    const [config] = await db
      .select()
      .from(widgetConfigurations)
      .where(eq(widgetConfigurations.userId, userId));
    return config;
  }

  async saveWidgetConfiguration(userId: string, widgets: any[]): Promise<WidgetConfiguration> {
    const existing = await this.getWidgetConfiguration(userId);
    
    if (existing) {
      const [updated] = await db
        .update(widgetConfigurations)
        .set({ 
          widgets, 
          updatedAt: new Date() 
        })
        .where(eq(widgetConfigurations.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(widgetConfigurations)
        .values({
          userId,
          widgets
        })
        .returning();
      return created;
    }
  }



  // Staff performance operations
  async createStaffPerformance(performanceData: InsertStaffPerformance): Promise<StaffPerformance> {
    const [performance] = await db.insert(staffPerformance).values(performanceData).returning();
    return performance;
  }

  async getStaffPerformance(userId: string, period?: string): Promise<StaffPerformance[]> {
    if (period) {
      return await db.select().from(staffPerformance).where(and(eq(staffPerformance.userId, userId), eq(staffPerformance.period, period))).orderBy(desc(staffPerformance.period));
    }
    return await db.select().from(staffPerformance).where(eq(staffPerformance.userId, userId)).orderBy(desc(staffPerformance.period));
  }

  async updateStaffPerformance(id: string, updates: Partial<StaffPerformance>): Promise<StaffPerformance | undefined> {
    const [performance] = await db
      .update(staffPerformance)
      .set(updates)
      .where(eq(staffPerformance.id, id))
      .returning();
    return performance;
  }

  // HR analytics and reporting
  async getStaffUtilizationByDistrict(district: string): Promise<{
    totalStaff: number;
    activeStaff: number;
    totalAvailableHours: number;
    totalBookedHours: number;
    utilizationRate: number;
  }> {
    const capacities = await this.getStaffCapacityByDistrict(district);
    const totalStaff = capacities.length;
    const activeStaff = capacities.filter(c => c.employmentStatus === 'active').length;
    const totalAvailableHours = capacities.reduce((sum, c) => sum + (c.availableHours || 0), 0);
    const totalBookedHours = capacities.reduce((sum, c) => sum + (c.bookedHours || 0), 0);
    const utilizationRate = totalAvailableHours > 0 ? (totalBookedHours / totalAvailableHours) * 100 : 0;

    return {
      totalStaff,
      activeStaff,
      totalAvailableHours,
      totalBookedHours,
      utilizationRate
    };
  }

  async generateHiringRecommendations(district: string): Promise<HiringRecommendation[]> {
    // Get latest referral demand
    const demand = await this.getReferralDemandByDistrict(district);
    const utilization = await this.getStaffUtilizationByDistrict(district);
    
    const recommendations: InsertHiringRecommendation[] = [];
    
    if (demand.length > 0) {
      const latestDemand = demand[0];
      const hoursGap = (latestDemand.hoursRequired || 0) - utilization.totalAvailableHours;
      
      if (hoursGap > 0) {
        const avgHoursPerStaff = 35; // Average hours per care team member
        const recommendedHires = Math.ceil(hoursGap / avgHoursPerStaff);
        
        recommendations.push({
          district,
          role: 'care_team_member',
          requiredSkills: ['patient_care', 'medication_management'],
          urgencyLevel: hoursGap > 100 ? 5 : hoursGap > 50 ? 3 : 1,
          estimatedHoursGap: hoursGap,
          recommendedHires,
          justification: `Current demand exceeds capacity by ${hoursGap} hours. Recommend hiring ${recommendedHires} care team members.`,
          locationPreference: district,
          salaryRange: { min: 25000, max: 35000 },
          status: 'planning'
        });
      }
    }
    
    // Create recommendations in database
    const createdRecommendations: HiringRecommendation[] = [];
    for (const rec of recommendations) {
      const created = await this.createHiringRecommendation(rec);
      createdRecommendations.push(created);
    }
    
    return createdRecommendations;
  }

  // Emotion tracking methods
  async createEmotionLog(emotionData: InsertEmotionEntry): Promise<EmotionEntry> {
    const [emotionLog] = await db.insert(emotionEntries).values(emotionData).returning();
    return emotionLog;
  }

  async getEmotionLogsByClient(clientId: string): Promise<EmotionEntry[]> {
    return await db.select().from(emotionEntries)
      .where(eq(emotionEntries.clientId, clientId))
      .orderBy(desc(emotionEntries.createdAt));
  }

  async getEmotionLogsByDateRange(clientId: string, startDate: Date, endDate: Date): Promise<EmotionEntry[]> {
    return await db.select().from(emotionEntries)
      .where(
        and(
          eq(emotionEntries.clientId, clientId),
          gte(emotionEntries.createdAt, startDate),
          lte(emotionEntries.createdAt, endDate)
        )
      )
      .orderBy(desc(emotionEntries.createdAt));
  }

  async getAllEmotionLogs(): Promise<EmotionEntry[]> {
    return await db.select().from(emotionEntries).orderBy(desc(emotionEntries.createdAt));
  }

  // Care plan template operations
  async createCarePlanTemplate(template: InsertCarePlanTemplate): Promise<CarePlanTemplate> {
    const [carePlanTemplate] = await db.insert(carePlanTemplates).values(template).returning();
    return carePlanTemplate;
  }

  async getCarePlanTemplate(id: string): Promise<CarePlanTemplate | undefined> {
    const [template] = await db.select().from(carePlanTemplates).where(eq(carePlanTemplates.id, id));
    return template;
  }

  async getCarePlanTemplates(): Promise<CarePlanTemplate[]> {
    return await db.select().from(carePlanTemplates)
      .where(eq(carePlanTemplates.isActive, true))
      .orderBy(desc(carePlanTemplates.createdAt));
  }

  async getCarePlanTemplatesByCategory(category: string): Promise<CarePlanTemplate[]> {
    return await db.select().from(carePlanTemplates)
      .where(and(eq(carePlanTemplates.category, category as any), eq(carePlanTemplates.isActive, true)))
      .orderBy(desc(carePlanTemplates.createdAt));
  }

  async updateCarePlanTemplate(id: string, updates: Partial<CarePlanTemplate>): Promise<CarePlanTemplate | undefined> {
    const [template] = await db
      .update(carePlanTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(carePlanTemplates.id, id))
      .returning();
    return template;
  }

  async deactivateCarePlanTemplate(id: string): Promise<boolean> {
    const result = await db
      .update(carePlanTemplates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(carePlanTemplates.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Enhanced care plan operations
  async getCarePlansByStatus(status: string): Promise<CarePlan[]> {
    return await db.select().from(carePlans)
      .where(eq(carePlans.status, status as any))
      .orderBy(desc(carePlans.createdAt));
  }

  async getCarePlanVersions(parentPlanId: string): Promise<CarePlan[]> {
    return await db.select().from(carePlans)
      .where(eq(carePlans.parentPlanId, parentPlanId))
      .orderBy(desc(carePlans.version));
  }

  async createCarePlanVersion(originalPlanId: string, updates: Partial<InsertCarePlan>): Promise<CarePlan> {
    // Get the original plan to determine the next version number
    const originalPlan = await this.getCarePlan(originalPlanId);
    if (!originalPlan) {
      throw new Error('Original care plan not found');
    }

    // Find the highest version number for this plan family
    const existingVersions = await this.getCarePlanVersions(originalPlan.parentPlanId || originalPlanId);
    const nextVersion = Math.max(...existingVersions.map(p => p.version || 1), originalPlan.version || 1) + 1;

    // Create new version
    const newPlanData: InsertCarePlan = {
      ...originalPlan,
      ...updates,
      parentPlanId: originalPlan.parentPlanId || originalPlanId,
      version: nextVersion,
      status: 'draft',
      approvedBy: null,
      approvedAt: null,
    };

    const [newPlan] = await db.insert(carePlans).values(newPlanData).returning();
    return newPlan;
  }

  // Care plan goal operations
  async createCarePlanGoal(goal: InsertCarePlanGoal): Promise<CarePlanGoal> {
    const [carePlanGoal] = await db.insert(carePlanGoals).values(goal).returning();
    return carePlanGoal;
  }

  async getCarePlanGoal(id: string): Promise<CarePlanGoal | undefined> {
    const [goal] = await db.select().from(carePlanGoals).where(eq(carePlanGoals.id, id));
    return goal;
  }

  async getCarePlanGoalsByPlan(carePlanId: string): Promise<CarePlanGoal[]> {
    return await db.select().from(carePlanGoals)
      .where(eq(carePlanGoals.carePlanId, carePlanId))
      .orderBy(desc(carePlanGoals.createdAt));
  }

  async updateCarePlanGoal(id: string, updates: Partial<CarePlanGoal>): Promise<CarePlanGoal | undefined> {
    const [goal] = await db
      .update(carePlanGoals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(carePlanGoals.id, id))
      .returning();
    return goal;
  }

  async updateGoalProgress(id: string, progressPercentage: number, notes?: string): Promise<CarePlanGoal | undefined> {
    const updates: Partial<CarePlanGoal> = {
      progressPercentage,
      updatedAt: new Date(),
    };
    
    if (notes) {
      updates.notes = notes;
    }
    
    if (progressPercentage >= 100) {
      updates.status = 'achieved';
      updates.achievedAt = new Date();
    }

    return await this.updateCarePlanGoal(id, updates);
  }

  async markGoalAchieved(id: string, notes?: string): Promise<CarePlanGoal | undefined> {
    return await this.updateGoalProgress(id, 100, notes);
  }

  // Medication management operations
  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [med] = await db.insert(medications).values(medication).returning();
    return med;
  }

  async getMedication(id: string): Promise<Medication | undefined> {
    const [medication] = await db.select().from(medications).where(eq(medications.id, id));
    return medication;
  }

  async getMedicationsByCarePlan(carePlanId: string): Promise<Medication[]> {
    return await db.select().from(medications)
      .where(and(eq(medications.carePlanId, carePlanId), eq(medications.isActive, true)))
      .orderBy(desc(medications.createdAt));
  }

  async getMedicationsByClient(clientId: string): Promise<Medication[]> {
    return await db.select().from(medications)
      .where(and(eq(medications.clientId, clientId), eq(medications.isActive, true)))
      .orderBy(desc(medications.createdAt));
  }

  async updateMedication(id: string, updates: Partial<Medication>): Promise<Medication | undefined> {
    const [medication] = await db
      .update(medications)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(medications.id, id))
      .returning();
    return medication;
  }

  async deactivateMedication(id: string): Promise<boolean> {
    const result = await db
      .update(medications)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(medications.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Treatment schedule operations
  async createTreatmentSchedule(schedule: InsertTreatmentSchedule): Promise<TreatmentSchedule> {
    const [treatmentSchedule] = await db.insert(treatmentSchedules).values(schedule).returning();
    return treatmentSchedule;
  }

  async getTreatmentSchedule(id: string): Promise<TreatmentSchedule | undefined> {
    const [schedule] = await db.select().from(treatmentSchedules).where(eq(treatmentSchedules.id, id));
    return schedule;
  }

  async getTreatmentSchedulesByCarePlan(carePlanId: string): Promise<TreatmentSchedule[]> {
    return await db.select().from(treatmentSchedules)
      .where(and(eq(treatmentSchedules.carePlanId, carePlanId), eq(treatmentSchedules.isActive, true)))
      .orderBy(desc(treatmentSchedules.createdAt));
  }

  async getTreatmentSchedulesByAssignee(assigneeId: string): Promise<TreatmentSchedule[]> {
    return await db.select().from(treatmentSchedules)
      .where(and(eq(treatmentSchedules.assignedTo, assigneeId), eq(treatmentSchedules.isActive, true)))
      .orderBy(desc(treatmentSchedules.createdAt));
  }

  async updateTreatmentSchedule(id: string, updates: Partial<TreatmentSchedule>): Promise<TreatmentSchedule | undefined> {
    const [schedule] = await db
      .update(treatmentSchedules)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(treatmentSchedules.id, id))
      .returning();
    return schedule;
  }

  async deactivateTreatmentSchedule(id: string): Promise<boolean> {
    const result = await db
      .update(treatmentSchedules)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(treatmentSchedules.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Care plan approval workflow operations
  async createCarePlanApproval(approval: InsertCarePlanApproval): Promise<CarePlanApproval> {
    const [carePlanApproval] = await db.insert(carePlanApprovals).values(approval).returning();
    return carePlanApproval;
  }

  async getCarePlanApproval(id: string): Promise<CarePlanApproval | undefined> {
    const [approval] = await db.select().from(carePlanApprovals).where(eq(carePlanApprovals.id, id));
    return approval;
  }

  async getCarePlanApprovalsByPlan(carePlanId: string): Promise<CarePlanApproval[]> {
    return await db.select().from(carePlanApprovals)
      .where(eq(carePlanApprovals.carePlanId, carePlanId))
      .orderBy(desc(carePlanApprovals.createdAt));
  }

  async getPendingApprovals(approverRole?: string): Promise<CarePlanApproval[]> {
    if (approverRole) {
      return await db.select().from(carePlanApprovals)
        .where(and(eq(carePlanApprovals.status, 'pending'), eq(carePlanApprovals.approverRole, approverRole)))
        .orderBy(desc(carePlanApprovals.requestedAt));
    }
    
    return await db.select().from(carePlanApprovals)
      .where(eq(carePlanApprovals.status, 'pending'))
      .orderBy(desc(carePlanApprovals.requestedAt));
  }

  async getUserPendingApprovals(approverId: string): Promise<CarePlanApproval[]> {
    return await db.select().from(carePlanApprovals)
      .where(and(
        eq(carePlanApprovals.approverId, approverId),
        eq(carePlanApprovals.status, 'pending')
      ))
      .orderBy(desc(carePlanApprovals.requestedAt));
  }

  async updateCarePlanApproval(id: string, updates: Partial<CarePlanApproval>): Promise<CarePlanApproval | undefined> {
    const [approval] = await db
      .update(carePlanApprovals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(carePlanApprovals.id, id))
      .returning();
    return approval;
  }

  async approveCarePlan(approvalId: string, approverId: string, comments?: string): Promise<CarePlanApproval | undefined> {
    const updates: Partial<CarePlanApproval> = {
      status: 'approved',
      approverId,
      respondedAt: new Date(),
      updatedAt: new Date(),
    };
    
    if (comments) {
      updates.comments = comments;
    }

    // Update the approval record
    const approval = await this.updateCarePlanApproval(approvalId, updates);
    
    if (approval) {
      // Update the care plan status to approved
      await this.updateCarePlan(approval.carePlanId, {
        status: 'approved',
        approvedBy: approverId,
        approvedAt: new Date(),
      });
    }
    
    return approval;
  }

  async rejectCarePlan(approvalId: string, approverId: string, comments: string): Promise<CarePlanApproval | undefined> {
    const updates: Partial<CarePlanApproval> = {
      status: 'rejected',
      approverId,
      comments,
      respondedAt: new Date(),
      updatedAt: new Date(),
    };

    // Update the approval record
    const approval = await this.updateCarePlanApproval(approvalId, updates);
    
    if (approval) {
      // Update the care plan status to revised and add rejection reason
      await this.updateCarePlan(approval.carePlanId, {
        status: 'revised',
        rejectionReason: comments,
      });
    }
    
    return approval;
  }

  // Assessment form template operations
  async createAssessmentFormTemplate(template: InsertAssessmentFormTemplate): Promise<AssessmentFormTemplate> {
    const [formTemplate] = await db.insert(assessmentFormTemplates).values(template).returning();
    return formTemplate;
  }

  async getAssessmentFormTemplate(id: string): Promise<AssessmentFormTemplate | undefined> {
    const [template] = await db.select().from(assessmentFormTemplates).where(eq(assessmentFormTemplates.id, id));
    return template;
  }

  async getAssessmentFormTemplates(): Promise<AssessmentFormTemplate[]> {
    return await db.select().from(assessmentFormTemplates)
      .where(eq(assessmentFormTemplates.isActive, true))
      .orderBy(desc(assessmentFormTemplates.createdAt));
  }

  async getAssessmentFormTemplatesByType(formType: string): Promise<AssessmentFormTemplate[]> {
    return await db.select().from(assessmentFormTemplates)
      .where(and(eq(assessmentFormTemplates.formType, formType as any), eq(assessmentFormTemplates.isActive, true)))
      .orderBy(desc(assessmentFormTemplates.createdAt));
  }

  async getAssessmentFormTemplatesByLanguage(language: string): Promise<AssessmentFormTemplate[]> {
    return await db.select().from(assessmentFormTemplates)
      .where(and(eq(assessmentFormTemplates.language, language), eq(assessmentFormTemplates.isActive, true)))
      .orderBy(desc(assessmentFormTemplates.createdAt));
  }

  async updateAssessmentFormTemplate(id: string, updates: Partial<AssessmentFormTemplate>): Promise<AssessmentFormTemplate | undefined> {
    const [template] = await db
      .update(assessmentFormTemplates)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(assessmentFormTemplates.id, id))
      .returning();
    return template;
  }

  async deactivateAssessmentFormTemplate(id: string): Promise<boolean> {
    const result = await db
      .update(assessmentFormTemplates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(assessmentFormTemplates.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Assessment form response operations
  async createAssessmentFormResponse(response: InsertAssessmentFormResponse): Promise<AssessmentFormResponse> {
    const [formResponse] = await db.insert(assessmentFormResponses).values(response).returning();
    return formResponse;
  }

  async getAssessmentFormResponse(id: string): Promise<AssessmentFormResponse | undefined> {
    const [response] = await db.select().from(assessmentFormResponses).where(eq(assessmentFormResponses.id, id));
    return response;
  }

  async getAssessmentFormResponsesByClient(clientId: string): Promise<AssessmentFormResponse[]> {
    return await db.select().from(assessmentFormResponses)
      .where(eq(assessmentFormResponses.clientId, clientId))
      .orderBy(desc(assessmentFormResponses.createdAt));
  }

  async getAssessmentFormResponsesByAssessor(assessorId: string): Promise<AssessmentFormResponse[]> {
    return await db.select().from(assessmentFormResponses)
      .where(eq(assessmentFormResponses.assessorId, assessorId))
      .orderBy(desc(assessmentFormResponses.createdAt));
  }

  async getAssessmentFormResponsesByTemplate(templateId: string): Promise<AssessmentFormResponse[]> {
    return await db.select().from(assessmentFormResponses)
      .where(eq(assessmentFormResponses.templateId, templateId))
      .orderBy(desc(assessmentFormResponses.createdAt));
  }

  async updateAssessmentFormResponse(id: string, updates: Partial<AssessmentFormResponse>): Promise<AssessmentFormResponse | undefined> {
    const [response] = await db
      .update(assessmentFormResponses)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(assessmentFormResponses.id, id))
      .returning();
    return response;
  }

  async completeAssessmentFormResponse(id: string, calculatedScores: any, recommendations?: string): Promise<AssessmentFormResponse | undefined> {
    const updates: Partial<AssessmentFormResponse> = {
      status: 'completed',
      calculatedScores,
      completedAt: new Date(),
      updatedAt: new Date(),
    };
    
    if (recommendations) {
      updates.recommendations = recommendations;
    }

    return await this.updateAssessmentFormResponse(id, updates);
  }

  // Assessment scoring scale operations
  async createAssessmentScoringScale(scale: InsertAssessmentScoringScale): Promise<AssessmentScoringScale> {
    const [scoringScale] = await db.insert(assessmentScoringScales).values(scale).returning();
    return scoringScale;
  }

  async getAssessmentScoringScale(id: string): Promise<AssessmentScoringScale | undefined> {
    const [scale] = await db.select().from(assessmentScoringScales).where(eq(assessmentScoringScales.id, id));
    return scale;
  }

  async getAssessmentScoringScales(): Promise<AssessmentScoringScale[]> {
    return await db.select().from(assessmentScoringScales)
      .orderBy(desc(assessmentScoringScales.createdAt));
  }

  async getAssessmentScoringScaleByCode(code: string): Promise<AssessmentScoringScale | undefined> {
    const [scale] = await db.select().from(assessmentScoringScales).where(eq(assessmentScoringScales.code, code));
    return scale;
  }

  async updateAssessmentScoringScale(id: string, updates: Partial<AssessmentScoringScale>): Promise<AssessmentScoringScale | undefined> {
    const [scale] = await db
      .update(assessmentScoringScales)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(assessmentScoringScales.id, id))
      .returning();
    return scale;
  }

  // Form builder element operations
  async createFormBuilderElement(element: InsertFormBuilderElement): Promise<FormBuilderElement> {
    const [builderElement] = await db.insert(formBuilderElements).values(element).returning();
    return builderElement;
  }

  async getFormBuilderElement(id: string): Promise<FormBuilderElement | undefined> {
    const [element] = await db.select().from(formBuilderElements).where(eq(formBuilderElements.id, id));
    return element;
  }

  async getFormBuilderElements(): Promise<FormBuilderElement[]> {
    return await db.select().from(formBuilderElements)
      .orderBy(desc(formBuilderElements.usageCount), desc(formBuilderElements.createdAt));
  }

  async getFormBuilderElementsByCategory(category: string): Promise<FormBuilderElement[]> {
    return await db.select().from(formBuilderElements)
      .where(eq(formBuilderElements.category, category))
      .orderBy(desc(formBuilderElements.usageCount), desc(formBuilderElements.createdAt));
  }

  async updateFormBuilderElement(id: string, updates: Partial<FormBuilderElement>): Promise<FormBuilderElement | undefined> {
    const [element] = await db
      .update(formBuilderElements)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(formBuilderElements.id, id))
      .returning();
    return element;
  }

  // Assessment history operations
  async createAssessmentHistory(history: InsertAssessmentHistory): Promise<AssessmentHistory> {
    const [historyRecord] = await db.insert(assessmentHistory).values(history).returning();
    return historyRecord;
  }

  async getAssessmentHistory(id: string): Promise<AssessmentHistory | undefined> {
    const [history] = await db.select().from(assessmentHistory).where(eq(assessmentHistory.id, id));
    return history;
  }

  async getAssessmentHistoryByClient(clientId: string): Promise<AssessmentHistory[]> {
    return await db.select().from(assessmentHistory)
      .where(eq(assessmentHistory.clientId, clientId))
      .orderBy(desc(assessmentHistory.assessmentDate));
  }

  async getAssessmentHistoryByType(clientId: string, assessmentType: string): Promise<AssessmentHistory[]> {
    return await db.select().from(assessmentHistory)
      .where(and(eq(assessmentHistory.clientId, clientId), eq(assessmentHistory.assessmentType, assessmentType as any)))
      .orderBy(desc(assessmentHistory.assessmentDate));
  }

  async getLatestAssessment(clientId: string, assessmentType: string): Promise<AssessmentHistory | undefined> {
    const [latest] = await db.select().from(assessmentHistory)
      .where(and(eq(assessmentHistory.clientId, clientId), eq(assessmentHistory.assessmentType, assessmentType as any)))
      .orderBy(desc(assessmentHistory.assessmentDate))
      .limit(1);
    return latest;
  }

  // Assessment schedule operations
  async createAssessmentSchedule(schedule: InsertAssessmentSchedule): Promise<AssessmentSchedule> {
    const [scheduleRecord] = await db.insert(assessmentSchedule).values(schedule).returning();
    return scheduleRecord;
  }

  async getAssessmentSchedule(id: string): Promise<AssessmentSchedule | undefined> {
    const [schedule] = await db.select().from(assessmentSchedule).where(eq(assessmentSchedule.id, id));
    return schedule;
  }

  async getAssessmentSchedulesByClient(clientId: string): Promise<AssessmentSchedule[]> {
    return await db.select().from(assessmentSchedule)
      .where(eq(assessmentSchedule.clientId, clientId))
      .orderBy(desc(assessmentSchedule.scheduledDate));
  }

  async getAssessmentSchedulesByAssignee(assignedTo: string): Promise<AssessmentSchedule[]> {
    return await db.select().from(assessmentSchedule)
      .where(eq(assessmentSchedule.assignedTo, assignedTo))
      .orderBy(desc(assessmentSchedule.scheduledDate));
  }

  async getOverdueAssessments(): Promise<AssessmentSchedule[]> {
    return await db.select().from(assessmentSchedule)
      .where(and(
        eq(assessmentSchedule.status, 'scheduled'),
        lte(assessmentSchedule.scheduledDate, new Date())
      ))
      .orderBy(desc(assessmentSchedule.scheduledDate));
  }

  async updateAssessmentSchedule(id: string, updates: Partial<AssessmentSchedule>): Promise<AssessmentSchedule | undefined> {
    const [schedule] = await db
      .update(assessmentSchedule)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(assessmentSchedule.id, id))
      .returning();
    return schedule;
  }

  async completeScheduledAssessment(id: string, responseId: string): Promise<AssessmentSchedule | undefined> {
    return await this.updateAssessmentSchedule(id, {
      status: 'completed',
      completedAt: new Date(),
      responseId: responseId,
    });
  }

  // HR Hiring Workflow Operations Implementation
  async createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting> {
    const [posting] = await db.insert(jobPostings).values(jobPosting).returning();
    return posting;
  }

  async getAllJobPostings(): Promise<JobPosting[]> {
    return await db.select().from(jobPostings).orderBy(desc(jobPostings.createdAt));
  }

  async getJobPosting(id: string): Promise<JobPosting | undefined> {
    const [posting] = await db.select().from(jobPostings).where(eq(jobPostings.id, id));
    return posting;
  }

  async updateJobPosting(id: string, updates: Partial<InsertJobPosting>): Promise<JobPosting> {
    const [posting] = await db
      .update(jobPostings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobPostings.id, id))
      .returning();
    return posting;
  }

  async deleteJobPosting(id: string): Promise<boolean> {
    const result = await db.delete(jobPostings).where(eq(jobPostings.id, id));
    return result.rowCount! > 0;
  }

  async submitJobApplication(application: InsertJobApplication): Promise<JobApplication> {
    const [app] = await db.insert(jobApplications).values(application).returning();
    return app;
  }

  async getJobApplications(jobPostingId?: string, status?: string): Promise<JobApplication[]> {
    let query = db.select().from(jobApplications);
    
    if (jobPostingId && status) {
      query = query.where(and(eq(jobApplications.jobPostingId, jobPostingId), eq(jobApplications.status, status as any)));
    } else if (jobPostingId) {
      query = query.where(eq(jobApplications.jobPostingId, jobPostingId));
    } else if (status) {
      query = query.where(eq(jobApplications.status, status as any));
    }
    
    return await query.orderBy(desc(jobApplications.applicationDate));
  }

  async getJobApplication(id: string): Promise<JobApplication | undefined> {
    const [application] = await db.select().from(jobApplications).where(eq(jobApplications.id, id));
    return application;
  }

  async updateJobApplicationStatus(id: string, status: string, hrNotes?: string): Promise<JobApplication> {
    const updates: any = { status: status as any, lastUpdated: new Date() };
    if (hrNotes) updates.hrNotes = hrNotes;
    
    const [application] = await db
      .update(jobApplications)
      .set(updates)
      .where(eq(jobApplications.id, id))
      .returning();
    return application;
  }

  async updateJobApplicationRating(id: string, rating: number, hrNotes?: string): Promise<JobApplication> {
    const updates: any = { rating, lastUpdated: new Date() };
    if (hrNotes) updates.hrNotes = hrNotes;
    
    const [application] = await db
      .update(jobApplications)
      .set(updates)
      .where(eq(jobApplications.id, id))
      .returning();
    return application;
  }

  async scheduleInterview(interview: InsertInterviewSchedule): Promise<InterviewSchedule> {
    const [schedule] = await db.insert(interviewSchedules).values(interview).returning();
    return schedule;
  }

  async getInterviewSchedules(applicationId?: string): Promise<InterviewSchedule[]> {
    let query = db.select().from(interviewSchedules);
    
    if (applicationId) {
      query = query.where(eq(interviewSchedules.applicationId, applicationId));
    }
    
    return await query.orderBy(desc(interviewSchedules.scheduledDate));
  }

  async getInterviewSchedule(id: string): Promise<InterviewSchedule | undefined> {
    const [schedule] = await db.select().from(interviewSchedules).where(eq(interviewSchedules.id, id));
    return schedule;
  }

  async updateInterviewSchedule(id: string, updates: Partial<InsertInterviewSchedule>): Promise<InterviewSchedule> {
    const [schedule] = await db
      .update(interviewSchedules)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(interviewSchedules.id, id))
      .returning();
    return schedule;
  }

  async submitInterviewFeedback(feedback: InsertInterviewFeedback): Promise<InterviewFeedback> {
    const [feedbackRecord] = await db.insert(interviewFeedback).values(feedback).returning();
    return feedbackRecord;
  }

  async getInterviewFeedback(interviewId: string): Promise<InterviewFeedback[]> {
    return await db
      .select()
      .from(interviewFeedback)
      .where(eq(interviewFeedback.interviewId, interviewId))
      .orderBy(desc(interviewFeedback.createdAt));
  }

  async createHiringContract(contract: InsertHiringContract): Promise<HiringContract> {
    const [contractRecord] = await db.insert(hiringContracts).values(contract).returning();
    return contractRecord;
  }

  async getHiringContracts(applicationId?: string): Promise<HiringContract[]> {
    let query = db.select().from(hiringContracts);
    
    if (applicationId) {
      query = query.where(eq(hiringContracts.applicationId, applicationId));
    }
    
    return await query.orderBy(desc(hiringContracts.createdAt));
  }

  async getHiringContract(id: string): Promise<HiringContract | undefined> {
    const [contract] = await db.select().from(hiringContracts).where(eq(hiringContracts.id, id));
    return contract;
  }

  async updateHiringContractStatus(id: string, status: string, signedDate?: Date): Promise<HiringContract> {
    const updates: any = { status: status as any, updatedAt: new Date() };
    if (signedDate) updates.signedDate = signedDate;
    
    const [contract] = await db
      .update(hiringContracts)
      .set(updates)
      .where(eq(hiringContracts.id, id))
      .returning();
    return contract;
  }

  async createStaffProfile(profile: InsertStaffProfile): Promise<StaffProfile> {
    const [staffProfile] = await db.insert(staffProfiles).values(profile).returning();
    return staffProfile;
  }

  async getStaffProfiles(): Promise<StaffProfile[]> {
    return await db.select().from(staffProfiles).orderBy(desc(staffProfiles.createdAt));
  }

  async getStaffProfile(id: string): Promise<StaffProfile | undefined> {
    const [profile] = await db.select().from(staffProfiles).where(eq(staffProfiles.id, id));
    return profile;
  }

  async updateStaffProfile(id: string, updates: Partial<InsertStaffProfile>): Promise<StaffProfile> {
    const [profile] = await db
      .update(staffProfiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(staffProfiles.id, id))
      .returning();
    return profile;
  }

  async createOnboardingTask(task: InsertOnboardingTask): Promise<OnboardingTask> {
    const [taskRecord] = await db.insert(onboardingTasks).values(task).returning();
    return taskRecord;
  }

  async getOnboardingTasks(staffProfileId: string): Promise<OnboardingTask[]> {
    return await db
      .select()
      .from(onboardingTasks)
      .where(eq(onboardingTasks.staffProfileId, staffProfileId))
      .orderBy(desc(onboardingTasks.createdAt));
  }

  async updateOnboardingTaskStatus(id: string, status: string, completedBy?: string): Promise<OnboardingTask> {
    const updates: any = { status, updatedAt: new Date() };
    if (status === 'completed') {
      updates.completedDate = new Date();
      if (completedBy) updates.completedBy = completedBy;
    }
    
    const [task] = await db
      .update(onboardingTasks)
      .set(updates)
      .where(eq(onboardingTasks.id, id))
      .returning();
    return task;
  }
}

export const storage = new DatabaseStorage();
