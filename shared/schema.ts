import { sql } from "drizzle-orm";
import { pgTable, text, varchar, uuid, timestamp, integer, decimal, boolean, jsonb, index, real, date, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Organizations and Geographic Structure
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  settings: jsonb("settings"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const franchises = pgTable("franchises", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  postcodeRanges: jsonb("postcode_ranges").$type<string[]>(),
  royaltyRate: decimal("royalty_rate", { precision: 5, scale: 2 }),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  orgIdx: index("franchise_org_idx").on(table.organizationId)
}));

export const districts = pgTable("districts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  franchiseIdx: index("district_franchise_idx").on(table.franchiseId)
}));

export const branches = pgTable("branches", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  districtId: uuid("district_id").references(() => districts.id),
  address: text("address"),
  postcodes: jsonb("postcodes").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  districtIdx: index("branch_district_idx").on(table.districtId)
}));

// User Management and RBAC
export const roles = pgTable("roles", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  permissions: jsonb("permissions").$type<string[]>(),
  level: integer("level").notNull() // Hierarchy level
});

// Forms table for managing form schemas
export const forms = pgTable("forms", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  category: text("category").notNull(),
  schema: jsonb("schema").notNull(),
  version: integer("version").notNull().default(1),
  isActive: boolean("is_active").default(true),
  createdBy: uuid("created_by"), // Remove foreign key constraint temporarily
  updatedBy: uuid("updated_by"), // Remove foreign key constraint temporarily
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  codeIdx: index("form_code_idx").on(table.code),
  categoryIdx: index("form_category_idx").on(table.category)
}));

// Form submissions table
export const formSubmissions = pgTable("form_submissions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  formId: uuid("form_id").notNull().references(() => forms.id),
  clientId: uuid("client_id").references(() => clients.id),
  userId: uuid("user_id").notNull().references(() => users.id),
  data: jsonb("data").notNull(),
  status: text("status").notNull().default("submitted"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  formIdx: index("submission_form_idx").on(table.formId),
  clientIdx: index("submission_client_idx").on(table.clientId),
  userIdx: index("submission_user_idx").on(table.userId)
}));

export const users = pgTable("users", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  roleId: uuid("role_id").references(() => roles.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  roleIdx: index("user_role_idx").on(table.roleId),
  franchiseIdx: index("user_franchise_idx").on(table.franchiseId)
}));

// Client Lifecycle
export const enquiries = pgTable("enquiries", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  source: text("source").notNull(),
  postcode: text("postcode").notNull(),
  contactName: text("contact_name").notNull(),
  contactPhone: text("contact_phone").notNull(),
  contactEmail: text("contact_email"),
  careType: text("care_type"),
  priority: text("priority").default("standard"),
  status: text("status").default("pending"),
  notes: text("notes"),
  assignedBranchId: uuid("assigned_branch_id").references(() => branches.id),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  postcodeIdx: index("enquiry_postcode_idx").on(table.postcode),
  statusIdx: index("enquiry_status_idx").on(table.status)
}));

export const clients = pgTable("clients", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientCode: text("client_code").notNull().unique(),
  fullName: text("full_name").notNull(),
  dateOfBirth: timestamp("date_of_birth"),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address").notNull(),
  postcode: text("postcode").notNull(),
  emergencyContact: text("emergency_contact"),
  emergencyPhone: text("emergency_phone"),
  medicalHistory: text("medical_history"),
  identifiers: jsonb("identifiers").$type<{ aadhaar?: string; pan?: string }>(),
  preferences: jsonb("preferences").$type<{ language?: string; gender?: string }>(),
  branchId: uuid("branch_id").references(() => branches.id),
  status: text("status").default("active"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  postcodeIdx: index("client_postcode_idx").on(table.postcode),
  branchIdx: index("client_branch_idx").on(table.branchId),
  codeIdx: index("client_code_idx").on(table.clientCode)
}));

export const consents = pgTable("consents", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  type: text("type").notNull(), // DPDP, care, communication
  content: text("content").notNull(),
  isGiven: boolean("is_given").default(false),
  signedAt: timestamp("signed_at"),
  witnessId: uuid("witness_id").references(() => users.id),
  fileUrl: text("file_url"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("consent_client_idx").on(table.clientId)
}));

// Care Management
export const assessments = pgTable("assessments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  assessorId: uuid("assessor_id").references(() => users.id),
  type: text("type").notNull(), // initial, review, discharge
  findings: jsonb("findings"),
  risks: jsonb("risks"),
  recommendations: text("recommendations"),
  status: text("status").default("draft"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("assessment_client_idx").on(table.clientId)
}));

export const carePlans = pgTable("care_plans", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  version: integer("version").default(1),
  title: text("title").notNull(),
  goals: jsonb("goals").$type<Array<{ id: string; description: string; target: string }>>(),
  services: jsonb("services").$type<Array<{ service: string; frequency: string; duration: number }>>(),
  status: text("status").default("draft"), // draft, pending_approval, approved, active, completed
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdBy: uuid("created_by").references(() => users.id),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  clientIdx: index("care_plan_client_idx").on(table.clientId),
  statusIdx: index("care_plan_status_idx").on(table.status)
}));

export const serviceAgreements = pgTable("service_agreements", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  carePlanId: uuid("care_plan_id").references(() => carePlans.id),
  terms: text("terms").notNull(),
  rates: jsonb("rates"),
  signedAt: timestamp("signed_at"),
  signedByClient: boolean("signed_by_client").default(false),
  signedByFamily: boolean("signed_by_family").default(false),
  fileUrl: text("file_url"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("agreement_client_idx").on(table.clientId)
}));


// Finance
export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  clientId: uuid("client_id").references(() => clients.id),
  carePlanId: uuid("care_plan_id").references(() => carePlans.id),
  type: text("type").notNull(), // deposit, periodic, one_time
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("pending"), // pending, paid, overdue, cancelled
  dueDate: timestamp("due_date"),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("invoice_client_idx").on(table.clientId),
  statusIdx: index("invoice_status_idx").on(table.status)
}));

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: uuid("invoice_id").references(() => invoices.id),
  provider: text("provider").notNull(), // razorpay, payu, etc
  transactionRef: text("transaction_ref").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("pending"),
  receivedAt: timestamp("received_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  invoiceIdx: index("payment_invoice_idx").on(table.invoiceId)
}));

// Staff and Rostering
export const staff = pgTable("staff", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id),
  employeeCode: text("employee_code").notNull().unique(),
  roleType: text("role_type").notNull(), // nurse, physio, carer, etc
  skills: jsonb("skills").$type<string[]>(),
  languages: jsonb("languages").$type<string[]>(),
  maxHoursPerWeek: integer("max_hours_per_week").default(40),
  complianceStatus: text("compliance_status").default("pending"),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  userIdx: index("staff_user_idx").on(table.userId),
  roleIdx: index("staff_role_idx").on(table.roleType)
}));

export const staffCompliance = pgTable("staff_compliance", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: uuid("staff_id").references(() => staff.id),
  type: text("type").notNull(), // license, pcc, medical, training
  title: text("title").notNull(),
  validFrom: timestamp("valid_from"),
  validTill: timestamp("valid_till"),
  fileUrl: text("file_url"),
  status: text("status").default("pending"), // pending, verified, expired, rejected
  verifiedBy: uuid("verified_by").references(() => users.id),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  staffIdx: index("compliance_staff_idx").on(table.staffId),
  expiryIdx: index("compliance_expiry_idx").on(table.validTill)
}));

export const rosters = pgTable("rosters", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  staffId: uuid("staff_id").references(() => staff.id),
  carePlanId: uuid("care_plan_id").references(() => carePlans.id),
  serviceCode: text("service_code").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: text("status").default("scheduled"), // scheduled, confirmed, in_progress, completed, cancelled
  notes: text("notes"),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("roster_client_idx").on(table.clientId),
  staffIdx: index("roster_staff_idx").on(table.staffId),
  dateIdx: index("roster_date_idx").on(table.startTime)
}));

export const timesheets = pgTable("timesheets", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  rosterId: uuid("roster_id").references(() => rosters.id),
  clockIn: timestamp("clock_in"),
  clockOut: timestamp("clock_out"),
  geoIn: text("geo_in"), // lat,lng
  geoOut: text("geo_out"), // lat,lng
  totalHours: decimal("total_hours", { precision: 4, scale: 2 }),
  status: text("status").default("draft"),
  approvedBy: uuid("approved_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  rosterIdx: index("timesheet_roster_idx").on(table.rosterId)
}));

// Service Delivery
export const careNotes = pgTable("care_notes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  rosterId: uuid("roster_id").references(() => rosters.id),
  clientId: uuid("client_id").references(() => clients.id),
  authorId: uuid("author_id").references(() => users.id),
  noteType: text("note_type").notNull(), // general, medical, incident, medication
  content: text("content").notNull(),
  goalsTags: jsonb("goals_tags").$type<string[]>(),
  attachments: jsonb("attachments").$type<string[]>(),
  isPrivate: boolean("is_private").default(false),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("care_note_client_idx").on(table.clientId),
  dateIdx: index("care_note_date_idx").on(table.createdAt)
}));

export const incidents = pgTable("incidents", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  rosterId: uuid("roster_id").references(() => rosters.id),
  type: text("type").notNull(), // medical, safety, behavioral, equipment
  severity: integer("severity").notNull(), // 1-5 scale
  title: text("title").notNull(),
  description: text("description").notNull(),
  immediateActions: text("immediate_actions"),
  status: text("status").default("open"), // open, investigating, resolved, closed
  reportedBy: uuid("reported_by").references(() => users.id),
  assignedTo: uuid("assigned_to").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  clientIdx: index("incident_client_idx").on(table.clientId),
  severityIdx: index("incident_severity_idx").on(table.severity),
  statusIdx: index("incident_status_idx").on(table.status)
}));

// Communication
export const communications = pgTable("communications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  threadId: text("thread_id").notNull(),
  clientId: uuid("client_id").references(() => clients.id),
  senderId: uuid("sender_id").references(() => users.id),
  recipients: jsonb("recipients").$type<string[]>(),
  type: text("type").notNull(), // chat, sms, email, call
  subject: text("subject"),
  body: text("body").notNull(),
  attachments: jsonb("attachments").$type<string[]>(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  threadIdx: index("comm_thread_idx").on(table.threadId),
  clientIdx: index("comm_client_idx").on(table.clientId)
}));

// Audit
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  actorId: uuid("actor_id").references(() => users.id),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id").notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  actorIdx: index("audit_actor_idx").on(table.actorId),
  entityIdx: index("audit_entity_idx").on(table.entity, table.entityId),
  dateIdx: index("audit_date_idx").on(table.createdAt)
}));

// Care Packages for Bronze/Silver/Gold tiers
export const carePackages = pgTable("care_packages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  tier: text("tier").notNull(), // bronze, silver, gold
  name: text("name").notNull(),
  description: text("description"),
  features: jsonb("features").$type<string[]>(),
  staffRequirements: jsonb("staff_requirements").$type<{
    caregiver: boolean;
    coordinator: boolean;
    onCallNurse: boolean;
    doctorAccess: boolean;
  }>(),
  serviceInclusions: jsonb("service_inclusions").$type<{
    personalCare: boolean;
    medicationManagement: boolean;
    coordinatedCare: boolean;
    emergencySupport: boolean;
    hospitalCoordination: boolean;
    weeklyMeetings: boolean;
    monthlyReviews: boolean;
  }>(),
  autoRecommendCriteria: jsonb("auto_recommend_criteria").$type<{
    maxServices: number;
    requiresCoordination: boolean;
    highRisk: boolean;
    medicalDependency: boolean;
  }>(),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  tierIdx: index("package_tier_idx").on(table.tier)
}));

// Package pricing by region/franchise
export const packagePricing = pgTable("package_pricing", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  packageId: uuid("package_id").notNull().references(() => carePackages.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }),
  monthlyRate: decimal("monthly_rate", { precision: 10, scale: 2 }),
  annualRate: decimal("annual_rate", { precision: 12, scale: 2 }),
  setupFee: decimal("setup_fee", { precision: 8, scale: 2 }),
  depositAmount: decimal("deposit_amount", { precision: 8, scale: 2 }),
  currency: text("currency").notNull().default("INR"),
  isActive: boolean("is_active").default(true),
  effectiveFrom: timestamp("effective_from").defaultNow(),
  effectiveTo: timestamp("effective_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  packageIdx: index("pricing_package_idx").on(table.packageId),
  franchiseIdx: index("pricing_franchise_idx").on(table.franchiseId),
  districtIdx: index("pricing_district_idx").on(table.districtId),
  branchIdx: index("pricing_branch_idx").on(table.branchId)
}));

// Client package assignments
export const clientPackages = pgTable("client_packages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").notNull().references(() => clients.id),
  packageId: uuid("package_id").notNull().references(() => carePackages.id),
  pricingId: uuid("pricing_id").references(() => packagePricing.id),
  carePlanId: uuid("care_plan_id").references(() => carePlans.id),
  status: text("status").notNull().default("proposed"), // proposed, selected, active, suspended, cancelled
  autoRecommended: boolean("auto_recommended").default(false),
  recommendationReason: text("recommendation_reason"),
  selectedBy: uuid("selected_by").references(() => users.id),
  approvedBy: uuid("approved_by").references(() => users.id),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  billingFrequency: text("billing_frequency").default("monthly"), // hourly, monthly, annual
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  clientIdx: index("client_package_client_idx").on(table.clientId),
  packageIdx: index("client_package_package_idx").on(table.packageId),
  carePlanIdx: index("client_package_careplan_idx").on(table.carePlanId),
  statusIdx: index("client_package_status_idx").on(table.status)
}));

// Relations
export const organizationsRelations = relations(organizations, ({ many }) => ({
  franchises: many(franchises)
}));

export const franchisesRelations = relations(franchises, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [franchises.organizationId],
    references: [organizations.id]
  }),
  districts: many(districts),
  users: many(users)
}));

export const districtsRelations = relations(districts, ({ one, many }) => ({
  franchise: one(franchises, {
    fields: [districts.franchiseId],
    references: [franchises.id]
  }),
  branches: many(branches),
  users: many(users)
}));

export const branchesRelations = relations(branches, ({ one, many }) => ({
  district: one(districts, {
    fields: [branches.districtId],
    references: [districts.id]
  }),
  users: many(users),
  clients: many(clients)
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  role: one(roles, {
    fields: [users.roleId],
    references: [roles.id]
  }),
  franchise: one(franchises, {
    fields: [users.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [users.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [users.branchId],
    references: [branches.id]
  }),
  staff: one(staff),
  careNotes: many(careNotes),
  incidents: many(incidents)
}));

export const clientsRelations = relations(clients, ({ one, many }) => ({
  branch: one(branches, {
    fields: [clients.branchId],
    references: [branches.id]
  }),
  createdBy: one(users, {
    fields: [clients.createdBy],
    references: [users.id]
  }),
  enquiries: many(enquiries),
  consents: many(consents),
  assessments: many(assessments),
  carePlans: many(carePlans),
  rosters: many(rosters),
  careNotes: many(careNotes),
  incidents: many(incidents)
}));

export const carePlansRelations = relations(carePlans, ({ one, many }) => ({
  client: one(clients, {
    fields: [carePlans.clientId],
    references: [clients.id]
  }),
  createdBy: one(users, {
    fields: [carePlans.createdBy],
    references: [users.id]
  }),
  rosters: many(rosters),
  serviceAgreements: many(serviceAgreements)
}));

export const staffRelations = relations(staff, ({ one, many }) => ({
  user: one(users, {
    fields: [staff.userId],
    references: [users.id]
  }),
  compliance: many(staffCompliance),
  rosters: many(rosters),
  timesheets: many(timesheets)
}));

export const rostersRelations = relations(rosters, ({ one, many }) => ({
  client: one(clients, {
    fields: [rosters.clientId],
    references: [clients.id]
  }),
  staff: one(staff, {
    fields: [rosters.staffId],
    references: [staff.id]
  }),
  carePlan: one(carePlans, {
    fields: [rosters.carePlanId],
    references: [carePlans.id]
  }),
  timesheets: many(timesheets),
  careNotes: many(careNotes)
}));

// Workflow Automation Tables
export const workflows = pgTable("workflows", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'form_automation', 'conditional', 'notification', 'billing'
  triggerEvent: text("trigger_event").notNull(), // 'form_submit', 'approval', 'schedule'
  conditions: jsonb("conditions"),
  actions: jsonb("actions").notNull(),
  isActive: boolean("is_active").default(true),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  typeIdx: index("workflow_type_idx").on(table.type),
  triggerIdx: index("workflow_trigger_idx").on(table.triggerEvent)
}));

export const workflowInstances = pgTable("workflow_instances", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  workflowId: uuid("workflow_id").notNull().references(() => workflows.id),
  triggeredBy: text("triggered_by"),
  entityId: uuid("entity_id"), // client, form submission, etc.
  entityType: text("entity_type"),
  status: text("status").notNull().default("pending"), // 'pending', 'running', 'completed', 'failed'
  progress: jsonb("progress"),
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at")
}, (table) => ({
  workflowIdx: index("instance_workflow_idx").on(table.workflowId),
  entityIdx: index("instance_entity_idx").on(table.entityId, table.entityType)
}));

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'reminder', 'alert', 'info', 'action_required'
  title: text("title").notNull(),
  message: text("message").notNull(),
  priority: text("priority").default("normal"), // 'low', 'normal', 'high', 'urgent'
  entityId: uuid("entity_id"),
  entityType: text("entity_type"),
  actionUrl: text("action_url"),
  isRead: boolean("is_read").default(false),
  scheduledFor: timestamp("scheduled_for"),
  createdAt: timestamp("created_at").defaultNow(),
  readAt: timestamp("read_at")
}, (table) => ({
  userIdx: index("notification_user_idx").on(table.userId),
  typeIdx: index("notification_type_idx").on(table.type),
  scheduledIdx: index("notification_scheduled_idx").on(table.scheduledFor)
}));

export const tasks = pgTable("tasks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  assignedTo: uuid("assigned_to").notNull().references(() => users.id),
  assignedBy: uuid("assigned_by").notNull().references(() => users.id),
  status: text("status").notNull().default("pending"), // 'pending', 'in_progress', 'completed', 'cancelled'
  priority: text("priority").default("normal"),
  dueDate: timestamp("due_date"),
  entityId: uuid("entity_id"),
  entityType: text("entity_type"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  assignedToIdx: index("task_assigned_to_idx").on(table.assignedTo),
  statusIdx: index("task_status_idx").on(table.status),
  dueDateIdx: index("task_due_date_idx").on(table.dueDate)
}));

export const messages = pgTable("messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: uuid("sender_id").notNull().references(() => users.id),
  recipientId: uuid("recipient_id").references(() => users.id),
  groupId: uuid("group_id"), // For group conversations
  subject: text("subject"),
  content: text("content").notNull(),
  messageType: text("message_type").default("direct"), // 'direct', 'group', 'broadcast', 'emergency'
  isEmergency: boolean("is_emergency").default(false),
  attachments: jsonb("attachments"),
  isRead: boolean("is_read").default(false),
  entityId: uuid("entity_id"),
  entityType: text("entity_type"),
  createdAt: timestamp("created_at").defaultNow(),
  readAt: timestamp("read_at")
}, (table) => ({
  senderIdx: index("message_sender_idx").on(table.senderId),
  recipientIdx: index("message_recipient_idx").on(table.recipientId),
  emergencyIdx: index("message_emergency_idx").on(table.isEmergency)
}));

export const auditTrail = pgTable("audit_trail", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  auditUserIdx: index("audit_trail_user_idx").on(table.userId),
  auditEntityIdx: index("audit_trail_entity_idx").on(table.entityType, table.entityId),
  auditActionIdx: index("audit_trail_action_idx").on(table.action)
}));

// Care Package Relations
export const carePackagesRelations = relations(carePackages, ({ many }) => ({
  pricing: many(packagePricing),
  clientPackages: many(clientPackages)
}));

export const packagePricingRelations = relations(packagePricing, ({ one }) => ({
  package: one(carePackages, {
    fields: [packagePricing.packageId],
    references: [carePackages.id]
  }),
  franchise: one(franchises, {
    fields: [packagePricing.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [packagePricing.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [packagePricing.branchId],
    references: [branches.id]
  })
}));

export const clientPackagesRelations = relations(clientPackages, ({ one }) => ({
  client: one(clients, {
    fields: [clientPackages.clientId],
    references: [clients.id]
  }),
  package: one(carePackages, {
    fields: [clientPackages.packageId],
    references: [carePackages.id]
  }),
  pricing: one(packagePricing, {
    fields: [clientPackages.pricingId],
    references: [packagePricing.id]
  }),
  carePlan: one(carePlans, {
    fields: [clientPackages.carePlanId],
    references: [carePlans.id]
  }),
  selectedBy: one(users, {
    fields: [clientPackages.selectedBy],
    references: [users.id]
  }),
  approvedBy: one(users, {
    fields: [clientPackages.approvedBy],
    references: [users.id]
  })
}));

// Insert and Select Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  name: true,
  phone: true,
  roleId: true,
  franchiseId: true,
  districtId: true,
  branchId: true
});

export const insertClientSchema = createInsertSchema(clients).pick({
  fullName: true,
  dateOfBirth: true,
  phone: true,
  email: true,
  address: true,
  postcode: true,
  emergencyContact: true,
  emergencyPhone: true,
  medicalHistory: true,
  identifiers: true,
  preferences: true
}).extend({
  // Override dateOfBirth to accept date strings (ISO format) for API requests
  dateOfBirth: z.string().transform((val) => val ? new Date(val) : null).optional()
});

export const insertEnquirySchema = createInsertSchema(enquiries).pick({
  source: true,
  postcode: true,
  contactName: true,
  contactPhone: true,
  contactEmail: true,
  careType: true,
  priority: true,
  notes: true
});

export const insertCarePlanSchema = createInsertSchema(carePlans).pick({
  clientId: true,
  title: true,
  goals: true,
  services: true,
  startDate: true,
  endDate: true
});

export const insertRosterSchema = createInsertSchema(rosters).pick({
  clientId: true,
  staffId: true,
  carePlanId: true,
  serviceCode: true,
  startTime: true,
  endTime: true,
  notes: true
});

export const insertCareNoteSchema = createInsertSchema(careNotes).pick({
  rosterId: true,
  clientId: true,
  noteType: true,
  content: true,
  goalsTags: true,
  attachments: true,
  isPrivate: true
});

export const insertIncidentSchema = createInsertSchema(incidents).pick({
  clientId: true,
  rosterId: true,
  type: true,
  severity: true,
  title: true,
  description: true,
  immediateActions: true
});

// Staff Compliance schemas
export const insertStaffComplianceSchema = createInsertSchema(staffCompliance).pick({
  staffId: true,
  type: true,
  title: true,
  validFrom: true,
  validTill: true,
  fileUrl: true
}).extend({
  type: z.enum(['license', 'pcc', 'medical', 'training']),
  status: z.enum(['pending', 'verified', 'expired', 'rejected']).optional()
});

export const updateStaffComplianceSchema = insertStaffComplianceSchema.partial();

// Staff schemas
export const insertStaffSchema = createInsertSchema(staff).pick({
  userId: true,
  employeeCode: true,
  roleType: true,
  skills: true,
  languages: true,
  maxHoursPerWeek: true,
  isAvailable: true
}).extend({
  // Additional fields for staff creation from frontend
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^[\+]?[0-9\s\-]{10,15}$/, "Invalid phone number"),
  address: z.string().min(1, "Address is required"),
  dateOfJoining: z.string().min(1, "Date of joining is required"),
  role: z.string().min(1, "Role is required"),
  department: z.string().min(1, "Department is required"),
  specializations: z.string().optional(),
  certifications: z.string().optional(),
  emergencyContactName: z.string().min(1, "Emergency contact name is required"),
  emergencyContactPhone: z.string().regex(/^[\+]?[0-9\s\-]{10,15}$/, "Invalid emergency phone"),
  emergencyContactRelation: z.string().optional(),
  medicalExpiryDate: z.string().optional(),
  branchId: z.string().default('branch-1')
}).partial({
  employeeCode: true // Make employeeCode optional since it's auto-generated
});

