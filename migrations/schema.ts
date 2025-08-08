import { pgTable, foreignKey, varchar, integer, text, timestamp, boolean, jsonb, unique, numeric, index, uuid, date, check, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const alertSeverity = pgEnum("alert_severity", ['info', 'warning', 'error', 'critical'])
export const alertStatus = pgEnum("alert_status", ['active', 'acknowledged', 'resolved'])
export const invoiceStatus = pgEnum("invoice_status", ['draft', 'sent', 'paid', 'overdue', 'cancelled'])
export const referralPriority = pgEnum("referral_priority", ['low', 'standard', 'urgent', 'critical'])
export const referralStatus = pgEnum("referral_status", ['new', 'assigned', 'assessment_in_progress', 'assessment_completed', 'package_selection', 'service_agreement_created', 'service_agreement_signed', 'care_workers_allocated', 'service_active', 'completed', 'cancelled'])
export const shiftStatus = pgEnum("shift_status", ['scheduled', 'started', 'completed', 'missed', 'cancelled'])
export const taskPriority = pgEnum("task_priority", ['critical', 'urgent', 'high', 'medium', 'standard', 'low'])
export const taskStatus = pgEnum("task_status", ['pending', 'in_progress', 'completed', 'overdue', 'cancelled'])
export const userRole = pgEnum("user_role", ['general_manager', 'administrator', 'implementor', 'care_team_member', 'client', 'family_member', 'hr', 'finance'])
export const userStatus = pgEnum("user_status", ['active', 'inactive', 'suspended'])
export const visitStatus = pgEnum("visit_status", ['scheduled', 'in_progress', 'completed', 'missed', 'cancelled'])


export const clients = pgTable("clients", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	age: integer(),
	medicalConditions: text("medical_conditions"),
	emergencyContact: varchar("emergency_contact"),
	emergencyContactPhone: varchar("emergency_contact_phone"),
	careNeeds: text("care_needs"),
	riskLevel: varchar("risk_level").default('low'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "clients_user_id_users_id_fk"
		}),
]);

export const careTeamAssignments = pgTable("care_team_assignments", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	carePlanId: varchar("care_plan_id").notNull(),
	caregiverId: varchar("caregiver_id").notNull(),
	role: varchar(),
	assignedDate: timestamp("assigned_date", { mode: 'string' }).defaultNow(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.carePlanId],
			foreignColumns: [carePlans.id],
			name: "care_team_assignments_care_plan_id_care_plans_id_fk"
		}),
	foreignKey({
			columns: [table.caregiverId],
			foreignColumns: [users.id],
			name: "care_team_assignments_caregiver_id_users_id_fk"
		}),
]);

export const alerts = pgTable("alerts", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	title: varchar().notNull(),
	message: text().notNull(),
	severity: alertSeverity().default('info').notNull(),
	status: alertStatus().default('active').notNull(),
	targetUserId: varchar("target_user_id"),
	targetRole: userRole("target_role"),
	relatedEntityType: varchar("related_entity_type"),
	relatedEntityId: varchar("related_entity_id"),
	acknowledgedBy: varchar("acknowledged_by"),
	acknowledgedAt: timestamp("acknowledged_at", { mode: 'string' }),
	resolvedBy: varchar("resolved_by"),
	resolvedAt: timestamp("resolved_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.targetUserId],
			foreignColumns: [users.id],
			name: "alerts_target_user_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.acknowledgedBy],
			foreignColumns: [users.id],
			name: "alerts_acknowledged_by_users_id_fk"
		}),
	foreignKey({
			columns: [table.resolvedBy],
			foreignColumns: [users.id],
			name: "alerts_resolved_by_users_id_fk"
		}),
]);

export const trainingRecords = pgTable("training_records", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	staffId: varchar("staff_id").notNull(),
	trainingType: varchar("training_type").notNull(),
	trainingDate: timestamp("training_date", { mode: 'string' }).notNull(),
	completionStatus: varchar("completion_status").default('completed'),
	score: integer(),
	certificateUrl: varchar("certificate_url"),
	validUntil: timestamp("valid_until", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.staffId],
			foreignColumns: [users.id],
			name: "training_records_staff_id_users_id_fk"
		}),
]);

