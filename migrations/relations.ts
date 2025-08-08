import { relations } from "drizzle-orm/relations";
import { users, clients, carePlans, careTeamAssignments, alerts, trainingRecords, visits, invoices, documents, referrals, familyMemberAccess, staffCertifications, dailyShiftReports, shifts, serviceAgreements, carePackages, careWorkerAllocations, careWorkerAvailability, notifications, tasks, districts, districtAccessPermissions, districtAuditLogs, rolePermissionTemplates, assessments, emotionEntries } from "./schema";

export const clientsRelations = relations(clients, ({one, many}) => ({
	user: one(users, {
		fields: [clients.userId],
		references: [users.id]
	}),
	visits: many(visits),
	invoices: many(invoices),
	carePlans: many(carePlans),
	familyMemberAccesses: many(familyMemberAccess),
	shifts: many(shifts),
	serviceAgreements: many(serviceAgreements),
	tasks: many(tasks),
	referrals: many(referrals),
	assessments: many(assessments),
}));

export const usersRelations = relations(users, ({many}) => ({
	clients: many(clients),
	careTeamAssignments: many(careTeamAssignments),
	alerts_targetUserId: many(alerts, {
		relationName: "alerts_targetUserId_users_id"
	}),
	alerts_acknowledgedBy: many(alerts, {
		relationName: "alerts_acknowledgedBy_users_id"
	}),
	alerts_resolvedBy: many(alerts, {
		relationName: "alerts_resolvedBy_users_id"
	}),
	trainingRecords: many(trainingRecords),
	visits: many(visits),
	documents_uploadedBy: many(documents, {
		relationName: "documents_uploadedBy_users_id"
	}),
	documents_approvedBy: many(documents, {
		relationName: "documents_approvedBy_users_id"
	}),
	carePlans: many(carePlans),
	familyMemberAccesses: many(familyMemberAccess),
	staffCertifications: many(staffCertifications),
	dailyShiftReports: many(dailyShiftReports),
	shifts_caregiverId: many(shifts, {
		relationName: "shifts_caregiverId_users_id"
	}),
	shifts_supervisorId: many(shifts, {
		relationName: "shifts_supervisorId_users_id"
	}),
	careWorkerAllocations_careWorkerId: many(careWorkerAllocations, {
		relationName: "careWorkerAllocations_careWorkerId_users_id"
	}),
	careWorkerAllocations_assignedBy: many(careWorkerAllocations, {
		relationName: "careWorkerAllocations_assignedBy_users_id"
	}),
	careWorkerAvailabilities: many(careWorkerAvailability),
	notifications: many(notifications),
	tasks_assignedToId: many(tasks, {
		relationName: "tasks_assignedToId_users_id"
	}),
	tasks_createdBy: many(tasks, {
		relationName: "tasks_createdBy_users_id"
	}),
	districtAccessPermissions_userId: many(districtAccessPermissions, {
		relationName: "districtAccessPermissions_userId_users_id"
	}),
	districtAccessPermissions_grantedBy: many(districtAccessPermissions, {
		relationName: "districtAccessPermissions_grantedBy_users_id"
	}),
	districtAuditLogs: many(districtAuditLogs),
	rolePermissionTemplates: many(rolePermissionTemplates),
	referrals_administratorId: many(referrals, {
		relationName: "referrals_administratorId_users_id"
	}),
	referrals_implementorId: many(referrals, {
		relationName: "referrals_implementorId_users_id"
	}),
	assessments_implementorId: many(assessments, {
		relationName: "assessments_implementorId_users_id"
	}),
	assessments_reviewerId: many(assessments, {
		relationName: "assessments_reviewerId_users_id"
	}),
	emotionEntries_clientId: many(emotionEntries, {
		relationName: "emotionEntries_clientId_users_id"
	}),
	emotionEntries_recordedBy: many(emotionEntries, {
		relationName: "emotionEntries_recordedBy_users_id"
	}),
}));

export const careTeamAssignmentsRelations = relations(careTeamAssignments, ({one}) => ({
	carePlan: one(carePlans, {
		fields: [careTeamAssignments.carePlanId],
		references: [carePlans.id]
	}),
	user: one(users, {
		fields: [careTeamAssignments.caregiverId],
		references: [users.id]
	}),
}));