// Form schemas
export const insertFormSchema = createInsertSchema(forms).pick({
  name: true,
  code: true,
  category: true,
  schema: true,
  isActive: true
});

export const insertFormSubmissionSchema = createInsertSchema(formSubmissions).pick({
  formId: true,
  clientId: true,
  data: true,
  status: true
});

// Care Package schemas
export const insertCarePackageSchema = createInsertSchema(carePackages).pick({
  tier: true,
  name: true,
  description: true,
  features: true,
  staffRequirements: true,
  serviceInclusions: true,
  autoRecommendCriteria: true,
  isActive: true,
  sortOrder: true
});

export const insertPackagePricingSchema = createInsertSchema(packagePricing).pick({
  packageId: true,
  franchiseId: true,
  districtId: true,
  branchId: true,
  hourlyRate: true,
  monthlyRate: true,
  annualRate: true,
  setupFee: true,
  depositAmount: true,
  currency: true,
  isActive: true,
  effectiveFrom: true,
  effectiveTo: true
});

export const insertClientPackageSchema = createInsertSchema(clientPackages).pick({
  clientId: true,
  packageId: true,
  pricingId: true,
  carePlanId: true,
  status: true,
  autoRecommended: true,
  recommendationReason: true,
  startDate: true,
  endDate: true,
  billingFrequency: true,
  notes: true
});

// Schema Validators for new tables
export const insertWorkflowSchema = createInsertSchema(workflows);
export const insertWorkflowInstanceSchema = createInsertSchema(workflowInstances);
export const insertNotificationSchema = createInsertSchema(notifications);
export const insertTaskSchema = createInsertSchema(tasks);
export const insertMessageSchema = createInsertSchema(messages);
export const insertAuditTrailSchema = createInsertSchema(auditTrail);

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertClient = z.infer<typeof insertClientSchema>;
export type InsertEnquiry = z.infer<typeof insertEnquirySchema>;
export type InsertCarePlan = z.infer<typeof insertCarePlanSchema>;
export type InsertRoster = z.infer<typeof insertRosterSchema>;
export type InsertCareNote = z.infer<typeof insertCareNoteSchema>;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type InsertForm = z.infer<typeof insertFormSchema>;
export type InsertFormSubmission = z.infer<typeof insertFormSubmissionSchema>;
export type InsertCarePackage = z.infer<typeof insertCarePackageSchema>;
export type InsertPackagePricing = z.infer<typeof insertPackagePricingSchema>;
export type InsertClientPackage = z.infer<typeof insertClientPackageSchema>;

export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
export type CarePlan = typeof carePlans.$inferSelect;
export type Roster = typeof rosters.$inferSelect;
export type CareNote = typeof careNotes.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export type Role = typeof roles.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type Branch = typeof branches.$inferSelect;
export type District = typeof districts.$inferSelect;
export type Franchise = typeof franchises.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Timesheet = typeof timesheets.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type StaffCompliance = typeof staffCompliance.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type Form = typeof forms.$inferSelect;
export type FormSubmission = typeof formSubmissions.$inferSelect;
export type CarePackage = typeof carePackages.$inferSelect;
export type PackagePricing = typeof packagePricing.$inferSelect;
export type ClientPackage = typeof clientPackages.$inferSelect;

// Workflow and Automation Types
export type Workflow = typeof workflows.$inferSelect;
export type InsertWorkflow = z.infer<typeof insertWorkflowSchema>;

export type WorkflowInstance = typeof workflowInstances.$inferSelect;
export type InsertWorkflowInstance = z.infer<typeof insertWorkflowInstanceSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type AuditTrail = typeof auditTrail.$inferSelect;
export type InsertAuditTrail = z.infer<typeof insertAuditTrailSchema>;

// KPI Management Tables
export const kpis = pgTable("kpis", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'operational', 'financial', 'quality', 'compliance'
  formula: text("formula"), // How KPI is calculated
  target: real("target"), // Target value
  threshold: real("threshold"), // Warning threshold
  unit: text("unit"), // '%', 'hours', 'count', 'INR'
  frequency: text("frequency").notNull().default('daily'), // daily, weekly, monthly, quarterly
  isActive: boolean("is_active").default(true),
  weight: real("weight").default(1.0), // Weighting for overall score
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
}, (table) => ({
  categoryIdx: index("kpi_category_idx").on(table.category),
  activeIdx: index("kpi_active_idx").on(table.isActive)
}));

export const roleKpis = pgTable("role_kpis", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  roleId: uuid("role_id").references(() => roles.id).notNull(),
  kpiId: uuid("kpi_id").references(() => kpis.id).notNull(),
  weight: real("weight").default(1.0), // Role-specific weighting
  isRequired: boolean("is_required").default(true),
  assignedBy: uuid("assigned_by").references(() => users.id),
  assignedAt: timestamp("assigned_at").defaultNow().notNull()
}, (table) => ({
  roleIdx: index("role_kpi_role_idx").on(table.roleId),
  kpiIdx: index("role_kpi_kpi_idx").on(table.kpiId),
  uniqueRoleKpi: index("unique_role_kpi").on(table.roleId, table.kpiId)
}));

export const kpiTracking = pgTable("kpi_tracking", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  kpiId: uuid("kpi_id").references(() => kpis.id).notNull(),
  userId: uuid("user_id").references(() => users.id),
  branchId: uuid("branch_id").references(() => branches.id),
  districtId: uuid("district_id").references(() => districts.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  value: real("value").notNull(),
  target: real("target"),
  period: text("period").notNull(), // '2024-01', '2024-W01', '2024-Q1'
  recordedAt: timestamp("recorded_at").defaultNow().notNull(),
  source: text("source").default('manual'), // 'manual', 'automated'
  notes: text("notes")
}, (table) => ({
  kpiIdx: index("kpi_tracking_kpi_idx").on(table.kpiId),
  userIdx: index("kpi_tracking_user_idx").on(table.userId),
  periodIdx: index("kpi_tracking_period_idx").on(table.period),
  branchIdx: index("kpi_tracking_branch_idx").on(table.branchId)
}));

export const kpiAuditLog = pgTable("kpi_audit_log", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  kpiId: uuid("kpi_id").references(() => kpis.id),
  action: text("action").notNull(), // 'created', 'updated', 'assigned', 'deactivated', 'threshold_changed'
  oldData: jsonb("old_data"),
  newData: jsonb("new_data"),
  performedBy: uuid("performed_by").references(() => users.id),
  performedAt: timestamp("performed_at").defaultNow().notNull(),
  reason: text("reason")
}, (table) => ({
  kpiIdx: index("kpi_audit_kpi_idx").on(table.kpiId),
  performedByIdx: index("kpi_audit_performed_idx").on(table.performedBy),
  dateIdx: index("kpi_audit_date_idx").on(table.performedAt)
}));

// KPI Schema Validators
export const insertKpiSchema = createInsertSchema(kpis).pick({
  name: true,
  description: true,
  category: true,
  formula: true,
  target: true,
  threshold: true,
  unit: true,
  frequency: true,
  isActive: true,
  weight: true,
  createdBy: true
});

export const insertRoleKpiSchema = createInsertSchema(roleKpis).pick({
  roleId: true,
  kpiId: true,
  weight: true,
  isRequired: true,
  assignedBy: true
});

export const insertKpiTrackingSchema = createInsertSchema(kpiTracking).pick({
  kpiId: true,
  userId: true,
  branchId: true,
  districtId: true,
  franchiseId: true,
  value: true,
  target: true,
  period: true,
  source: true,
  notes: true
});

export const insertKpiAuditLogSchema = createInsertSchema(kpiAuditLog).pick({
  kpiId: true,
  action: true,
  oldData: true,
  newData: true,
  performedBy: true,
  reason: true
});

// KPI Types
export type Kpi = typeof kpis.$inferSelect;
export type InsertKpi = z.infer<typeof insertKpiSchema>;
export type RoleKpi = typeof roleKpis.$inferSelect;
export type InsertRoleKpi = z.infer<typeof insertRoleKpiSchema>;
export type KpiTracking = typeof kpiTracking.$inferSelect;
export type InsertKpiTracking = z.infer<typeof insertKpiTrackingSchema>;
export type KpiAuditLog = typeof kpiAuditLog.$inferSelect;
export type InsertKpiAuditLog = z.infer<typeof insertKpiAuditLogSchema>;

// Email Management System
export const emailAccounts = pgTable("email_accounts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  emailAddress: text("email_address").notNull().unique(),
  displayName: text("display_name").notNull(),
  accountType: text("account_type").notNull().default("system"), // system, personal
  isActive: boolean("is_active").default(true),
  smtpSettings: jsonb("smtp_settings").$type<{
    host?: string;
    port?: number;
    secure?: boolean;
    auth?: { user: string; pass: string };
  }>(),
  imapSettings: jsonb("imap_settings").$type<{
    host?: string;
    port?: number;
    secure?: boolean;
    auth?: { user: string; pass: string };
  }>(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  userIdx: index("email_account_user_idx").on(table.userId),
  orgIdx: index("email_account_org_idx").on(table.organizationId),
  emailIdx: index("email_account_email_idx").on(table.emailAddress)
}));

export const emailMessages = pgTable("email_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: uuid("account_id").notNull().references(() => emailAccounts.id, { onDelete: "cascade" }),
  messageId: text("message_id").notNull(), // External message ID
  threadId: text("thread_id"),
  subject: text("subject").notNull(),
  fromAddress: text("from_address").notNull(),
  toAddresses: jsonb("to_addresses").$type<string[]>().notNull(),
  ccAddresses: jsonb("cc_addresses").$type<string[]>().default([]),
  bccAddresses: jsonb("bcc_addresses").$type<string[]>().default([]),
  body: text("body"),
  htmlBody: text("html_body"),
  isRead: boolean("is_read").default(false),
  isStarred: boolean("is_starred").default(false),
  isArchived: boolean("is_archived").default(false),
  isDeleted: boolean("is_deleted").default(false),
  isDraft: boolean("is_draft").default(false),
  direction: text("direction").notNull(), // inbound, outbound
  priority: text("priority").default("normal"), // low, normal, high, urgent
  labels: jsonb("labels").$type<string[]>().default([]),
  attachmentCount: integer("attachment_count").default(0),
  entityType: text("entity_type"), // client, staff, incident, care_plan
  entityId: uuid("entity_id"),
  sentAt: timestamp("sent_at"),
  receivedAt: timestamp("received_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  accountIdx: index("email_message_account_idx").on(table.accountId),
  threadIdx: index("email_message_thread_idx").on(table.threadId),
  entityIdx: index("email_message_entity_idx").on(table.entityType, table.entityId),
  sentIdx: index("email_message_sent_idx").on(table.sentAt),
  messageIdx: index("email_message_id_idx").on(table.messageId)
}));

export const emailAttachments = pgTable("email_attachments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: uuid("message_id").notNull().references(() => emailMessages.id, { onDelete: "cascade" }),
  filename: text("filename").notNull(),
  contentType: text("content_type"),
  size: integer("size"),
  contentId: text("content_id"),
  isInline: boolean("is_inline").default(false),
  storageUrl: text("storage_url"), // Object storage URL
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  messageIdx: index("email_attachment_message_idx").on(table.messageId)
}));

export const emailTemplates = pgTable("email_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  htmlBody: text("html_body"),
  category: text("category").notNull(), // onboarding, notification, alert, marketing
  variables: jsonb("variables").$type<string[]>().default([]),
  isActive: boolean("is_active").default(true),
  organizationId: uuid("organization_id").references(() => organizations.id),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  categoryIdx: index("email_template_category_idx").on(table.category),
  orgIdx: index("email_template_org_idx").on(table.organizationId)
}));

export const emailAuditLog = pgTable("email_audit_log", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: uuid("message_id").references(() => emailMessages.id),
  accountId: uuid("account_id").references(() => emailAccounts.id),
  action: text("action").notNull(), // sent, received, read, deleted, archived
  performedBy: uuid("performed_by").references(() => users.id),
  details: jsonb("details"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  performedAt: timestamp("performed_at").defaultNow()
}, (table) => ({
  messageIdx: index("email_audit_message_idx").on(table.messageId),
  accountIdx: index("email_audit_account_idx").on(table.accountId),
  performedIdx: index("email_audit_performed_idx").on(table.performedAt)
}));

// Email Campaign Management System
export const emailCampaigns = pgTable("email_campaigns", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  templateId: uuid("template_id").references(() => emailTemplates.id),
  subject: text("subject").notNull(),
  htmlContent: text("html_content").notNull(),
  textContent: text("text_content"),
  recipientType: text("recipient_type").notNull(), // 'all_clients', 'franchise_clients', 'staff', 'custom_list'
  recipientFilter: jsonb("recipient_filter"), // Filter criteria for recipients
  customRecipients: jsonb("custom_recipients").$type<string[]>(), // Array of email addresses
  status: text("status").notNull().default("draft"), // 'draft', 'scheduled', 'sending', 'sent', 'paused', 'cancelled'
  scheduledAt: timestamp("scheduled_at"),
  sentAt: timestamp("sent_at"),
  totalRecipients: integer("total_recipients").default(0),
  successfulSends: integer("successful_sends").default(0),
  failedSends: integer("failed_sends").default(0),
  openRate: real("open_rate").default(0),
  clickRate: real("click_rate").default(0),
  franchiseId: uuid("franchise_id").references(() => franchises.id), // null for system-wide campaigns
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  franchiseIdx: index("email_campaign_franchise_idx").on(table.franchiseId),
  statusIdx: index("email_campaign_status_idx").on(table.status),
  createdByIdx: index("email_campaign_created_by_idx").on(table.createdBy),
  scheduledAtIdx: index("email_campaign_scheduled_at_idx").on(table.scheduledAt)
}));

export const emailCampaignLogs = pgTable("email_campaign_logs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: uuid("campaign_id").references(() => emailCampaigns.id),
  recipientEmail: text("recipient_email").notNull(),
  recipientName: text("recipient_name"),
  status: text("status").notNull(), // 'queued', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed'
  sendGridMessageId: text("sendgrid_message_id"),
  errorMessage: text("error_message"),
  metadata: jsonb("metadata"), // Additional tracking data
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  openedAt: timestamp("opened_at"),
  clickedAt: timestamp("clicked_at"),
  bouncedAt: timestamp("bounced_at"),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  campaignIdx: index("email_campaign_log_campaign_idx").on(table.campaignId),
  recipientIdx: index("email_campaign_log_recipient_idx").on(table.recipientEmail),
  statusIdx: index("email_campaign_log_status_idx").on(table.status),
  franchiseIdx: index("email_campaign_log_franchise_idx").on(table.franchiseId),
  sentAtIdx: index("email_campaign_log_sent_at_idx").on(table.sentAt)
}));

export const emailPermissionDelegations = pgTable("email_permission_delegations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  delegatedBy: uuid("delegated_by").references(() => users.id), // Super Admin who delegated
  delegatedTo: uuid("delegated_to").references(() => users.id), // Franchise Owner who received permissions
  franchiseId: uuid("franchise_id").references(() => franchises.id), // Scope of delegation
  permissions: jsonb("permissions").$type<string[]>(), // Array of email permissions
  isActive: boolean("is_active").default(true),
  expiresAt: timestamp("expires_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  delegatedByIdx: index("email_delegation_delegated_by_idx").on(table.delegatedBy),
  delegatedToIdx: index("email_delegation_delegated_to_idx").on(table.delegatedTo),
  franchiseIdx: index("email_delegation_franchise_idx").on(table.franchiseId)
}));

export const emailSettings = pgTable("email_settings", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  franchiseId: uuid("franchise_id").references(() => franchises.id), // null for system-wide settings
  senderName: text("sender_name").notNull(),
  senderEmail: text("sender_email").notNull(),
  replyToEmail: text("reply_to_email"),
  signatureHtml: text("signature_html"),
  signatureText: text("signature_text"),
  unsubscribeUrl: text("unsubscribe_url"),
  trackingEnabled: boolean("tracking_enabled").default(true),
  isActive: boolean("is_active").default(true),
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  franchiseIdx: index("email_settings_franchise_idx").on(table.franchiseId)
}));

// Report Email Delivery System
export const reportEmailTemplates = pgTable("report_email_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'executive_summary', 'departmental', 'quarterly', 'critical_alert', 'custom'
  subject: text("subject").notNull(),
  htmlBody: text("html_body").notNull(),
  textBody: text("text_body"),
  variables: jsonb("variables").$type<string[]>().default([]),
  targetAudience: text("target_audience").notNull(), // 'executives', 'managers', 'department_heads', 'board_members'
  reportCategory: text("report_category").notNull(), // 'satisfaction', 'performance', 'compliance', 'analytics'
  previewImageUrl: text("preview_image_url"),
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false),
  organizationId: uuid("organization_id").references(() => organizations.id),
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  typeIdx: index("report_email_template_type_idx").on(table.type),
  categoryIdx: index("report_email_template_category_idx").on(table.reportCategory),
  audienceIdx: index("report_email_template_audience_idx").on(table.targetAudience),
  orgIdx: index("report_email_template_org_idx").on(table.organizationId)
}));

export const reportDistributionLists = pgTable("report_distribution_lists", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  reportType: text("report_type").notNull(), // 'executive_summary', 'departmental', 'quarterly', 'critical_alert'
  targetRoles: jsonb("target_roles").$type<string[]>().notNull(), // Role codes
  geographicScope: text("geographic_scope").notNull(), // 'system_wide', 'organization', 'franchise', 'district', 'branch'
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  emailAddresses: jsonb("email_addresses").$type<string[]>().default([]), // Additional custom emails
  isActive: boolean("is_active").default(true),
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  reportTypeIdx: index("report_distribution_type_idx").on(table.reportType),
  scopeIdx: index("report_distribution_scope_idx").on(table.geographicScope),
  orgIdx: index("report_distribution_org_idx").on(table.organizationId),
  franchiseIdx: index("report_distribution_franchise_idx").on(table.franchiseId)
}));

export const reportEmailSchedules = pgTable("report_email_schedules", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  reportType: text("report_type").notNull(), // 'executive_summary', 'departmental', 'quarterly', 'custom'
  reportTemplateId: uuid("report_template_id").references(() => reportTemplates.id),
  emailTemplateId: uuid("email_template_id").references(() => reportEmailTemplates.id),
  distributionListId: uuid("distribution_list_id").references(() => reportDistributionLists.id),
  frequency: text("frequency").notNull(), // 'daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'on_demand'
  cronExpression: text("cron_expression"), // For custom scheduling
  timezone: text("timezone").notNull().default("UTC"),
  nextRunAt: timestamp("next_run_at"),
  lastRunAt: timestamp("last_run_at"),
  runCount: integer("run_count").default(0),
  status: text("status").notNull().default("active"), // 'active', 'paused', 'completed', 'failed'
  filterCriteria: jsonb("filter_criteria"), // Data filters for reports
  deliveryOptions: jsonb("delivery_options").$type<{
    sendAtBusinessHours?: boolean;
    retryAttempts?: number;
    attachReport?: boolean;
    embedCharts?: boolean;
    includeExecutiveSummary?: boolean;
  }>(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  isActive: boolean("is_active").default(true),
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  statusIdx: index("report_email_schedule_status_idx").on(table.status),
  nextRunIdx: index("report_email_schedule_next_run_idx").on(table.nextRunAt),
  frequencyIdx: index("report_email_schedule_frequency_idx").on(table.frequency),
  orgIdx: index("report_email_schedule_org_idx").on(table.organizationId)
}));

export const reportEmailDeliveries = pgTable("report_email_deliveries", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  scheduleId: uuid("schedule_id").references(() => reportEmailSchedules.id),
  reportInstanceId: uuid("report_instance_id").references(() => reportInstances.id),
  emailTemplateId: uuid("email_template_id").references(() => reportEmailTemplates.id),
  recipientEmail: text("recipient_email").notNull(),
  recipientName: text("recipient_name"),
  recipientRole: text("recipient_role"),
  subject: text("subject").notNull(),
  htmlContent: text("html_content").notNull(),
  textContent: text("text_content"),
  status: text("status").notNull().default("queued"), // 'queued', 'sending', 'sent', 'delivered', 'failed', 'bounced'
  sendGridMessageId: text("sendgrid_message_id"),
  errorMessage: text("error_message"),
  retryCount: integer("retry_count").default(0),
  metadata: jsonb("metadata").$type<{
    reportData?: any;
    personalization?: any;
    attachments?: string[];
    chartUrls?: string[];
  }>(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  queuedAt: timestamp("queued_at").defaultNow(),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  failedAt: timestamp("failed_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  scheduleIdx: index("report_email_delivery_schedule_idx").on(table.scheduleId),
  statusIdx: index("report_email_delivery_status_idx").on(table.status),
  recipientIdx: index("report_email_delivery_recipient_idx").on(table.recipientEmail),
  sentAtIdx: index("report_email_delivery_sent_at_idx").on(table.sentAt),
  orgIdx: index("report_email_delivery_org_idx").on(table.organizationId)
}));

export const emailDeliveryTracking = pgTable("email_delivery_tracking", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  deliveryId: uuid("delivery_id").references(() => reportEmailDeliveries.id, { onDelete: "cascade" }),
  trackingType: text("tracking_type").notNull(), // 'open', 'click', 'download', 'unsubscribe', 'bounce', 'spam'
  trackingData: jsonb("tracking_data").$type<{
    url?: string;
    linkType?: string;
    userAgent?: string;
    ipAddress?: string;
    location?: string;
    deviceType?: string;
  }>(),
  timestamp: timestamp("timestamp").defaultNow(),
  userAgent: text("user_agent"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  deliveryIdx: index("email_tracking_delivery_idx").on(table.deliveryId),
  typeIdx: index("email_tracking_type_idx").on(table.trackingType),
  timestampIdx: index("email_tracking_timestamp_idx").on(table.timestamp)
}));

export const recipientPreferences = pgTable("recipient_preferences", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  reportTypes: jsonb("report_types").$type<string[]>().default([]), // Types of reports to receive
  frequency: text("frequency").default("weekly"), // Preferred frequency
  format: text("format").default("html"), // 'html', 'text', 'pdf_attachment'
  deliveryTime: text("delivery_time").default("09:00"), // Preferred delivery time
  timezone: text("timezone").default("UTC"),
  includeCharts: boolean("include_charts").default(true),
  includeExecutiveSummary: boolean("include_executive_summary").default(true),
  isSubscribed: boolean("is_subscribed").default(true),
  unsubscribeToken: text("unsubscribe_token"),
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  userIdx: index("recipient_preferences_user_idx").on(table.userId),
  emailIdx: index("recipient_preferences_email_idx").on(table.email),
  orgIdx: index("recipient_preferences_org_idx").on(table.organizationId),
  subscribedIdx: index("recipient_preferences_subscribed_idx").on(table.isSubscribed)
}));

// HR Recruitment Tables
export const jobPostings = pgTable("job_postings", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  department: text("department").notNull(), // 'nursing', 'care', 'admin', 'management'
  position: text("position").notNull(), // 'nurse', 'carer', 'coordinator', 'manager'
  description: text("description").notNull(),
  requirements: jsonb("requirements").$type<string[]>(),
  qualifications: jsonb("qualifications").$type<string[]>(),
  responsibilities: jsonb("responsibilities").$type<string[]>(),
  salaryRange: jsonb("salary_range").$type<{ min: number; max: number; currency: string }>(),
  workLocation: text("work_location"),
  workType: text("work_type").notNull(), // 'full_time', 'part_time', 'contract', 'casual'
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  status: text("status").notNull().default("active"), // 'draft', 'active', 'paused', 'closed'
  priority: text("priority").notNull().default("medium"), // 'urgent', 'high', 'medium', 'low'
  requiredDocuments: jsonb("required_documents").$type<string[]>(),
  autoScreeningCriteria: jsonb("auto_screening_criteria"),
  postedBy: uuid("posted_by").references(() => users.id),
  applicationDeadline: timestamp("application_deadline"),
  startDate: timestamp("start_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  statusIdx: index("job_status_idx").on(table.status),
  departmentIdx: index("job_department_idx").on(table.department),
  franchiseIdx: index("job_franchise_idx").on(table.franchiseId),
  priorityIdx: index("job_priority_idx").on(table.priority)
}));