export const visits = pgTable("visits", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	carePlanId: varchar("care_plan_id").notNull(),
	caregiverId: varchar("caregiver_id").notNull(),
	clientId: varchar("client_id").notNull(),
	scheduledDate: timestamp("scheduled_date", { mode: 'string' }).notNull(),
	checkInTime: timestamp("check_in_time", { mode: 'string' }),
	checkOutTime: timestamp("check_out_time", { mode: 'string' }),
	status: visitStatus().default('scheduled').notNull(),
	location: varchar(),
	gpsCoordinates: varchar("gps_coordinates"),
	tasks: jsonb(),
	notes: text(),
	duration: integer(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.carePlanId],
			foreignColumns: [carePlans.id],
			name: "visits_care_plan_id_care_plans_id_fk"
		}),
	foreignKey({
			columns: [table.caregiverId],
			foreignColumns: [users.id],
			name: "visits_caregiver_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "visits_client_id_clients_id_fk"
		}),
]);

export const invoices = pgTable("invoices", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	clientId: varchar("client_id").notNull(),
	carePlanId: varchar("care_plan_id"),
	invoiceNumber: varchar("invoice_number").notNull(),
	amount: numeric({ precision: 10, scale:  2 }).notNull(),
	gstAmount: numeric("gst_amount", { precision: 10, scale:  2 }),
	totalAmount: numeric("total_amount", { precision: 10, scale:  2 }).notNull(),
	status: invoiceStatus().default('draft').notNull(),
	issueDate: timestamp("issue_date", { mode: 'string' }).notNull(),
	dueDate: timestamp("due_date", { mode: 'string' }).notNull(),
	paidDate: timestamp("paid_date", { mode: 'string' }),
	paymentMethod: varchar("payment_method"),
	gstNumber: varchar("gst_number"),
	billingAddress: text("billing_address"),
	itemDetails: jsonb("item_details"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "invoices_client_id_clients_id_fk"
		}),
	foreignKey({
			columns: [table.carePlanId],
			foreignColumns: [carePlans.id],
			name: "invoices_care_plan_id_care_plans_id_fk"
		}),
	unique("invoices_invoice_number_unique").on(table.invoiceNumber),
]);

export const sessions = pgTable("sessions", {
	sid: varchar().primaryKey().notNull(),
	sess: jsonb().notNull(),
	expire: timestamp({ mode: 'string' }).notNull(),
}, (table) => [
	index("IDX_session_expire").using("btree", table.expire.asc().nullsLast().op("timestamp_ops")),
]);

export const documents = pgTable("documents", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	title: varchar().notNull(),
	documentType: varchar("document_type").notNull(),
	relatedEntityType: varchar("related_entity_type"),
	relatedEntityId: varchar("related_entity_id"),
	fileUrl: varchar("file_url"),
	uploadedBy: varchar("uploaded_by").notNull(),
	approvedBy: varchar("approved_by"),
	approvedAt: timestamp("approved_at", { mode: 'string' }),
	expiryDate: timestamp("expiry_date", { mode: 'string' }),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.uploadedBy],
			foreignColumns: [users.id],
			name: "documents_uploaded_by_users_id_fk"
		}),
	foreignKey({
			columns: [table.approvedBy],
			foreignColumns: [users.id],
			name: "documents_approved_by_users_id_fk"
		}),
]);

export const carePlans = pgTable("care_plans", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	clientId: varchar("client_id").notNull(),
	referralId: varchar("referral_id"),
	implementorId: varchar("implementor_id").notNull(),
	planDetails: jsonb("plan_details"),
	goals: text(),
	interventions: text(),
	startDate: timestamp("start_date", { mode: 'string' }),
	endDate: timestamp("end_date", { mode: 'string' }),
	reviewDate: timestamp("review_date", { mode: 'string' }),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "care_plans_client_id_clients_id_fk"
		}),
	foreignKey({
			columns: [table.implementorId],
			foreignColumns: [users.id],
			name: "care_plans_implementor_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.referralId],
			foreignColumns: [referrals.id],
			name: "care_plans_referral_id_referrals_id_fk"
		}),
]);

