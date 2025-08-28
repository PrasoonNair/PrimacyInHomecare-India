import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  timestamp,
  integer,
  boolean,
  decimal,
  pgEnum,
  jsonb,
  index,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User roles enum
export const userRoleEnum = pgEnum("user_role", [
  "general_manager",
  "administrator", 
  "implementor",
  "care_team_member",
  "client",
  "family_member",
  "hr",
  "finance"
]);

// User status enum
export const userStatusEnum = pgEnum("user_status", ["active", "inactive", "suspended"]);

// Emotion enum for emotion tracking
export const emotionEnum = pgEnum("emotion", [
  "very_happy",
  "happy", 
  "neutral",
  "sad",
  "very_sad",
  "anxious",
  "stressed",
  "calm",
  "energetic",
  "tired"
]);

// Sentiment enum for overall sentiment analysis
export const sentimentEnum = pgEnum("sentiment", ["positive", "neutral", "negative"]);

// Users table - allows multiple roles per email
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(), // Removed unique constraint
  username: varchar("username").unique(), // New: unique username for role-based login
  passwordHash: varchar("password_hash"), // New: hashed password
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull().default("client"),
  status: userStatusEnum("status").notNull().default("active"),
  phoneNumber: varchar("phone_number"),
  address: text("address"),
  district: varchar("district"),
  language: varchar("language").default("en"),
  authMethod: varchar("auth_method").notNull().default("replit"), // "replit" or "password"
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  grantedBy: varchar("granted_by"), // Will be set up as foreign key after table creation
  replitUserId: varchar("replit_user_id").default(''), // Original Replit user ID (nullable for password auth)
}, (table) => [
  // Composite unique constraint: same email can have multiple roles, but not duplicate role per email
  index("unique_email_role").on(table.email, table.role),
  // Username should be unique when provided
  index("unique_username").on(table.username),
]);

// Clients table for extended client information
export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  age: integer("age"),
  medicalConditions: text("medical_conditions"),
  emergencyContact: varchar("emergency_contact"),
  emergencyContactPhone: varchar("emergency_contact_phone"),
  careNeeds: text("care_needs"),
  riskLevel: varchar("risk_level").default("low"), // low, medium, high, critical
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Referral status enum
export const referralStatusEnum = pgEnum("referral_status", [
  "new",
  "assigned", 
  "assessment_in_progress",
  "assessment_completed",
  "package_selection",
  "service_agreement_created",
  "service_agreement_signed",
  "care_workers_allocated",
  "service_active",
  "completed",
  "cancelled"
]);

// Referral priority enum
export const referralPriorityEnum = pgEnum("referral_priority", ["low", "standard", "urgent", "critical"]);