export const candidates = pgTable("candidates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone").notNull(),
  address: text("address"),
  postcode: text("postcode"),
  dateOfBirth: timestamp("date_of_birth"),
  experience: jsonb("experience").$type<Array<{
    company: string;
    position: string;
    duration: string;
    description: string;
  }>>(),
  qualifications: jsonb("qualifications").$type<Array<{
    institution: string;
    degree: string;
    year: string;
    grade?: string;
  }>>(),
  certifications: jsonb("certifications").$type<Array<{
    name: string;
    issuer: string;
    issueDate: string;
    expiryDate?: string;
    documentUrl?: string;
  }>>(),
  skills: jsonb("skills").$type<string[]>(),
  languages: jsonb("languages").$type<Array<{
    language: string;
    proficiency: string;
  }>>(),
  preferences: jsonb("preferences").$type<{
    workType?: string;
    location?: string;
    salary?: { min: number; max: number };
    availability?: string;
  }>(),
  resumeUrl: text("resume_url"),
  profilePictureUrl: text("profile_picture_url"),
  source: text("source").notNull().default("website"), // 'website', 'referral', 'linkedin', 'indeed', 'naukri'
  tags: jsonb("tags").$type<string[]>(),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  emailIdx: index("candidate_email_idx").on(table.email),
  postcodeIdx: index("candidate_postcode_idx").on(table.postcode),
  sourceIdx: index("candidate_source_idx").on(table.source)
}));

export const jobApplications = pgTable("job_applications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  jobPostingId: uuid("job_posting_id").notNull().references(() => jobPostings.id),
  candidateId: uuid("candidate_id").notNull().references(() => candidates.id),
  status: text("status").notNull().default("submitted"), // 'submitted', 'screening', 'shortlisted', 'interview_scheduled', 'interviewed', 'reference_check', 'offered', 'accepted', 'rejected', 'withdrawn'
  source: text("source").notNull().default("direct"), // 'direct', 'referral', 'agency', 'job_board'
  coverLetter: text("cover_letter"),
  customAnswers: jsonb("custom_answers"),
  screeningScore: integer("screening_score"),
  screeningNotes: text("screening_notes"),
  rejectionReason: text("rejection_reason"),
  offerDetails: jsonb("offer_details").$type<{
    salary: number;
    startDate: string;
    conditions?: string[];
  }>(),
  referredBy: uuid("referred_by").references(() => users.id),
  assignedRecruiter: uuid("assigned_recruiter").references(() => users.id),
  priorityScore: integer("priority_score").default(0),
  tags: jsonb("tags").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  jobIdx: index("application_job_idx").on(table.jobPostingId),
  candidateIdx: index("application_candidate_idx").on(table.candidateId),
  statusIdx: index("application_status_idx").on(table.status),
  recruiterIdx: index("application_recruiter_idx").on(table.assignedRecruiter)
}));

export const interviews = pgTable("interviews", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: uuid("application_id").notNull().references(() => jobApplications.id),
  type: text("type").notNull(), // 'phone_screening', 'video', 'in_person', 'practical', 'final'
  round: integer("round").notNull().default(1),
  scheduledAt: timestamp("scheduled_at").notNull(),
  duration: integer("duration").notNull().default(60), // minutes
  location: text("location"), // address or video link
  interviewers: jsonb("interviewers").$type<Array<{
    userId: string;
    name: string;
    role: string;
  }>>(),
  agenda: jsonb("agenda").$type<string[]>(),
  status: text("status").notNull().default("scheduled"), // 'scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled'
  feedback: jsonb("feedback").$type<Array<{
    interviewer: string;
    rating: number;
    strengths: string[];
    concerns: string[];
    recommendation: string; // 'hire', 'reject', 'next_round'
    notes: string;
  }>>(),
  overallRating: real("overall_rating"),
  recommendation: text("recommendation"), // 'hire', 'reject', 'next_round'
  recordingUrl: text("recording_url"),
  notes: text("notes"),
  scheduledBy: uuid("scheduled_by").references(() => users.id),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  applicationIdx: index("interview_application_idx").on(table.applicationId),
  statusIdx: index("interview_status_idx").on(table.status),
  scheduledIdx: index("interview_scheduled_idx").on(table.scheduledAt)
}));

export const referenceChecks = pgTable("reference_checks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  applicationId: uuid("application_id").notNull().references(() => jobApplications.id),
  referenceName: text("reference_name").notNull(),
  referenceTitle: text("reference_title"),
  referenceCompany: text("reference_company"),
  referencePhone: text("reference_phone"),
  referenceEmail: text("reference_email"),
  relationship: text("relationship").notNull(), // 'manager', 'colleague', 'client', 'other'
  status: text("status").notNull().default("pending"), // 'pending', 'in_progress', 'completed', 'unable_to_contact'
  contactAttempts: integer("contact_attempts").default(0),
  lastContactAt: timestamp("last_contact_at"),
  feedback: jsonb("feedback").$type<{
    workQuality: number;
    reliability: number;
    teamwork: number;
    communication: number;
    wouldRehire: boolean;
    strengths: string[];
    concerns: string[];
    additionalComments: string;
  }>(),
  overallRating: real("overall_rating"),
  conductedBy: uuid("conducted_by").references(() => users.id),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  applicationIdx: index("reference_application_idx").on(table.applicationId),
  statusIdx: index("reference_status_idx").on(table.status)
}));

export const recruitmentWorkflows = pgTable("recruitment_workflows", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  department: text("department").notNull(),
  position: text("position").notNull(),
  steps: jsonb("steps").$type<Array<{
    id: string;
    name: string;
    type: string; // 'auto_screening', 'manual_review', 'interview', 'reference_check', 'background_check'
    order: number;
    isRequired: boolean;
    autoAdvanceConditions?: any;
    assigneeRole?: string;
    durationDays?: number;
  }>>(),
  autoScreeningRules: jsonb("auto_screening_rules").$type<{
    minimumExperience?: number;
    requiredQualifications?: string[];
    locationRestrictions?: string[];
    scoringCriteria?: Array<{
      field: string;
      weight: number;
      condition: string;
    }>;
  }>(),
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  departmentIdx: index("workflow_department_idx").on(table.department),
  positionIdx: index("workflow_position_idx").on(table.position)
}));

// Email Campaign Relations
export const emailCampaignsRelations = relations(emailCampaigns, ({ one, many }) => ({
  template: one(emailTemplates, {
    fields: [emailCampaigns.templateId],
    references: [emailTemplates.id]
  }),
  franchise: one(franchises, {
    fields: [emailCampaigns.franchiseId],
    references: [franchises.id]
  }),
  createdByUser: one(users, {
    fields: [emailCampaigns.createdBy],
    references: [users.id]
  }),
  updatedByUser: one(users, {
    fields: [emailCampaigns.updatedBy],
    references: [users.id]
  }),
  campaignLogs: many(emailCampaignLogs)
}));

export const emailCampaignLogsRelations = relations(emailCampaignLogs, ({ one }) => ({
  campaign: one(emailCampaigns, {
    fields: [emailCampaignLogs.campaignId],
    references: [emailCampaigns.id]
  }),
  franchise: one(franchises, {
    fields: [emailCampaignLogs.franchiseId],
    references: [franchises.id]
  })
}));

export const emailPermissionDelegationsRelations = relations(emailPermissionDelegations, ({ one }) => ({
  delegatedByUser: one(users, {
    fields: [emailPermissionDelegations.delegatedBy],
    references: [users.id]
  }),
  delegatedToUser: one(users, {
    fields: [emailPermissionDelegations.delegatedTo],
    references: [users.id]
  }),
  franchise: one(franchises, {
    fields: [emailPermissionDelegations.franchiseId],
    references: [franchises.id]
  })
}));

export const emailSettingsRelations = relations(emailSettings, ({ one }) => ({
  franchise: one(franchises, {
    fields: [emailSettings.franchiseId],
    references: [franchises.id]
  }),
  createdByUser: one(users, {
    fields: [emailSettings.createdBy],
    references: [users.id]
  }),
  updatedByUser: one(users, {
    fields: [emailSettings.updatedBy],
    references: [users.id]
  })
}));

// HR Relations
export const jobPostingsRelations = relations(jobPostings, ({ one, many }) => ({
  franchise: one(franchises, {
    fields: [jobPostings.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [jobPostings.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [jobPostings.branchId],
    references: [branches.id]
  }),
  postedBy: one(users, {
    fields: [jobPostings.postedBy],
    references: [users.id]
  }),
  applications: many(jobApplications)
}));

export const candidatesRelations = relations(candidates, ({ many }) => ({
  applications: many(jobApplications)
}));

export const jobApplicationsRelations = relations(jobApplications, ({ one, many }) => ({
  jobPosting: one(jobPostings, {
    fields: [jobApplications.jobPostingId],
    references: [jobPostings.id]
  }),
  candidate: one(candidates, {
    fields: [jobApplications.candidateId],
    references: [candidates.id]
  }),
  assignedRecruiter: one(users, {
    fields: [jobApplications.assignedRecruiter],
    references: [users.id]
  }),
  referredBy: one(users, {
    fields: [jobApplications.referredBy],
    references: [users.id]
  }),
  interviews: many(interviews),
  referenceChecks: many(referenceChecks)
}));

export const interviewsRelations = relations(interviews, ({ one }) => ({
  application: one(jobApplications, {
    fields: [interviews.applicationId],
    references: [jobApplications.id]
  }),
  scheduledBy: one(users, {
    fields: [interviews.scheduledBy],
    references: [users.id]
  })
}));

export const referenceChecksRelations = relations(referenceChecks, ({ one }) => ({
  application: one(jobApplications, {
    fields: [referenceChecks.applicationId],
    references: [jobApplications.id]
  }),
  conductedBy: one(users, {
    fields: [referenceChecks.conductedBy],
    references: [users.id]
  })
}));

// HR Insert schemas
export const insertJobPostingSchema = createInsertSchema(jobPostings).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertCandidateSchema = createInsertSchema(candidates).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertJobApplicationSchema = createInsertSchema(jobApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertInterviewSchema = createInsertSchema(interviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertReferenceCheckSchema = createInsertSchema(referenceChecks).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// HR Types
export type JobPosting = typeof jobPostings.$inferSelect;
export type Candidate = typeof candidates.$inferSelect;
export type JobApplication = typeof jobApplications.$inferSelect;
export type Interview = typeof interviews.$inferSelect;
export type ReferenceCheck = typeof referenceChecks.$inferSelect;
export type RecruitmentWorkflow = typeof recruitmentWorkflows.$inferSelect;

// HR Insert Types
export type InsertJobPosting = z.infer<typeof insertJobPostingSchema>;
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;
export type InsertInterview = z.infer<typeof insertInterviewSchema>;
export type InsertReferenceCheck = z.infer<typeof insertReferenceCheckSchema>;

// Email Campaign Management Zod Schemas
export const insertEmailCampaignSchema = createInsertSchema(emailCampaigns).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export const selectEmailCampaignSchema = createSelectSchema(emailCampaigns);
export type InsertEmailCampaign = z.infer<typeof insertEmailCampaignSchema>;
export type EmailCampaign = typeof emailCampaigns.$inferSelect;

export const insertEmailCampaignLogSchema = createInsertSchema(emailCampaignLogs).omit({ 
  id: true, 
  createdAt: true 
});
export const selectEmailCampaignLogSchema = createSelectSchema(emailCampaignLogs);
export type InsertEmailCampaignLog = z.infer<typeof insertEmailCampaignLogSchema>;
export type EmailCampaignLog = typeof emailCampaignLogs.$inferSelect;

export const insertEmailPermissionDelegationSchema = createInsertSchema(emailPermissionDelegations).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export const selectEmailPermissionDelegationSchema = createSelectSchema(emailPermissionDelegations);
export type InsertEmailPermissionDelegation = z.infer<typeof insertEmailPermissionDelegationSchema>;
export type EmailPermissionDelegation = typeof emailPermissionDelegations.$inferSelect;

export const insertEmailSettingsSchema = createInsertSchema(emailSettings).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});
export const selectEmailSettingsSchema = createSelectSchema(emailSettings);
export type InsertEmailSettings = z.infer<typeof insertEmailSettingsSchema>;
export type EmailSettings = typeof emailSettings.$inferSelect;

// Email Schema Types
const insertEmailAccountSchema = createInsertSchema(emailAccounts).omit({ id: true, createdAt: true, updatedAt: true });
const insertEmailMessageSchema = createInsertSchema(emailMessages).omit({ id: true, createdAt: true, updatedAt: true });
const insertEmailAttachmentSchema = createInsertSchema(emailAttachments).omit({ id: true, createdAt: true });
const insertEmailTemplateSchema = createInsertSchema(emailTemplates).omit({ id: true, createdAt: true, updatedAt: true });
const insertEmailAuditLogSchema = createInsertSchema(emailAuditLog).omit({ id: true });

export type EmailAccount = typeof emailAccounts.$inferSelect;
export type InsertEmailAccount = z.infer<typeof insertEmailAccountSchema>;
export type EmailMessage = typeof emailMessages.$inferSelect;
export type InsertEmailMessage = z.infer<typeof insertEmailMessageSchema>;
export type EmailAttachment = typeof emailAttachments.$inferSelect;
export type InsertEmailAttachment = z.infer<typeof insertEmailAttachmentSchema>;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = z.infer<typeof insertEmailTemplateSchema>;
export type EmailAuditLog = typeof emailAuditLog.$inferSelect;
export type InsertEmailAuditLog = z.infer<typeof insertEmailAuditLogSchema>;

// Add new tables for productivity and efficiency tracking
export const productivityMetrics = pgTable("productivity_metrics", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  roleId: uuid("role_id").references(() => roles.id),
  userId: uuid("user_id").references(() => users.id),
  branchId: uuid("branch_id").references(() => branches.id),
  metricType: text("metric_type").notNull(), // 'task_completion', 'time_efficiency', 'quality_score'
  value: real("value").notNull(),
  target: real("target"),
  period: text("period").notNull(), // '2024-01-15', '2024-W03', '2024-01'
  calculatedAt: timestamp("calculated_at").defaultNow().notNull(),
  source: text("source").default('system') // 'system', 'manual', 'automated'
}, (table) => ({
  roleIdx: index("productivity_role_idx").on(table.roleId),
  userIdx: index("productivity_user_idx").on(table.userId),
  periodIdx: index("productivity_period_idx").on(table.period),
  metricTypeIdx: index("productivity_metric_type_idx").on(table.metricType)
}));

export const workflowOptimizations = pgTable("workflow_optimizations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  workflowId: uuid("workflow_id").references(() => workflows.id),
  optimizationType: text("optimization_type").notNull(), // 'automation', 'parallel_processing', 'condition_optimization'
  automationLevel: integer("automation_level").default(0), // 0-100%
  timeSavedMinutes: integer("time_saved_minutes").default(0),
  errorReduction: integer("error_reduction").default(0), // percentage
  status: text("status").default('pending'), // 'pending', 'active', 'optimized', 'failed'
  implementedAt: timestamp("implemented_at"),
  createdAt: timestamp("created_at").defaultNow(),
  optimizedBy: uuid("optimized_by").references(() => users.id)
}, (table) => ({
  workflowIdx: index("optimization_workflow_idx").on(table.workflowId),
  statusIdx: index("optimization_status_idx").on(table.status)
}));

export const taskEfficiencyMetrics = pgTable("task_efficiency_metrics", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  taskType: text("task_type").notNull(),
  userId: uuid("user_id").references(() => users.id),
  roleId: uuid("role_id").references(() => roles.id),
  avgCompletionTime: integer("avg_completion_time"), // minutes
  targetTime: integer("target_time"), // minutes
  efficiency: real("efficiency"), // percentage
  completedCount: integer("completed_count").default(0),
  period: text("period").notNull(), // '2024-01-15', '2024-W03'
  calculatedAt: timestamp("calculated_at").defaultNow()
}, (table) => ({
  taskTypeIdx: index("task_efficiency_type_idx").on(table.taskType),
  userIdx: index("task_efficiency_user_idx").on(table.userId),
  periodIdx: index("task_efficiency_period_idx").on(table.period)
}));

// Productivity Types
const insertProductivityMetricSchema = createInsertSchema(productivityMetrics).omit({ id: true, calculatedAt: true });
const insertWorkflowOptimizationSchema = createInsertSchema(workflowOptimizations).omit({ id: true, createdAt: true });
const insertTaskEfficiencyMetricSchema = createInsertSchema(taskEfficiencyMetrics).omit({ id: true, calculatedAt: true });

export type ProductivityMetric = typeof productivityMetrics.$inferSelect;
export type InsertProductivityMetric = z.infer<typeof insertProductivityMetricSchema>;
export type WorkflowOptimization = typeof workflowOptimizations.$inferSelect;
export type InsertWorkflowOptimization = z.infer<typeof insertWorkflowOptimizationSchema>;
export type TaskEfficiencyMetric = typeof taskEfficiencyMetrics.$inferSelect;
export type InsertTaskEfficiencyMetric = z.infer<typeof insertTaskEfficiencyMetricSchema>;

// Additional Recruitment & Hiring System Tables (to complement existing ones)

export const referees = pgTable("referees", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  candidateId: uuid("candidate_id").references(() => candidates.id).notNull(),
  applicationId: uuid("application_id").references(() => jobApplications.id),
  name: text("name").notNull(),
  jobTitle: text("job_title"),
  company: text("company"),
  email: text("email").notNull(),
  phone: text("phone"),
  relationship: text("relationship"), // 'supervisor', 'colleague', 'client', 'other'
  yearsKnown: integer("years_known"),
  status: text("status").default('pending'), // 'pending', 'contacted', 'responded', 'completed', 'no_response'
  requestSentAt: timestamp("request_sent_at"),
  respondedAt: timestamp("responded_at"),
  overallRating: integer("overall_rating"), // 1-5
  workQuality: integer("work_quality"), // 1-5
  reliability: integer("reliability"), // 1-5
  teamwork: integer("teamwork"), // 1-5
  communication: integer("communication"), // 1-5
  recommendation: text("recommendation"), // 'strongly_recommend', 'recommend', 'neutral', 'not_recommend'
  comments: text("comments"),
  wouldRehire: boolean("would_rehire"),
  reasonForLeaving: text("reason_for_leaving"),
  attendanceIssues: boolean("attendance_issues").default(false),
  performanceIssues: boolean("performance_issues").default(false),
  verificationToken: text("verification_token"), // for secure reference check links
  ipAddress: text("ip_address"),
  responseTime: integer("response_time"), // seconds to complete
  fraudFlags: text("fraud_flags").array(), // automatic fraud detection flags
  verified: boolean("verified").default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  candidateIdx: index("referee_candidate_idx").on(table.candidateId),
  applicationIdx: index("referee_application_idx").on(table.applicationId),
  statusIdx: index("referee_status_idx").on(table.status),
  emailIdx: index("referee_email_idx").on(table.email)
}));


export const onboardingTasks = pgTable("onboarding_tasks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  candidateId: uuid("candidate_id").references(() => candidates.id).notNull(),
  applicationId: uuid("application_id").references(() => jobApplications.id),
  // offerId: uuid("offer_id").references(() => offers.id), // TODO: Uncomment when offers table is implemented
  taskType: text("task_type").notNull(), // 'document_upload', 'form_completion', 'verification', 'training', 'system_access'
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'personal_details', 'work_rights', 'compliance', 'qualifications', 'induction', 'system_setup'
  priority: text("priority").default('medium'), // 'low', 'medium', 'high', 'critical'
  required: boolean("required").default(true),
  dueDate: timestamp("due_date"),
  status: text("status").default('pending'), // 'pending', 'in_progress', 'submitted', 'under_review', 'approved', 'rejected', 'overdue'
  assignedTo: uuid("assigned_to").references(() => users.id), // HR person responsible
  instructions: text("instructions"),
  documentTypes: text("document_types").array(), // required document types
  submittedDocuments: text("submitted_documents").array(), // URLs to uploaded documents
  formData: jsonb("form_data"), // submitted form data
  reviewNotes: text("review_notes"),
  rejectionReason: text("rejection_reason"),
  completedAt: timestamp("completed_at"),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  expiryDate: timestamp("expiry_date"), // for documents that expire
  remindersSent: integer("reminders_sent").default(0),
  lastReminderAt: timestamp("last_reminder_at"),
  weight: integer("weight").default(1), // for calculating completion percentage
  blockingTasks: uuid("blocking_tasks").array(), // task IDs that must be completed first
  automationRules: jsonb("automation_rules"), // rules for automatic processing
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  candidateIdx: index("onboarding_candidate_idx").on(table.candidateId),
  statusIdx: index("onboarding_status_idx").on(table.status),
  categoryIdx: index("onboarding_category_idx").on(table.category),
  dueDateIdx: index("onboarding_due_date_idx").on(table.dueDate),
  assignedToIdx: index("onboarding_assigned_to_idx").on(table.assignedTo)
}));

export const inductionModules = pgTable("induction_modules", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // 'compliance', 'safety', 'policies', 'systems', 'client_care'
  contentType: text("content_type").notNull(), // 'video', 'document', 'quiz', 'interactive', 'scorm'
  contentUrl: text("content_url"),
  duration: integer("duration"), // minutes
  passingScore: integer("passing_score"), // percentage for quizzes
  maxAttempts: integer("max_attempts").default(3),
  required: boolean("required").default(true),
  forRoles: uuid("for_roles").array(), // role IDs this module applies to
  prerequisites: uuid("prerequisites").array(), // module IDs that must be completed first
  status: text("status").default('active'), // 'draft', 'active', 'retired'
  version: text("version").default('1.0'),
  tags: text("tags").array(),
  estimatedTime: integer("estimated_time"), // minutes
  difficultyLevel: text("difficulty_level").default('beginner'), // 'beginner', 'intermediate', 'advanced'
  createdBy: uuid("created_by").references(() => users.id),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  publishedAt: timestamp("published_at"),
  retiredAt: timestamp("retired_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  categoryIdx: index("induction_category_idx").on(table.category),
  statusIdx: index("induction_status_idx").on(table.status),
  requiredIdx: index("induction_required_idx").on(table.required)
}));

export const inductionAttempts = pgTable("induction_attempts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  candidateId: uuid("candidate_id").references(() => candidates.id).notNull(),
  moduleId: uuid("module_id").references(() => inductionModules.id).notNull(),
  attemptNumber: integer("attempt_number").default(1),
  status: text("status").default('in_progress'), // 'in_progress', 'completed', 'passed', 'failed', 'abandoned'
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  timeSpent: integer("time_spent"), // minutes
  score: integer("score"), // percentage
  passed: boolean("passed").default(false),
  answers: jsonb("answers"), // quiz answers if applicable
  progress: integer("progress").default(0), // percentage
  bookmarks: jsonb("bookmarks"), // saved positions in content
  notes: text("notes"),
  certificateUrl: text("certificate_url"), // generated certificate if passed
  instructorFeedback: text("instructor_feedback"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  candidateIdx: index("induction_attempt_candidate_idx").on(table.candidateId),
  moduleIdx: index("induction_attempt_module_idx").on(table.moduleId),
  statusIdx: index("induction_attempt_status_idx").on(table.status),
  uniqueAttempt: uniqueIndex("unique_candidate_module_attempt").on(table.candidateId, table.moduleId, table.attemptNumber)
}));