export const familyMemberAccess = pgTable("family_member_access", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	familyMemberId: varchar("family_member_id").notNull(),
	clientId: varchar("client_id").notNull(),
	accessLevel: varchar("access_level").notNull(),
	canViewSchedule: boolean("can_view_schedule").default(true),
	canViewReports: boolean("can_view_reports").default(true),
	canMakePayments: boolean("can_make_payments").default(false),
	canApproveDocuments: boolean("can_approve_documents").default(false),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.familyMemberId],
			foreignColumns: [users.id],
			name: "family_member_access_family_member_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "family_member_access_client_id_clients_id_fk"
		}),
]);

export const staffCertifications = pgTable("staff_certifications", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	staffId: varchar("staff_id").notNull(),
	certificationType: varchar("certification_type").notNull(),
	issuedBy: varchar("issued_by"),
	issueDate: timestamp("issue_date", { mode: 'string' }),
	expiryDate: timestamp("expiry_date", { mode: 'string' }),
	documentUrl: varchar("document_url"),
	isValid: boolean("is_valid").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.staffId],
			foreignColumns: [users.id],
			name: "staff_certifications_staff_id_users_id_fk"
		}),
]);

export const dailyShiftReports = pgTable("daily_shift_reports", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	reportDate: timestamp("report_date", { mode: 'string' }).notNull(),
	districtId: varchar("district_id"),
	totalScheduledShifts: integer("total_scheduled_shifts").default(0),
	completedShifts: integer("completed_shifts").default(0),
	missedShifts: integer("missed_shifts").default(0),
	cancelledShifts: integer("cancelled_shifts").default(0),
	totalCaregivers: integer("total_caregivers").default(0),
	totalClients: integer("total_clients").default(0),
	totalHours: numeric("total_hours", { precision: 8, scale:  2 }).default('0'),
	averageShiftDuration: numeric("average_shift_duration", { precision: 4, scale:  2 }),
	reportData: jsonb("report_data"),
	generatedBy: varchar("generated_by").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.generatedBy],
			foreignColumns: [users.id],
			name: "daily_shift_reports_generated_by_users_id_fk"
		}),
]);

export const users = pgTable("users", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	email: varchar().notNull(),
	firstName: varchar("first_name"),
	lastName: varchar("last_name"),
	profileImageUrl: varchar("profile_image_url"),
	role: userRole().default('client').notNull(),
	status: userStatus().default('active').notNull(),
	phoneNumber: varchar("phone_number"),
	address: text(),
	district: varchar(),
	language: varchar().default('en'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	grantedBy: varchar("granted_by"),
	replitUserId: varchar("replit_user_id").default(').notNull(),
	username: varchar(),
	passwordHash: varchar("password_hash"),
	authMethod: varchar("auth_method").default('replit'),
	lastLogin: timestamp("last_login", { mode: 'string' }),
}, (table) => [
	index("unique_email_role").using("btree", table.email.asc().nullsLast().op("text_ops"), table.role.asc().nullsLast().op("text_ops")),
	unique("users_username_unique").on(table.username),
]);

export const shifts = pgTable("shifts", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	caregiverId: varchar("caregiver_id").notNull(),
	clientId: varchar("client_id").notNull(),
	carePlanId: varchar("care_plan_id"),
	shiftDate: timestamp("shift_date", { mode: 'string' }).notNull(),
	startTime: timestamp("start_time", { mode: 'string' }).notNull(),
	endTime: timestamp("end_time", { mode: 'string' }).notNull(),
	actualStartTime: timestamp("actual_start_time", { mode: 'string' }),
	actualEndTime: timestamp("actual_end_time", { mode: 'string' }),
	status: shiftStatus().default('scheduled').notNull(),
	shiftType: varchar("shift_type").notNull(),
	location: varchar(),
	tasks: jsonb(),
	notes: text(),
	supervisorId: varchar("supervisor_id"),
	hourlyRate: numeric("hourly_rate", { precision: 8, scale:  2 }),
	totalHours: numeric("total_hours", { precision: 4, scale:  2 }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.caregiverId],
			foreignColumns: [users.id],
			name: "shifts_caregiver_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "shifts_client_id_clients_id_fk"
		}),
	foreignKey({
			columns: [table.carePlanId],
			foreignColumns: [carePlans.id],
			name: "shifts_care_plan_id_care_plans_id_fk"
		}),
	foreignKey({
			columns: [table.supervisorId],
			foreignColumns: [users.id],
			name: "shifts_supervisor_id_users_id_fk"
		}),
]);

