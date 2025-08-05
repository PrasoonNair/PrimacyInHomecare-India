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

// Care plans table
export const carePlans = pgTable("care_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  referralId: varchar("referral_id").references(() => referrals.id),
  implementorId: varchar("implementor_id").notNull().references(() => users.id),
  planDetails: jsonb("plan_details"), // Structured care plan data
  goals: text("goals"),
  interventions: text("interventions"),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  reviewDate: timestamp("review_date"),
  isActive: boolean("is_active").default(true),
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
  location: varchar("location"),
  gpsCoordinates: varchar("gps_coordinates"),
  tasks: jsonb("tasks"), // Task checklist
  notes: text("notes"),
  duration: integer("duration"), // in minutes
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Alert severity enum
export const alertSeverityEnum = pgEnum("alert_severity", ["info", "warning", "error", "critical"]);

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
  paymentMethod: varchar("payment_method"), // upi, card, bank_transfer
  gstNumber: varchar("gst_number"),
  billingAddress: text("billing_address"),
  itemDetails: jsonb("item_details"), // Structured invoice items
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

export const carePlansRelations = relations(carePlans, ({ one, many }) => ({
  client: one(clients, { fields: [carePlans.clientId], references: [clients.id] }),
  referral: one(referrals, { fields: [carePlans.referralId], references: [referrals.id] }),
  implementor: one(users, { fields: [carePlans.implementorId], references: [users.id] }),
  assignments: many(careTeamAssignments),
  visits: many(visits),
  invoices: many(invoices),
  shifts: many(shifts),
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

export const insertCarePlanSchema = createInsertSchema(carePlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVisitSchema = createInsertSchema(visits).omit({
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

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type CarePlan = typeof carePlans.$inferSelect;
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
export type InsertCarePlan = z.infer<typeof insertCarePlanSchema>;
export type InsertVisit = z.infer<typeof insertVisitSchema>;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type InsertShift = z.infer<typeof insertShiftSchema>;
export type InsertDailyShiftReport = z.infer<typeof insertDailyShiftReportSchema>;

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

// Assessment table for implementor assessments
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referralId: varchar("referral_id").notNull().references(() => referrals.id),
  implementorId: varchar("implementor_id").notNull().references(() => users.id),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  assessmentData: jsonb("assessment_data"), // Full assessment form data
  mobilityNeeds: text("mobility_needs"),
  medicalConditions: text("medical_conditions"),
  cognitiveAssessment: text("cognitive_assessment"),
  socialNeeds: text("social_needs"),
  environmentalFactors: text("environmental_factors"),
  riskAssessment: text("risk_assessment"),
  recommendations: text("recommendations"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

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
export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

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
export type Assessment = typeof assessments.$inferSelect;
export type CarePackage = typeof carePackages.$inferSelect;
export type ServiceAgreement = typeof serviceAgreements.$inferSelect;
export type CareWorkerAvailability = typeof careWorkerAvailability.$inferSelect;
export type CareWorkerAllocation = typeof careWorkerAllocations.$inferSelect;
export type Notification = typeof notifications.$inferSelect;

export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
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

export type InsertRoleCredential = z.infer<typeof insertRoleCredentialSchema>;
export type InsertPasswordResetToken = z.infer<typeof insertPasswordResetTokenSchema>;
export type InsertLoginAuditLog = z.infer<typeof insertLoginAuditLogSchema>;

export type LoginRequest = z.infer<typeof loginSchema>;
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;
export type PasswordReset = z.infer<typeof passwordResetSchema>;
