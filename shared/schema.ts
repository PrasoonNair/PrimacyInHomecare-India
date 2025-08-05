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
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull().default("client"),
  status: userStatusEnum("status").notNull().default("active"),
  phoneNumber: varchar("phone_number"),
  address: text("address"),
  district: varchar("district"),
  language: varchar("language").default("en"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  grantedBy: varchar("granted_by").references(() => users.id), // General Manager (Super Admin) who granted the role
  replitUserId: varchar("replit_user_id").notNull().default(''), // Original Replit user ID
}, (table) => [
  // Composite unique constraint: same email can have multiple roles, but not duplicate role per email
  index("unique_email_role").on(table.email, table.role),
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
  "in_assessment",
  "care_plan_ready",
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

// Districts table for managing organizational districts
export const districts = pgTable("districts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull().unique(),
  code: varchar("code").notNull().unique(),
  state: varchar("state").notNull(),
  region: varchar("region").notNull(),
  isActive: boolean("is_active").default(true),
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDistrictSchema = createInsertSchema(districts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type District = typeof districts.$inferSelect;
export type InsertDistrict = z.infer<typeof insertDistrictSchema>;