export const serviceAgreements = pgTable("service_agreements", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	referralId: varchar("referral_id").notNull(),
	clientId: varchar("client_id").notNull(),
	packageId: varchar("package_id").notNull(),
	selectedOptionalServices: jsonb("selected_optional_services"),
	totalHoursPerWeek: integer("total_hours_per_week").notNull(),
	totalCostPerWeek: numeric("total_cost_per_week", { precision: 10, scale:  2 }).notNull(),
	startDate: timestamp("start_date", { mode: 'string' }).notNull(),
	endDate: timestamp("end_date", { mode: 'string' }),
	agreementTerms: text("agreement_terms"),
	clientSignature: varchar("client_signature"),
	clientSignedAt: timestamp("client_signed_at", { mode: 'string' }),
	guardianSignature: varchar("guardian_signature"),
	guardianSignedAt: timestamp("guardian_signed_at", { mode: 'string' }),
	isSigned: boolean("is_signed").default(false),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "service_agreements_client_id_clients_id_fk"
		}),
	foreignKey({
			columns: [table.packageId],
			foreignColumns: [carePackages.id],
			name: "service_agreements_package_id_care_packages_id_fk"
		}),
	foreignKey({
			columns: [table.referralId],
			foreignColumns: [referrals.id],
			name: "service_agreements_referral_id_referrals_id_fk"
		}),
]);

export const careWorkerAllocations = pgTable("care_worker_allocations", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	serviceAgreementId: varchar("service_agreement_id").notNull(),
	careWorkerId: varchar("care_worker_id").notNull(),
	assignedBy: varchar("assigned_by").notNull(),
	isPrimary: boolean("is_primary").default(false),
	allocatedHours: integer("allocated_hours").notNull(),
	preferredSchedule: jsonb("preferred_schedule"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.careWorkerId],
			foreignColumns: [users.id],
			name: "care_worker_allocations_care_worker_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.assignedBy],
			foreignColumns: [users.id],
			name: "care_worker_allocations_assigned_by_users_id_fk"
		}),
	foreignKey({
			columns: [table.serviceAgreementId],
			foreignColumns: [serviceAgreements.id],
			name: "care_worker_allocations_service_agreement_id_service_agreements"
		}),
]);

export const careWorkerAvailability = pgTable("care_worker_availability", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	careWorkerId: varchar("care_worker_id").notNull(),
	dayOfWeek: integer("day_of_week").notNull(),
	startTime: varchar("start_time").notNull(),
	endTime: varchar("end_time").notNull(),
	location: varchar(),
	coordinates: varchar(),
	maxDistanceKm: integer("max_distance_km").default(10),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.careWorkerId],
			foreignColumns: [users.id],
			name: "care_worker_availability_care_worker_id_users_id_fk"
		}),
]);

export const notifications = pgTable("notifications", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	title: varchar().notNull(),
	message: text().notNull(),
	type: varchar().notNull(),
	relatedEntityType: varchar("related_entity_type"),
	relatedEntityId: varchar("related_entity_id"),
	isRead: boolean("is_read").default(false),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "notifications_user_id_users_id_fk"
		}),
]);