export const recruitmentMessages = pgTable("recruitment_messages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  candidateId: uuid("candidate_id").references(() => candidates.id).notNull(),
  applicationId: uuid("application_id").references(() => jobApplications.id),
  messageType: text("message_type").notNull(), // 'email', 'sms', 'system_notification'
  direction: text("direction").notNull(), // 'inbound', 'outbound'
  subject: text("subject"),
  content: text("content").notNull(),
  templateId: text("template_id"), // if using a template
  templateData: jsonb("template_data"), // template variables
  status: text("status").default('pending'), // 'pending', 'sent', 'delivered', 'read', 'failed', 'bounced'
  externalId: text("external_id"), // ID from email/SMS provider
  fromAddress: text("from_address"),
  toAddress: text("to_address").notNull(),
  ccAddresses: text("cc_addresses").array(),
  bccAddresses: text("bcc_addresses").array(),
  attachments: text("attachments").array(), // URLs to attached files
  priority: text("priority").default('normal'), // 'low', 'normal', 'high'
  scheduledFor: timestamp("scheduled_for"),
  sentAt: timestamp("sent_at"),
  deliveredAt: timestamp("delivered_at"),
  readAt: timestamp("read_at"),
  clickedAt: timestamp("clicked_at"),
  errorMessage: text("error_message"),
  retryCount: integer("retry_count").default(0),
  automationTriggered: boolean("automation_triggered").default(false),
  sentBy: uuid("sent_by").references(() => users.id),
  tags: text("tags").array(),
  metadata: jsonb("metadata"), // additional message metadata
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  candidateIdx: index("recruitment_msg_candidate_idx").on(table.candidateId),
  applicationIdx: index("recruitment_msg_application_idx").on(table.applicationId),
  typeIdx: index("recruitment_msg_type_idx").on(table.messageType),
  statusIdx: index("recruitment_msg_status_idx").on(table.status),
  scheduledIdx: index("recruitment_msg_scheduled_idx").on(table.scheduledFor)
}));

export const recruitmentAuditLog = pgTable("recruitment_audit_log", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  entityType: text("entity_type").notNull(), // 'candidate', 'application', 'interview', 'offer', etc.
  entityId: uuid("entity_id").notNull(),
  action: text("action").notNull(), // 'created', 'updated', 'deleted', 'status_changed', 'document_uploaded'
  actorId: uuid("actor_id").references(() => users.id),
  actorType: text("actor_type").default('user'), // 'user', 'system', 'candidate'
  description: text("description").notNull(),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  metadata: jsonb("metadata"), // additional context
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  sessionId: text("session_id"),
  timestamp: timestamp("timestamp").defaultNow(),
  severity: text("severity").default('info'), // 'debug', 'info', 'warning', 'error', 'critical'
  category: text("category"), // 'security', 'compliance', 'workflow', 'performance'
  correlationId: text("correlation_id"), // for tracking related events
  tags: text("tags").array()
}, (table) => ({
  entityIdx: index("recruitment_audit_entity_idx").on(table.entityType, table.entityId),
  actorIdx: index("recruitment_audit_actor_idx").on(table.actorId),
  timestampIdx: index("recruitment_audit_timestamp_idx").on(table.timestamp),
  actionIdx: index("recruitment_audit_action_idx").on(table.action)
}));

// Sales & Marketing CRM Tables

// Packages - Define before other tables that reference them
export const packages = pgTable("packages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // 'Bronze', 'Silver', 'Gold'
  type: text("type").notNull(), // 'b2c', 'b2b', 'corporate'
  description: text("description"),
  features: jsonb("features").$type<string[]>(), // Array of features
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default('INR'),
  billingCycle: text("billing_cycle").default('monthly'), // 'monthly', 'yearly'
  discountRules: jsonb("discount_rules"), // Duration and corporate tier discounts
  depositRequired: boolean("deposit_required").default(false),
  depositAmount: decimal("deposit_amount", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  nameIdx: index("package_name_idx").on(table.name),
  typeIdx: index("package_type_idx").on(table.type)
}));

// Campaigns
export const campaigns = pgTable("campaigns", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'digital', 'traditional', 'referral', 'event'
  channel: text("channel"), // 'google-ads', 'facebook', 'whatsapp', 'email', 'sms'
  status: text("status").default('draft'), // 'draft', 'active', 'paused', 'completed'
  targetAudience: text("target_audience"), // 'b2c', 'b2b', 'mixed'
  budget: decimal("budget", { precision: 10, scale: 2 }),
  spent: decimal("spent", { precision: 10, scale: 2 }).default('0'),
  costPerLead: decimal("cost_per_lead", { precision: 10, scale: 2 }),
  costPerAcquisition: decimal("cost_per_acquisition", { precision: 10, scale: 2 }),
  roi: decimal("roi", { precision: 5, scale: 2 }), // Return on Investment percentage
  roas: decimal("roas", { precision: 5, scale: 2 }), // Return on Ad Spend
  startDate: date("start_date"),
  endDate: date("end_date"),
  ownerId: uuid("owner_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  metadata: jsonb("metadata"), // UTM parameters, tracking codes, etc.
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  statusIdx: index("campaign_status_idx").on(table.status),
  ownerIdx: index("campaign_owner_idx").on(table.ownerId),
  franchiseIdx: index("campaign_franchise_idx").on(table.franchiseId),
  dateIdx: index("campaign_date_idx").on(table.startDate, table.endDate)
}));

// Accounts (Companies/Organizations for B2B)
export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").default('prospect'), // 'prospect', 'customer', 'partner'
  industry: text("industry"),
  size: text("size"), // 'startup', 'sme', 'enterprise'
  employeeCount: integer("employee_count"),
  annualRevenue: decimal("annual_revenue", { precision: 15, scale: 2 }),
  website: text("website"),
  description: text("description"),
  
  // Address fields
  billingAddress: text("billing_address"),
  billingCity: text("billing_city"),
  billingState: text("billing_state"),
  billingPostcode: text("billing_postcode"),
  billingCountry: text("billing_country").default('India'),
  
  // Business details
  gstNumber: text("gst_number"),
  panNumber: text("pan_number"),
  
  // Relationship fields
  ownerId: uuid("owner_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  parentAccountId: uuid("parent_account_id").references((): any => accounts.id),
  
  // Health and engagement
  healthScore: integer("health_score").default(50), // 0-100
  engagementLevel: text("engagement_level").default('low'), // 'low', 'medium', 'high'
  
  // SLA and service
  slaLevel: text("sla_level"), // 'standard', 'premium', 'enterprise'
  nextReviewDate: date("next_review_date"),
  
  tags: text("tags").array(),
  customFields: jsonb("custom_fields"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  nameIdx: index("account_name_idx").on(table.name),
  ownerIdx: index("account_owner_idx").on(table.ownerId),
  franchiseIdx: index("account_franchise_idx").on(table.franchiseId),
  typeIdx: index("account_type_idx").on(table.type),
  healthIdx: index("account_health_idx").on(table.healthScore),
  nextReviewIdx: index("account_review_idx").on(table.nextReviewDate)
}));

// Contacts (Individual people)
export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Personal Information
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  title: text("title"), // Job title
  email: text("email"),
  phone: text("phone"),
  whatsappNumber: text("whatsapp_number"),
  alternatePhone: text("alternate_phone"),
  
  // Address
  address: text("address"),
  city: text("city"),
  state: text("state"),
  postcode: text("postcode"),
  country: text("country").default('India'),
  
  // Professional details
  accountId: uuid("account_id").references(() => accounts.id),
  department: text("department"),
  decisionMaker: boolean("decision_maker").default(false),
  
  // Relationship
  ownerId: uuid("owner_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  
  // Engagement
  communicationPreference: text("communication_preference").default('email'), // 'email', 'phone', 'whatsapp'
  dndStatus: boolean("dnd_status").default(false), // Do Not Disturb
  consentGiven: boolean("consent_given").default(false),
  consentDate: timestamp("consent_date"),
  
  // Lifecycle
  lifecycleStage: text("lifecycle_stage").default('lead'), // 'lead', 'prospect', 'customer', 'evangelist'
  lastContactDate: timestamp("last_contact_date"),
  nextFollowUpDate: timestamp("next_follow_up_date"),
  
  tags: text("tags").array(),
  customFields: jsonb("custom_fields"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  emailIdx: index("contact_email_idx").on(table.email),
  phoneIdx: index("contact_phone_idx").on(table.phone),
  ownerIdx: index("contact_owner_idx").on(table.ownerId),
  accountIdx: index("contact_account_idx").on(table.accountId),
  franchiseIdx: index("contact_franchise_idx").on(table.franchiseId),
  stageIdx: index("contact_stage_idx").on(table.lifecycleStage),
  followUpIdx: index("contact_followup_idx").on(table.nextFollowUpDate)
}));

// Leads
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Source and Campaign
  source: text("source").notNull(), // 'website', 'referral', 'campaign', 'cold-call'
  campaign: text("campaign"), // Campaign name or UTM campaign
  campaignId: uuid("campaign_id").references(() => campaigns.id),
  medium: text("medium"), // 'organic', 'paid', 'email', 'social'
  utmSource: text("utm_source"),
  utmMedium: text("utm_medium"),
  utmCampaign: text("utm_campaign"),
  utmTerm: text("utm_term"),
  utmContent: text("utm_content"),
  
  // Lead Information
  type: text("type").notNull(), // 'b2c', 'b2b'
  firstName: text("first_name").notNull(),
  lastName: text("last_name"),
  email: text("email"),
  phone: text("phone"),
  whatsappNumber: text("whatsapp_number"),
  companyName: text("company_name"), // For B2B leads
  jobTitle: text("job_title"),
  
  // Location
  city: text("city"),
  state: text("state"),
  postcode: text("postcode"),
  
  // Lead Qualification
  status: text("status").default('new'), // 'new', 'attempted', 'qualified', 'disqualified', 'converted'
  stage: text("stage").default('new'), // Pipeline stage
  priority: text("priority").default('medium'), // 'low', 'medium', 'high'
  score: integer("score").default(0), // Lead score 0-100
  qualification: text("qualification"), // 'mql', 'sql', 'opportunity'
  
  // Service Requirements
  serviceNeeded: text("service_needed"), // Type of care service
  urgency: text("urgency"), // 'immediate', 'within_week', 'within_month', 'exploring'
  budgetRange: text("budget_range"),
  preferredStartDate: date("preferred_start_date"),
  
  // Assignment and SLA
  ownerId: uuid("owner_id").references(() => users.id),
  assignedAt: timestamp("assigned_at"),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  
  // SLA Tracking
  slaTarget: integer("sla_target").default(15), // Minutes for first response
  firstResponseAt: timestamp("first_response_at"),
  slaBreached: boolean("sla_breached").default(false),
  
  // Next Actions
  nextAction: text("next_action"), // 'call', 'email', 'whatsapp', 'meeting'
  nextActionAt: timestamp("next_action_at"),
  lastContactAt: timestamp("last_contact_at"),
  
  // Conversion tracking
  convertedAt: timestamp("converted_at"),
  convertedToContactId: uuid("converted_to_contact_id").references(() => contacts.id),
  convertedToAccountId: uuid("converted_to_account_id").references(() => accounts.id),
  
  // Communication tracking
  dndStatus: boolean("dnd_status").default(false),
  consentGiven: boolean("consent_given").default(false),
  whatsappReplied: boolean("whatsapp_replied").default(false),
  emailOpened: boolean("email_opened").default(false),
  
  tags: text("tags").array(),
  customFields: jsonb("custom_fields"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  statusIdx: index("lead_status_idx").on(table.status),
  stageIdx: index("lead_stage_idx").on(table.stage),
  scoreIdx: index("lead_score_idx").on(table.score),
  ownerIdx: index("lead_owner_idx").on(table.ownerId),
  franchiseIdx: index("lead_franchise_idx").on(table.franchiseId),
  campaignIdx: index("lead_campaign_idx").on(table.campaignId),
  sourceIdx: index("lead_source_idx").on(table.source),
  slaIdx: index("lead_sla_idx").on(table.nextActionAt),
  phoneIdx: index("lead_phone_idx").on(table.phone),
  emailIdx: index("lead_email_idx").on(table.email),
  typeIdx: index("lead_type_idx").on(table.type),
  createdAtIdx: index("lead_created_idx").on(table.createdAt)
}));

// Opportunities
export const opportunities = pgTable("opportunities", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Basic Information
  name: text("name").notNull(),
  type: text("type").notNull(), // 'b2c', 'b2b'
  stage: text("stage").notNull().default('discovery'), // Pipeline stage
  
  // Relationships
  accountId: uuid("account_id").references(() => accounts.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  ownerId: uuid("owner_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  
  // Financial
  amount: decimal("amount", { precision: 10, scale: 2 }),
  currency: text("currency").default('INR'),
  probability: integer("probability").default(50), // 0-100%
  packageId: uuid("package_id").references(() => packages.id),
  
  // Timeline
  expectedCloseDate: date("expected_close_date"),
  actualCloseDate: date("actual_close_date"),
  cycleDays: integer("cycle_days"), // Days in pipeline
  
  // B2B Specific
  decisionCriteria: text("decision_criteria"),
  competitorAnalysis: text("competitor_analysis"),
  stakeholders: jsonb("stakeholders").$type<string[]>(),
  
  // Service Details
  serviceStartDate: date("service_start_date"),
  contractDuration: integer("contract_duration"), // Months
  specialRequirements: text("special_requirements"),
  
  // Status and tracking
  status: text("status").default('open'), // 'open', 'won', 'lost', 'on-hold'
  lostReason: text("lost_reason"),
  winReason: text("win_reason"),
  
  // SLA and Next Actions
  nextAction: text("next_action"),
  nextActionAt: timestamp("next_action_at"),
  lastActivityAt: timestamp("last_activity_at"),
  
  // Lead source tracking
  leadSource: text("lead_source"),
  campaignId: uuid("campaign_id").references(() => campaigns.id),
  
  tags: text("tags").array(),
  customFields: jsonb("custom_fields"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  stageIdx: index("opportunity_stage_idx").on(table.stage),
  statusIdx: index("opportunity_status_idx").on(table.status),
  ownerIdx: index("opportunity_owner_idx").on(table.ownerId),
  accountIdx: index("opportunity_account_idx").on(table.accountId),
  contactIdx: index("opportunity_contact_idx").on(table.contactId),
  franchiseIdx: index("opportunity_franchise_idx").on(table.franchiseId),
  amountIdx: index("opportunity_amount_idx").on(table.amount),
  closeDateIdx: index("opportunity_close_date_idx").on(table.expectedCloseDate),
  nextActionIdx: index("opportunity_next_action_idx").on(table.nextActionAt),
  campaignIdx: index("opportunity_campaign_idx").on(table.campaignId)
}));

// Activities (Calls, Emails, Meetings, etc.)
export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Activity Type
  type: text("type").notNull(), // 'call', 'email', 'whatsapp', 'meeting', 'task', 'note'
  subject: text("subject").notNull(),
  description: text("description"),
  
  // Relationships
  leadId: uuid("lead_id").references(() => leads.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  accountId: uuid("account_id").references(() => accounts.id),
  opportunityId: uuid("opportunity_id").references(() => opportunities.id),
  ownerId: uuid("owner_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  
  // Status and Timing
  status: text("status").default('completed'), // 'scheduled', 'completed', 'cancelled'
  priority: text("priority").default('medium'), // 'low', 'medium', 'high'
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  durationMinutes: integer("duration_minutes"),
  
  // Communication Details
  direction: text("direction"), // 'inbound', 'outbound' for calls/emails
  channel: text("channel"), // 'phone', 'email', 'whatsapp', 'in-person', 'video'
  outcome: text("outcome"), // 'successful', 'no-answer', 'callback-requested', 'interested', 'not-interested'
  
  // Follow-up
  followUpRequired: boolean("follow_up_required").default(false),
  followUpDate: timestamp("follow_up_date"),
  followUpNotes: text("follow_up_notes"),
  
  // Attachments and links
  attachments: jsonb("attachments").$type<string[]>(),
  recordingUrl: text("recording_url"), // For call recordings
  emailThreadId: text("email_thread_id"),
  
  tags: text("tags").array(),
  metadata: jsonb("metadata"), // Additional data like call duration, email open rate, etc.
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  typeIdx: index("activity_type_idx").on(table.type),
  statusIdx: index("activity_status_idx").on(table.status),
  ownerIdx: index("activity_owner_idx").on(table.ownerId),
  leadIdx: index("activity_lead_idx").on(table.leadId),
  contactIdx: index("activity_contact_idx").on(table.contactId),
  accountIdx: index("activity_account_idx").on(table.accountId),
  opportunityIdx: index("activity_opportunity_idx").on(table.opportunityId),
  scheduledIdx: index("activity_scheduled_idx").on(table.scheduledAt),
  followUpIdx: index("activity_followup_idx").on(table.followUpDate)
}));

// Proposals
export const proposals = pgTable("proposals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Basic Information
  proposalNumber: text("proposal_number").notNull(),
  title: text("title").notNull(),
  
  // Relationships
  opportunityId: uuid("opportunity_id").references(() => opportunities.id),
  accountId: uuid("account_id").references(() => accounts.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  packageId: uuid("package_id").references(() => packages.id),
  ownerId: uuid("owner_id").references(() => users.id),
  
  // Content
  description: text("description"),
  scope: text("scope"),
  deliverables: text("deliverables"),
  timeline: text("timeline"),
  terms: text("terms"),
  
  // Financial
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default('INR'),
  discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default('0'),
  finalAmount: decimal("final_amount", { precision: 10, scale: 2 }),
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }),
  
  // Deposit
  depositRequired: boolean("deposit_required").default(false),
  depositAmount: decimal("deposit_amount", { precision: 10, scale: 2 }),
  depositPaid: boolean("deposit_paid").default(false),
  depositPaidAt: timestamp("deposit_paid_at"),
  
  // Status and Workflow
  status: text("status").default('draft'), // 'draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired'
  sentAt: timestamp("sent_at"),
  viewedAt: timestamp("viewed_at"),
  responseAt: timestamp("response_at"),
  expiryDate: date("expiry_date"),
  
  // E-signature
  requiresSignature: boolean("requires_signature").default(true),
  signatureStatus: text("signature_status").default('pending'), // 'pending', 'signed', 'rejected'
  signedAt: timestamp("signed_at"),
  signedBy: text("signed_by"),
  signatureDocumentUrl: text("signature_document_url"),
  
  // Documents
  documentUrl: text("document_url"),
  templateId: text("template_id"),
  
  notes: text("notes"),
  metadata: jsonb("metadata"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  numberIdx: uniqueIndex("proposal_number_unique").on(table.proposalNumber),
  statusIdx: index("proposal_status_idx").on(table.status),
  ownerIdx: index("proposal_owner_idx").on(table.ownerId),
  opportunityIdx: index("proposal_opportunity_idx").on(table.opportunityId),
  expiryIdx: index("proposal_expiry_idx").on(table.expiryDate),
  signatureIdx: index("proposal_signature_idx").on(table.signatureStatus)
}));

// Contracts
export const contracts = pgTable("contracts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Basic Information
  contractNumber: text("contract_number").notNull(),
  title: text("title").notNull(),
  type: text("type").default('service'), // 'service', 'subscription', 'one-time'
  
  // Relationships
  proposalId: uuid("proposal_id").references(() => proposals.id),
  opportunityId: uuid("opportunity_id").references(() => opportunities.id),
  accountId: uuid("account_id").references(() => accounts.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  packageId: uuid("package_id").references(() => packages.id),
  ownerId: uuid("owner_id").references(() => users.id),
  
  // Contract Details
  description: text("description"),
  scope: text("scope"),
  deliverables: text("deliverables"),
  slaTerms: text("sla_terms"),
  
  // Financial
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default('INR'),
  billingCycle: text("billing_cycle").default('monthly'), // 'monthly', 'quarterly', 'annually'
  paymentTerms: text("payment_terms"),
  
  // Timeline
  startDate: date("start_date").notNull(),
  endDate: date("end_date"),
  duration: integer("duration"), // Duration in months
  autoRenewal: boolean("auto_renewal").default(false),
  noticePeriod: integer("notice_period"), // Days
  
  // Status
  status: text("status").default('draft'), // 'draft', 'active', 'expired', 'cancelled', 'renewed'
  signedAt: timestamp("signed_at"),
  activatedAt: timestamp("activated_at"),
  
  // Renewal tracking
  renewalDate: date("renewal_date"),
  renewalNotificationSent: boolean("renewal_notification_sent").default(false),
  renewalStatus: text("renewal_status"), // 'pending', 'confirmed', 'declined'
  
  // Health Score
  healthScore: integer("health_score").default(100), // 0-100
  healthFactors: jsonb("health_factors"), // Factors affecting health
  
  // SLA Tracking
  slaCompliance: decimal("sla_compliance", { precision: 5, scale: 2 }), // Percentage
  lastQbrDate: date("last_qbr_date"), // Quarterly Business Review
  nextQbrDate: date("next_qbr_date"),
  
  // Documents
  documentUrl: text("document_url"),
  signedDocumentUrl: text("signed_document_url"),
  
  notes: text("notes"),
  metadata: jsonb("metadata"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  numberIdx: uniqueIndex("contract_number_unique").on(table.contractNumber),
  statusIdx: index("contract_status_idx").on(table.status),
  ownerIdx: index("contract_owner_idx").on(table.ownerId),
  accountIdx: index("contract_account_idx").on(table.accountId),
  renewalIdx: index("contract_renewal_idx").on(table.renewalDate),
  healthIdx: index("contract_health_idx").on(table.healthScore),
  startDateIdx: index("contract_start_date_idx").on(table.startDate),
  endDateIdx: index("contract_end_date_idx").on(table.endDate)
}));

// Sales Invoices (separate from care service invoices)
export const salesInvoices = pgTable("sales_invoices", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Basic Information
  invoiceNumber: text("invoice_number").notNull(),
  type: text("type").default('standard'), // 'standard', 'recurring', 'credit', 'deposit'
  
  // Relationships
  contractId: uuid("contract_id").references(() => contracts.id),
  accountId: uuid("account_id").references(() => accounts.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  packageId: uuid("package_id").references(() => packages.id),
  ownerId: uuid("owner_id").references(() => users.id),
  
  // Financial Details
  subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
  taxRate: decimal("tax_rate", { precision: 5, scale: 2 }), // GST rate
  taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").default('INR'),
  
  // GST Details (India compliance)
  gstNumber: text("gst_number"),
  placeOfSupply: text("place_of_supply"),
  gstType: text("gst_type"), // 'cgst_sgst', 'igst', 'exempt'
  
  // Status and Timeline
  status: text("status").default('draft'), // 'draft', 'sent', 'paid', 'overdue', 'cancelled'
  issueDate: date("issue_date").notNull(),
  dueDate: date("due_date").notNull(),
  paidDate: date("paid_date"),
  
  // Payment tracking
  paymentMethod: text("payment_method"), // 'bank_transfer', 'upi', 'cheque', 'cash'
  paymentReference: text("payment_reference"),
  paymentNotes: text("payment_notes"),
  
  // Recurring invoice details
  isRecurring: boolean("is_recurring").default(false),
  recurringFrequency: text("recurring_frequency"), // 'monthly', 'quarterly', 'annually'
  nextInvoiceDate: date("next_invoice_date"),
  
  // Line items (stored as JSON for flexibility)
  lineItems: jsonb("line_items").notNull(), // Array of {description, quantity, rate, amount}
  
  // Documents
  documentUrl: text("document_url"),
  
  description: text("description"),
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  numberIdx: uniqueIndex("sales_invoice_number_unique").on(table.invoiceNumber),
  statusIdx: index("sales_invoice_status_idx").on(table.status),
  ownerIdx: index("sales_invoice_owner_idx").on(table.ownerId),
  accountIdx: index("sales_invoice_account_idx").on(table.accountId),
  contractIdx: index("sales_invoice_contract_idx").on(table.contractId),
  dueDateIdx: index("sales_invoice_due_date_idx").on(table.dueDate),
  issueDateIdx: index("sales_invoice_issue_date_idx").on(table.issueDate),
  recurringIdx: index("sales_invoice_recurring_idx").on(table.nextInvoiceDate)
}));