export const carePlansRelations = relations(carePlans, ({one, many}) => ({
	careTeamAssignments: many(careTeamAssignments),
	visits: many(visits),
	invoices: many(invoices),
	client: one(clients, {
		fields: [carePlans.clientId],
		references: [clients.id]
	}),
	user: one(users, {
		fields: [carePlans.implementorId],
		references: [users.id]
	}),
	referral: one(referrals, {
		fields: [carePlans.referralId],
		references: [referrals.id]
	}),
	shifts: many(shifts),
}));

export const alertsRelations = relations(alerts, ({one}) => ({
	user_targetUserId: one(users, {
		fields: [alerts.targetUserId],
		references: [users.id],
		relationName: "alerts_targetUserId_users_id"
	}),
	user_acknowledgedBy: one(users, {
		fields: [alerts.acknowledgedBy],
		references: [users.id],
		relationName: "alerts_acknowledgedBy_users_id"
	}),
	user_resolvedBy: one(users, {
		fields: [alerts.resolvedBy],
		references: [users.id],
		relationName: "alerts_resolvedBy_users_id"
	}),
}));

export const trainingRecordsRelations = relations(trainingRecords, ({one}) => ({
	user: one(users, {
		fields: [trainingRecords.staffId],
		references: [users.id]
	}),
}));

export const visitsRelations = relations(visits, ({one}) => ({
	carePlan: one(carePlans, {
		fields: [visits.carePlanId],
		references: [carePlans.id]
	}),
	user: one(users, {
		fields: [visits.caregiverId],
		references: [users.id]
	}),
	client: one(clients, {
		fields: [visits.clientId],
		references: [clients.id]
	}),
}));

export const invoicesRelations = relations(invoices, ({one}) => ({
	client: one(clients, {
		fields: [invoices.clientId],
		references: [clients.id]
	}),
	carePlan: one(carePlans, {
		fields: [invoices.carePlanId],
		references: [carePlans.id]
	}),
}));

export const documentsRelations = relations(documents, ({one}) => ({
	user_uploadedBy: one(users, {
		fields: [documents.uploadedBy],
		references: [users.id],
		relationName: "documents_uploadedBy_users_id"
	}),
	user_approvedBy: one(users, {
		fields: [documents.approvedBy],
		references: [users.id],
		relationName: "documents_approvedBy_users_id"
	}),
}));

export const referralsRelations = relations(referrals, ({one, many}) => ({
	carePlans: many(carePlans),
	serviceAgreements: many(serviceAgreements),
	tasks: many(tasks),
	client: one(clients, {
		fields: [referrals.clientId],
		references: [clients.id]
	}),
	user_administratorId: one(users, {
		fields: [referrals.administratorId],
		references: [users.id],
		relationName: "referrals_administratorId_users_id"
	}),
	user_implementorId: one(users, {
		fields: [referrals.implementorId],
		references: [users.id],
		relationName: "referrals_implementorId_users_id"
	}),
	assessments: many(assessments),
}));

export const familyMemberAccessRelations = relations(familyMemberAccess, ({one}) => ({
	user: one(users, {
		fields: [familyMemberAccess.familyMemberId],
		references: [users.id]
	}),
	client: one(clients, {
		fields: [familyMemberAccess.clientId],
		references: [clients.id]
	}),
}));

export const staffCertificationsRelations = relations(staffCertifications, ({one}) => ({
	user: one(users, {
		fields: [staffCertifications.staffId],
		references: [users.id]
	}),
}));

export const dailyShiftReportsRelations = relations(dailyShiftReports, ({one}) => ({
	user: one(users, {
		fields: [dailyShiftReports.generatedBy],
		references: [users.id]
	}),
}));

export const shiftsRelations = relations(shifts, ({one}) => ({
	user_caregiverId: one(users, {
		fields: [shifts.caregiverId],
		references: [users.id],
		relationName: "shifts_caregiverId_users_id"
	}),
	client: one(clients, {
		fields: [shifts.clientId],
		references: [clients.id]
	}),
	carePlan: one(carePlans, {
		fields: [shifts.carePlanId],
		references: [carePlans.id]
	}),
	user_supervisorId: one(users, {
		fields: [shifts.supervisorId],
		references: [users.id],
		relationName: "shifts_supervisorId_users_id"
	}),
}));