export const carePackages = pgTable("care_packages", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	name: varchar().notNull(),
	description: text(),
	baseHoursPerWeek: integer("base_hours_per_week").notNull(),
	baseCostPerHour: numeric("base_cost_per_hour", { precision: 10, scale:  2 }).notNull(),
	includedServices: jsonb("included_services"),
	optionalServices: jsonb("optional_services"),
	targetConditions: text("target_conditions"),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const tasks = pgTable("tasks", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	title: varchar().notNull(),
	description: text(),
	priority: taskPriority().default('standard').notNull(),
	status: taskStatus().default('pending').notNull(),
	assignedToId: varchar("assigned_to_id"),
	assignedTo: varchar("assigned_to"),
	dueDate: timestamp("due_date", { mode: 'string' }),
	estimatedTime: varchar("estimated_time"),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	tags: varchar().array(),
	category: varchar(),
	referralId: varchar("referral_id"),
	clientId: varchar("client_id"),
	createdBy: varchar("created_by").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.assignedToId],
			foreignColumns: [users.id],
			name: "tasks_assigned_to_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.referralId],
			foreignColumns: [referrals.id],
			name: "tasks_referral_id_referrals_id_fk"
		}),
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "tasks_client_id_clients_id_fk"
		}),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "tasks_created_by_users_id_fk"
		}),
]);

export const districts = pgTable("districts", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	name: varchar().notNull(),
	code: varchar().notNull(),
	state: varchar().notNull(),
	region: varchar().notNull(),
	isActive: boolean("is_active").default(true),
	createdBy: varchar("created_by").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	postcodes: varchar().array().default(["RAY"]),
	primaryPostcode: varchar("primary_postcode"),
	coordinates: jsonb(),
	coverageRadius: integer("coverage_radius").default(25),
	maxUsers: integer("max_users").default(50),
	maxClients: integer("max_clients").default(200),
	allowedRoles: varchar("allowed_roles").array().default(["RAY['administrator'::character varying", "'implementor'::character varying", "'care_team_member'::character varyin"]),
	accessLevel: varchar("access_level").default('standard'),
	operatingHours: jsonb("operating_hours"),
	emergencyContact: varchar("emergency_contact"),
	budgetLimit: numeric("budget_limit", { precision: 12, scale:  2 }),
	complianceLevel: varchar("compliance_level").default('basic'),
}, (table) => [
	unique("districts_name_unique").on(table.name),
	unique("districts_code_unique").on(table.code),
]);

export const districtAccessPermissions = pgTable("district_access_permissions", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	districtId: varchar("district_id").notNull(),
	userId: varchar("user_id").notNull(),
	role: userRole().notNull(),
	permissions: jsonb(),
	accessLevel: varchar("access_level").default('read').notNull(),
	canCreateReferrals: boolean("can_create_referrals").default(false),
	canAssignStaff: boolean("can_assign_staff").default(false),
	canViewReports: boolean("can_view_reports").default(true),
	canManageUsers: boolean("can_manage_users").default(false),
	canAccessFinancials: boolean("can_access_financials").default(false),
	canModifySettings: boolean("can_modify_settings").default(false),
	dataAccessScope: varchar("data_access_scope").default('own'),
	temporaryAccess: boolean("temporary_access").default(false),
	accessStartDate: timestamp("access_start_date", { mode: 'string' }).defaultNow(),
	accessEndDate: timestamp("access_end_date", { mode: 'string' }),
	grantedBy: varchar("granted_by").notNull(),
	isActive: boolean("is_active").default(true),
	lastAccessedAt: timestamp("last_accessed_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.districtId],
			foreignColumns: [districts.id],
			name: "district_access_permissions_district_id_districts_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "district_access_permissions_user_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.grantedBy],
			foreignColumns: [users.id],
			name: "district_access_permissions_granted_by_users_id_fk"
		}),
]);

export const roleCredentials = pgTable("role_credentials", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	username: varchar().notNull(),
	passwordHash: varchar("password_hash").notNull(),
	role: userRole().notNull(),
	district: varchar(),
	fullName: varchar("full_name").notNull(),
	email: varchar(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	index("idx_username_role").using("btree", table.username.asc().nullsLast().op("text_ops"), table.role.asc().nullsLast().op("text_ops")),
	unique("role_credentials_username_key").on(table.username),
	unique("role_credentials_username_unique").on(table.username),
]);