// Referrals
export const referrals = pgTable("referrals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Referrer Information
  referrerType: text("referrer_type").notNull(), // 'contact', 'account', 'partner', 'employee'
  referrerContactId: uuid("referrer_contact_id").references(() => contacts.id),
  referrerAccountId: uuid("referrer_account_id").references(() => accounts.id),
  referrerUserId: uuid("referrer_user_id").references(() => users.id),
  referrerName: text("referrer_name"),
  referrerEmail: text("referrer_email"),
  referrerPhone: text("referrer_phone"),
  
  // Referred Lead Information
  referredName: text("referred_name").notNull(),
  referredEmail: text("referred_email"),
  referredPhone: text("referred_phone"),
  referredCompany: text("referred_company"),
  relationship: text("relationship"), // How they know each other
  
  // Tracking
  leadId: uuid("lead_id").references(() => leads.id), // Created lead
  status: text("status").default('pending'), // 'pending', 'contacted', 'qualified', 'converted', 'lost'
  convertedOpportunityId: uuid("converted_opportunity_id").references(() => opportunities.id),
  
  // Rewards and Commission
  rewardProgram: text("reward_program"),
  rewardAmount: decimal("reward_amount", { precision: 10, scale: 2 }),
  rewardStatus: text("reward_status").default('pending'), // 'pending', 'earned', 'paid'
  rewardPaidAt: timestamp("reward_paid_at"),
  
  // Assignment
  ownerId: uuid("owner_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  
  notes: text("notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  statusIdx: index("referral_status_idx").on(table.status),
  referrerContactIdx: index("referral_referrer_contact_idx").on(table.referrerContactId),
  referrerAccountIdx: index("referral_referrer_account_idx").on(table.referrerAccountId),
  leadIdx: index("referral_lead_idx").on(table.leadId),
  ownerIdx: index("referral_owner_idx").on(table.ownerId),
  rewardStatusIdx: index("referral_reward_status_idx").on(table.rewardStatus)
}));

// Sales Tasks (To-dos, follow-ups, reminders) - separate from general tasks
export const salesTasks = pgTable("sales_tasks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Basic Information
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").default('follow_up'), // 'follow_up', 'call', 'email', 'meeting', 'reminder', 'cadence'
  priority: text("priority").default('medium'), // 'low', 'medium', 'high', 'urgent'
  
  // Relationships
  leadId: uuid("lead_id").references(() => leads.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  accountId: uuid("account_id").references(() => accounts.id),
  opportunityId: uuid("opportunity_id").references(() => opportunities.id),
  
  // Assignment
  assignedToId: uuid("assigned_to_id").references(() => users.id),
  createdById: uuid("created_by_id").references(() => users.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  
  // Status and Timeline
  status: text("status").default('pending'), // 'pending', 'in_progress', 'completed', 'cancelled'
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  
  // Automation
  isAutomated: boolean("is_automated").default(false),
  cadenceId: text("cadence_id"), // Reference to automation cadence
  triggerEvent: text("trigger_event"), // What triggered this task
  
  // SLA
  slaMinutes: integer("sla_minutes"), // SLA for completion
  slaBreached: boolean("sla_breached").default(false),
  
  // Results
  outcome: text("outcome"),
  outcomeNotes: text("outcome_notes"),
  nextTaskId: uuid("next_task_id").references((): any => salesTasks.id), // Chained tasks
  
  // Reminders
  reminderAt: timestamp("reminder_at"),
  reminderSent: boolean("reminder_sent").default(false),
  
  tags: text("tags").array(),
  metadata: jsonb("metadata"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  statusIdx: index("sales_task_status_idx").on(table.status),
  assignedIdx: index("sales_task_assigned_idx").on(table.assignedToId),
  dueDateIdx: index("sales_task_due_date_idx").on(table.dueDate),
  leadIdx: index("sales_task_lead_idx").on(table.leadId),
  contactIdx: index("sales_task_contact_idx").on(table.contactId),
  accountIdx: index("sales_task_account_idx").on(table.accountId),
  opportunityIdx: index("sales_task_opportunity_idx").on(table.opportunityId),
  priorityIdx: index("sales_task_priority_idx").on(table.priority),
  reminderIdx: index("sales_task_reminder_idx").on(table.reminderAt),
  slaIdx: index("sales_task_sla_idx").on(table.slaBreached)
}));

// Create proper insert schemas for recruitment tables
const insertRefereeSchema = createInsertSchema(referees).omit({ id: true, createdAt: true, updatedAt: true });
const insertOnboardingTaskSchema = createInsertSchema(onboardingTasks).omit({ id: true, createdAt: true, updatedAt: true });
const insertInductionModuleSchema = createInsertSchema(inductionModules).omit({ id: true, createdAt: true, updatedAt: true });
const insertInductionAttemptSchema = createInsertSchema(inductionAttempts).omit({ id: true, createdAt: true });
const insertRecruitmentMessageSchema = createInsertSchema(recruitmentMessages).omit({ id: true, createdAt: true });
const insertRecruitmentAuditLogSchema = createInsertSchema(recruitmentAuditLog).omit({ id: true });

// Create proper insert schemas for sales & marketing tables
const insertPackageSchema = createInsertSchema(packages).omit({ id: true, createdAt: true, updatedAt: true });
const insertCampaignSchema = createInsertSchema(campaigns).omit({ id: true, createdAt: true, updatedAt: true });
const insertAccountSchema = createInsertSchema(accounts).omit({ id: true, createdAt: true, updatedAt: true });
const insertContactSchema = createInsertSchema(contacts).omit({ id: true, createdAt: true, updatedAt: true });
const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true, updatedAt: true });
const insertOpportunitySchema = createInsertSchema(opportunities).omit({ id: true, createdAt: true, updatedAt: true });
const insertActivitySchema = createInsertSchema(activities).omit({ id: true, createdAt: true });
const insertProposalSchema = createInsertSchema(proposals).omit({ id: true, createdAt: true, updatedAt: true });
const insertContractSchema = createInsertSchema(contracts).omit({ id: true, createdAt: true, updatedAt: true });
const insertSalesInvoiceSchema = createInsertSchema(salesInvoices).omit({ id: true, createdAt: true, updatedAt: true });
const insertReferralSchema = createInsertSchema(referrals).omit({ id: true, createdAt: true, updatedAt: true });
const insertSalesTaskSchema = createInsertSchema(salesTasks).omit({ id: true, createdAt: true, updatedAt: true });

// Additional Recruitment & Hiring Types (new tables only)
export type Referee = typeof referees.$inferSelect;
export type InsertReferee = z.infer<typeof insertRefereeSchema>;
export type OnboardingTask = typeof onboardingTasks.$inferSelect;
export type InsertOnboardingTask = z.infer<typeof insertOnboardingTaskSchema>;
export type InductionModule = typeof inductionModules.$inferSelect;
export type InsertInductionModule = z.infer<typeof insertInductionModuleSchema>;
export type InductionAttempt = typeof inductionAttempts.$inferSelect;
export type InsertInductionAttempt = z.infer<typeof insertInductionAttemptSchema>;
export type RecruitmentMessage = typeof recruitmentMessages.$inferSelect;
export type InsertRecruitmentMessage = z.infer<typeof insertRecruitmentMessageSchema>;
export type RecruitmentAuditLog = typeof recruitmentAuditLog.$inferSelect;
export type InsertRecruitmentAuditLog = z.infer<typeof insertRecruitmentAuditLogSchema>;

// Sales & Marketing CRM Types
export type Package = typeof packages.$inferSelect;
export type InsertPackage = z.infer<typeof insertPackageSchema>;
export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type Account = typeof accounts.$inferSelect;
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Opportunity = typeof opportunities.$inferSelect;
export type InsertOpportunity = z.infer<typeof insertOpportunitySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Proposal = typeof proposals.$inferSelect;
export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Contract = typeof contracts.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type SalesInvoice = typeof salesInvoices.$inferSelect;
export type InsertSalesInvoice = z.infer<typeof insertSalesInvoiceSchema>;
export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type SalesTask = typeof salesTasks.$inferSelect;
export type InsertSalesTask = z.infer<typeof insertSalesTaskSchema>;

// Finance Department Module - Indian CMS

// Financial Clients (extends basic client info for billing)
export const financeClients = pgTable("finance_clients", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id).notNull(),
  billingType: text("billing_type").notNull(), // 'individual', 'corporate'
  gstNumber: text("gst_number"),
  billingAddress: jsonb("billing_address").notNull(),
  paymentTerms: integer("payment_terms").default(30), // days
  creditLimit: decimal("credit_limit", { precision: 12, scale: 2 }),
  autoInvoicing: boolean("auto_invoicing").default(false),
  invoiceFrequency: text("invoice_frequency").default("monthly"), // weekly, monthly, service_end
  packageId: uuid("package_id").references(() => packages.id),
  contractValue: decimal("contract_value", { precision: 12, scale: 2 }),
  packageBalance: decimal("package_balance", { precision: 12, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  clientIdx: index("finance_client_idx").on(table.clientId),
  billingTypeIdx: index("finance_billing_type_idx").on(table.billingType),
  packageIdx: index("finance_package_idx").on(table.packageId),
  gstIdx: index("finance_gst_idx").on(table.gstNumber)
}));

// Service Records for billing validation
export const serviceRecords = pgTable("service_records", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => financeClients.id).notNull(),
  staffId: uuid("staff_id").references(() => users.id).notNull(),
  serviceDate: date("service_date").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  hoursWorked: decimal("hours_worked", { precision: 4, scale: 2 }).notNull(),
  serviceType: text("service_type").notNull(),
  hourlyRate: decimal("hourly_rate", { precision: 8, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  notes: text("notes"),
  supervisorApproval: boolean("supervisor_approval").default(false),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  billableStatus: text("billable_status").default("pending"), // pending, approved, billed, excluded
  invoiceId: uuid("invoice_id").references(() => financeInvoices.id),
  isOvertime: boolean("is_overtime").default(false),
  overtimeMultiplier: decimal("overtime_multiplier", { precision: 3, scale: 2 }).default("1.0"),
  packageDeduction: decimal("package_deduction", { precision: 10, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  clientIdx: index("service_client_idx").on(table.clientId),
  staffIdx: index("service_staff_idx").on(table.staffId),
  dateIdx: index("service_date_idx").on(table.serviceDate),
  billableIdx: index("service_billable_idx").on(table.billableStatus),
  invoiceIdx: index("service_invoice_idx").on(table.invoiceId)
}));

// Finance Invoices with GST compliance
export const financeInvoices = pgTable("finance_invoices", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  clientId: uuid("client_id").references(() => financeClients.id).notNull(),
  invoiceDate: date("invoice_date").notNull(),
  dueDate: date("due_date").notNull(),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  subtotal: decimal("subtotal", { precision: 12, scale: 2 }).notNull(),
  gstRate: decimal("gst_rate", { precision: 5, scale: 2 }).default("18.0"),
  gstAmount: decimal("gst_amount", { precision: 12, scale: 2 }).default("0.0"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  currency: text("currency").default("INR"),
  status: text("status").default("draft"), // draft, sent, paid, overdue, cancelled
  paymentStatus: text("payment_status").default("pending"), // pending, partial, paid, failed
  amountPaid: decimal("amount_paid", { precision: 12, scale: 2 }).default("0.0"),
  invoiceType: text("invoice_type").notNull(), // service, package, corporate, advance
  gstExempt: boolean("gst_exempt").default(false),
  exemptionReason: text("exemption_reason"),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  sentAt: timestamp("sent_at"),
  paidAt: timestamp("paid_at"),
  cancellationReason: text("cancellation_reason"),
  notes: text("notes"),
  attachments: jsonb("attachments").$type<string[]>(),
  paymentMethod: text("payment_method"), // cash, cheque, neft, upi, etc
  paymentReference: text("payment_reference"),
  createdBy: uuid("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  invoiceNumberIdx: uniqueIndex("finance_invoice_number_unique_idx").on(table.invoiceNumber),
  clientIdx: index("finance_invoice_client_idx").on(table.clientId),
  statusIdx: index("finance_invoice_status_idx").on(table.status),
  paymentStatusIdx: index("finance_invoice_payment_status_idx").on(table.paymentStatus),
  dateIdx: index("finance_invoice_date_idx").on(table.invoiceDate),
  dueDateIdx: index("finance_invoice_due_date_idx").on(table.dueDate)
}));

// Staff payroll timesheets for payroll processing
export const payrollTimesheets = pgTable("payroll_timesheets", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: uuid("staff_id").references(() => users.id).notNull(),
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  totalHours: decimal("total_hours", { precision: 6, scale: 2 }).default("0.0"),
  billableHours: decimal("billable_hours", { precision: 6, scale: 2 }).default("0.0"),
  overtimeHours: decimal("overtime_hours", { precision: 6, scale: 2 }).default("0.0"),
  leaveHours: decimal("leave_hours", { precision: 6, scale: 2 }).default("0.0"),
  holidayHours: decimal("holiday_hours", { precision: 6, scale: 2 }).default("0.0"),
  status: text("status").default("draft"), // draft, submitted, approved, processed
  submittedAt: timestamp("submitted_at"),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  payrollRunId: uuid("payroll_run_id").references(() => payrollRuns.id),
  notes: text("notes"),
  serviceRecords: jsonb("service_records").$type<string[]>(), // Array of service record IDs
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  staffIdx: index("payroll_timesheet_staff_idx").on(table.staffId),
  periodIdx: index("payroll_timesheet_period_idx").on(table.periodStart, table.periodEnd),
  statusIdx: index("payroll_timesheet_status_idx").on(table.status),
  payrollIdx: index("payroll_timesheet_payroll_idx").on(table.payrollRunId)
}));

// Payroll runs with Indian compliance
export const payrollRuns = pgTable("payroll_runs", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  runName: text("run_name").notNull(),
  payPeriodStart: date("pay_period_start").notNull(),
  payPeriodEnd: date("pay_period_end").notNull(),
  payDate: date("pay_date").notNull(),
  status: text("status").default("draft"), // draft, processing, approved, paid, failed
  totalStaff: integer("total_staff").default(0),
  totalGrossPay: decimal("total_gross_pay", { precision: 14, scale: 2 }).default("0.0"),
  totalDeductions: decimal("total_deductions", { precision: 14, scale: 2 }).default("0.0"),
  totalNetPay: decimal("total_net_pay", { precision: 14, scale: 2 }).default("0.0"),
  totalEpfContribution: decimal("total_epf_contribution", { precision: 12, scale: 2 }).default("0.0"),
  totalEsiContribution: decimal("total_esi_contribution", { precision: 12, scale: 2 }).default("0.0"),
  totalTdsDeducted: decimal("total_tds_deducted", { precision: 12, scale: 2 }).default("0.0"),
  totalProfessionalTax: decimal("total_professional_tax", { precision: 12, scale: 2 }).default("0.0"),
  bankFileGenerated: boolean("bank_file_generated").default(false),
  bankFileData: jsonb("bank_file_data"),
  processedBy: uuid("processed_by").references(() => users.id),
  processedAt: timestamp("processed_at"),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  periodIdx: index("payroll_period_idx").on(table.payPeriodStart, table.payPeriodEnd),
  statusIdx: index("payroll_status_idx").on(table.status),
  payDateIdx: index("payroll_pay_date_idx").on(table.payDate)
}));

// Individual payroll entries
export const payrollEntries = pgTable("payroll_entries", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  payrollRunId: uuid("payroll_run_id").references(() => payrollRuns.id).notNull(),
  staffId: uuid("staff_id").references(() => users.id).notNull(),
  timesheetId: uuid("timesheet_id").references(() => payrollTimesheets.id),
  basicSalary: decimal("basic_salary", { precision: 10, scale: 2 }).notNull(),
  overtimePay: decimal("overtime_pay", { precision: 10, scale: 2 }).default("0.0"),
  allowances: decimal("allowances", { precision: 10, scale: 2 }).default("0.0"),
  bonuses: decimal("bonuses", { precision: 10, scale: 2 }).default("0.0"),
  grossPay: decimal("gross_pay", { precision: 10, scale: 2 }).notNull(),
  epfEmployee: decimal("epf_employee", { precision: 8, scale: 2 }).default("0.0"),
  epfEmployer: decimal("epf_employer", { precision: 8, scale: 2 }).default("0.0"),
  esiEmployee: decimal("esi_employee", { precision: 8, scale: 2 }).default("0.0"),
  esiEmployer: decimal("esi_employer", { precision: 8, scale: 2 }).default("0.0"),
  tdsDeducted: decimal("tds_deducted", { precision: 8, scale: 2 }).default("0.0"),
  professionalTax: decimal("professional_tax", { precision: 6, scale: 2 }).default("0.0"),
  otherDeductions: decimal("other_deductions", { precision: 8, scale: 2 }).default("0.0"),
  totalDeductions: decimal("total_deductions", { precision: 10, scale: 2 }).default("0.0"),
  netPay: decimal("net_pay", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").default("bank_transfer"), // bank_transfer, cash, cheque
  bankAccount: text("bank_account"),
  paymentStatus: text("payment_status").default("pending"), // pending, processed, failed
  paymentReference: text("payment_reference"),
  allowanceBreakdown: jsonb("allowance_breakdown"),
  deductionBreakdown: jsonb("deduction_breakdown"),
  taxCalculation: jsonb("tax_calculation"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  payrollIdx: index("payroll_entry_run_idx").on(table.payrollRunId),
  staffIdx: index("payroll_entry_staff_idx").on(table.staffId),
  paymentStatusIdx: index("payroll_entry_payment_idx").on(table.paymentStatus)
}));

// Compliance tracking for Indian regulations
export const complianceRecords = pgTable("compliance_records", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  recordType: text("record_type").notNull(), // epf_return, esi_return, tds_return, gst_filing, professional_tax
  periodMonth: integer("period_month").notNull(),
  periodYear: integer("period_year").notNull(),
  dueDate: date("due_date").notNull(),
  status: text("status").default("pending"), // pending, filed, late, exempted
  filedDate: timestamp("filed_date"),
  filedBy: uuid("filed_by").references(() => users.id),
  acknowledgeNumber: text("acknowledge_number"),
  filingDetails: jsonb("filing_details"),
  penalties: decimal("penalties", { precision: 10, scale: 2 }).default("0.0"),
  payrollRunId: uuid("payroll_run_id").references(() => payrollRuns.id),
  documents: jsonb("documents").$type<string[]>(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  typeIdx: index("compliance_type_idx").on(table.recordType),
  periodIdx: index("compliance_period_idx").on(table.periodYear, table.periodMonth),
  statusIdx: index("compliance_status_idx").on(table.status),
  dueDateIdx: index("compliance_due_date_idx").on(table.dueDate)
}));

// Audit logs for financial transactions
export const financeAuditLog = pgTable("finance_audit_log", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: uuid("user_id").references(() => users.id).notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(), // invoice, payroll, service_record, etc
  entityId: uuid("entity_id").notNull(),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow().notNull()
}, (table) => ({
  userIdx: index("finance_audit_user_idx").on(table.userId),
  entityIdx: index("finance_audit_entity_idx").on(table.entityType, table.entityId),
  timestampIdx: index("finance_audit_timestamp_idx").on(table.timestamp)
}));

// Payment reconciliation records
export const paymentReconciliation = pgTable("payment_reconciliation", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceId: uuid("invoice_id").references(() => financeInvoices.id),
  payrollEntryId: uuid("payroll_entry_id").references(() => payrollEntries.id),
  transactionType: text("transaction_type").notNull(), // receivable, payable
  bankTransactionId: text("bank_transaction_id"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  transactionDate: date("transaction_date").notNull(),
  paymentMethod: text("payment_method").notNull(), // neft, rtgs, upi, cash, cheque
  referenceNumber: text("reference_number"),
  reconciliationStatus: text("reconciliation_status").default("pending"), // pending, matched, disputed, unmatched
  reconciledBy: uuid("reconciled_by").references(() => users.id),
  reconciledAt: timestamp("reconciled_at"),
  bankStatement: jsonb("bank_statement"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  invoiceIdx: index("reconciliation_invoice_idx").on(table.invoiceId),
  payrollIdx: index("reconciliation_payroll_idx").on(table.payrollEntryId),
  statusIdx: index("reconciliation_status_idx").on(table.reconciliationStatus),
  dateIdx: index("reconciliation_date_idx").on(table.transactionDate)
}));

// Finance alerts and notifications
export const financeAlerts = pgTable("finance_alerts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  alertType: text("alert_type").notNull(), // package_balance_low, compliance_deadline, overtime_threshold, payment_overdue
  severity: text("severity").default("medium"), // low, medium, high, critical
  title: text("title").notNull(),
  message: text("message").notNull(),
  targetEntityType: text("target_entity_type").notNull(),
  targetEntityId: uuid("target_entity_id").notNull(),
  assignedTo: uuid("assigned_to").references(() => users.id),
  status: text("status").default("active"), // active, acknowledged, resolved, dismissed
  acknowledgedBy: uuid("acknowledged_by").references(() => users.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  resolvedBy: uuid("resolved_by").references(() => users.id),
  resolvedAt: timestamp("resolved_at"),
  dueDate: timestamp("due_date"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  typeIdx: index("alert_type_idx").on(table.alertType),
  severityIdx: index("alert_severity_idx").on(table.severity),
  statusIdx: index("alert_status_idx").on(table.status),
  assignedIdx: index("alert_assigned_idx").on(table.assignedTo),
  dueDateIdx: index("alert_due_date_idx").on(table.dueDate)
}));

// Client Assessments for Geriatric In-Home Care
export const clientAssessments = pgTable("client_assessments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id).notNull(),
  assessmentDate: date("assessment_date").notNull(),
  assessedBy: uuid("assessed_by").references(() => users.id).notNull(),
  assessmentType: text("assessment_type").default("initial"), // initial, review, emergency
  
  // Client Information
  nextOfKin: text("next_of_kin"),
  nextOfKinRelationship: text("next_of_kin_relationship"),
  emergencyContact: text("emergency_contact"),
  languageSpoken: text("language_spoken"),
  religion: text("religion"),
  culturalConsiderations: text("cultural_considerations"),
  referredBy: text("referred_by"),
  
  // Care Needs Summary
  careNeedsSummary: text("care_needs_summary"),
  proposedServices: jsonb("proposed_services").$type<string[]>(),
  
  // Preferred Schedule
  preferredDays: jsonb("preferred_days").$type<string[]>(),
  preferredTimes: text("preferred_times"),
  minimumShiftHours: decimal("minimum_shift_hours", { precision: 4, scale: 2 }).default("2.0"),
  
  // Consent
  consentGiven: boolean("consent_given").default(false),
  consentGivenBy: text("consent_given_by"),
  consentDate: date("consent_date"),
  additionalNotes: text("additional_notes"),
  
  status: text("status").default("draft"), // draft, completed, approved, archived
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  clientIdx: index("client_assessment_client_idx").on(table.clientId),
  dateIdx: index("client_assessment_date_idx").on(table.assessmentDate),
  statusIdx: index("client_assessment_status_idx").on(table.status)
}));

// Medical Conditions for Assessment
export const assessmentMedicalConditions = pgTable("assessment_medical_conditions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: uuid("assessment_id").references(() => clientAssessments.id).notNull(),
  condition: text("condition").notNull(), // hypertension, diabetes, etc.
  isPresent: boolean("is_present").default(false),
  comments: text("comments"),
  severity: text("severity"), // mild, moderate, severe
  medications: jsonb("medications").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  assessmentIdx: index("med_condition_assessment_idx").on(table.assessmentId)
}));

// Functional Assessment (ADLs and IADLs)
export const assessmentFunctional = pgTable("assessment_functional", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: uuid("assessment_id").references(() => clientAssessments.id).notNull(),
  activityType: text("activity_type").notNull(), // adl, iadl
  activity: text("activity").notNull(), // bathing, dressing, meal_preparation, etc.
  dependencyLevel: text("dependency_level").notNull(), // independent, needs_assistance, fully_dependent
  comments: text("comments"),
  assistanceRequired: text("assistance_required"), // equipment, human, both
  frequency: text("frequency"), // daily, weekly, as_needed
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  assessmentIdx: index("functional_assessment_idx").on(table.assessmentId),
  typeIdx: index("functional_type_idx").on(table.activityType)
}));