// Referrals table
export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  administratorId: varchar("administrator_id").references(() => users.id),
  implementorId: varchar("implementor_id").references(() => users.id),
  status: referralStatusEnum("status").notNull().default("new"),
  priority: referralPriorityEnum("priority").notNull().default("standard"),
  referralSource: varchar("referral_source"),
  referralReason: text("referral_reason"),
  assessmentDate: timestamp("assessment_date"),
  assignedDate: timestamp("assigned_date"),
  completedDate: timestamp("completed_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Care plan status enum
export const carePlanStatusEnum = pgEnum("care_plan_status", [
  "draft",
  "pending_approval", 
  "approved",
  "active",
  "under_review",
  "revised",
  "completed",
  "cancelled"
]);

// Care plan template categories
export const templateCategoryEnum = pgEnum("template_category", [
  "elderly_care",
  "disability_support", 
  "chronic_condition",
  "post_surgical",
  "mental_health",
  "rehabilitation",
  "palliative_care",
  "pediatric_care"
]);

// Priority levels
export const priorityLevelEnum = pgEnum("priority_level", ["low", "medium", "high", "critical"]);

// Care plan templates table
export const carePlanTemplates = pgTable("care_plan_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  category: templateCategoryEnum("category").notNull(),
  templateData: jsonb("template_data").notNull(), // Template structure
  goals: jsonb("goals"), // Default goals
  interventions: jsonb("interventions"), // Default interventions  
  medications: jsonb("medications"), // Default medications
  schedules: jsonb("schedules"), // Default schedules
  estimatedDuration: integer("estimated_duration"), // in days
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Enhanced care plans table
export const carePlans = pgTable("care_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  referralId: varchar("referral_id").references(() => referrals.id),
  templateId: varchar("template_id").references(() => carePlanTemplates.id),
  implementorId: varchar("implementor_id").notNull().references(() => users.id),
  version: integer("version").notNull().default(1),
  parentPlanId: varchar("parent_plan_id"), // For versioning
  status: carePlanStatusEnum("status").notNull().default("draft"),
  priority: priorityLevelEnum("priority").notNull().default("medium"),
  title: varchar("title").notNull(),
  description: text("description"),
  planDetails: jsonb("plan_details"), // Structured care plan data
  goals: jsonb("goals"), // Array of goal objects
  interventions: jsonb("interventions"), // Array of intervention objects
  medications: jsonb("medications"), // Medication details
  treatmentSchedules: jsonb("treatment_schedules"), // Treatment schedules
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  reviewDate: timestamp("review_date"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  rejectionReason: text("rejection_reason"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Care plan goals tracking
export const carePlanGoals = pgTable("care_plan_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carePlanId: varchar("care_plan_id").notNull().references(() => carePlans.id),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category"), // physical, cognitive, social, etc.
  priority: priorityLevelEnum("priority").notNull().default("medium"),
  targetDate: timestamp("target_date"),
  status: varchar("status").notNull().default("active"), // active, achieved, modified, cancelled
  progressPercentage: integer("progress_percentage").default(0),
  milestones: jsonb("milestones"), // Array of milestone objects
  metrics: jsonb("metrics"), // Measurement criteria
  notes: text("notes"),
  achievedAt: timestamp("achieved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Medication management
export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carePlanId: varchar("care_plan_id").notNull().references(() => carePlans.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  medicationName: varchar("medication_name").notNull(),
  dosage: varchar("dosage").notNull(),
  frequency: varchar("frequency").notNull(), // once daily, twice daily, etc.
  route: varchar("route"), // oral, topical, injection, etc.
  instructions: text("instructions"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  prescribedBy: varchar("prescribed_by"),
  managedBy: varchar("managed_by").references(() => users.id),
  sideEffects: text("side_effects"),
  contraindications: text("contraindications"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Treatment schedules
export const treatmentSchedules = pgTable("treatment_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carePlanId: varchar("care_plan_id").notNull().references(() => carePlans.id),
  title: varchar("title").notNull(),
  description: text("description"),
  treatmentType: varchar("treatment_type").notNull(), // therapy, exercise, medication, etc.
  frequency: varchar("frequency").notNull(), // daily, weekly, etc.
  duration: integer("duration"), // in minutes
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  scheduledTimes: jsonb("scheduled_times"), // Array of time slots
  assignedTo: varchar("assigned_to").references(() => users.id),
  instructions: text("instructions"),
  equipment: text("equipment"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Care plan approval workflow
export const carePlanApprovals = pgTable("care_plan_approvals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carePlanId: varchar("care_plan_id").notNull().references(() => carePlans.id),
  approverRole: varchar("approver_role").notNull(), // general_manager, administrator, etc.
  approverId: varchar("approver_id").references(() => users.id),
  status: varchar("status").notNull().default("pending"), // pending, approved, rejected, delegated
  comments: text("comments"),
  requestedBy: varchar("requested_by").notNull().references(() => users.id),
  requestedAt: timestamp("requested_at").defaultNow(),
  respondedAt: timestamp("responded_at"),
  priority: priorityLevelEnum("priority").notNull().default("medium"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Care team assignments
export const careTeamAssignments = pgTable("care_team_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carePlanId: varchar("care_plan_id").notNull().references(() => carePlans.id),
  caregiverId: varchar("caregiver_id").notNull().references(() => users.id),
  role: varchar("role"), // primary, backup, specialist
  assignedDate: timestamp("assigned_date").defaultNow(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Visit status enum
export const visitStatusEnum = pgEnum("visit_status", ["scheduled", "in_progress", "completed", "missed", "cancelled"]);

// Visits/appointments table
export const visits = pgTable("visits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  carePlanId: varchar("care_plan_id").notNull().references(() => carePlans.id),
  caregiverId: varchar("caregiver_id").notNull().references(() => users.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  scheduledDate: timestamp("scheduled_date").notNull(),
  checkInTime: timestamp("check_in_time"),
  checkOutTime: timestamp("check_out_time"),
  status: visitStatusEnum("status").notNull().default("scheduled"),
  visitType: varchar("visit_type").default("regular"), // regular, emergency, assessment, follow_up
  location: varchar("location"),
  checkInGpsCoordinates: varchar("check_in_gps_coordinates"),
  checkOutGpsCoordinates: varchar("check_out_gps_coordinates"),
  verificationMethod: varchar("verification_method"), // gps, qr_code, client_confirmation
  verificationData: jsonb("verification_data"),
  tasks: jsonb("tasks"), // Task checklist
  completedTasks: jsonb("completed_tasks"),
  notes: text("notes"),
  clientCondition: text("client_condition"),
  incidentReport: text("incident_report"),
  duration: integer("duration"), // in minutes
  plannedDuration: integer("planned_duration"), // planned duration in minutes
  actualDuration: integer("actual_duration"), // actual duration in minutes
  milesTraveled: decimal("miles_traveled", { precision: 10, scale: 2 }),
  transportationMode: varchar("transportation_mode"), // car, bike, public_transport, walking
  weatherConditions: varchar("weather_conditions"),
  emergencyContact: varchar("emergency_contact"),
  supervisorNotified: boolean("supervisor_notified").default(false),
  clientSignature: varchar("client_signature_url"),
  caregiverRating: integer("caregiver_rating"), // 1-5 rating from client
  visitPhotos: jsonb("visit_photos"), // Array of photo URLs
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alert severity enum (moved here before visit alerts)
export const alertSeverityEnum = pgEnum("alert_severity", ["info", "warning", "error", "critical"]);

// Visit verification system
export const visitVerifications = pgTable("visit_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: varchar("visit_id").notNull().references(() => visits.id),
  verificationType: varchar("verification_type").notNull(), // gps, qr_code, bluetooth, facial_recognition
  verificationData: jsonb("verification_data"),
  isVerified: boolean("is_verified").default(false),
  verificationScore: decimal("verification_score", { precision: 5, scale: 2 }), // confidence score 0-100
  verificationTime: timestamp("verification_time").defaultNow(),
  deviceInfo: jsonb("device_info"),
  ipAddress: varchar("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Visit alerts and notifications
export const visitAlerts = pgTable("visit_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  visitId: varchar("visit_id").notNull().references(() => visits.id),
  alertType: varchar("alert_type").notNull(), // missed, late_checkin, late_checkout, location_mismatch, emergency
  severity: alertSeverityEnum("severity").notNull().default("warning"),
  title: varchar("title").notNull(),
  message: text("message"),
  isResolved: boolean("is_resolved").default(false),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  escalationLevel: integer("escalation_level").default(1), // 1-5 escalation levels
  notificationsSent: jsonb("notifications_sent"), // Track who was notified
  createdAt: timestamp("created_at").defaultNow(),
});

// Visit scheduling preferences
export const visitSchedulePreferences = pgTable("visit_schedule_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  preferredTimeSlots: jsonb("preferred_time_slots"), // Array of preferred time ranges
  unavailableTimeSlots: jsonb("unavailable_time_slots"),
  preferredDays: jsonb("preferred_days"), // Array of preferred days of week
  caregiverPreferences: jsonb("caregiver_preferences"), // Preferred/blacklisted caregivers
  specialInstructions: text("special_instructions"),
  emergencyContact: varchar("emergency_contact"),
  alternateContact: varchar("alternate_contact"),
  accessInstructions: text("access_instructions"), // How to enter the property
  parkingInstructions: text("parking_instructions"),
  petInformation: text("pet_information"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Visit documentation templates
export const visitDocumentationTemplates = pgTable("visit_documentation_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  templateType: varchar("template_type").notNull(), // checklist, notes, assessment, incident_report
  fields: jsonb("fields"), // Dynamic field definitions
  isActive: boolean("is_active").default(true),
  usageCount: integer("usage_count").default(0),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alert status enum
export const alertStatusEnum = pgEnum("alert_status", ["active", "acknowledged", "resolved"]);

// Alerts table
export const alerts = pgTable("alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  severity: alertSeverityEnum("severity").notNull().default("info"),
  status: alertStatusEnum("status").notNull().default("active"),
  targetUserId: varchar("target_user_id").references(() => users.id),
  targetRole: userRoleEnum("target_role"),
  relatedEntityType: varchar("related_entity_type"), // referral, visit, client, etc.
  relatedEntityId: varchar("related_entity_id"),
  acknowledgedBy: varchar("acknowledged_by").references(() => users.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  resolvedBy: varchar("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Invoice status enum
export const invoiceStatusEnum = pgEnum("invoice_status", ["draft", "sent", "paid", "overdue", "cancelled"]);

// Payment method enum
export const paymentMethodEnum = pgEnum("payment_method", ["upi", "card", "bank_transfer", "cash", "cheque", "online"]);

// Insurance claim status enum
export const insuranceClaimStatusEnum = pgEnum("insurance_claim_status", ["pending", "submitted", "approved", "rejected", "partially_approved"]);

// XERO sync status enum
export const xeroSyncStatusEnum = pgEnum("xero_sync_status", ["pending", "synced", "failed", "manual"]);

// Invoices table
export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  carePlanId: varchar("care_plan_id").references(() => carePlans.id),
  invoiceNumber: varchar("invoice_number").unique().notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  gstAmount: decimal("gst_amount", { precision: 10, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: invoiceStatusEnum("status").notNull().default("draft"),
  issueDate: timestamp("issue_date").notNull(),
  dueDate: timestamp("due_date").notNull(),
  paidDate: timestamp("paid_date"),
  paymentMethod: paymentMethodEnum("payment_method"),
  gstNumber: varchar("gst_number"),
  billingAddress: text("billing_address"),
  itemDetails: jsonb("item_details"), // Structured invoice items
  xeroInvoiceId: varchar("xero_invoice_id"), // XERO integration
  xeroSyncStatus: xeroSyncStatusEnum("xero_sync_status").default("pending"),
  xeroSyncError: text("xero_sync_error"),
  lastSyncAt: timestamp("last_sync_at"),
  notes: text("notes"),
  terms: text("terms"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment tracking table
// Payments table for billing system
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull().references(() => invoices.id),
  paymentNumber: varchar("payment_number").unique().notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: paymentMethodEnum("payment_method").notNull(),
  paymentDate: timestamp("payment_date").notNull(),
  transactionId: varchar("transaction_id"),
  reference: varchar("reference"),
  notes: text("notes"),
  xeroPaymentId: varchar("xero_payment_id"),
  xeroSyncStatus: xeroSyncStatusEnum("xero_sync_status").default("pending"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insurance claims table
export const insuranceClaims = pgTable("insurance_claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull().references(() => invoices.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  claimNumber: varchar("claim_number").unique().notNull(),
  insuranceProvider: varchar("insurance_provider").notNull(),
  policyNumber: varchar("policy_number").notNull(),
  claimAmount: decimal("claim_amount", { precision: 10, scale: 2 }).notNull(),
  approvedAmount: decimal("approved_amount", { precision: 10, scale: 2 }),
  status: insuranceClaimStatusEnum("status").notNull().default("pending"),
  submissionDate: timestamp("submission_date"),
  approvalDate: timestamp("approval_date"),
  paymentDate: timestamp("payment_date"),
  rejectionReason: text("rejection_reason"),
  documents: jsonb("documents"), // Array of document URLs
  notes: text("notes"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payment reminders table
export const paymentReminders = pgTable("payment_reminders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull().references(() => invoices.id),
  reminderNumber: integer("reminder_number").notNull(), // 1st, 2nd, 3rd reminder
  sentDate: timestamp("sent_date").notNull(),
  method: varchar("method").notNull(), // email, sms, phone, letter
  recipientEmail: varchar("recipient_email"),
  recipientPhone: varchar("recipient_phone"),
  message: text("message"),
  isRead: boolean("is_read").default(false),
  nextReminderDate: timestamp("next_reminder_date"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// XERO integration settings table
export const xeroSettings = pgTable("xero_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tenantId: varchar("tenant_id").unique().notNull(),
  organizationName: varchar("organization_name"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tokenExpiresAt: timestamp("token_expires_at"),
  isActive: boolean("is_active").default(true),
  lastSyncAt: timestamp("last_sync_at"),
  syncFrequency: varchar("sync_frequency").default("daily"), // manual, hourly, daily, weekly
  autoSyncEnabled: boolean("auto_sync_enabled").default(false),
  defaultTaxRate: decimal("default_tax_rate", { precision: 5, scale: 2 }).default("18.00"), // GST rate
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Staff certifications table
export const staffCertifications = pgTable("staff_certifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: varchar("staff_id").notNull().references(() => users.id),
  certificationType: varchar("certification_type").notNull(),
  issuedBy: varchar("issued_by"),
  issueDate: timestamp("issue_date"),
  expiryDate: timestamp("expiry_date"),
  documentUrl: varchar("document_url"),
  isValid: boolean("is_valid").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Training records table
export const trainingRecords = pgTable("training_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: varchar("staff_id").notNull().references(() => users.id),
  trainingType: varchar("training_type").notNull(),
  trainingDate: timestamp("training_date").notNull(),
  completionStatus: varchar("completion_status").default("completed"), // completed, in_progress, failed
  score: integer("score"),
  certificateUrl: varchar("certificate_url"),
  validUntil: timestamp("valid_until"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Assessment status enum
export const assessmentStatusEnum = pgEnum("assessment_status", ["draft", "in_progress", "completed", "reviewed", "approved"]);

// HR Hiring Workflow Enums
export const applicationStatusEnum = pgEnum("application_status", [
  "submitted", "reviewing", "shortlisted", "interview_scheduled", 
  "interviewed", "selected", "rejected", "hired"
]);

export const employmentTypeEnum = pgEnum("employment_type", [
  "full_time", "part_time", "contract", "temporary", "internship"
]);

export const experienceLevelEnum = pgEnum("experience_level", [
  "entry", "mid", "senior", "lead", "executive"
]);

export const interviewTypeEnum = pgEnum("interview_type", [
  "phone", "video", "in_person", "panel", "technical"
]);

export const contractStatusEnum = pgEnum("contract_status", [
  "draft", "sent", "signed", "rejected", "expired"
]);

export const staffStatusEnum = pgEnum("staff_status", [
  "active", "probation", "suspended", "terminated", "resigned"
]);

// HR Hiring Workflow Tables
export const jobPostings = pgTable("job_postings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  department: varchar("department").notNull(),
  location: varchar("location").notNull(),
  employmentType: employmentTypeEnum("employment_type").notNull(),
  experienceLevel: experienceLevelEnum("experience_level").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements").notNull(),
  benefits: text("benefits"),
  salaryRange: varchar("salary_range"),
  urgency: varchar("urgency").default("standard"), // urgent, standard, low
  status: varchar("status").default("active"), // active, paused, closed
  maxApplications: integer("max_applications").default(100),
  preInterviewQuestions: jsonb("pre_interview_questions"), // Custom questions
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const jobApplications = pgTable("job_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobPostingId: varchar("job_posting_id").references(() => jobPostings.id),
  applicantName: varchar("applicant_name").notNull(),
  email: varchar("email").notNull(),
  phoneNumber: varchar("phone_number").notNull(),
  resumeUrl: varchar("resume_url"),
  coverLetter: text("cover_letter"),
  experience: integer("experience"), // years of experience
  currentLocation: varchar("current_location"),
  availableStartDate: timestamp("available_start_date"),
  expectedSalary: varchar("expected_salary"),
  preInterviewAnswers: jsonb("pre_interview_answers"),
  skillsAssessment: jsonb("skills_assessment"), // Technical/soft skills rating
  educationLevel: varchar("education_level"),
  certifications: text("certifications").array(),
  references: jsonb("references"), // Contact details of references
  portfolioUrl: varchar("portfolio_url"),
  status: applicationStatusEnum("status").default("submitted"),
  applicationDate: timestamp("application_date").defaultNow(),
  lastUpdated: timestamp("last_updated").defaultNow(),
  hrNotes: text("hr_notes"), // Internal HR notes
  rating: integer("rating"), // 1-10 rating by HR
});

export const interviewSchedules = pgTable("interview_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => jobApplications.id),
  interviewerIds: jsonb("interviewer_ids"), // Array of user IDs
  scheduledDate: timestamp("scheduled_date").notNull(),
  duration: integer("duration").default(60), // minutes
  interviewType: interviewTypeEnum("interview_type").notNull(),
  meetingLink: varchar("meeting_link"),
  location: varchar("location"),
  interviewRound: integer("interview_round").default(1), // 1st, 2nd round etc
  notes: text("notes"),
  reminderSent: boolean("reminder_sent").default(false),
  status: varchar("status").default("scheduled"), // scheduled, completed, cancelled, rescheduled
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const interviewFeedback = pgTable("interview_feedback", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  interviewId: varchar("interview_id").references(() => interviewSchedules.id),
  interviewerId: varchar("interviewer_id").references(() => users.id),
  technicalSkills: integer("technical_skills"), // 1-10 rating
  communicationSkills: integer("communication_skills"), // 1-10 rating
  culturalFit: integer("cultural_fit"), // 1-10 rating
  experience: integer("experience"), // 1-10 rating
  problemSolving: integer("problem_solving"), // 1-10 rating
  professionalism: integer("professionalism"), // 1-10 rating
  overall: integer("overall"), // 1-10 rating
  strengths: text("strengths"),
  concerns: text("concerns"),
  recommendation: varchar("recommendation"), // hire, no_hire, maybe, next_round
  comments: text("comments"),
  attendanceStatus: varchar("attendance_status").default("attended"), // attended, no_show, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const hiringContracts = pgTable("hiring_contracts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: varchar("application_id").references(() => jobApplications.id),
  contractType: employmentTypeEnum("contract_type").notNull(),
  position: varchar("position").notNull(),
  department: varchar("department").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"), // For contract/temporary roles
  salary: varchar("salary").notNull(),
  benefits: text("benefits"),
  workingHours: varchar("working_hours"), // e.g., "9 AM - 6 PM"
  probationPeriod: integer("probation_period").default(90), // days
  noticePeriod: integer("notice_period").default(30), // days
  contractTerms: text("contract_terms").notNull(),
  contractUrl: varchar("contract_url"), // PDF contract link
  status: contractStatusEnum("status").default("draft"),
  sentDate: timestamp("sent_date"),
  signedDate: timestamp("signed_date"),
  expiryDate: timestamp("expiry_date"),
  digitalSignature: text("digital_signature"),
  witnessSignature: text("witness_signature"),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const staffProfiles = pgTable("staff_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  applicationId: varchar("application_id").references(() => jobApplications.id),
  contractId: varchar("contract_id").references(() => hiringContracts.id),
  employeeId: varchar("employee_id").unique(),
  department: varchar("department").notNull(),
  position: varchar("position").notNull(),
  directManager: varchar("direct_manager").references(() => users.id),
  workLocation: varchar("work_location"), // office, remote, hybrid
  startDate: timestamp("start_date").notNull(),
  probationEndDate: timestamp("probation_end_date"),
  terminationDate: timestamp("termination_date"),
  certifications: jsonb("certifications"),
  skills: jsonb("skills"),
  performanceRating: integer("performance_rating"), // 1-10
  documents: jsonb("documents"), // ID proofs, certificates etc
  emergencyContact: jsonb("emergency_contact"),
  bankDetails: jsonb("bank_details"),
  medicalInfo: jsonb("medical_info"), // Allergies, medical conditions
  backgroundCheckStatus: varchar("background_check_status").default("pending"), // pending, cleared, failed
  onboardingStatus: varchar("onboarding_status").default("pending"), // pending, in_progress, completed
  status: staffStatusEnum("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const onboardingTasks = pgTable("onboarding_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  staffProfileId: varchar("staff_profile_id").references(() => staffProfiles.id),
  taskName: varchar("task_name").notNull(),
  description: text("description"),
  category: varchar("category"), // documentation, training, access, equipment
  priority: varchar("priority").default("medium"), // high, medium, low
  dueDate: timestamp("due_date"),
  assignedTo: varchar("assigned_to").references(() => users.id), // HR/Manager responsible
  status: varchar("status").default("pending"), // pending, in_progress, completed, overdue
  completedDate: timestamp("completed_date"),
  completedBy: varchar("completed_by").references(() => users.id),
  notes: text("notes"),
  attachments: jsonb("attachments"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessments table
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  referralId: varchar("referral_id").references(() => referrals.id),
  implementorId: varchar("implementor_id").notNull().references(() => users.id),
  assessmentType: varchar("assessment_type").notNull(), // initial, periodic, discharge
  status: assessmentStatusEnum("status").notNull().default("draft"),
  medicalHistory: text("medical_history"),
  currentMedications: text("current_medications"),
  mobilityLevel: varchar("mobility_level"),
  careLevel: varchar("care_level"),
  adlScore: integer("adl_score"), // Activities of Daily Living score
  iadlScore: integer("iadl_score"), // Instrumental Activities of Daily Living score
  cognitiveStatus: varchar("cognitive_status"),
  mentalHealthStatus: varchar("mental_health_status"),
  homeEnvironment: jsonb("home_environment"), // Home assessment data
  recommendedServices: jsonb("recommended_services"),
  visitFrequency: varchar("visit_frequency"),
  sessionDuration: integer("session_duration"), // in minutes
  specialRequirements: text("special_requirements"),
  goals: text("goals"),
  riskFactors: text("risk_factors"),
  equipmentNeeds: text("equipment_needs"),
  followUpDate: timestamp("follow_up_date"),
  reviewerId: varchar("reviewer_id").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Family member access table
export const familyMemberAccess = pgTable("family_member_access", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  familyMemberId: varchar("family_member_id").notNull().references(() => users.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  accessLevel: varchar("access_level").notNull(), // view_only, financial, decision_maker
  canViewSchedule: boolean("can_view_schedule").default(true),
  canViewReports: boolean("can_view_reports").default(true),
  canMakePayments: boolean("can_make_payments").default(false),
  canApproveDocuments: boolean("can_approve_documents").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document management table
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  documentType: varchar("document_type").notNull(), // consent, agreement, assessment, etc.
  relatedEntityType: varchar("related_entity_type"), // client, staff, referral
  relatedEntityId: varchar("related_entity_id"),
  fileUrl: varchar("file_url"),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  expiryDate: timestamp("expiry_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Shift status enum
export const shiftStatusEnum = pgEnum("shift_status", ["scheduled", "started", "completed", "missed", "cancelled"]);

// Shifts table for daily shift allocation and tracking
export const shifts = pgTable("shifts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caregiverId: varchar("caregiver_id").notNull().references(() => users.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  carePlanId: varchar("care_plan_id").references(() => carePlans.id),
  shiftDate: timestamp("shift_date").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  status: shiftStatusEnum("status").notNull().default("scheduled"),
  shiftType: varchar("shift_type").notNull(), // morning, afternoon, evening, night, overnight
  location: varchar("location"),
  tasks: jsonb("tasks"), // Assigned tasks for the shift
  notes: text("notes"),
  supervisorId: varchar("supervisor_id").references(() => users.id),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }),
  totalHours: decimal("total_hours", { precision: 4, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Daily shift reports table
export const dailyShiftReports = pgTable("daily_shift_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reportDate: timestamp("report_date").notNull(),
  districtId: varchar("district_id"),
  totalScheduledShifts: integer("total_scheduled_shifts").default(0),
  completedShifts: integer("completed_shifts").default(0),
  missedShifts: integer("missed_shifts").default(0),
  cancelledShifts: integer("cancelled_shifts").default(0),
  totalCaregivers: integer("total_caregivers").default(0),
  totalClients: integer("total_clients").default(0),
  totalHours: decimal("total_hours", { precision: 8, scale: 2 }).default('0'),
  averageShiftDuration: decimal("average_shift_duration", { precision: 4, scale: 2 }),
  reportData: jsonb("report_data"), // Detailed breakdown data
  generatedBy: varchar("generated_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Salary recommendation table
export const salaryRecommendations = pgTable("salary_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role").notNull(),
  experienceYears: integer("experience_years"),
  currentSalary: decimal("current_salary", { precision: 10, scale: 2 }),
  recommendedSalary: decimal("recommended_salary", { precision: 10, scale: 2 }).notNull(),
  minSalary: decimal("min_salary", { precision: 10, scale: 2 }).notNull(),
  maxSalary: decimal("max_salary", { precision: 10, scale: 2 }).notNull(),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }).notNull(),
  weeklyHours: integer("weekly_hours").notNull().default(48),
  calculationMethod: varchar("calculation_method"), // market_based, performance_based, experience_based
  performanceScore: decimal("performance_score", { precision: 3, scale: 2 }), // 0-10
  marketFactor: decimal("market_factor", { precision: 3, scale: 2 }).default('1.00'), // Adjustment factor
  notes: text("notes"),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvalStatus: varchar("approval_status").default("pending"), // pending, approved, rejected
  effectiveDate: timestamp("effective_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Timesheet entries for tracking actual work hours
export const timesheets = pgTable("timesheets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  shiftId: varchar("shift_id").references(() => shifts.id),
  date: timestamp("date").notNull(),
  clockIn: timestamp("clock_in").notNull(),
  clockOut: timestamp("clock_out"),
  breakMinutes: integer("break_minutes").default(0),
  totalHours: decimal("total_hours", { precision: 4, scale: 2 }),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }).notNull(),
  regularHours: decimal("regular_hours", { precision: 4, scale: 2 }).default('0'),
  overtimeHours: decimal("overtime_hours", { precision: 4, scale: 2 }).default('0'),
  holidayHours: decimal("holiday_hours", { precision: 4, scale: 2 }).default('0'),
  nightShiftHours: decimal("night_shift_hours", { precision: 4, scale: 2 }).default('0'),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }),
  status: varchar("status").default("draft"), // draft, submitted, approved, paid, disputed
  approvedBy: varchar("approved_by").references(() => users.id),
  approvalDate: timestamp("approval_date"),
  notes: text("notes"),
  clientId: varchar("client_id").references(() => clients.id),
  packageType: varchar("package_type"), // 2-6hrs, 8hrs, 12hrs, 24hrs, custom
  billingRate: decimal("billing_rate", { precision: 8, scale: 2 }), // Client billing rate
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Payroll summaries
export const payrollSummaries = pgTable("payroll_summaries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  payPeriodStart: timestamp("pay_period_start").notNull(),
  payPeriodEnd: timestamp("pay_period_end").notNull(),
  totalRegularHours: decimal("total_regular_hours", { precision: 6, scale: 2 }).default('0'),
  totalOvertimeHours: decimal("total_overtime_hours", { precision: 6, scale: 2 }).default('0'),
  totalHolidayHours: decimal("total_holiday_hours", { precision: 6, scale: 2 }).default('0'),
  totalNightHours: decimal("total_night_hours", { precision: 6, scale: 2 }).default('0'),
  regularPay: decimal("regular_pay", { precision: 10, scale: 2 }).default('0'),
  overtimePay: decimal("overtime_pay", { precision: 10, scale: 2 }).default('0'),
  holidayPay: decimal("holiday_pay", { precision: 10, scale: 2 }).default('0'),
  nightShiftPay: decimal("night_shift_pay", { precision: 10, scale: 2 }).default('0'),
  bonuses: decimal("bonuses", { precision: 10, scale: 2 }).default('0'),
  deductions: decimal("deductions", { precision: 10, scale: 2 }).default('0'),
  netPay: decimal("net_pay", { precision: 10, scale: 2 }).notNull(),
  grossPay: decimal("gross_pay", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar("payment_method"), // bank_transfer, cash, check
  paymentStatus: varchar("payment_status").default("pending"), // pending, processing, paid, failed
  paymentDate: timestamp("payment_date"),
  processedBy: varchar("processed_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Package billing rates configuration
export const billingRates = pgTable("billing_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  packageType: varchar("package_type").notNull().unique(), // 2-6hrs, 8hrs, 12hrs, 24hrs
  minHours: integer("min_hours").notNull(),
  maxHours: integer("max_hours").notNull(),
  baseRate: decimal("base_rate", { precision: 8, scale: 2 }).notNull(),
  discountPercentage: decimal("discount_percentage", { precision: 5, scale: 2 }).default('0'),
  finalRate: decimal("final_rate", { precision: 8, scale: 2 }).notNull(),
  currency: varchar("currency").default("INR"),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  effectiveFrom: timestamp("effective_from").notNull(),
  effectiveTo: timestamp("effective_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  client: one(clients, { fields: [users.id], references: [clients.userId] }),
  referralsAsAdmin: many(referrals, { relationName: "adminReferrals" }),
  referralsAsImplementor: many(referrals, { relationName: "implementorReferrals" }),
  carePlans: many(carePlans),
  careTeamAssignments: many(careTeamAssignments),
  visits: many(visits),
  certifications: many(staffCertifications),
  trainingRecords: many(trainingRecords),
  familyAccess: many(familyMemberAccess),
  documents: many(documents),
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  user: one(users, { fields: [clients.userId], references: [users.id] }),
  referrals: many(referrals),
  carePlans: many(carePlans),
  visits: many(visits),
  invoices: many(invoices),
  familyAccess: many(familyMemberAccess),
}));

export const referralsRelations = relations(referrals, ({ one, many }) => ({
  client: one(clients, { fields: [referrals.clientId], references: [clients.id] }),
  administrator: one(users, { fields: [referrals.administratorId], references: [users.id], relationName: "adminReferrals" }),
  implementor: one(users, { fields: [referrals.implementorId], references: [users.id], relationName: "implementorReferrals" }),
  carePlans: many(carePlans),
}));

export const carePlanTemplatesRelations = relations(carePlanTemplates, ({ one, many }) => ({
  createdBy: one(users, { fields: [carePlanTemplates.createdBy], references: [users.id] }),
  carePlans: many(carePlans),
}));

export const carePlansRelations = relations(carePlans, ({ one, many }) => ({
  client: one(clients, { fields: [carePlans.clientId], references: [clients.id] }),
  referral: one(referrals, { fields: [carePlans.referralId], references: [referrals.id] }),
  template: one(carePlanTemplates, { fields: [carePlans.templateId], references: [carePlanTemplates.id] }),
  implementor: one(users, { fields: [carePlans.implementorId], references: [users.id] }),
  approvedBy: one(users, { fields: [carePlans.approvedBy], references: [users.id] }),
  assignments: many(careTeamAssignments),
  visits: many(visits),
  invoices: many(invoices),
  shifts: many(shifts),
  goals: many(carePlanGoals),
  medications: many(medications),
  treatmentSchedules: many(treatmentSchedules),
  approvals: many(carePlanApprovals),
}));

export const carePlanGoalsRelations = relations(carePlanGoals, ({ one }) => ({
  carePlan: one(carePlans, { fields: [carePlanGoals.carePlanId], references: [carePlans.id] }),
}));

export const medicationsRelations = relations(medications, ({ one }) => ({
  carePlan: one(carePlans, { fields: [medications.carePlanId], references: [carePlans.id] }),
  client: one(clients, { fields: [medications.clientId], references: [clients.id] }),
  managedBy: one(users, { fields: [medications.managedBy], references: [users.id] }),
}));

export const treatmentSchedulesRelations = relations(treatmentSchedules, ({ one }) => ({
  carePlan: one(carePlans, { fields: [treatmentSchedules.carePlanId], references: [carePlans.id] }),
  assignedTo: one(users, { fields: [treatmentSchedules.assignedTo], references: [users.id] }),
}));

export const carePlanApprovalsRelations = relations(carePlanApprovals, ({ one }) => ({
  carePlan: one(carePlans, { fields: [carePlanApprovals.carePlanId], references: [carePlans.id] }),
  approver: one(users, { fields: [carePlanApprovals.approverId], references: [users.id] }),
  requestedBy: one(users, { fields: [carePlanApprovals.requestedBy], references: [users.id] }),
}));

export const shiftsRelations = relations(shifts, ({ one }) => ({
  caregiver: one(users, { fields: [shifts.caregiverId], references: [users.id] }),
  client: one(clients, { fields: [shifts.clientId], references: [clients.id] }),
  carePlan: one(carePlans, { fields: [shifts.carePlanId], references: [carePlans.id] }),
  supervisor: one(users, { fields: [shifts.supervisorId], references: [users.id] }),
}));

export const dailyShiftReportsRelations = relations(dailyShiftReports, ({ one }) => ({
  generatedBy: one(users, { fields: [dailyShiftReports.generatedBy], references: [users.id] }),
}));

// Visit Management Relations
export const visitsRelations = relations(visits, ({ one, many }) => ({
  carePlan: one(carePlans, { fields: [visits.carePlanId], references: [carePlans.id] }),
  caregiver: one(users, { fields: [visits.caregiverId], references: [users.id] }),
  client: one(clients, { fields: [visits.clientId], references: [clients.id] }),
  verifications: many(visitVerifications),
  visitAlerts: many(visitAlerts),
}));

export const visitVerificationsRelations = relations(visitVerifications, ({ one }) => ({
  visit: one(visits, { fields: [visitVerifications.visitId], references: [visits.id] }),
}));

export const visitAlertsRelations = relations(visitAlerts, ({ one }) => ({
  visit: one(visits, { fields: [visitAlerts.visitId], references: [visits.id] }),
  resolvedBy: one(users, { fields: [visitAlerts.resolvedBy], references: [users.id] }),
}));

export const visitSchedulePreferencesRelations = relations(visitSchedulePreferences, ({ one }) => ({
  client: one(clients, { fields: [visitSchedulePreferences.clientId], references: [clients.id] }),
}));

export const visitDocumentationTemplatesRelations = relations(visitDocumentationTemplates, ({ one }) => ({
  createdBy: one(users, { fields: [visitDocumentationTemplates.createdBy], references: [users.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCarePlanTemplateSchema = createInsertSchema(carePlanTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCarePlanSchema = createInsertSchema(carePlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCarePlanGoalSchema = createInsertSchema(carePlanGoals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMedicationSchema = createInsertSchema(medications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTreatmentScheduleSchema = createInsertSchema(treatmentSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCarePlanApprovalSchema = createInsertSchema(carePlanApprovals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVisitSchema = createInsertSchema(visits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVisitVerificationSchema = createInsertSchema(visitVerifications).omit({
  id: true,
  createdAt: true,
});

export const insertVisitAlertSchema = createInsertSchema(visitAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertVisitSchedulePreferenceSchema = createInsertSchema(visitSchedulePreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVisitDocumentationTemplateSchema = createInsertSchema(visitDocumentationTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAlertSchema = createInsertSchema(alerts).omit({
  id: true,
  createdAt: true,
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertShiftSchema = createInsertSchema(shifts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDailyShiftReportSchema = createInsertSchema(dailyShiftReports).omit({
  id: true,
  createdAt: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Document Management Enums
export const documentCategoryEnum = pgEnum("document_category", [
  "medical",
  "legal", 
  "consent",
  "assessment",
  "care_plan",
  "insurance",
  "identification",
  "photos",
  "videos",
  "other"
]);

export const documentAccessLevelEnum = pgEnum("document_access_level", [
  "public",
  "team_only", 
  "doctor_only",
  "admin_only"
]);

export const documentStatusEnum = pgEnum("document_status", [
  "active",
  "archived",
  "deleted"
]);

export const shareStatusEnum = pgEnum("share_status", [
  "active",
  "expired",
  "revoked"
]);

export const consentStatusEnum = pgEnum("consent_status", [
  "draft",
  "sent",
  "signed", 
  "expired",
  "declined"
]);

export const consentTypeEnum = pgEnum("consent_type", [
  "care_service",
  "medical_procedure",
  "information_sharing",
  "photography",
  "medication",
  "emergency_contact"
]);

// Document management tables
export const documentsManagement = pgTable("documents_management", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileName: varchar("file_name").notNull(),
  title: varchar("title").notNull(),
  description: text("description"),
  category: documentCategoryEnum("category").notNull(),
  subcategory: varchar("subcategory"),
  clientId: varchar("client_id").references(() => users.id),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  filePath: varchar("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  mimeType: varchar("mime_type").notNull(),
  isConfidential: boolean("is_confidential").default(false),
  accessLevel: documentAccessLevelEnum("access_level").default("team_only"),
  encryptionStatus: varchar("encryption_status").default("encrypted"),
  tags: text("tags").array(),
  medicalProvider: varchar("medical_provider"),
  relatedDiagnosis: varchar("related_diagnosis"),
  dateOfService: timestamp("date_of_service"),
  status: documentStatusEnum("status").default("active"),
  accessCount: integer("access_count").default(0),
  lastAccessed: timestamp("last_accessed"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document versions table
export const documentVersions = pgTable("document_versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documentsManagement.id, { onDelete: "cascade" }),
  version: varchar("version").notNull(),
  fileName: varchar("file_name").notNull(),
  filePath: varchar("file_path").notNull(),
  fileSize: integer("file_size").notNull(),
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  changeDescription: text("change_description"),
  isCurrentVersion: boolean("is_current_version").default(false),
  status: varchar("status").default("active"),
  checksumHash: varchar("checksum_hash"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Document shares table  
export const documentShares = pgTable("document_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").notNull().references(() => documentsManagement.id, { onDelete: "cascade" }),
  sharedWith: varchar("shared_with").notNull(),
  sharedWithName: varchar("shared_with_name").notNull(),
  sharedWithType: varchar("shared_with_type").notNull(), // 'family', 'care_team', 'external'
  sharedBy: varchar("shared_by").notNull().references(() => users.id),
  permissions: text("permissions").array(), // ['view', 'download', 'comment']
  expiryDate: timestamp("expiry_date"),
  status: shareStatusEnum("status").default("active"),
  shareUrl: varchar("share_url"),
  requiresPassword: boolean("requires_password").default(false),
  passwordHash: varchar("password_hash"),
  accessCount: integer("access_count").default(0),
  lastAccessed: timestamp("last_accessed"),
  message: text("message"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Consent forms table
export const consentForms = pgTable("consent_forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  type: consentTypeEnum("type").notNull(),
  status: consentStatusEnum("status").default("draft"),
  clientId: varchar("client_id").notNull().references(() => users.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  content: text("content").notNull(),
  version: varchar("version").default("v1.0"),
  isRequired: boolean("is_required").default(true),
  sentDate: timestamp("sent_date"),
  signedDate: timestamp("signed_date"),
  expiryDate: timestamp("expiry_date"),
  signedBy: varchar("signed_by").references(() => users.id),
  digitalSignature: text("digital_signature"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document access logs table
export const documentAccessLogs = pgTable("document_access_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  documentId: varchar("document_id").references(() => documentsManagement.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  action: varchar("action").notNull(), // 'view', 'download', 'share', 'encrypt', 'decrypt'
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for document management
export const insertDocumentManagementSchema = createInsertSchema(documentsManagement).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentVersionSchema = createInsertSchema(documentVersions).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentShareSchema = createInsertSchema(documentShares).omit({
  id: true,
  createdAt: true,
});

export const insertConsentFormSchema = createInsertSchema(consentForms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDocumentAccessLogSchema = createInsertSchema(documentAccessLogs).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type CarePlanTemplate = typeof carePlanTemplates.$inferSelect;
export type CarePlan = typeof carePlans.$inferSelect;
export type CarePlanGoal = typeof carePlanGoals.$inferSelect;
export type Medication = typeof medications.$inferSelect;
export type TreatmentSchedule = typeof treatmentSchedules.$inferSelect;
export type CarePlanApproval = typeof carePlanApprovals.$inferSelect;
export type Visit = typeof visits.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type StaffCertification = typeof staffCertifications.$inferSelect;
export type Document = typeof documents.$inferSelect;
export type Shift = typeof shifts.$inferSelect;
export type DailyShiftReport = typeof dailyShiftReports.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type InsertCarePlanTemplate = z.infer<typeof insertCarePlanTemplateSchema>;
export type InsertCarePlan = z.infer<typeof insertCarePlanSchema>;
export type InsertCarePlanGoal = z.infer<typeof insertCarePlanGoalSchema>;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type InsertTreatmentSchedule = z.infer<typeof insertTreatmentScheduleSchema>;
export type InsertCarePlanApproval = z.infer<typeof insertCarePlanApprovalSchema>;
export type InsertVisit = z.infer<typeof insertVisitSchema>;
export type InsertVisitVerification = z.infer<typeof insertVisitVerificationSchema>;
export type InsertVisitAlert = z.infer<typeof insertVisitAlertSchema>;
export type InsertVisitSchedulePreference = z.infer<typeof insertVisitSchedulePreferenceSchema>;
export type InsertVisitDocumentationTemplate = z.infer<typeof insertVisitDocumentationTemplateSchema>;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type InsertShift = z.infer<typeof insertShiftSchema>;
export type InsertDailyShiftReport = z.infer<typeof insertDailyShiftReportSchema>;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;

// Payment types (using existing payment tables)
export type Payment = typeof payments.$inferSelect;
export type InsuranceClaim = typeof insuranceClaims.$inferSelect;
export type PaymentReminder = typeof paymentReminders.$inferSelect;
export type XeroSettings = typeof xeroSettings.$inferSelect;

// Visit Management Types
export type VisitVerification = typeof visitVerifications.$inferSelect;
export type VisitAlert = typeof visitAlerts.$inferSelect;

// HR Hiring Workflow Insert Schemas
export const insertJobPostingSchema = createInsertSchema(jobPostings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertJobApplicationSchema = createInsertSchema(jobApplications).omit({
  id: true,
  applicationDate: true,
  lastUpdated: true,
});

export const insertInterviewScheduleSchema = createInsertSchema(interviewSchedules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInterviewFeedbackSchema = createInsertSchema(interviewFeedback).omit({
  id: true,
  createdAt: true,
});

export const insertHiringContractSchema = createInsertSchema(hiringContracts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStaffProfileSchema = createInsertSchema(staffProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOnboardingTaskSchema = createInsertSchema(onboardingTasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// HR Hiring Workflow Types
export type JobPosting = typeof jobPostings.$inferSelect;
export type JobApplication = typeof jobApplications.$inferSelect;
export type InterviewSchedule = typeof interviewSchedules.$inferSelect;
export type InterviewFeedback = typeof interviewFeedback.$inferSelect;
export type HiringContract = typeof hiringContracts.$inferSelect;
export type StaffProfile = typeof staffProfiles.$inferSelect;
export type OnboardingTask = typeof onboardingTasks.$inferSelect;

export type InsertJobPosting = z.infer<typeof insertJobPostingSchema>;
export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;
export type InsertInterviewSchedule = z.infer<typeof insertInterviewScheduleSchema>;
export type InsertInterviewFeedback = z.infer<typeof insertInterviewFeedbackSchema>;
export type InsertHiringContract = z.infer<typeof insertHiringContractSchema>;
export type InsertStaffProfile = z.infer<typeof insertStaffProfileSchema>;
export type InsertOnboardingTask = z.infer<typeof insertOnboardingTaskSchema>;
export type VisitSchedulePreference = typeof visitSchedulePreferences.$inferSelect;
export type VisitDocumentationTemplate = typeof visitDocumentationTemplates.$inferSelect;

// Emotion tracking table for sentiment analysis
export const emotionEntries = pgTable("emotion_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  emotion: emotionEnum("emotion").notNull(),
  sentiment: sentimentEnum("sentiment").notNull(),
  intensity: integer("intensity").notNull().default(5), // 1-10 scale
  notes: text("notes"),
  triggers: text("triggers").array(), // Array of trigger factors
  context: varchar("context"), // daily_checkin, post_visit, self_report, family_report
  recordedBy: varchar("recorded_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEmotionEntrySchema = createInsertSchema(emotionEntries).omit({
  id: true,
  createdAt: true,
});

export type EmotionEntry = typeof emotionEntries.$inferSelect;
export type InsertEmotionEntry = z.infer<typeof insertEmotionEntrySchema>;

// Task priority enum
export const taskPriorityEnum = pgEnum("task_priority", ["critical", "urgent", "high", "medium", "standard", "low"]);

// Task status enum  
export const taskStatusEnum = pgEnum("task_status", ["pending", "in_progress", "completed", "overdue", "cancelled"]);

// Tasks table for task management
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  priority: taskPriorityEnum("priority").notNull().default("standard"),
  status: taskStatusEnum("status").notNull().default("pending"),
  assignedToId: varchar("assigned_to_id").references(() => users.id),
  assignedTo: varchar("assigned_to"), // Display name
  dueDate: timestamp("due_date"),
  estimatedTime: varchar("estimated_time"),
  completedAt: timestamp("completed_at"),
  tags: varchar("tags").array(),
  category: varchar("category"),
  referralId: varchar("referral_id").references(() => referrals.id),
  clientId: varchar("client_id").references(() => clients.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

// Workflow stages for referral automation
export const workflowStages = pgTable("workflow_stages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referralId: varchar("referral_id").notNull().references(() => referrals.id),
  stageName: varchar("stage_name").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, in_progress, completed, delayed, escalated
  slaHours: integer("sla_hours").notNull(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  assigneeId: varchar("assignee_id").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Note: staffProfiles table is defined in HR hiring workflow section above

// Automated assignment logs
export const assignmentLogs = pgTable("assignment_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referralId: varchar("referral_id").notNull().references(() => referrals.id),
  assigneeId: varchar("assignee_id").notNull().references(() => users.id),
  matchScore: decimal("match_score", { precision: 5, scale: 2 }),
  matchFactors: jsonb("match_factors"), // {skill: 0.3, distance: 0.2, ...}
  assignmentMethod: varchar("assignment_method"), // auto, manual, reassigned
  assignedBy: varchar("assigned_by").references(() => users.id),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

// SLA tracking
export const slaTracking = pgTable("sla_tracking", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referralId: varchar("referral_id").notNull().references(() => referrals.id),
  stage: varchar("stage").notNull(),
  targetTime: timestamp("target_time").notNull(),
  actualTime: timestamp("actual_time"),
  isBreached: boolean("is_breached").default(false),
  escalatedTo: varchar("escalated_to").references(() => users.id),
  escalatedAt: timestamp("escalated_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Productivity metrics
export const productivityMetrics = pgTable("productivity_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  metricDate: timestamp("metric_date").notNull(),
  role: userRoleEnum("role").notNull(),
  assessmentsCompleted: integer("assessments_completed").default(0),
  visitsCompleted: integer("visits_completed").default(0),
  referralsProcessed: integer("referrals_processed").default(0),
  avgProcessingTime: decimal("avg_processing_time", { precision: 8, scale: 2 }), // hours
  slaCompliance: decimal("sla_compliance", { precision: 5, scale: 2 }), // percentage
  clientSatisfaction: decimal("client_satisfaction", { precision: 3, scale: 2 }), // 1-5 scale
  onTimeRate: decimal("on_time_rate", { precision: 5, scale: 2 }), // percentage
  utilizationRate: decimal("utilization_rate", { precision: 5, scale: 2 }), // percentage
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWorkflowStageSchema = createInsertSchema(workflowStages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Note: insertStaffProfileSchema is defined in HR hiring workflow section above

export const insertProductivityMetricSchema = createInsertSchema(productivityMetrics).omit({
  id: true,
  createdAt: true,
});

export type WorkflowStage = typeof workflowStages.$inferSelect;
export type ProductivityMetric = typeof productivityMetrics.$inferSelect;
export type InsertWorkflowStage = z.infer<typeof insertWorkflowStageSchema>;
export type InsertProductivityMetric = z.infer<typeof insertProductivityMetricSchema>;

// Assessment form types enum for India-specific forms
export const assessmentFormTypeEnum = pgEnum("assessment_form_type", [
  "initial_needs_assessment",
  "initial_risk_assessment", 
  "periodic_reassessment",
  "discharge_assessment",
  "emergency_assessment",
  "family_support_assessment",
  "functional_capacity_assessment",
  "cognitive_assessment",
  "nutritional_assessment",
  "medication_review",
  "care_plan_review"
]);

// Assessment form templates table for India-specific forms
export const assessmentFormTemplates = pgTable("assessment_form_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  formType: assessmentFormTypeEnum("form_type").notNull(),
  category: varchar("category").notNull(), // medical, social, functional, safety, etc.
  version: varchar("version").notNull().default("1.0"),
  language: varchar("language").notNull().default("en"), // en, hi, ta, mr, bn, etc.
  isActive: boolean("is_active").default(true),
  isStandardized: boolean("is_standardized").default(true), // standardized forms vs custom
  formStructure: jsonb("form_structure").notNull(), // Complete form definition
  scoringRules: jsonb("scoring_rules"), // Scoring and calculation rules
  validationRules: jsonb("validation_rules"), // Field validation rules
  requiredRoles: text("required_roles").array(), // roles that can use this form
  estimatedTime: integer("estimated_time"), // estimated completion time in minutes
  frequency: varchar("frequency"), // daily, weekly, monthly, quarterly, annually
  triggers: jsonb("triggers"), // conditions that trigger this assessment
  createdBy: varchar("created_by").notNull().references(() => users.id),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessment form responses table
export const assessmentFormResponses = pgTable("assessment_form_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: varchar("template_id").notNull().references(() => assessmentFormTemplates.id),
  assessmentId: varchar("assessment_id").references(() => assessments.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  assessorId: varchar("assessor_id").notNull().references(() => users.id), // who conducted the assessment
  assessmentType: assessmentFormTypeEnum("assessment_type").notNull(),
  status: varchar("status").notNull().default("draft"), // draft, in_progress, completed, reviewed, archived
  responses: jsonb("responses").notNull(), // all form responses
  calculatedScores: jsonb("calculated_scores"), // computed scores and totals
  riskLevel: varchar("risk_level"), // low, medium, high, critical
  recommendations: text("recommendations"),
  actionItems: jsonb("action_items"), // follow-up actions needed
  reviewerId: varchar("reviewer_id").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  nextAssessmentDue: timestamp("next_assessment_due"),
  isArchived: boolean("is_archived").default(false),
  completedAt: timestamp("completed_at"),
  startedAt: timestamp("started_at"),
  duration: integer("duration"), // actual completion time in minutes
  location: varchar("location"), // where assessment was conducted
  witnessSignature: text("witness_signature"), // family member or witness
  assessorSignature: text("assessor_signature"),
  clientConsent: boolean("client_consent").default(false),
  attachments: jsonb("attachments"), // file references
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessment scoring scales table for standardized scoring systems
export const assessmentScoringScales = pgTable("assessment_scoring_scales", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  code: varchar("code").notNull().unique(), // ADL, IADL, MMSE, etc.
  description: text("description"),
  category: varchar("category").notNull(), // functional, cognitive, behavioral, etc.
  minScore: integer("min_score").notNull(),
  maxScore: integer("max_score").notNull(),
  scoringMethod: varchar("scoring_method").notNull(), // sum, weighted, percentage, etc.
  interpretationGuide: jsonb("interpretation_guide"), // score ranges and meanings
  benchmarkData: jsonb("benchmark_data"), // population norms for India
  language: varchar("language").notNull().default("en"),
  isStandardized: boolean("is_standardized").default(true),
  references: text("references"), // research references
  validatedForIndia: boolean("validated_for_india").default(false),
  culturalAdaptations: text("cultural_adaptations"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Custom form builder elements table
export const formBuilderElements = pgTable("form_builder_elements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  elementType: varchar("element_type").notNull(), // text, number, select, checkbox, radio, scale, date, file, signature
  properties: jsonb("properties").notNull(), // all element configuration
  category: varchar("category"), // demographic, medical, functional, social, etc.
  isStandardized: boolean("is_standardized").default(false),
  usageCount: integer("usage_count").default(0),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Assessment history tracking table
export const assessmentHistory = pgTable("assessment_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  assessmentType: assessmentFormTypeEnum("assessment_type").notNull(),
  assessmentDate: timestamp("assessment_date").notNull(),
  assessorId: varchar("assessor_id").notNull().references(() => users.id),
  templateId: varchar("template_id").references(() => assessmentFormTemplates.id),
  responseId: varchar("response_id").references(() => assessmentFormResponses.id),
  overallScore: decimal("overall_score", { precision: 8, scale: 2 }),
  riskLevel: varchar("risk_level"),
  keyFindings: text("key_findings"),
  changeFromPrevious: jsonb("change_from_previous"), // comparison with previous assessment
  interventionsRecommended: text("interventions_recommended"),
  followUpScheduled: timestamp("follow_up_scheduled"),
  status: varchar("status").notNull(), // completed, reviewed, archived
  previousAssessmentId: varchar("previous_assessment_id"),
  metadata: jsonb("metadata"), // additional tracking data
  createdAt: timestamp("created_at").defaultNow(),
});

// Assessment reminders and scheduling table
export const assessmentSchedule = pgTable("assessment_schedule", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  assessmentType: assessmentFormTypeEnum("assessment_type").notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  assignedTo: varchar("assigned_to").notNull().references(() => users.id),
  priority: varchar("priority").notNull().default("standard"), // urgent, high, standard, low
  status: varchar("status").notNull().default("scheduled"), // scheduled, completed, overdue, cancelled
  reminderSent: boolean("reminder_sent").default(false),
  lastReminderSent: timestamp("last_reminder_sent"),
  completedAt: timestamp("completed_at"),
  responseId: varchar("response_id").references(() => assessmentFormResponses.id),
  notes: text("notes"),
  rescheduledFrom: timestamp("rescheduled_from"),
  rescheduledBy: varchar("rescheduled_by").references(() => users.id),
  autoScheduled: boolean("auto_scheduled").default(false), // system-generated vs manual
  recurringPattern: varchar("recurring_pattern"), // monthly, quarterly, annually
  nextOccurrence: timestamp("next_occurrence"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas for assessment forms
export const insertAssessmentFormTemplateSchema = createInsertSchema(assessmentFormTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  usageCount: true,
});

export const insertAssessmentFormResponseSchema = createInsertSchema(assessmentFormResponses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAssessmentScoringScaleSchema = createInsertSchema(assessmentScoringScales).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFormBuilderElementSchema = createInsertSchema(formBuilderElements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  usageCount: true,
});

export const insertAssessmentHistorySchema = createInsertSchema(assessmentHistory).omit({
  id: true,
  createdAt: true,
});

export const insertAssessmentScheduleSchema = createInsertSchema(assessmentSchedule).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types for assessment forms
export type AssessmentFormTemplate = typeof assessmentFormTemplates.$inferSelect;
export type AssessmentFormResponse = typeof assessmentFormResponses.$inferSelect;
export type AssessmentScoringScale = typeof assessmentScoringScales.$inferSelect;
export type FormBuilderElement = typeof formBuilderElements.$inferSelect;
export type AssessmentHistory = typeof assessmentHistory.$inferSelect;
export type AssessmentSchedule = typeof assessmentSchedule.$inferSelect;

export type InsertAssessmentFormTemplate = z.infer<typeof insertAssessmentFormTemplateSchema>;
export type InsertAssessmentFormResponse = z.infer<typeof insertAssessmentFormResponseSchema>;
export type InsertAssessmentScoringScale = z.infer<typeof insertAssessmentScoringScaleSchema>;
export type InsertFormBuilderElement = z.infer<typeof insertFormBuilderElementSchema>;
export type InsertAssessmentHistory = z.infer<typeof insertAssessmentHistorySchema>;
export type InsertAssessmentSchedule = z.infer<typeof insertAssessmentScheduleSchema>;

// Districts table for managing organizational districts
export const districts = pgTable("districts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  code: varchar("code").notNull().unique(),
  state: varchar("state").notNull(),
  region: varchar("region").notNull(),
  postcodes: varchar("postcodes").array().default(sql`ARRAY[]::varchar[]`), // Array of postcodes covered by this district
  primaryPostcode: varchar("primary_postcode"), // Main postcode for the district office
  coordinates: jsonb("coordinates"), // { lat: number, lng: number } for district center
  coverageRadius: integer("coverage_radius").default(25), // Coverage radius in kilometers
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull(),
  maxUsers: integer("max_users").default(50), // Maximum users allowed in district
  maxClients: integer("max_clients").default(200), // Maximum clients allowed
  allowedRoles: varchar("allowed_roles").array().default(sql`ARRAY['administrator', 'implementor', 'care_team_member']::varchar[]`), // Roles allowed in this district
  accessLevel: varchar("access_level").default("standard"), // standard, restricted, premium
  operatingHours: jsonb("operating_hours"), // District operating schedule
  emergencyContact: varchar("emergency_contact"),
  budgetLimit: decimal("budget_limit", { precision: 12, scale: 2 }),
  complianceLevel: varchar("compliance_level").default("basic"), // basic, hipaa, advanced
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// District access permissions table
export const districtAccessPermissions = pgTable("district_access_permissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  districtId: varchar("district_id").notNull().references(() => districts.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: userRoleEnum("role").notNull(),
  permissions: jsonb("permissions"), // Detailed permission object
  accessLevel: varchar("access_level").notNull().default("read"), // read, write, admin, owner
  canCreateReferrals: boolean("can_create_referrals").default(false),
  canAssignStaff: boolean("can_assign_staff").default(false),
  canViewReports: boolean("can_view_reports").default(true),
  canManageUsers: boolean("can_manage_users").default(false),
  canAccessFinancials: boolean("can_access_financials").default(false),
  canModifySettings: boolean("can_modify_settings").default(false),
  dataAccessScope: varchar("data_access_scope").default("own"), // own, team, district, all
  temporaryAccess: boolean("temporary_access").default(false),
  accessStartDate: timestamp("access_start_date").defaultNow(),
  accessEndDate: timestamp("access_end_date"),
  grantedBy: varchar("granted_by").notNull().references(() => users.id),
  isActive: boolean("is_active").default(true),
  lastAccessedAt: timestamp("last_accessed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Role permission templates table
export const rolePermissionTemplates = pgTable("role_permission_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roleName: varchar("role_name").notNull().unique(),
  displayName: varchar("display_name").notNull(),
  description: text("description"),
  defaultPermissions: jsonb("default_permissions").notNull(),
  isSystemRole: boolean("is_system_role").default(false),
  hierarchyLevel: integer("hierarchy_level").default(0), // 0=highest, 10=lowest
  canGrantRoles: varchar("can_grant_roles").array(), // Roles this role can grant to others
  maxSubordinates: integer("max_subordinates").default(10),
  requiredCertifications: varchar("required_certifications").array(),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// District compliance and audit logs
export const districtAuditLogs = pgTable("district_audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  districtId: varchar("district_id").notNull().references(() => districts.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  action: varchar("action").notNull(), // create, update, delete, access_grant, access_revoke
  entityType: varchar("entity_type").notNull(), // user, permission, setting, data
  entityId: varchar("entity_id"),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  ipAddress: varchar("ip_address"),
  userAgent: varchar("user_agent"),
  complianceFlags: varchar("compliance_flags").array(),
  riskLevel: varchar("risk_level").default("low"), // low, medium, high, critical
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertDistrictSchema = createInsertSchema(districts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDistrictAccessPermissionSchema = createInsertSchema(districtAccessPermissions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRolePermissionTemplateSchema = createInsertSchema(rolePermissionTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDistrictAuditLogSchema = createInsertSchema(districtAuditLogs).omit({
  id: true,
  timestamp: true,
});

export type District = typeof districts.$inferSelect;
export type InsertDistrict = z.infer<typeof insertDistrictSchema>;
export type DistrictAccessPermission = typeof districtAccessPermissions.$inferSelect;
export type InsertDistrictAccessPermission = z.infer<typeof insertDistrictAccessPermissionSchema>;
export type RolePermissionTemplate = typeof rolePermissionTemplates.$inferSelect;
export type InsertRolePermissionTemplate = z.infer<typeof insertRolePermissionTemplateSchema>;
export type DistrictAuditLog = typeof districtAuditLogs.$inferSelect;
export type InsertDistrictAuditLog = z.infer<typeof insertDistrictAuditLogSchema>;



// Care packages table
export const carePackages = pgTable("care_packages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  baseHoursPerWeek: integer("base_hours_per_week").notNull(),
  baseCostPerHour: decimal("base_cost_per_hour", { precision: 10, scale: 2 }).notNull(),
  includedServices: jsonb("included_services"), // Array of included services
  optionalServices: jsonb("optional_services"), // Array of optional add-ons
  targetConditions: text("target_conditions"), // Suitable for which conditions
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Service agreements table
export const serviceAgreements = pgTable("service_agreements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referralId: varchar("referral_id").notNull().references(() => referrals.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  packageId: varchar("package_id").notNull().references(() => carePackages.id),
  selectedOptionalServices: jsonb("selected_optional_services"), // Selected add-ons
  totalHoursPerWeek: integer("total_hours_per_week").notNull(),
  totalCostPerWeek: decimal("total_cost_per_week", { precision: 10, scale: 2 }).notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  agreementTerms: text("agreement_terms"),
  clientSignature: varchar("client_signature"),
  clientSignedAt: timestamp("client_signed_at"),
  guardianSignature: varchar("guardian_signature"),
  guardianSignedAt: timestamp("guardian_signed_at"),
  isSigned: boolean("is_signed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Care worker availability table
export const careWorkerAvailability = pgTable("care_worker_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  careWorkerId: varchar("care_worker_id").notNull().references(() => users.id),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Sunday, 1=Monday, etc.
  startTime: varchar("start_time").notNull(), // HH:MM format
  endTime: varchar("end_time").notNull(), // HH:MM format
  location: varchar("location"), // Base location
  coordinates: varchar("coordinates"), // GPS coordinates
  maxDistanceKm: integer("max_distance_km").default(10), // Maximum travel distance
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Care worker allocations table
export const careWorkerAllocations = pgTable("care_worker_allocations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceAgreementId: varchar("service_agreement_id").notNull().references(() => serviceAgreements.id),
  careWorkerId: varchar("care_worker_id").notNull().references(() => users.id),
  assignedBy: varchar("assigned_by").notNull().references(() => users.id),
  isPrimary: boolean("is_primary").default(false), // Primary or backup caregiver
  allocatedHours: integer("allocated_hours").notNull(), // Hours per week
  preferredSchedule: jsonb("preferred_schedule"), // Preferred days and times
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Notifications table for workflow alerts
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  type: varchar("type").notNull(), // referral_assigned, assessment_due, etc.
  relatedEntityType: varchar("related_entity_type"), // referral, assessment, etc.
  relatedEntityId: varchar("related_entity_id"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema exports for new tables

export const insertCarePackageSchema = createInsertSchema(carePackages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertServiceAgreementSchema = createInsertSchema(serviceAgreements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCareWorkerAvailabilitySchema = createInsertSchema(careWorkerAvailability).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCareWorkerAllocationSchema = createInsertSchema(careWorkerAllocations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// Types for new tables
export type CarePackage = typeof carePackages.$inferSelect;
export type ServiceAgreement = typeof serviceAgreements.$inferSelect;
export type CareWorkerAvailability = typeof careWorkerAvailability.$inferSelect;
export type CareWorkerAllocation = typeof careWorkerAllocations.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type InsertCarePackage = z.infer<typeof insertCarePackageSchema>;
export type InsertServiceAgreement = z.infer<typeof insertServiceAgreementSchema>;
export type InsertCareWorkerAvailability = z.infer<typeof insertCareWorkerAvailabilitySchema>;
export type InsertCareWorkerAllocation = z.infer<typeof insertCareWorkerAllocationSchema>;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

// Role-based login credentials table
export const roleCredentials = pgTable("role_credentials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").notNull().unique(),
  passwordHash: varchar("password_hash").notNull(),
  role: userRoleEnum("role").notNull(),
  district: varchar("district"),
  fullName: varchar("full_name").notNull(),
  email: varchar("email"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_username_role").on(table.username, table.role),
]);

// Password reset tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull(),
  token: varchar("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  used: boolean("used").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Login audit log
export const loginAuditLog = pgTable("login_audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username"),
  role: userRoleEnum("role"),
  ipAddress: varchar("ip_address"),
  userAgent: varchar("user_agent"),
  loginMethod: varchar("login_method").notNull(), // "password", "replit"
  success: boolean("success").notNull(),
  errorMessage: text("error_message"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Schema exports for authentication tables
export const insertRoleCredentialSchema = createInsertSchema(roleCredentials).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPasswordResetTokenSchema = createInsertSchema(passwordResetTokens).omit({
  id: true,
  createdAt: true,
});

export const insertLoginAuditLogSchema = createInsertSchema(loginAuditLog).omit({
  id: true,
  timestamp: true,
});

// Login request schemas
export const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["general_manager", "administrator", "implementor", "care_team_member", "client", "family_member", "hr", "finance"]),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const passwordResetSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

// Types for authentication tables
export type RoleCredential = typeof roleCredentials.$inferSelect;
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type LoginAuditLog = typeof loginAuditLog.$inferSelect;

// HR-specific enums
export const employmentStatusEnum = pgEnum("employment_status", [
  "active", "inactive", "on_leave", "terminated", "probation"
]);

export const hiringStatusEnum = pgEnum("hiring_status", [
  "planning", "open", "interviewing", "offer_made", "hired", "cancelled"
]);

export const skillLevelEnum = pgEnum("skill_level", [
  "beginner", "intermediate", "advanced", "expert"
]);

// Staff availability and capacity tracking
export const staffCapacity = pgTable("staff_capacity", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  district: varchar("district").notNull(),
  weeklyHours: integer("weekly_hours").notNull().default(40), // Total weekly working hours
  availableHours: integer("available_hours").notNull().default(40), // Current available hours
  bookedHours: integer("booked_hours").notNull().default(0), // Hours currently booked
  skills: text("skills").array().default([]), // Array of skill IDs/names
  certifications: text("certifications").array().default([]),
  employmentStatus: employmentStatusEnum("employment_status").notNull().default("active"),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Referral demand tracking
export const referralDemand = pgTable("referral_demand", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  district: varchar("district").notNull(),
  period: varchar("period").notNull(), // "YYYY-MM-DD" for daily, "YYYY-MM" for monthly
  totalReferrals: integer("total_referrals").notNull().default(0),
  hoursRequired: integer("hours_required").notNull().default(0), // Total hours needed
  hoursAvailable: integer("hours_available").notNull().default(0), // Staff hours available
  utilizationRate: decimal("utilization_rate", { precision: 5, scale: 2 }).default("0.00"), // Percentage
  skillsRequired: jsonb("skills_required").default({}), // { "skill_name": hours_needed }
  urgentReferrals: integer("urgent_referrals").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Hiring recommendations
export const hiringRecommendations = pgTable("hiring_recommendations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  district: varchar("district").notNull(),
  role: userRoleEnum("role").notNull(),
  requiredSkills: text("required_skills").array().default([]),
  urgencyLevel: integer("urgency_level").notNull().default(1), // 1-5 scale
  estimatedHoursGap: integer("estimated_hours_gap").notNull(), // Hours shortage
  recommendedHires: integer("recommended_hires").notNull().default(1),
  justification: text("justification"), // AI-generated reasoning
  locationPreference: varchar("location_preference"), // Specific area within district
  salaryRange: jsonb("salary_range").default({}), // { min: number, max: number }
  status: hiringStatusEnum("status").notNull().default("planning"),
  createdBy: varchar("created_by").references(() => users.id),
  approvedBy: varchar("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// HR metrics and analytics
export const hrMetrics = pgTable("hr_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  district: varchar("district"),
  metricType: varchar("metric_type").notNull(), // "staff_utilization", "hiring_efficiency", etc.
  period: varchar("period").notNull(), // "YYYY-MM-DD" format
  value: decimal("value", { precision: 10, scale: 2 }).notNull(),
  target: decimal("target", { precision: 10, scale: 2 }),
  metadata: jsonb("metadata").default({}), // Additional context
  createdAt: timestamp("created_at").defaultNow(),
});

// Staff performance tracking
export const staffPerformance = pgTable("staff_performance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  period: varchar("period").notNull(), // "YYYY-MM" for monthly reviews
  hoursWorked: integer("hours_worked").notNull().default(0),
  referralsHandled: integer("referrals_handled").notNull().default(0),
  clientSatisfaction: decimal("client_satisfaction", { precision: 3, scale: 2 }), // 0.00-5.00
  efficiencyScore: decimal("efficiency_score", { precision: 5, scale: 2 }), // Calculated score
  notes: text("notes"),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewDate: timestamp("review_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// HR schema exports
export const insertStaffCapacitySchema = createInsertSchema(staffCapacity).omit({
  id: true,
  lastUpdated: true,
  createdAt: true,
});

export const insertReferralDemandSchema = createInsertSchema(referralDemand).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHiringRecommendationSchema = createInsertSchema(hiringRecommendations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertHrMetricSchema = createInsertSchema(hrMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertStaffPerformanceSchema = createInsertSchema(staffPerformance).omit({
  id: true,
  createdAt: true,
});

// HR types
export type StaffCapacity = typeof staffCapacity.$inferSelect;
export type InsertStaffCapacity = z.infer<typeof insertStaffCapacitySchema>;
export type ReferralDemand = typeof referralDemand.$inferSelect;
export type InsertReferralDemand = z.infer<typeof insertReferralDemandSchema>;
export type HiringRecommendation = typeof hiringRecommendations.$inferSelect;
export type InsertHiringRecommendation = z.infer<typeof insertHiringRecommendationSchema>;
export type HrMetric = typeof hrMetrics.$inferSelect;
export type InsertHrMetric = z.infer<typeof insertHrMetricSchema>;
export type StaffPerformance = typeof staffPerformance.$inferSelect;
export type InsertStaffPerformance = z.infer<typeof insertStaffPerformanceSchema>;

export type InsertRoleCredential = z.infer<typeof insertRoleCredentialSchema>;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type InsertLoginAuditLog = z.infer<typeof insertLoginAuditLogSchema>;

export type LoginRequest = z.infer<typeof loginSchema>;
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;
export type PasswordReset = z.infer<typeof passwordResetSchema>;

// Salary and timesheet schemas
export const insertSalaryRecommendationSchema = createInsertSchema(salaryRecommendations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTimesheetSchema = createInsertSchema(timesheets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPayrollSummarySchema = createInsertSchema(payrollSummaries).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBillingRateSchema = createInsertSchema(billingRates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Salary and timesheet types
export type SalaryRecommendation = typeof salaryRecommendations.$inferSelect;
export type InsertSalaryRecommendation = z.infer<typeof insertSalaryRecommendationSchema>;
export type Timesheet = typeof timesheets.$inferSelect;
export type InsertTimesheet = z.infer<typeof insertTimesheetSchema>;
export type PayrollSummary = typeof payrollSummaries.$inferSelect;
export type InsertPayrollSummary = z.infer<typeof insertPayrollSummarySchema>;
export type BillingRate = typeof billingRates.$inferSelect;
export type InsertBillingRate = z.infer<typeof insertBillingRateSchema>;

// Payment-related insert schemas
export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertInsuranceClaimSchema = createInsertSchema(insuranceClaims).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentReminderSchema = createInsertSchema(paymentReminders).omit({
  id: true,
  createdAt: true,
});

export const insertXeroSettingsSchema = createInsertSchema(xeroSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Payment-related insert types
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertInsuranceClaim = z.infer<typeof insertInsuranceClaimSchema>;
export type InsertPaymentReminder = z.infer<typeof insertPaymentReminderSchema>;
export type InsertXeroSettings = z.infer<typeof insertXeroSettingsSchema>;

// Widget Configuration Table
export const widgetConfigurations = pgTable("widget_configurations", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  widgets: jsonb("widgets").notNull().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertWidgetConfigurationSchema = createInsertSchema(widgetConfigurations);
export type InsertWidgetConfiguration = z.infer<typeof insertWidgetConfigurationSchema>;
export type WidgetConfiguration = typeof widgetConfigurations.$inferSelect;

// India-Specific Compliance Tables

// DPDP Act 2023 Compliance - Consent Management
export const consentArtifacts = pgTable("consent_artifacts", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  subjectId: text("subject_id").notNull(), // Client or User ID
  consentType: text("consent_type").notNull(), // 'data_processing', 'telemedicine', 'abha_link'
  purpose: text("purpose").notNull(), // Purpose of data processing
  locale: text("locale").notNull().default('en'), // 'en', 'ml', 'hi'
  consentText: text("consent_text").notNull(), // Full consent text shown to user
  textHash: text("text_hash").notNull(), // SHA-256 hash for integrity
  grantedBy: text("granted_by").notNull(), // User who granted consent
  onBehalfOf: text("on_behalf_of"), // For guardians/caregivers
  signedBlob: text("signed_blob"), // Digital signature or attestation
  grantedAt: timestamp("granted_at").defaultNow(),
  revokedAt: timestamp("revoked_at"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  deviceFingerprint: text("device_fingerprint"),
  createdAt: timestamp("created_at").defaultNow(),
});

// ABDM (Ayushman Bharat Digital Mission) Integration
export const abhaLinks = pgTable("abha_links", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: 'cascade' }),
  abhaNumber: text("abha_number").notNull().unique(), // 14-digit ABHA number
  abhaAddress: text("abha_address"), // username@abdm format
  verifiedAt: timestamp("verified_at"),
  verificationMethod: text("verification_method"), // 'otp', 'biometric', 'aadhaar'
  consentArtifactId: text("consent_artifact_id").references(() => consentArtifacts.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Health Professional Registry (HPR) for clinicians
export const providerHpr = pgTable("provider_hpr", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  hprId: text("hpr_id").notNull().unique(), // HPR registry ID
  registrationNumber: text("registration_number"), // Professional license number
  profession: text("profession").notNull(), // 'doctor', 'nurse', 'physiotherapist'
  qualifications: jsonb("qualifications").default([]), // Array of qualification objects
  specializations: jsonb("specializations").default([]), // Array of specialization codes
  verifiedAt: timestamp("verified_at"),
  expiresAt: timestamp("expires_at"), // License expiry
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Health Facility Registry (HFR) for facilities
export const facilityHfr = pgTable("facility_hfr", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  facilityName: text("facility_name").notNull(),
  hfrId: text("hfr_id").notNull().unique(), // HFR registry ID
  facilityType: text("facility_type").notNull(), // 'hospital', 'clinic', 'home_care'
  address: text("address").notNull(),
  district: text("district").notNull(),
  state: text("state").default('Kerala'),
  pincode: text("pincode"),
  contactNumber: text("contact_number"),
  email: text("email"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Care Episodes - Linking referrals to visits to discharge
export const episodes = pgTable("episodes", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: 'cascade' }),
  abhaNumber: text("abha_number").references(() => abhaLinks.abhaNumber),
  episodeType: text("episode_type").notNull(), // 'acute', 'chronic', 'rehabilitation', 'palliative'
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  diagnosisCodes: jsonb("diagnosis_codes").default([]), // ICD-10 codes array
  snomedCodes: jsonb("snomed_codes").default([]), // SNOMED CT codes array
  riskLevel: text("risk_level").default('medium'), // 'low', 'medium', 'high', 'critical'
  status: text("status").default('active'), // 'active', 'completed', 'discharged', 'transferred'
  assignedTo: text("assigned_to").references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Clinical Assessments with standardized tools
export const clinicalAssessments = pgTable("clinical_assessments", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  episodeId: text("episode_id").references(() => episodes.id, { onDelete: 'cascade' }),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: 'cascade' }),
  assessmentType: text("assessment_type").notNull(), // 'barthel', 'berg', 'tug', 'gds_15', 'moca', 'mmse', 'mna', 'braden'
  score: integer("score"),
  maxScore: integer("max_score"),
  interpretation: text("interpretation"), // 'independent', 'minimal_help', 'moderate_help', 'severe_dependency'
  rawData: jsonb("raw_data").notNull(), // Complete assessment responses
  clinicianId: text("clinician_id").notNull().references(() => users.id),
  locale: text("locale").default('en'),
  completedAt: timestamp("completed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Medication Reconciliation for safety
export const medicationReconciliation = pgTable("medication_reconciliation", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: 'cascade' }),
  episodeId: text("episode_id").references(() => episodes.id),
  reconciliationType: text("reconciliation_type").notNull(), // 'admission', 'transfer', 'discharge', 'routine'
  previousMedications: jsonb("previous_medications").default([]),
  currentMedications: jsonb("current_medications").default([]),
  changesApproved: jsonb("changes_approved").default([]),
  discrepancies: jsonb("discrepancies").default([]),
  clinicianId: text("clinician_id").notNull().references(() => users.id),
  reviewedAt: timestamp("reviewed_at").defaultNow(),
  nextReviewDue: timestamp("next_review_due"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Vitals streaming from home monitoring devices
export const vitalsStream = pgTable("vitals_stream", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: 'cascade' }),
  deviceId: text("device_id"), // BLE device identifier
  vitalType: text("vital_type").notNull(), // 'blood_pressure', 'spo2', 'glucose', 'weight', 'temperature'
  value: text("value").notNull(), // JSON string for complex values like BP
  unit: text("unit").notNull(),
  isManualEntry: boolean("is_manual_entry").default(false),
  recordedBy: text("recorded_by"), // User ID if manual entry
  deviceTimestamp: timestamp("device_timestamp"),
  flags: jsonb("flags").default([]), // Alert flags: 'high', 'low', 'critical'
  receivedAt: timestamp("received_at").defaultNow(),
});

// Inventory kits for home care supplies
export const inventoryKits = pgTable("inventory_kits", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  kitName: text("kit_name").notNull(),
  kitType: text("kit_type").notNull(), // 'wound_care', 'diabetes_management', 'mobility_aids'
  items: jsonb("items").notNull(), // Array of items with quantities and costs
  totalCost: decimal("total_cost", { precision: 10, scale: 2 }),
  assignedTo: text("assigned_to").references(() => clients.id),
  deployedAt: timestamp("deployed_at"),
  expectedReturn: timestamp("expected_return"),
  status: text("status").default('available'), // 'available', 'deployed', 'returned', 'maintenance'
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// GST e-Invoice compliance
export const einvoiceIrn = pgTable("einvoice_irn", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: text("invoice_id").notNull().references(() => invoices.id, { onDelete: 'cascade' }),
  irn: text("irn").notNull().unique(), // Invoice Reference Number
  ackNo: text("ack_no"), // Acknowledgment number from IRP
  ackDt: timestamp("ack_dt"), // Acknowledgment date-time
  qrCodeData: text("qr_code_data"), // QR code JSON data
  signedInvoice: text("signed_invoice"), // Digitally signed invoice
  cancelledDate: timestamp("cancelled_date"),
  status: text("status").default('active'), // 'active', 'cancelled'
  irpResponse: jsonb("irp_response"), // Full IRP response for audit
  createdAt: timestamp("created_at").defaultNow(),
});

// UPI Autopay mandates for recurring payments
export const upiMandates = pgTable("upi_mandates", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: text("client_id").notNull().references(() => clients.id, { onDelete: 'cascade' }),
  umn: text("umn").notNull().unique(), // Unique Mandate Number
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  frequency: text("frequency").notNull(), // 'monthly', 'quarterly', 'yearly'
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  maxAmount: decimal("max_amount", { precision: 10, scale: 2 }),
  status: text("status").default('created'), // 'created', 'approved', 'active', 'paused', 'cancelled', 'expired'
  npciPayload: jsonb("npci_payload"), // Full NPCI mandate payload
  lastDebitAt: timestamp("last_debit_at"),
  nextDebitDue: timestamp("next_debit_due"),
  failureCount: integer("failure_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// India-specific insert schemas
export const insertConsentArtifactSchema = createInsertSchema(consentArtifacts).omit({
  id: true,
  createdAt: true,
});

export const insertAbhaLinkSchema = createInsertSchema(abhaLinks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEpisodeSchema = createInsertSchema(episodes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClinicalAssessmentSchema = createInsertSchema(clinicalAssessments).omit({
  id: true,
  createdAt: true,
});

export const insertUpiMandateSchema = createInsertSchema(upiMandates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// India-specific types
export type ConsentArtifact = typeof consentArtifacts.$inferSelect;
export type InsertConsentArtifact = z.infer<typeof insertConsentArtifactSchema>;
export type AbhaLink = typeof abhaLinks.$inferSelect;
export type InsertAbhaLink = z.infer<typeof insertAbhaLinkSchema>;
export type Episode = typeof episodes.$inferSelect;
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;
export type ClinicalAssessment = typeof clinicalAssessments.$inferSelect;
export type InsertClinicalAssessment = z.infer<typeof insertClinicalAssessmentSchema>;
export type UpiMandate = typeof upiMandates.$inferSelect;
export type InsertUpiMandate = z.infer<typeof insertUpiMandateSchema>;