export const districtAuditLogs = pgTable("district_audit_logs", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	districtId: varchar("district_id").notNull(),
	userId: varchar("user_id").notNull(),
	action: varchar().notNull(),
	entityType: varchar("entity_type").notNull(),
	entityId: varchar("entity_id"),
	oldValues: jsonb("old_values"),
	newValues: jsonb("new_values"),
	ipAddress: varchar("ip_address"),
	userAgent: varchar("user_agent"),
	complianceFlags: varchar("compliance_flags").array(),
	riskLevel: varchar("risk_level").default('low'),
	timestamp: timestamp({ mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.districtId],
			foreignColumns: [districts.id],
			name: "district_audit_logs_district_id_districts_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "district_audit_logs_user_id_users_id_fk"
		}),
]);

export const rolePermissionTemplates = pgTable("role_permission_templates", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	roleName: varchar("role_name").notNull(),
	displayName: varchar("display_name").notNull(),
	description: text(),
	defaultPermissions: jsonb("default_permissions").notNull(),
	isSystemRole: boolean("is_system_role").default(false),
	hierarchyLevel: integer("hierarchy_level").default(0),
	canGrantRoles: varchar("can_grant_roles").array(),
	maxSubordinates: integer("max_subordinates").default(10),
	requiredCertifications: varchar("required_certifications").array(),
	createdBy: varchar("created_by").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "role_permission_templates_created_by_users_id_fk"
		}),
	unique("role_permission_templates_role_name_unique").on(table.roleName),
]);

export const referrals = pgTable("referrals", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	clientId: varchar("client_id").notNull(),
	administratorId: varchar("administrator_id"),
	implementorId: varchar("implementor_id"),
	status: referralStatus().default('new').notNull(),
	priority: referralPriority().default('standard').notNull(),
	referralSource: varchar("referral_source"),
	referralReason: text("referral_reason"),
	assessmentDate: timestamp("assessment_date", { mode: 'string' }),
	assignedDate: timestamp("assigned_date", { mode: 'string' }),
	completedDate: timestamp("completed_date", { mode: 'string' }),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "referrals_client_id_clients_id_fk"
		}),
	foreignKey({
			columns: [table.administratorId],
			foreignColumns: [users.id],
			name: "referrals_administrator_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.implementorId],
			foreignColumns: [users.id],
			name: "referrals_implementor_id_users_id_fk"
		}),
]);

export const passwordResetTokens = pgTable("password_reset_tokens", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	email: varchar().notNull(),
	token: varchar().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	used: boolean().default(false),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	unique("password_reset_tokens_token_key").on(table.token),
]);

export const loginAuditLog = pgTable("login_audit_log", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	username: varchar(),
	role: userRole(),
	ipAddress: varchar("ip_address"),
	userAgent: varchar("user_agent"),
	loginMethod: varchar("login_method").notNull(),
	success: boolean().notNull(),
	errorMessage: text("error_message"),
	timestamp: timestamp({ mode: 'string' }).defaultNow(),
});

export const staffCapacity = pgTable("staff_capacity", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	district: varchar({ length: 100 }).notNull(),
	weeklyHours: integer("weekly_hours").default(40),
	availableHours: integer("available_hours").default(0),
	bookedHours: integer("booked_hours").default(0),
	skills: text().array().default([""]),
	certifications: text().array().default([""]),
	employmentStatus: varchar("employment_status", { length: 50 }).default('active'),
	lastUpdated: timestamp("last_updated", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	unique("staff_capacity_user_id_key").on(table.userId),
]);

export const referralDemand = pgTable("referral_demand", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	district: varchar({ length: 100 }).notNull(),
	period: varchar({ length: 20 }).notNull(),
	totalReferrals: integer("total_referrals").default(0),
	hoursRequired: integer("hours_required").default(0),
	hoursAvailable: integer("hours_available").default(0),
	utilizationRate: varchar("utilization_rate", { length: 10 }).default('0'),
	urgentReferrals: integer("urgent_referrals").default(0),
	skillsRequired: jsonb("skills_required").default({}),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
});