export const serviceAgreementsRelations = relations(serviceAgreements, ({one, many}) => ({
	client: one(clients, {
		fields: [serviceAgreements.clientId],
		references: [clients.id]
	}),
	carePackage: one(carePackages, {
		fields: [serviceAgreements.packageId],
		references: [carePackages.id]
	}),
	referral: one(referrals, {
		fields: [serviceAgreements.referralId],
		references: [referrals.id]
	}),
	careWorkerAllocations: many(careWorkerAllocations),
}));

export const carePackagesRelations = relations(carePackages, ({many}) => ({
	serviceAgreements: many(serviceAgreements),
}));

export const careWorkerAllocationsRelations = relations(careWorkerAllocations, ({one}) => ({
	user_careWorkerId: one(users, {
		fields: [careWorkerAllocations.careWorkerId],
		references: [users.id],
		relationName: "careWorkerAllocations_careWorkerId_users_id"
	}),
	user_assignedBy: one(users, {
		fields: [careWorkerAllocations.assignedBy],
		references: [users.id],
		relationName: "careWorkerAllocations_assignedBy_users_id"
	}),
	serviceAgreement: one(serviceAgreements, {
		fields: [careWorkerAllocations.serviceAgreementId],
		references: [serviceAgreements.id]
	}),
}));

export const careWorkerAvailabilityRelations = relations(careWorkerAvailability, ({one}) => ({
	user: one(users, {
		fields: [careWorkerAvailability.careWorkerId],
		references: [users.id]
	}),
}));

export const notificationsRelations = relations(notifications, ({one}) => ({
	user: one(users, {
		fields: [notifications.userId],
		references: [users.id]
	}),
}));

export const tasksRelations = relations(tasks, ({one}) => ({
	user_assignedToId: one(users, {
		fields: [tasks.assignedToId],
		references: [users.id],
		relationName: "tasks_assignedToId_users_id"
	}),
	referral: one(referrals, {
		fields: [tasks.referralId],
		references: [referrals.id]
	}),
	client: one(clients, {
		fields: [tasks.clientId],
		references: [clients.id]
	}),
	user_createdBy: one(users, {
		fields: [tasks.createdBy],
		references: [users.id],
		relationName: "tasks_createdBy_users_id"
	}),
}));

export const districtAccessPermissionsRelations = relations(districtAccessPermissions, ({one}) => ({
	district: one(districts, {
		fields: [districtAccessPermissions.districtId],
		references: [districts.id]
	}),
	user_userId: one(users, {
		fields: [districtAccessPermissions.userId],
		references: [users.id],
		relationName: "districtAccessPermissions_userId_users_id"
	}),
	user_grantedBy: one(users, {
		fields: [districtAccessPermissions.grantedBy],
		references: [users.id],
		relationName: "districtAccessPermissions_grantedBy_users_id"
	}),
}));

export const districtsRelations = relations(districts, ({many}) => ({
	districtAccessPermissions: many(districtAccessPermissions),
	districtAuditLogs: many(districtAuditLogs),
}));

export const districtAuditLogsRelations = relations(districtAuditLogs, ({one}) => ({
	district: one(districts, {
		fields: [districtAuditLogs.districtId],
		references: [districts.id]
	}),
	user: one(users, {
		fields: [districtAuditLogs.userId],
		references: [users.id]
	}),
}));

export const rolePermissionTemplatesRelations = relations(rolePermissionTemplates, ({one}) => ({
	user: one(users, {
		fields: [rolePermissionTemplates.createdBy],
		references: [users.id]
	}),
}));

export const assessmentsRelations = relations(assessments, ({one}) => ({
	client: one(clients, {
		fields: [assessments.clientId],
		references: [clients.id]
	}),
	referral: one(referrals, {
		fields: [assessments.referralId],
		references: [referrals.id]
	}),
	user_implementorId: one(users, {
		fields: [assessments.implementorId],
		references: [users.id],
		relationName: "assessments_implementorId_users_id"
	}),
	user_reviewerId: one(users, {
		fields: [assessments.reviewerId],
		references: [users.id],
		relationName: "assessments_reviewerId_users_id"
	}),
}));

export const emotionEntriesRelations = relations(emotionEntries, ({one}) => ({
	user_clientId: one(users, {
		fields: [emotionEntries.clientId],
		references: [users.id],
		relationName: "emotionEntries_clientId_users_id"
	}),
	user_recordedBy: one(users, {
		fields: [emotionEntries.recordedBy],
		references: [users.id],
		relationName: "emotionEntries_recordedBy_users_id"
	}),
}));