// Risk Assessment
export const assessmentRisks = pgTable("assessment_risks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: uuid("assessment_id").references(() => clientAssessments.id).notNull(),
  riskArea: text("risk_area").notNull(), // falls, medication_errors, pressure_sores, etc.
  riskLevel: text("risk_level").notNull(), // low, medium, high
  comments: text("comments"),
  mitigationPlan: text("mitigation_plan"),
  monitoringFrequency: text("monitoring_frequency"), // daily, weekly, monthly
  reviewDate: date("review_date"),
  riskScore: integer("risk_score"), // 1-10 scale
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  assessmentIdx: index("risk_assessment_idx").on(table.assessmentId),
  levelIdx: index("risk_level_idx").on(table.riskLevel)
}));

// Care Notes for Shift Documentation
export const assessmentCareNotes = pgTable("assessment_care_notes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id).notNull(),
  assessmentId: uuid("assessment_id").references(() => clientAssessments.id),
  rosterId: uuid("roster_id").references(() => rosters.id),
  
  // Shift Information
  visitDate: date("visit_date").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  staffId: uuid("staff_id").references(() => users.id).notNull(),
  staffRole: text("staff_role").notNull(), // care_worker, nurse, physio, coordinator
  shiftType: text("shift_type").default("routine"), // routine, unscheduled, emergency, follow_up
  visitLocation: text("visit_location").default("home"), // home, hospital, other
  
  // Care Provided
  careProvided: jsonb("care_provided").$type<string[]>(), // personal_hygiene, meal_prep, etc.
  
  // Client Observations
  mood: text("mood"), // normal, anxious, agitated, confused, withdrawn
  painLevel: text("pain_level"), // none, mild, moderate, severe
  skinCondition: text("skin_condition"), // intact, redness, bruising, pressure_injury
  cognition: text("cognition"), // alert, forgetful, confused, disoriented
  mobility: text("mobility"), // stable, at_risk, fall_reported
  hydration: text("hydration"), // adequate, poor_intake, refused
  compliance: text("compliance"), // followed_plan, refused_care, partial_compliance
  
  // Notes
  narrativeNotes: text("narrative_notes"),
  
  // Incident Reporting
  incidentOccurred: boolean("incident_occurred").default(false),
  incidentType: text("incident_type"), // falls, medication, behavioural, other
  incidentDescription: text("incident_description"),
  wasEscalated: boolean("was_escalated").default(false),
  escalatedTo: text("escalated_to"),
  escalationTime: timestamp("escalation_time"),
  
  // Follow-up Actions
  followUpRequired: jsonb("follow_up_required").$type<string[]>(), // schedule_nurse, alert_coordinator, etc.
  
  status: text("status").default("draft"), // draft, completed, approved
  completedAt: timestamp("completed_at"),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("care_notes_client_idx").on(table.clientId),
  visitDateIdx: index("care_notes_visit_date_idx").on(table.visitDate),
  staffIdx: index("care_notes_staff_idx").on(table.staffId),
  statusIdx: index("care_notes_status_idx").on(table.status)
}));

// Assessment Care Plans
export const assessmentCarePlans = pgTable("assessment_care_plans", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: uuid("assessment_id").references(() => clientAssessments.id).notNull(),
  clientId: uuid("client_id").references(() => clients.id).notNull(),
  
  // Services Requested
  servicesRequested: jsonb("services_requested").$type<{
    personalCare: boolean;
    nursingCare: boolean;
    physiotherapy: boolean;
    mealPreparation: boolean;
    housekeeping: boolean;
    medicationManagement: boolean;
    companionship: boolean;
    onCall24x7: boolean;
    careCoordination: boolean;
  }>(),
  
  // Care Goals
  shortTermGoals: jsonb("short_term_goals").$type<string[]>(),
  longTermGoals: jsonb("long_term_goals").$type<string[]>(),
  
  // Care Team
  primaryCaregiver: uuid("primary_caregiver").references(() => users.id),
  backupCaregiver: uuid("backup_caregiver").references(() => users.id),
  careCoordinator: uuid("care_coordinator").references(() => users.id),
  consultingPhysician: text("consulting_physician"),
  
  // Package Recommendation
  recommendedPackage: text("recommended_package"), // bronze, silver, gold
  packageJustification: text("package_justification"),
  estimatedHoursPerWeek: decimal("estimated_hours_per_week", { precision: 5, scale: 2 }),
  estimatedCostPerMonth: decimal("estimated_cost_per_month", { precision: 10, scale: 2 }),
  
  // Review Schedule
  reviewFrequency: text("review_frequency").default("monthly"), // weekly, monthly, quarterly
  nextReviewDate: date("next_review_date"),
  
  status: text("status").default("draft"), // draft, active, suspended, completed
  activatedAt: timestamp("activated_at"),
  activatedBy: uuid("activated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  assessmentIdx: index("assessment_care_plan_assessment_idx").on(table.assessmentId),
  clientIdx: index("assessment_care_plan_client_idx").on(table.clientId),
  statusIdx: index("assessment_care_plan_status_idx").on(table.status)
}));

// Create proper insert schemas for assessment department tables
const insertClientAssessmentSchema = createInsertSchema(clientAssessments).omit({ id: true, createdAt: true, updatedAt: true });
const insertAssessmentMedicalConditionSchema = createInsertSchema(assessmentMedicalConditions).omit({ id: true, createdAt: true });
const insertAssessmentFunctionalSchema = createInsertSchema(assessmentFunctional).omit({ id: true, createdAt: true });
const insertAssessmentRiskSchema = createInsertSchema(assessmentRisks).omit({ id: true, createdAt: true });
const insertAssessmentCareNoteSchema = createInsertSchema(assessmentCareNotes).omit({ id: true, createdAt: true });
const insertAssessmentCarePlanSchema = createInsertSchema(assessmentCarePlans).omit({ id: true, createdAt: true, updatedAt: true });

// Assessment Department Types
export type ClientAssessment = typeof clientAssessments.$inferSelect;
export type InsertClientAssessment = z.infer<typeof insertClientAssessmentSchema>;
export type AssessmentMedicalCondition = typeof assessmentMedicalConditions.$inferSelect;
export type InsertAssessmentMedicalCondition = z.infer<typeof insertAssessmentMedicalConditionSchema>;
export type AssessmentFunctional = typeof assessmentFunctional.$inferSelect;
export type InsertAssessmentFunctional = z.infer<typeof insertAssessmentFunctionalSchema>;
export type AssessmentRisk = typeof assessmentRisks.$inferSelect;
export type InsertAssessmentRisk = z.infer<typeof insertAssessmentRiskSchema>;
export type AssessmentCareNote = typeof assessmentCareNotes.$inferSelect;
export type InsertAssessmentCareNote = z.infer<typeof insertAssessmentCareNoteSchema>;
export type AssessmentCarePlan = typeof assessmentCarePlans.$inferSelect;
export type InsertAssessmentCarePlan = z.infer<typeof insertAssessmentCarePlanSchema>;

// Create proper insert schemas for finance department tables
const insertFinanceClientSchema = createInsertSchema(financeClients).omit({ id: true, createdAt: true, updatedAt: true });
const insertServiceRecordSchema = createInsertSchema(serviceRecords).omit({ id: true, createdAt: true });
const insertFinanceInvoiceSchema = createInsertSchema(financeInvoices).omit({ id: true, createdAt: true, updatedAt: true });
const insertPayrollTimesheetSchema = createInsertSchema(payrollTimesheets).omit({ id: true, createdAt: true });
const insertPayrollRunSchema = createInsertSchema(payrollRuns).omit({ id: true, createdAt: true });
const insertPayrollEntrySchema = createInsertSchema(payrollEntries).omit({ id: true, createdAt: true });
const insertComplianceRecordSchema = createInsertSchema(complianceRecords).omit({ id: true, createdAt: true, updatedAt: true });
const insertFinanceAuditLogSchema = createInsertSchema(financeAuditLog).omit({ id: true });
const insertPaymentReconciliationSchema = createInsertSchema(paymentReconciliation).omit({ id: true, createdAt: true });
const insertFinanceAlertSchema = createInsertSchema(financeAlerts).omit({ id: true, createdAt: true });

// Finance Department Types
export type FinanceClient = typeof financeClients.$inferSelect;
export type InsertFinanceClient = z.infer<typeof insertFinanceClientSchema>;
export type ServiceRecord = typeof serviceRecords.$inferSelect;
export type InsertServiceRecord = z.infer<typeof insertServiceRecordSchema>;
export type FinanceInvoice = typeof financeInvoices.$inferSelect;
export type InsertFinanceInvoice = z.infer<typeof insertFinanceInvoiceSchema>;
export type PayrollTimesheet = typeof payrollTimesheets.$inferSelect;
export type InsertPayrollTimesheet = z.infer<typeof insertPayrollTimesheetSchema>;
export type PayrollRun = typeof payrollRuns.$inferSelect;
export type InsertPayrollRun = z.infer<typeof insertPayrollRunSchema>;
export type PayrollEntry = typeof payrollEntries.$inferSelect;
export type InsertPayrollEntry = z.infer<typeof insertPayrollEntrySchema>;
export type ComplianceRecord = typeof complianceRecords.$inferSelect;
export type InsertComplianceRecord = z.infer<typeof insertComplianceRecordSchema>;
export type FinanceAuditLog = typeof financeAuditLog.$inferSelect;
export type InsertFinanceAuditLog = z.infer<typeof insertFinanceAuditLogSchema>;
export type PaymentReconciliation = typeof paymentReconciliation.$inferSelect;
export type InsertPaymentReconciliation = z.infer<typeof insertPaymentReconciliationSchema>;
export type FinanceAlert = typeof financeAlerts.$inferSelect;
export type InsertFinanceAlert = z.infer<typeof insertFinanceAlertSchema>;

// Hierarchical Accountability and Task Management System

// Hierarchical Accountability Tracking
export const hierarchicalAccountability = pgTable("hierarchical_accountability", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Organizational Hierarchy Context
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  
  // Accountability Definition
  accountabilityArea: text("accountability_area").notNull(), // revenue, operations, quality, compliance, staff_performance
  accountabilityType: text("accountability_type").notNull(), // kpi, task, compliance, review
  title: text("title").notNull(),
  description: text("description"),
  
  // Hierarchy Assignment
  hierarchyLevel: text("hierarchy_level").notNull(), // organization, franchise, district, branch, team, individual
  assignedToUserId: uuid("assigned_to_user_id").references(() => users.id),
  assignedToRoleId: uuid("assigned_to_role_id").references(() => roles.id),
  
  // Performance Targets
  targetValue: decimal("target_value", { precision: 10, scale: 2 }),
  targetUnit: text("target_unit"), // percentage, amount, count, hours
  currentValue: decimal("current_value", { precision: 10, scale: 2 }),
  previousValue: decimal("previous_value", { precision: 10, scale: 2 }),
  
  // Timeline and Status
  frequency: text("frequency").notNull(), // daily, weekly, monthly, quarterly, yearly
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  nextReviewDate: date("next_review_date"),
  
  status: text("status").default("active"), // active, paused, completed, overdue
  priority: text("priority").default("medium"), // low, medium, high, critical
  completionPercentage: decimal("completion_percentage", { precision: 5, scale: 2 }).default("0"),
  
  // Accountability Chain
  reportingToUserId: uuid("reporting_to_user_id").references(() => users.id),
  escalationLevel: integer("escalation_level").default(0),
  escalatedAt: timestamp("escalated_at"),
  
  // Tracking
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  lastMeasured: timestamp("last_measured"),
  completedAt: timestamp("completed_at")
}, (table) => ({
  hierarchyIdx: index("accountability_hierarchy_idx").on(table.hierarchyLevel),
  assignedUserIdx: index("accountability_assigned_user_idx").on(table.assignedToUserId),
  statusIdx: index("accountability_status_idx").on(table.status),
  periodIdx: index("accountability_period_idx").on(table.periodStart, table.periodEnd),
  organizationIdx: index("accountability_organization_idx").on(table.organizationId),
  franchiseIdx: index("accountability_franchise_idx").on(table.franchiseId),
  districtIdx: index("accountability_district_idx").on(table.districtId),
  branchIdx: index("accountability_branch_idx").on(table.branchId)
}));

// Hierarchical Task Management
export const hierarchicalTasks = pgTable("hierarchical_tasks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Task Definition
  taskCode: text("task_code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(), // operational, administrative, compliance, quality, strategic
  taskType: text("task_type").notNull(), // recurring, one_time, milestone, approval, review
  
  // Hierarchy Context
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  
  // Assignment
  hierarchyLevel: text("hierarchy_level").notNull(), // organization, franchise, district, branch, team, individual
  assignedToUserId: uuid("assigned_to_user_id").references(() => users.id),
  assignedToRoleId: uuid("assigned_to_role_id").references(() => roles.id),
  assignedBy: uuid("assigned_by").references(() => users.id),
  
  // Timeline
  startDate: date("start_date"),
  dueDate: date("due_date"),
  estimatedHours: decimal("estimated_hours", { precision: 5, scale: 2 }),
  actualHours: decimal("actual_hours", { precision: 5, scale: 2 }),
  
  // Status and Progress
  status: text("status").default("pending"), // pending, in_progress, completed, cancelled, overdue, escalated
  priority: text("priority").default("medium"), // low, medium, high, critical
  completionPercentage: decimal("completion_percentage", { precision: 5, scale: 2 }).default("0"),
  
  // Accountability Chain
  parentTaskId: uuid("parent_task_id").references((): any => hierarchicalTasks.id),
  reportingToUserId: uuid("reporting_to_user_id").references(() => users.id),
  approvalRequired: boolean("approval_required").default(false),
  approvedBy: uuid("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  
  // Dependencies and Impact
  blockedBy: jsonb("blocked_by").$type<string[]>(), // IDs of blocking tasks
  blocks: jsonb("blocks").$type<string[]>(), // IDs of tasks this blocks
  impactLevel: text("impact_level").default("medium"), // low, medium, high, critical
  
  // Completion and Quality
  qualityScore: decimal("quality_score", { precision: 3, scale: 1 }), // 1-10 quality rating
  reviewComments: text("review_comments"),
  completionNotes: text("completion_notes"),
  
  // Recurrence
  isRecurring: boolean("is_recurring").default(false),
  recurrencePattern: text("recurrence_pattern"), // daily, weekly, monthly, quarterly
  nextOccurrence: date("next_occurrence"),
  
  // Tracking
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at")
}, (table) => ({
  taskCodeIdx: uniqueIndex("hierarchical_task_code_idx").on(table.taskCode),
  hierarchyIdx: index("hierarchical_task_hierarchy_idx").on(table.hierarchyLevel),
  assignedUserIdx: index("hierarchical_task_assigned_user_idx").on(table.assignedToUserId),
  statusIdx: index("hierarchical_task_status_idx").on(table.status),
  dueDateIdx: index("hierarchical_task_due_date_idx").on(table.dueDate),
  priorityIdx: index("hierarchical_task_priority_idx").on(table.priority),
  organizationIdx: index("hierarchical_task_organization_idx").on(table.organizationId),
  franchiseIdx: index("hierarchical_task_franchise_idx").on(table.franchiseId),
  districtIdx: index("hierarchical_task_district_idx").on(table.districtId),
  branchIdx: index("hierarchical_task_branch_idx").on(table.branchId),
  parentTaskIdx: index("hierarchical_task_parent_idx").on(table.parentTaskId)
}));

// Task Activity Log
export const taskActivityLog = pgTable("task_activity_log", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: uuid("task_id").references(() => hierarchicalTasks.id).notNull(),
  
  // Activity Details
  activityType: text("activity_type").notNull(), // created, assigned, started, updated, completed, escalated, commented
  activityDescription: text("activity_description").notNull(),
  
  // Context Changes
  previousValue: jsonb("previous_value"),
  newValue: jsonb("new_value"),
  changedField: text("changed_field"),
  
  // User Context
  performedBy: uuid("performed_by").references(() => users.id).notNull(),
  impactedUser: uuid("impacted_user").references(() => users.id),
  
  // Timing
  activityTimestamp: timestamp("activity_timestamp").defaultNow(),
  estimatedImpact: text("estimated_impact") // low, medium, high
}, (table) => ({
  taskIdx: index("task_activity_task_idx").on(table.taskId),
  performedByIdx: index("task_activity_performed_by_idx").on(table.performedBy),
  timestampIdx: index("task_activity_timestamp_idx").on(table.activityTimestamp),
  typeIdx: index("task_activity_type_idx").on(table.activityType)
}));

// Hierarchical Performance Metrics
export const hierarchicalMetrics = pgTable("hierarchical_metrics", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Hierarchy Context
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  userId: uuid("user_id").references(() => users.id),
  
  // Metric Definition
  metricCode: text("metric_code").notNull(),
  metricName: text("metric_name").notNull(),
  metricCategory: text("metric_category").notNull(), // productivity, quality, compliance, revenue, satisfaction
  hierarchyLevel: text("hierarchy_level").notNull(),
  
  // Performance Data
  targetValue: decimal("target_value", { precision: 10, scale: 2 }),
  actualValue: decimal("actual_value", { precision: 10, scale: 2 }),
  previousValue: decimal("previous_value", { precision: 10, scale: 2 }),
  variance: decimal("variance", { precision: 10, scale: 2 }),
  variancePercentage: decimal("variance_percentage", { precision: 5, scale: 2 }),
  
  // Period and Frequency
  measurementPeriod: text("measurement_period").notNull(), // daily, weekly, monthly, quarterly, yearly
  periodStart: date("period_start").notNull(),
  periodEnd: date("period_end").notNull(),
  
  // Performance Status
  performanceStatus: text("performance_status").notNull(), // excellent, good, meeting, below, poor
  trendDirection: text("trend_direction"), // improving, stable, declining
  
  // Accountability
  responsibleUserId: uuid("responsible_user_id").references(() => users.id),
  reviewedBy: uuid("reviewed_by").references(() => users.id),
  reviewedAt: timestamp("reviewed_at"),
  
  // Tracking
  measuredAt: timestamp("measured_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  metricCodeIdx: index("metric_code_idx").on(table.metricCode),
  hierarchyIdx: index("metric_hierarchy_idx").on(table.hierarchyLevel),
  periodIdx: index("metric_period_idx").on(table.periodStart, table.periodEnd),
  statusIdx: index("metric_status_idx").on(table.performanceStatus),
  responsibleUserIdx: index("metric_responsible_user_idx").on(table.responsibleUserId),
  organizationIdx: index("metric_organization_idx").on(table.organizationId),
  franchiseIdx: index("metric_franchise_idx").on(table.franchiseId),
  districtIdx: index("metric_district_idx").on(table.districtId),
  branchIdx: index("metric_branch_idx").on(table.branchId)
}));

// Hierarchical Notifications
export const hierarchicalNotifications = pgTable("hierarchical_notifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Notification Context
  notificationType: text("notification_type").notNull(), // task_due, task_overdue, accountability_alert, metric_alert, escalation
  category: text("category").notNull(), // task, accountability, performance, compliance, system
  title: text("title").notNull(),
  message: text("message").notNull(),
  
  // Target and Source
  targetHierarchyLevel: text("target_hierarchy_level").notNull(),
  targetUserId: uuid("target_user_id").references(() => users.id),
  targetRoleId: uuid("target_role_id").references(() => roles.id),
  
  // Hierarchy Context
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  
  // Reference Context
  referenceType: text("reference_type"), // task, accountability, metric, user
  referenceId: text("reference_id"), // ID of the referenced entity
  
  // Priority and Status
  priority: text("priority").default("medium"), // low, medium, high, critical
  status: text("status").default("unread"), // unread, read, acknowledged, dismissed
  requiresAction: boolean("requires_action").default(false),
  
  // Escalation
  escalationLevel: integer("escalation_level").default(0),
  escalatedFrom: uuid("escalated_from").references(() => users.id),
  escalatedTo: uuid("escalated_to").references(() => users.id),
  
  // Interaction
  readAt: timestamp("read_at"),
  acknowledgedAt: timestamp("acknowledged_at"),
  dismissedAt: timestamp("dismissed_at"),
  actionTakenAt: timestamp("action_taken_at"),
  
  // Schedule and Expiry
  scheduledFor: timestamp("scheduled_for"),
  expiresAt: timestamp("expires_at"),
  
  // Metadata
  metadata: jsonb("metadata"),
  
  // Tracking
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  typeIdx: index("hierarchical_notification_type_idx").on(table.notificationType),
  targetUserIdx: index("hierarchical_notification_target_user_idx").on(table.targetUserId),
  statusIdx: index("hierarchical_notification_status_idx").on(table.status),
  priorityIdx: index("hierarchical_notification_priority_idx").on(table.priority),
  hierarchyIdx: index("hierarchical_notification_hierarchy_idx").on(table.targetHierarchyLevel),
  scheduledIdx: index("hierarchical_notification_scheduled_idx").on(table.scheduledFor),
  organizationIdx: index("hierarchical_notification_organization_idx").on(table.organizationId),
  franchiseIdx: index("hierarchical_notification_franchise_idx").on(table.franchiseId),
  districtIdx: index("hierarchical_notification_district_idx").on(table.districtId),
  branchIdx: index("hierarchical_notification_branch_idx").on(table.branchId)
}));

// Relations for Hierarchical System
export const hierarchicalAccountabilityRelations = relations(hierarchicalAccountability, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [hierarchicalAccountability.organizationId],
    references: [organizations.id]
  }),
  franchise: one(franchises, {
    fields: [hierarchicalAccountability.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [hierarchicalAccountability.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [hierarchicalAccountability.branchId],
    references: [branches.id]
  }),
  assignedToUser: one(users, {
    fields: [hierarchicalAccountability.assignedToUserId],
    references: [users.id]
  }),
  assignedToRole: one(roles, {
    fields: [hierarchicalAccountability.assignedToRoleId],
    references: [roles.id]
  }),
  reportingToUser: one(users, {
    fields: [hierarchicalAccountability.reportingToUserId],
    references: [users.id]
  }),
  createdByUser: one(users, {
    fields: [hierarchicalAccountability.createdBy],
    references: [users.id]
  })
}));

export const hierarchicalTasksRelations = relations(hierarchicalTasks, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [hierarchicalTasks.organizationId],
    references: [organizations.id]
  }),
  franchise: one(franchises, {
    fields: [hierarchicalTasks.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [hierarchicalTasks.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [hierarchicalTasks.branchId],
    references: [branches.id]
  }),
  assignedToUser: one(users, {
    fields: [hierarchicalTasks.assignedToUserId],
    references: [users.id]
  }),
  assignedToRole: one(roles, {
    fields: [hierarchicalTasks.assignedToRoleId],
    references: [roles.id]
  }),
  assignedByUser: one(users, {
    fields: [hierarchicalTasks.assignedBy],
    references: [users.id]
  }),
  parentTask: one(hierarchicalTasks, {
    fields: [hierarchicalTasks.parentTaskId],
    references: [hierarchicalTasks.id]
  }),
  subtasks: many(hierarchicalTasks),
  activities: many(taskActivityLog)
}));

export const taskActivityLogRelations = relations(taskActivityLog, ({ one }) => ({
  task: one(hierarchicalTasks, {
    fields: [taskActivityLog.taskId],
    references: [hierarchicalTasks.id]
  }),
  performedByUser: one(users, {
    fields: [taskActivityLog.performedBy],
    references: [users.id]
  })
}));