export const hiringRecommendations = pgTable("hiring_recommendations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	district: varchar({ length: 100 }).notNull(),
	role: varchar({ length: 100 }).notNull(),
	requiredSkills: text("required_skills").array().default([""]),
	urgencyLevel: integer("urgency_level").default(1),
	estimatedHoursGap: integer("estimated_hours_gap").default(0),
	recommendedHires: integer("recommended_hires").default(1),
	justification: text(),
	locationPreference: varchar("location_preference", { length: 100 }),
	salaryRange: jsonb("salary_range").default({}),
	status: varchar({ length: 50 }).default('planning'),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
});

export const hrMetrics = pgTable("hr_metrics", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	district: varchar({ length: 100 }),
	metricType: varchar("metric_type", { length: 100 }).notNull(),
	period: varchar({ length: 20 }).notNull(),
	value: varchar({ length: 100 }).notNull(),
	target: varchar({ length: 100 }),
	metadata: jsonb().default({}),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
});

export const staffPerformance = pgTable("staff_performance", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: uuid("user_id").notNull(),
	period: varchar({ length: 20 }).notNull(),
	performanceScore: numeric("performance_score", { precision: 5, scale:  2 }).default('0.00'),
	completedTasks: integer("completed_tasks").default(0),
	totalHours: numeric("total_hours", { precision: 10, scale:  2 }).default('0.00'),
	clientSatisfaction: numeric("client_satisfaction", { precision: 3, scale:  2 }).default('0.00'),
	metrics: jsonb().default({}),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	hoursWorked: integer("hours_worked").default(0),
	referralsHandled: integer("referrals_handled").default(0),
	efficiencyScore: numeric("efficiency_score", { precision: 5, scale:  2 }),
	notes: text(),
	reviewedBy: text("reviewed_by"),
	reviewDate: date("review_date"),
});

export const assessments = pgTable("assessments", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	clientId: varchar("client_id").notNull(),
	referralId: varchar("referral_id"),
	implementorId: varchar("implementor_id").notNull(),
	assessmentType: varchar("assessment_type").notNull(),
	status: varchar().default('draft'),
	medicalHistory: text("medical_history"),
	currentMedications: text("current_medications"),
	mobilityLevel: varchar("mobility_level"),
	careLevel: varchar("care_level"),
	adlScore: integer("adl_score"),
	iadlScore: integer("iadl_score"),
	cognitiveStatus: varchar("cognitive_status"),
	mentalHealthStatus: varchar("mental_health_status"),
	homeEnvironment: jsonb("home_environment"),
	recommendedServices: jsonb("recommended_services"),
	visitFrequency: varchar("visit_frequency"),
	sessionDuration: integer("session_duration"),
	specialRequirements: text("special_requirements"),
	goals: text(),
	riskFactors: text("risk_factors"),
	equipmentNeeds: text("equipment_needs"),
	followUpDate: timestamp("follow_up_date", { mode: 'string' }),
	reviewerId: varchar("reviewer_id"),
	reviewedAt: timestamp("reviewed_at", { mode: 'string' }),
	reviewNotes: text("review_notes"),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [clients.id],
			name: "assessments_client_id_fkey"
		}),
	foreignKey({
			columns: [table.referralId],
			foreignColumns: [referrals.id],
			name: "assessments_referral_id_fkey"
		}),
	foreignKey({
			columns: [table.implementorId],
			foreignColumns: [users.id],
			name: "assessments_implementor_id_fkey"
		}),
	foreignKey({
			columns: [table.reviewerId],
			foreignColumns: [users.id],
			name: "assessments_reviewer_id_fkey"
		}),
]);

export const emotionEntries = pgTable("emotion_entries", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	clientId: varchar("client_id"),
	emotion: varchar().notNull(),
	intensity: integer(),
	notes: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
	sentiment: varchar(),
	triggers: text().array(),
	context: varchar(),
	recordedBy: varchar("recorded_by"),
}, (table) => [
	foreignKey({
			columns: [table.clientId],
			foreignColumns: [users.id],
			name: "emotion_entries_client_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.recordedBy],
			foreignColumns: [users.id],
			name: "emotion_entries_recorded_by_fkey"
		}),
	check("emotion_entries_intensity_check", sql`(intensity >= 1) AND (intensity <= 5)`),
]);