export const hierarchicalNotificationsRelations = relations(hierarchicalNotifications, ({ one }) => ({
  targetUser: one(users, {
    fields: [hierarchicalNotifications.targetUserId],
    references: [users.id]
  }),
  targetRole: one(roles, {
    fields: [hierarchicalNotifications.targetRoleId],
    references: [roles.id]
  }),
  organization: one(organizations, {
    fields: [hierarchicalNotifications.organizationId],
    references: [organizations.id]
  }),
  franchise: one(franchises, {
    fields: [hierarchicalNotifications.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [hierarchicalNotifications.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [hierarchicalNotifications.branchId],
    references: [branches.id]
  })
}));

// Analytics Data Models
export const analyticsRevenue = pgTable("analytics_revenue", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  period: text("period").notNull(), // monthly, quarterly, yearly
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  actualRevenue: decimal("actual_revenue", { precision: 12, scale: 2 }).notNull(),
  predictedRevenue: decimal("predicted_revenue", { precision: 12, scale: 2 }),
  targetRevenue: decimal("target_revenue", { precision: 12, scale: 2 }),
  packageBreakdown: jsonb("package_breakdown").$type<Array<{ 
    name: string; 
    revenue: number; 
    percentage: number; 
    clientCount: number;
  }>>(),
  growthRate: decimal("growth_rate", { precision: 5, scale: 2 }),
  confidenceScore: integer("confidence_score"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  periodIdx: index("analytics_revenue_period_idx").on(table.period, table.periodStart),
  branchIdx: index("analytics_revenue_branch_idx").on(table.branchId),
  franchiseIdx: index("analytics_revenue_franchise_idx").on(table.franchiseId)
}));

export const analyticsServiceUtilization = pgTable("analytics_service_utilization", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: uuid("branch_id").references(() => branches.id),
  serviceType: text("service_type").notNull(),
  dateRecorded: timestamp("date_recorded").notNull(),
  timeSlot: text("time_slot").notNull(), // 00:00, 04:00, 08:00, etc.
  utilizationRate: decimal("utilization_rate", { precision: 5, scale: 2 }).notNull(),
  capacityRate: decimal("capacity_rate", { precision: 5, scale: 2 }).notNull(),
  demandScore: decimal("demand_score", { precision: 5, scale: 2 }).notNull(),
  efficiencyScore: decimal("efficiency_score", { precision: 5, scale: 2 }),
  totalBookings: integer("total_bookings").default(0),
  completedBookings: integer("completed_bookings").default(0),
  cancelledBookings: integer("cancelled_bookings").default(0),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  serviceIdx: index("analytics_util_service_idx").on(table.serviceType, table.dateRecorded),
  branchIdx: index("analytics_util_branch_idx").on(table.branchId),
  timeIdx: index("analytics_util_time_idx").on(table.timeSlot, table.dateRecorded)
}));

export const analyticsClientMetrics = pgTable("analytics_client_metrics", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: uuid("branch_id").references(() => branches.id),
  period: text("period").notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  newClients: integer("new_clients").default(0),
  churnedClients: integer("churned_clients").default(0),
  netGrowth: integer("net_growth").default(0),
  averageLifetimeValue: decimal("average_lifetime_value", { precision: 10, scale: 2 }),
  satisfactionScore: decimal("satisfaction_score", { precision: 3, scale: 1 }),
  retentionRate: decimal("retention_rate", { precision: 5, scale: 2 }),
  churnRisk: integer("churn_risk").default(0),
  packageDistribution: jsonb("package_distribution").$type<Array<{
    name: string;
    clients: number;
    revenue: number;
    retention: number;
  }>>(),
  riskFactors: jsonb("risk_factors").$type<Array<{
    factor: string;
    risk: number;
    affected: number;
  }>>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  periodIdx: index("analytics_client_period_idx").on(table.period, table.periodStart),
  branchIdx: index("analytics_client_branch_idx").on(table.branchId)
}));

export const analyticsStaffPerformance = pgTable("analytics_staff_performance", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  staffId: uuid("staff_id").references(() => staff.id),
  branchId: uuid("branch_id").references(() => branches.id),
  period: text("period").notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  performanceScore: decimal("performance_score", { precision: 5, scale: 2 }),
  productivityScore: decimal("productivity_score", { precision: 5, scale: 2 }),
  qualityScore: decimal("quality_score", { precision: 5, scale: 2 }),
  clientSatisfaction: decimal("client_satisfaction", { precision: 3, scale: 1 }),
  hoursWorked: decimal("hours_worked", { precision: 8, scale: 2 }),
  visitsCompleted: integer("visits_completed").default(0),
  visitsCancelled: integer("visits_cancelled").default(0),
  incidentsReported: integer("incidents_reported").default(0),
  trainingCompleted: integer("training_completed").default(0),
  complianceScore: decimal("compliance_score", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  staffIdx: index("analytics_staff_staff_idx").on(table.staffId, table.periodStart),
  branchIdx: index("analytics_staff_branch_idx").on(table.branchId),
  periodIdx: index("analytics_staff_period_idx").on(table.period, table.periodStart)
}));

export const analyticsMedicationAdherence = pgTable("analytics_medication_adherence", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: uuid("client_id").references(() => clients.id),
  medicationType: text("medication_type").notNull(),
  dateRecorded: timestamp("date_recorded").notNull(),
  adherenceRate: decimal("adherence_rate", { precision: 5, scale: 2 }).notNull(),
  missedDoses: integer("missed_doses").default(0),
  criticalAlerts: integer("critical_alerts").default(0),
  riskLevel: text("risk_level").notNull(), // low, medium, high, critical
  riskFactors: jsonb("risk_factors").$type<Array<{
    factor: string;
    impact: string;
    trend: string;
  }>>(),
  sideEffects: jsonb("side_effects").$type<Array<string>>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  clientIdx: index("analytics_med_client_idx").on(table.clientId, table.dateRecorded),
  typeIdx: index("analytics_med_type_idx").on(table.medicationType),
  riskIdx: index("analytics_med_risk_idx").on(table.riskLevel, table.dateRecorded)
}));

export const analyticsCarePlanning = pgTable("analytics_care_planning", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  branchId: uuid("branch_id").references(() => branches.id),
  period: text("period").notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  activePlans: integer("active_plans").default(0),
  pendingReviews: integer("pending_reviews").default(0),
  completionRate: decimal("completion_rate", { precision: 5, scale: 2 }),
  averageDuration: integer("average_duration"), // in days
  goalAchievementRate: decimal("goal_achievement_rate", { precision: 5, scale: 2 }),
  goalBreakdown: jsonb("goal_breakdown").$type<Array<{
    category: string;
    target: number;
    achieved: number;
    progress: number;
    trend: string;
  }>>(),
  riskAssessment: jsonb("risk_assessment").$type<Array<{
    risk: string;
    level: string;
    clients: number;
    intervention: string;
  }>>(),
  outcomeMetrics: jsonb("outcome_metrics").$type<Array<{
    metric: string;
    baseline: number;
    current: number;
    improvement: number;
  }>>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  periodIdx: index("analytics_care_period_idx").on(table.period, table.periodStart),
  branchIdx: index("analytics_care_branch_idx").on(table.branchId)
}));

export const analyticsPredictiveInsights = pgTable("analytics_predictive_insights", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: uuid("organization_id").references(() => organizations.id),
  predictionType: text("prediction_type").notNull(), // revenue, demand, churn, capacity
  timeHorizon: text("time_horizon").notNull(), // 7d, 30d, 90d, 1y
  targetEntityType: text("target_entity_type").notNull(), // client, staff, branch, service
  targetEntityId: uuid("target_entity_id"),
  prediction: jsonb("prediction").notNull().$type<{
    value: number;
    confidence: number;
    factors: Array<{ factor: string; weight: number; impact: string }>;
    recommendation: string;
  }>(),
  actualOutcome: decimal("actual_outcome", { precision: 10, scale: 2 }),
  accuracy: decimal("accuracy", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  validUntil: timestamp("valid_until").notNull()
}, (table) => ({
  typeIdx: index("analytics_pred_type_idx").on(table.predictionType, table.timeHorizon),
  targetIdx: index("analytics_pred_target_idx").on(table.targetEntityType, table.targetEntityId),
  validIdx: index("analytics_pred_valid_idx").on(table.validUntil)
}));

export const analyticsOperationalKpis = pgTable("analytics_operational_kpis", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: uuid("organization_id").references(() => organizations.id),
  franchiseId: uuid("franchise_id").references(() => franchises.id),
  districtId: uuid("district_id").references(() => districts.id),
  branchId: uuid("branch_id").references(() => branches.id),
  kpiCategory: text("kpi_category").notNull(), // operational, financial, quality, compliance
  kpiName: text("kpi_name").notNull(),
  currentValue: decimal("current_value", { precision: 12, scale: 4 }).notNull(),
  targetValue: decimal("target_value", { precision: 12, scale: 4 }),
  benchmark: decimal("benchmark", { precision: 12, scale: 4 }),
  trend: text("trend").notNull(), // up, down, stable
  trendPercentage: decimal("trend_percentage", { precision: 5, scale: 2 }),
  alertLevel: text("alert_level"), // normal, warning, critical
  lastUpdated: timestamp("last_updated").defaultNow(),
  historicalData: jsonb("historical_data").$type<Array<{
    date: string;
    value: number;
  }>>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  categoryIdx: index("analytics_kpi_category_idx").on(table.kpiCategory),
  branchIdx: index("analytics_kpi_branch_idx").on(table.branchId),
  alertIdx: index("analytics_kpi_alert_idx").on(table.alertLevel)
}));

export const analyticsRealTimeAlerts = pgTable("analytics_real_time_alerts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  alertType: text("alert_type").notNull(), // system, clinical, operational, financial
  severity: text("severity").notNull(), // info, warning, critical, emergency
  title: text("title").notNull(),
  message: text("message").notNull(),
  entityType: text("entity_type"), // client, staff, branch, system
  entityId: uuid("entity_id"),
  branchId: uuid("branch_id").references(() => branches.id),
  isActive: boolean("is_active").default(true),
  isAcknowledged: boolean("is_acknowledged").default(false),
  acknowledgedBy: uuid("acknowledged_by").references(() => users.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  resolvedAt: timestamp("resolved_at"),
  metadata: jsonb("metadata").$type<{
    source: string;
    priority: number;
    escalationLevel: number;
    affectedSystems: string[];
    recommendedActions: string[];
  }>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  typeIdx: index("analytics_alert_type_idx").on(table.alertType, table.severity),
  statusIdx: index("analytics_alert_status_idx").on(table.isActive, table.isAcknowledged),
  branchIdx: index("analytics_alert_branch_idx").on(table.branchId),
  createdIdx: index("analytics_alert_created_idx").on(table.createdAt)
}));

export const analyticsSystemStatus = pgTable("analytics_system_status", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  systemComponent: text("system_component").notNull(), // api, database, auth, notifications, etc.
  status: text("status").notNull(), // operational, degraded, outage
  uptime: decimal("uptime", { precision: 5, scale: 2 }).notNull(), // percentage
  responseTime: integer("response_time"), // milliseconds
  errorRate: decimal("error_rate", { precision: 5, scale: 2 }),
  lastChecked: timestamp("last_checked").defaultNow(),
  metrics: jsonb("metrics").$type<{
    cpu: number;
    memory: number;
    storage: number;
    network: number;
    activeConnections: number;
    queueSize: number;
  }>(),
  incidents: jsonb("incidents").$type<Array<{
    timestamp: string;
    type: string;
    description: string;
    duration: number;
  }>>(),
  createdAt: timestamp("created_at").defaultNow()
}, (table) => ({
  componentIdx: index("analytics_status_component_idx").on(table.systemComponent),
  statusIdx: index("analytics_status_status_idx").on(table.status),
  checkedIdx: index("analytics_status_checked_idx").on(table.lastChecked)
}));

// Satisfaction Survey System
export const surveyTemplates = pgTable("survey_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  description: text("description"),
  surveyType: text("survey_type").notNull(), // client, family, stakeholder, staff
  targetAudience: jsonb("target_audience").$type<{
    roles?: string[];
    branches?: string[];
    clientTypes?: string[];
    includeAnonymous?: boolean;
  }>(),
  configuration: jsonb("configuration").$type<{
    allowAnonymous: boolean;
    requireAuthentication: boolean;
    collectMetadata: boolean;
    enableReminders: boolean;
    maxResponses?: number;
    responseWindow?: number; // days
    schedulingEnabled: boolean;
  }>(),
  isActive: boolean("is_active").default(true),
  version: integer("version").default(1),
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  codeIdx: index("survey_template_code_idx").on(table.code),
  typeIdx: index("survey_template_type_idx").on(table.surveyType),
  activeIdx: index("survey_template_active_idx").on(table.isActive)
}));

export const surveyQuestions = pgTable("survey_questions", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: uuid("template_id").notNull().references(() => surveyTemplates.id, { onDelete: "cascade" }),
  questionText: text("question_text").notNull(),
  questionType: text("question_type").notNull(), // rating, multiple_choice, text, yes_no, nps
  isRequired: boolean("is_required").default(false),
  orderIndex: integer("order_index").notNull(),
  configuration: jsonb("configuration").$type<{
    // For rating questions
    ratingScale?: { min: number; max: number; labels?: string[] };
    // For multiple choice
    options?: Array<{ value: string; label: string }>;
    allowMultiple?: boolean;
    // For text questions
    minLength?: number;
    maxLength?: number;
    placeholder?: string;
    // For NPS questions
    npsLabels?: { low: string; high: string };
    // General
    helpText?: string;
    validationRules?: Array<{ type: string; value: any; message: string }>;
  }>(),
  tags: jsonb("tags").$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  templateIdx: index("survey_question_template_idx").on(table.templateId),
  orderIdx: index("survey_question_order_idx").on(table.templateId, table.orderIndex),
  typeIdx: index("survey_question_type_idx").on(table.questionType)
}));

export const surveyInstances = pgTable("survey_instances", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: uuid("template_id").notNull().references(() => surveyTemplates.id),
  name: text("name").notNull(),
  description: text("description"),
  status: text("status").notNull().default("draft"), // draft, active, paused, completed, archived
  deploymentType: text("deployment_type").notNull(), // immediate, scheduled, recurring, triggered
  targetCriteria: jsonb("target_criteria").$type<{
    // Specific targeting
    userIds?: string[];
    clientIds?: string[];
    branchIds?: string[];
    roles?: string[];
    
    // Conditional targeting
    clientStatus?: string[];
    serviceTypes?: string[];
    carePlanTypes?: string[];
    
    // Time-based targeting
    clientServiceDuration?: { min?: number; max?: number }; // days
    lastSurveyDate?: { before?: string; after?: string };
  }>(),
  schedule: jsonb("schedule").$type<{
    startDate: string;
    endDate?: string;
    frequency?: 'once' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    dayOfWeek?: number;
    dayOfMonth?: number;
    reminderDays?: number[];
  }>(),
  distribution: jsonb("distribution").$type<{
    channels: Array<'email' | 'sms' | 'whatsapp' | 'in_app' | 'portal'>;
    emailTemplate?: string;
    smsTemplate?: string;
    customMessage?: string;
  }>(),
  anonymityLevel: text("anonymity_level").notNull().default("identified"), // identified, semi_anonymous, fully_anonymous
  responseLimit: integer("response_limit"),
  currentResponses: integer("current_responses").default(0),
  launchedAt: timestamp("launched_at"),
  completedAt: timestamp("completed_at"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  templateIdx: index("survey_instance_template_idx").on(table.templateId),
  statusIdx: index("survey_instance_status_idx").on(table.status),
  deploymentIdx: index("survey_instance_deployment_idx").on(table.deploymentType),
  launchedIdx: index("survey_instance_launched_idx").on(table.launchedAt),
  createdByIdx: index("survey_instance_created_by_idx").on(table.createdBy)
}));

export const surveyResponses = pgTable("survey_responses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  instanceId: uuid("instance_id").notNull().references(() => surveyInstances.id, { onDelete: "cascade" }),
  respondentId: uuid("respondent_id").references(() => users.id), // null for anonymous
  clientId: uuid("client_id").references(() => clients.id), // when survey is about a specific client
  respondentType: text("respondent_type").notNull(), // staff, client, family, stakeholder, anonymous
  respondentMetadata: jsonb("respondent_metadata").$type<{
    name?: string;
    email?: string;
    phone?: string;
    relationship?: string; // for family members
    role?: string;
    branch?: string;
    anonymous?: boolean;
  }>(),
  responses: jsonb("responses").notNull().$type<Array<{
    questionId: string;
    questionText: string;
    questionType: string;
    answer: any; // flexible to handle different answer types
    metadata?: {
      timeSpent?: number; // seconds
      skipped?: boolean;
      confidence?: number;
    };
  }>>(),
  overallSatisfaction: decimal("overall_satisfaction", { precision: 3, scale: 1 }), // calculated score
  npsScore: integer("nps_score"), // Net Promoter Score if applicable
  sentiment: text("sentiment"), // positive, neutral, negative (AI-derived)
  completionStatus: text("completion_status").notNull().default("in_progress"), // in_progress, completed, abandoned
  completionTime: integer("completion_time"), // seconds taken to complete
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  instanceIdx: index("survey_response_instance_idx").on(table.instanceId),
  respondentIdx: index("survey_response_respondent_idx").on(table.respondentId),
  clientIdx: index("survey_response_client_idx").on(table.clientId),
  typeIdx: index("survey_response_type_idx").on(table.respondentType),
  statusIdx: index("survey_response_status_idx").on(table.completionStatus),
  completedIdx: index("survey_response_completed_idx").on(table.completedAt),
  satisfactionIdx: index("survey_response_satisfaction_idx").on(table.overallSatisfaction),
  npsIdx: index("survey_response_nps_idx").on(table.npsScore)
}));

export const surveyAnalytics = pgTable("survey_analytics", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  instanceId: uuid("instance_id").notNull().references(() => surveyInstances.id, { onDelete: "cascade" }),
  templateId: uuid("template_id").notNull().references(() => surveyTemplates.id),
  analysisType: text("analysis_type").notNull(), // summary, trends, segments, benchmarks
  aggregationLevel: text("aggregation_level").notNull(), // instance, template, branch, district, franchise, organization
  aggregationId: uuid("aggregation_id"), // ID of the aggregation entity
  period: text("period").notNull(), // daily, weekly, monthly, quarterly, yearly
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  
  // Response Statistics
  totalInvited: integer("total_invited").notNull().default(0),
  totalStarted: integer("total_started").notNull().default(0),
  totalCompleted: integer("total_completed").notNull().default(0),
  responseRate: decimal("response_rate", { precision: 5, scale: 2 }), // percentage
  completionRate: decimal("completion_rate", { precision: 5, scale: 2 }), // percentage
  averageCompletionTime: integer("average_completion_time"), // seconds
  
  // Satisfaction Metrics
  overallSatisfactionAvg: decimal("overall_satisfaction_avg", { precision: 3, scale: 1 }),
  satisfactionDistribution: jsonb("satisfaction_distribution").$type<{
    [key: string]: number; // satisfaction score -> count
  }>(),
  npsScore: decimal("nps_score", { precision: 3, scale: 1 }), // Net Promoter Score
  npsDistribution: jsonb("nps_distribution").$type<{
    detractors: number;
    passives: number;
    promoters: number;
  }>(),
  sentimentAnalysis: jsonb("sentiment_analysis").$type<{
    positive: number;
    neutral: number;
    negative: number;
    averagePolarity: number;
  }>(),
  
  // Question-Level Analytics
  questionAnalytics: jsonb("question_analytics").$type<Array<{
    questionId: string;
    questionText: string;
    questionType: string;
    responses: number;
    averageScore?: number;
    distribution?: { [key: string]: number };
    topAnswers?: Array<{ answer: string; count: number; percentage: number }>;
    sentiment?: { positive: number; neutral: number; negative: number };
  }>>(),
  
  // Segmentation Analysis
  segmentAnalysis: jsonb("segment_analysis").$type<Array<{
    segment: string; // respondent_type, branch, role, etc.
    segmentValue: string;
    responseCount: number;
    averageSatisfaction: number;
    npsScore: number;
    keyInsights: string[];
  }>>(),
  
  // Trend Analysis
  trendMetrics: jsonb("trend_metrics").$type<{
    satisfactionTrend: 'improving' | 'declining' | 'stable';
    trendPercentage: number;
    comparisonPeriod: string;
    seasonality?: Array<{ period: string; score: number }>;
  }>(),
  
  // Action Items and Insights
  insights: jsonb("insights").$type<Array<{
    type: 'positive' | 'concern' | 'opportunity' | 'alert';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    recommendation?: string;
    dataPoints?: any[];
  }>>(),
  
  // Benchmarking
  benchmarks: jsonb("benchmarks").$type<{
    industryAverage?: number;
    organizationAverage?: number;
    branchAverage?: number;
    previousPeriod?: number;
    bestPerforming?: { entity: string; score: number };
    improvementOpportunity?: number;
  }>(),
  
  lastCalculated: timestamp("last_calculated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  instanceIdx: index("survey_analytics_instance_idx").on(table.instanceId),
  templateIdx: index("survey_analytics_template_idx").on(table.templateId),
  typeIdx: index("survey_analytics_type_idx").on(table.analysisType),
  aggregationIdx: index("survey_analytics_aggregation_idx").on(table.aggregationLevel, table.aggregationId),
  periodIdx: index("survey_analytics_period_idx").on(table.period, table.periodStart, table.periodEnd),
  calculatedIdx: index("survey_analytics_calculated_idx").on(table.lastCalculated)
}));

// Survey Relations
export const surveyTemplateRelations = relations(surveyTemplates, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [surveyTemplates.createdBy],
    references: [users.id]
  }),
  updatedBy: one(users, {
    fields: [surveyTemplates.updatedBy],
    references: [users.id]
  }),
  questions: many(surveyQuestions),
  instances: many(surveyInstances),
  analytics: many(surveyAnalytics)
}));

export const surveyQuestionRelations = relations(surveyQuestions, ({ one }) => ({
  template: one(surveyTemplates, {
    fields: [surveyQuestions.templateId],
    references: [surveyTemplates.id]
  })
}));

export const surveyInstanceRelations = relations(surveyInstances, ({ one, many }) => ({
  template: one(surveyTemplates, {
    fields: [surveyInstances.templateId],
    references: [surveyTemplates.id]
  }),
  createdBy: one(users, {
    fields: [surveyInstances.createdBy],
    references: [users.id]
  }),
  responses: many(surveyResponses),
  analytics: many(surveyAnalytics)
}));

export const surveyResponseRelations = relations(surveyResponses, ({ one }) => ({
  instance: one(surveyInstances, {
    fields: [surveyResponses.instanceId],
    references: [surveyInstances.id]
  }),
  respondent: one(users, {
    fields: [surveyResponses.respondentId],
    references: [users.id]
  }),
  client: one(clients, {
    fields: [surveyResponses.clientId],
    references: [clients.id]
  })
}));

export const surveyAnalyticsRelations = relations(surveyAnalytics, ({ one }) => ({
  instance: one(surveyInstances, {
    fields: [surveyAnalytics.instanceId],
    references: [surveyInstances.id]
  }),
  template: one(surveyTemplates, {
    fields: [surveyAnalytics.templateId],
    references: [surveyTemplates.id]
  })
}));

// Analytics Relations
export const analyticsRevenueRelations = relations(analyticsRevenue, ({ one }) => ({
  organization: one(organizations, {
    fields: [analyticsRevenue.organizationId],
    references: [organizations.id]
  }),
  franchise: one(franchises, {
    fields: [analyticsRevenue.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [analyticsRevenue.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [analyticsRevenue.branchId],
    references: [branches.id]
  })
}));

export const analyticsServiceUtilizationRelations = relations(analyticsServiceUtilization, ({ one }) => ({
  branch: one(branches, {
    fields: [analyticsServiceUtilization.branchId],
    references: [branches.id]
  })
}));

export const analyticsClientMetricsRelations = relations(analyticsClientMetrics, ({ one }) => ({
  branch: one(branches, {
    fields: [analyticsClientMetrics.branchId],
    references: [branches.id]
  })
}));

export const analyticsStaffPerformanceRelations = relations(analyticsStaffPerformance, ({ one }) => ({
  staff: one(staff, {
    fields: [analyticsStaffPerformance.staffId],
    references: [staff.id]
  }),
  branch: one(branches, {
    fields: [analyticsStaffPerformance.branchId],
    references: [branches.id]
  })
}));

export const analyticsMedicationAdherenceRelations = relations(analyticsMedicationAdherence, ({ one }) => ({
  client: one(clients, {
    fields: [analyticsMedicationAdherence.clientId],
    references: [clients.id]
  })
}));

export const analyticsCarePlanningRelations = relations(analyticsCarePlanning, ({ one }) => ({
  branch: one(branches, {
    fields: [analyticsCarePlanning.branchId],
    references: [branches.id]
  })
}));

export const analyticsPredictiveInsightsRelations = relations(analyticsPredictiveInsights, ({ one }) => ({
  organization: one(organizations, {
    fields: [analyticsPredictiveInsights.organizationId],
    references: [organizations.id]
  })
}));

export const analyticsOperationalKpisRelations = relations(analyticsOperationalKpis, ({ one }) => ({
  organization: one(organizations, {
    fields: [analyticsOperationalKpis.organizationId],
    references: [organizations.id]
  }),
  franchise: one(franchises, {
    fields: [analyticsOperationalKpis.franchiseId],
    references: [franchises.id]
  }),
  district: one(districts, {
    fields: [analyticsOperationalKpis.districtId],
    references: [districts.id]
  }),
  branch: one(branches, {
    fields: [analyticsOperationalKpis.branchId],
    references: [branches.id]
  })
}));

export const analyticsRealTimeAlertsRelations = relations(analyticsRealTimeAlerts, ({ one }) => ({
  branch: one(branches, {
    fields: [analyticsRealTimeAlerts.branchId],
    references: [branches.id]
  }),
  acknowledgedByUser: one(users, {
    fields: [analyticsRealTimeAlerts.acknowledgedBy],
    references: [users.id]
  })
}));

// Analytics Types
export type AnalyticsRevenue = typeof analyticsRevenue.$inferSelect;
export type InsertAnalyticsRevenue = z.infer<typeof insertAnalyticsRevenueSchema>;
export type AnalyticsServiceUtilization = typeof analyticsServiceUtilization.$inferSelect;
export type InsertAnalyticsServiceUtilization = z.infer<typeof insertAnalyticsServiceUtilizationSchema>;
export type AnalyticsClientMetrics = typeof analyticsClientMetrics.$inferSelect;
export type InsertAnalyticsClientMetrics = z.infer<typeof insertAnalyticsClientMetricsSchema>;
export type AnalyticsStaffPerformance = typeof analyticsStaffPerformance.$inferSelect;
export type InsertAnalyticsStaffPerformance = z.infer<typeof insertAnalyticsStaffPerformanceSchema>;
export type AnalyticsMedicationAdherence = typeof analyticsMedicationAdherence.$inferSelect;
export type InsertAnalyticsMedicationAdherence = z.infer<typeof insertAnalyticsMedicationAdherenceSchema>;
export type AnalyticsCarePlanning = typeof analyticsCarePlanning.$inferSelect;
export type InsertAnalyticsCarePlanning = z.infer<typeof insertAnalyticsCarePlanningSchema>;
export type AnalyticsPredictiveInsights = typeof analyticsPredictiveInsights.$inferSelect;
export type InsertAnalyticsPredictiveInsights = z.infer<typeof insertAnalyticsPredictiveInsightsSchema>;
export type AnalyticsOperationalKpis = typeof analyticsOperationalKpis.$inferSelect;
export type InsertAnalyticsOperationalKpis = z.infer<typeof insertAnalyticsOperationalKpisSchema>;
export type AnalyticsRealTimeAlerts = typeof analyticsRealTimeAlerts.$inferSelect;
export type InsertAnalyticsRealTimeAlerts = z.infer<typeof insertAnalyticsRealTimeAlertsSchema>;
export type AnalyticsSystemStatus = typeof analyticsSystemStatus.$inferSelect;
export type InsertAnalyticsSystemStatus = z.infer<typeof insertAnalyticsSystemStatusSchema>;

// Analytics Insert Schemas
export const insertAnalyticsRevenueSchema = createInsertSchema(analyticsRevenue).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertAnalyticsServiceUtilizationSchema = createInsertSchema(analyticsServiceUtilization).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsClientMetricsSchema = createInsertSchema(analyticsClientMetrics).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsStaffPerformanceSchema = createInsertSchema(analyticsStaffPerformance).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsMedicationAdherenceSchema = createInsertSchema(analyticsMedicationAdherence).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsCarePlanningSchema = createInsertSchema(analyticsCarePlanning).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsPredictiveInsightsSchema = createInsertSchema(analyticsPredictiveInsights).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsOperationalKpisSchema = createInsertSchema(analyticsOperationalKpis).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsRealTimeAlertsSchema = createInsertSchema(analyticsRealTimeAlerts).omit({
  id: true,
  createdAt: true
});

export const insertAnalyticsSystemStatusSchema = createInsertSchema(analyticsSystemStatus).omit({
  id: true,
  createdAt: true
});

// Create proper insert schemas for hierarchical accountability and task management
const insertHierarchicalAccountabilitySchema = createInsertSchema(hierarchicalAccountability).omit({ id: true, createdAt: true, updatedAt: true });
const insertHierarchicalTaskSchema = createInsertSchema(hierarchicalTasks).omit({ id: true, createdAt: true, updatedAt: true });
const insertTaskActivityLogSchema = createInsertSchema(taskActivityLog).omit({ id: true });
const insertHierarchicalMetricSchema = createInsertSchema(hierarchicalMetrics).omit({ id: true, createdAt: true });
const insertHierarchicalNotificationSchema = createInsertSchema(hierarchicalNotifications).omit({ id: true, createdAt: true });

// Hierarchical Accountability and Task Management Types
export type HierarchicalAccountability = typeof hierarchicalAccountability.$inferSelect;
export type InsertHierarchicalAccountability = z.infer<typeof insertHierarchicalAccountabilitySchema>;
export type HierarchicalTask = typeof hierarchicalTasks.$inferSelect;
export type InsertHierarchicalTask = z.infer<typeof insertHierarchicalTaskSchema>;
export type TaskActivityLog = typeof taskActivityLog.$inferSelect;
export type InsertTaskActivityLog = z.infer<typeof insertTaskActivityLogSchema>;
export type HierarchicalMetric = typeof hierarchicalMetrics.$inferSelect;
export type InsertHierarchicalMetric = z.infer<typeof insertHierarchicalMetricSchema>;
export type HierarchicalNotification = typeof hierarchicalNotifications.$inferSelect;
export type InsertHierarchicalNotification = z.infer<typeof insertHierarchicalNotificationSchema>;

// Survey System Types
export type SurveyTemplate = typeof surveyTemplates.$inferSelect;
export type InsertSurveyTemplate = z.infer<typeof insertSurveyTemplateSchema>;
export type SurveyQuestion = typeof surveyQuestions.$inferSelect;
export type InsertSurveyQuestion = z.infer<typeof insertSurveyQuestionSchema>;
export type SurveyInstance = typeof surveyInstances.$inferSelect;
export type InsertSurveyInstance = z.infer<typeof insertSurveyInstanceSchema>;
export type SurveyResponse = typeof surveyResponses.$inferSelect;
export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type SurveyAnalytics = typeof surveyAnalytics.$inferSelect;
export type InsertSurveyAnalytics = z.infer<typeof insertSurveyAnalyticsSchema>;

// Survey Insert Schemas
export const insertSurveyTemplateSchema = createInsertSchema(surveyTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertSurveyQuestionSchema = createInsertSchema(surveyQuestions).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertSurveyInstanceSchema = createInsertSchema(surveyInstances).omit({
  id: true,
  currentResponses: true,
  createdAt: true,
  updatedAt: true
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true,
  overallSatisfaction: true,
  npsScore: true,
  sentiment: true,
  startedAt: true,
  createdAt: true,
  updatedAt: true
});

export const insertSurveyAnalyticsSchema = createInsertSchema(surveyAnalytics).omit({
  id: true,
  lastCalculated: true,
  createdAt: true,
  updatedAt: true
});

// Automated Report Generation System
export const reportTemplates = pgTable("report_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  description: text("description"),
  reportType: text("report_type").notNull(), // executive, departmental, quarterly, alert, custom
  category: text("category").notNull(), // satisfaction, nps, trends, comparative, action
  targetAudience: text("target_audience").notNull(), // executives, managers, staff, franchise_owners
  
  // Template Configuration
  template: jsonb("template").$type<{
    format: 'pdf' | 'excel' | 'powerpoint' | 'html' | 'json';
    layout: 'executive' | 'detailed' | 'dashboard' | 'presentation';
    sections: Array<{
      id: string;
      title: string;
      type: 'summary' | 'chart' | 'table' | 'insights' | 'recommendations' | 'raw_data';
      config: any;
      order: number;
    }>;
    styling: {
      branding: boolean;
      colorScheme: string;
      logoUrl?: string;
      customCSS?: string;
    };
  }>(),
  
  // Data Configuration
  dataConfig: jsonb("data_config").$type<{
    surveyTypes?: string[]; // client, family, staff, stakeholder
    dateRange: {
      type: 'fixed' | 'relative' | 'custom';
      period?: string; // daily, weekly, monthly, quarterly, yearly
      customDays?: number;
      startDate?: string;
      endDate?: string;
    };
    filters: {
      branchIds?: string[];
      districtIds?: string[];
      franchiseIds?: string[];
      clientTypes?: string[];
      roles?: string[];
      responseThreshold?: number;
    };
    aggregation: {
      groupBy: Array<'branch' | 'district' | 'franchise' | 'respondent_type' | 'survey_type'>;
      metrics: Array<'satisfaction' | 'nps' | 'response_rate' | 'completion_rate' | 'trends'>;
      calculations: Array<'average' | 'median' | 'distribution' | 'percentiles' | 'trends'>;
    };
  }>(),
  
  // AI and Analytics Configuration
  analyticsConfig: jsonb("analytics_config").$type<{
    enableAIInsights: boolean;
    insightTypes: Array<'trends' | 'anomalies' | 'predictions' | 'recommendations'>;
    sentimentAnalysis: boolean;
    benchmarking: {
      enabled: boolean;
      compareWith: Array<'industry' | 'organization' | 'historical' | 'peer_branches'>;
    };
    alertThresholds: {
      satisfaction?: { min: number; max: number };
      nps?: { min: number; max: number };
      responseRate?: { min: number };
      alertSeverity: 'low' | 'medium' | 'high' | 'critical';
    };
  }>(),
  
  isActive: boolean("is_active").default(true),
  version: integer("version").default(1),
  createdBy: uuid("created_by").references(() => users.id),
  updatedBy: uuid("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  codeIdx: index("report_template_code_idx").on(table.code),
  typeIdx: index("report_template_type_idx").on(table.reportType),
  categoryIdx: index("report_template_category_idx").on(table.category),
  activeIdx: index("report_template_active_idx").on(table.isActive)
}));

export const reportSchedules = pgTable("report_schedules", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: uuid("template_id").notNull().references(() => reportTemplates.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  
  // Scheduling Configuration
  schedule: jsonb("schedule").$type<{
    frequency: 'once' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
    startDate: string;
    endDate?: string;
    time?: string; // HH:MM format
    dayOfWeek?: number; // 0-6 for weekly
    dayOfMonth?: number; // 1-31 for monthly
    weekOfMonth?: number; // 1-4 for quarterly
    timezone: string;
    enabled: boolean;
  }>(),
  
  // Distribution Configuration
  distribution: jsonb("distribution").$type<{
    methods: Array<'email' | 'portal' | 'api_webhook' | 'file_system'>;
    email?: {
      recipients: string[];
      ccRecipients?: string[];
      bccRecipients?: string[];
      subject: string;
      bodyTemplate?: string;
      attachmentName?: string;
    };
    portal?: {
      publishToPortal: boolean;
      accessRoles: string[];
      retentionDays?: number;
    };
    webhook?: {
      url: string;
      headers?: Record<string, string>;
      retryCount?: number;
    };
    fileSystem?: {
      path: string;
      filename: string;
      retention: number; // days
    };
  }>(),
  
  status: text("status").notNull().default("active"), // active, paused, completed, failed
  lastRunAt: timestamp("last_run_at"),
  nextRunAt: timestamp("next_run_at"),
  errorCount: integer("error_count").default(0),
  lastError: text("last_error"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  templateIdx: index("report_schedule_template_idx").on(table.templateId),
  statusIdx: index("report_schedule_status_idx").on(table.status),
  nextRunIdx: index("report_schedule_next_run_idx").on(table.nextRunAt),
  createdByIdx: index("report_schedule_created_by_idx").on(table.createdBy)
}));

export const reportInstances = pgTable("report_instances", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  templateId: uuid("template_id").notNull().references(() => reportTemplates.id),
  scheduleId: uuid("schedule_id").references(() => reportSchedules.id), // null for manual generation
  name: text("name").notNull(),
  description: text("description"),
  
  // Generation Configuration
  generation: jsonb("generation").$type<{
    triggerType: 'manual' | 'scheduled' | 'alert' | 'api';
    requestedBy?: string;
    parameters?: {
      customDateRange?: { start: string; end: string };
      customFilters?: any;
      format?: string;
      priority?: 'low' | 'normal' | 'high' | 'urgent';
    };
  }>(),
  
  // Report Metadata
  metadata: jsonb("metadata").$type<{
    dataSourceInfo: {
      totalSurveys: number;
      totalResponses: number;
      dateRange: { start: string; end: string };
      lastUpdated: string;
    };
    processingInfo: {
      processingTime: number; // milliseconds
      recordsProcessed: number;
      calculationsPerformed: string[];
      aiInsightsGenerated: boolean;
    };
    contentSummary: {
      sectionsGenerated: string[];
      chartsCount: number;
      tablesCount: number;
      insightsCount: number;
      recommendationsCount: number;
    };
  }>(),
  
  // Report Content and Analytics
  content: jsonb("content").$type<{
    executiveSummary?: string;
    keyFindings: string[];
    satisfactionMetrics: {
      overallScore: number;
      npsScore: number;
      responseRate: number;
      completionRate: number;
      trends: { metric: string; change: number; direction: 'up' | 'down' | 'stable' }[];
    };
    segmentAnalysis?: Array<{
      segment: string;
      value: string;
      score: number;
      count: number;
      insights: string[];
    }>;
    alerts?: Array<{
      type: 'critical' | 'warning' | 'info';
      title: string;
      description: string;
      affectedArea: string;
      recommendedAction: string;
      priority: number;
    }>;
    recommendations: Array<{
      title: string;
      description: string;
      category: string;
      priority: 'low' | 'medium' | 'high' | 'critical';
      implementation: string;
      expectedImpact: string;
    }>;
  }>(),
  
  // AI Generated Insights
  aiInsights: jsonb("ai_insights").$type<{
    trendAnalysis: {
      predictions: Array<{ metric: string; prediction: number; confidence: number }>;
      riskFactors: Array<{ factor: string; severity: 'low' | 'medium' | 'high' }>;
      opportunities: Array<{ area: string; potential: string; steps: string[] }>;
    };
    sentimentAnalysis: {
      overallSentiment: 'positive' | 'neutral' | 'negative';
      keyThemes: Array<{ theme: string; frequency: number; sentiment: string }>;
      concernAreas: Array<{ area: string; mentions: number; severity: string }>;
    };
    benchmarking: {
      industryComparison: { metric: string; ourScore: number; industryAverage: number }[];
      peerComparison: { metric: string; ourScore: number; peerAverage: number }[];
      improvement: { area: string; gap: number; recommendations: string[] }[];
    };
  }>(),
  
  // File and Access Information
  files: jsonb("files").$type<{
    pdf?: { url: string; size: number; pages: number };
    excel?: { url: string; size: number; sheets: number };
    powerpoint?: { url: string; size: number; slides: number };
    html?: { url: string; size: number };
    json?: { url: string; size: number };
  }>(),
  
  status: text("status").notNull().default("generating"), // generating, completed, failed, expired
  progress: integer("progress").default(0), // 0-100 percentage
  errorMessage: text("error_message"),
  size: integer("size"), // file size in bytes
  expiresAt: timestamp("expires_at"),
  generatedAt: timestamp("generated_at"),
  createdBy: uuid("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  templateIdx: index("report_instance_template_idx").on(table.templateId),
  scheduleIdx: index("report_instance_schedule_idx").on(table.scheduleId),
  statusIdx: index("report_instance_status_idx").on(table.status),
  generatedIdx: index("report_instance_generated_idx").on(table.generatedAt),
  expiresIdx: index("report_instance_expires_idx").on(table.expiresAt),
  createdByIdx: index("report_instance_created_by_idx").on(table.createdBy)
}));

export const reportDistribution = pgTable("report_distribution", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  reportInstanceId: uuid("report_instance_id").notNull().references(() => reportInstances.id, { onDelete: "cascade" }),
  recipientId: uuid("recipient_id").references(() => users.id), // null for external recipients
  recipientEmail: text("recipient_email"),
  recipientName: text("recipient_name"),
  recipientRole: text("recipient_role"),
  
  // Distribution Details
  distributionMethod: text("distribution_method").notNull(), // email, portal, api, file_system
  distributionData: jsonb("distribution_data").$type<{
    email?: {
      messageId: string;
      subject: string;
      attachmentName: string;
      deliveryStatus: 'sent' | 'delivered' | 'failed' | 'bounced';
    };
    portal?: {
      accessUrl: string;
      accessExpiresAt: string;
      accessCount: number;
      lastAccessAt?: string;
    };
    api?: {
      webhookUrl: string;
      responseStatus: number;
      responseBody?: string;
      retryCount: number;
    };
    fileSystem?: {
      filePath: string;
      filename: string;
      permissions: string;
    };
  }>(),
  
  // Access Control and Security
  accessControl: jsonb("access_control").$type<{
    requiresLogin: boolean;
    allowedRoles: string[];
    ipWhitelist?: string[];
    accessToken?: string;
    downloadLimit?: number;
    viewLimit?: number;
    sharePermission: boolean;
    printPermission: boolean;
  }>(),
  
  status: text("status").notNull().default("pending"), // pending, sent, delivered, failed, expired, accessed
  attempts: integer("attempts").default(0),
  lastAttemptAt: timestamp("last_attempt_at"),
  deliveredAt: timestamp("delivered_at"),
  firstAccessedAt: timestamp("first_accessed_at"),
  lastAccessedAt: timestamp("last_accessed_at"),
  accessCount: integer("access_count").default(0),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
}, (table) => ({
  reportIdx: index("report_distribution_report_idx").on(table.reportInstanceId),
  recipientIdx: index("report_distribution_recipient_idx").on(table.recipientId),
  emailIdx: index("report_distribution_email_idx").on(table.recipientEmail),
  statusIdx: index("report_distribution_status_idx").on(table.status),
  methodIdx: index("report_distribution_method_idx").on(table.distributionMethod),
  deliveredIdx: index("report_distribution_delivered_idx").on(table.deliveredAt),
  accessedIdx: index("report_distribution_accessed_idx").on(table.lastAccessedAt)
}));

// Report System Relations
export const reportTemplateRelations = relations(reportTemplates, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [reportTemplates.createdBy],
    references: [users.id]
  }),
  updatedBy: one(users, {
    fields: [reportTemplates.updatedBy],
    references: [users.id]
  }),
  schedules: many(reportSchedules),
  instances: many(reportInstances)
}));

export const reportScheduleRelations = relations(reportSchedules, ({ one, many }) => ({
  template: one(reportTemplates, {
    fields: [reportSchedules.templateId],
    references: [reportTemplates.id]
  }),
  createdBy: one(users, {
    fields: [reportSchedules.createdBy],
    references: [users.id]
  }),
  instances: many(reportInstances)
}));

export const reportInstanceRelations = relations(reportInstances, ({ one, many }) => ({
  template: one(reportTemplates, {
    fields: [reportInstances.templateId],
    references: [reportTemplates.id]
  }),
  schedule: one(reportSchedules, {
    fields: [reportInstances.scheduleId],
    references: [reportSchedules.id]
  }),
  createdBy: one(users, {
    fields: [reportInstances.createdBy],
    references: [users.id]
  }),
  distributions: many(reportDistribution)
}));

export const reportDistributionRelations = relations(reportDistribution, ({ one }) => ({
  reportInstance: one(reportInstances, {
    fields: [reportDistribution.reportInstanceId],
    references: [reportInstances.id]
  }),
  recipient: one(users, {
    fields: [reportDistribution.recipientId],
    references: [users.id]
  })
}));

// Report System Types
export type ReportTemplate = typeof reportTemplates.$inferSelect;
export type InsertReportTemplate = z.infer<typeof insertReportTemplateSchema>;
export type ReportSchedule = typeof reportSchedules.$inferSelect;
export type InsertReportSchedule = z.infer<typeof insertReportScheduleSchema>;
export type ReportInstance = typeof reportInstances.$inferSelect;
export type InsertReportInstance = z.infer<typeof insertReportInstanceSchema>;
export type ReportDistribution = typeof reportDistribution.$inferSelect;
export type InsertReportDistribution = z.infer<typeof insertReportDistributionSchema>;

// Report Insert Schemas
export const insertReportTemplateSchema = createInsertSchema(reportTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertReportScheduleSchema = createInsertSchema(reportSchedules).omit({
  id: true,
  errorCount: true,
  createdAt: true,
  updatedAt: true
});

export const insertReportInstanceSchema = createInsertSchema(reportInstances).omit({
  id: true,
  progress: true,
  createdAt: true,
  updatedAt: true
});

export const insertReportDistributionSchema = createInsertSchema(reportDistribution).omit({
  id: true,
  attempts: true,
  accessCount: true,
  createdAt: true,
  updatedAt: true
});

// Report Email Delivery System Types
export type ReportEmailTemplate = typeof reportEmailTemplates.$inferSelect;
export type InsertReportEmailTemplate = z.infer<typeof insertReportEmailTemplateSchema>;
export type ReportDistributionList = typeof reportDistributionLists.$inferSelect;
export type InsertReportDistributionList = z.infer<typeof insertReportDistributionListSchema>;
export type ReportEmailSchedule = typeof reportEmailSchedules.$inferSelect;
export type InsertReportEmailSchedule = z.infer<typeof insertReportEmailScheduleSchema>;
export type ReportEmailDelivery = typeof reportEmailDeliveries.$inferSelect;
export type InsertReportEmailDelivery = z.infer<typeof insertReportEmailDeliverySchema>;
export type EmailDeliveryTracking = typeof emailDeliveryTracking.$inferSelect;
export type InsertEmailDeliveryTracking = z.infer<typeof insertEmailDeliveryTrackingSchema>;
export type RecipientPreferences = typeof recipientPreferences.$inferSelect;
export type InsertRecipientPreferences = z.infer<typeof insertRecipientPreferencesSchema>;

// Report Email Delivery Insert Schemas
export const insertReportEmailTemplateSchema = createInsertSchema(reportEmailTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertReportDistributionListSchema = createInsertSchema(reportDistributionLists).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertReportEmailScheduleSchema = createInsertSchema(reportEmailSchedules).omit({
  id: true,
  nextRunAt: true,
  lastRunAt: true,
  runCount: true,
  createdAt: true,
  updatedAt: true
});

export const insertReportEmailDeliverySchema = createInsertSchema(reportEmailDeliveries).omit({
  id: true,
  retryCount: true,
  queuedAt: true,
  sentAt: true,
  deliveredAt: true,
  failedAt: true,
  createdAt: true
});

export const insertEmailDeliveryTrackingSchema = createInsertSchema(emailDeliveryTracking).omit({
  id: true,
  timestamp: true,
  createdAt: true
});

export const insertRecipientPreferencesSchema = createInsertSchema(recipientPreferences).omit({
  id: true,
  unsubscribeToken: true,
  createdAt: true,
  updatedAt: true
});
