-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TYPE "public"."alert_severity" AS ENUM('info', 'warning', 'error', 'critical');--> statement-breakpoint
CREATE TYPE "public"."alert_status" AS ENUM('active', 'acknowledged', 'resolved');--> statement-breakpoint
CREATE TYPE "public"."invoice_status" AS ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."referral_priority" AS ENUM('low', 'standard', 'urgent', 'critical');--> statement-breakpoint
CREATE TYPE "public"."referral_status" AS ENUM('new', 'assigned', 'assessment_in_progress', 'assessment_completed', 'package_selection', 'service_agreement_created', 'service_agreement_signed', 'care_workers_allocated', 'service_active', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."shift_status" AS ENUM('scheduled', 'started', 'completed', 'missed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."task_priority" AS ENUM('critical', 'urgent', 'high', 'medium', 'standard', 'low');--> statement-breakpoint
CREATE TYPE "public"."task_status" AS ENUM('pending', 'in_progress', 'completed', 'overdue', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('general_manager', 'administrator', 'implementor', 'care_team_member', 'client', 'family_member', 'hr', 'finance');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'inactive', 'suspended');--> statement-breakpoint
CREATE TYPE "public"."visit_status" AS ENUM('scheduled', 'in_progress', 'completed', 'missed', 'cancelled');--> statement-breakpoint
CREATE TABLE "clients" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"age" integer,
	"medical_conditions" text,
	"emergency_contact" varchar,
	"emergency_contact_phone" varchar,
	"care_needs" text,
	"risk_level" varchar DEFAULT 'low',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "care_team_assignments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"care_plan_id" varchar NOT NULL,
	"caregiver_id" varchar NOT NULL,
	"role" varchar,
	"assigned_date" timestamp DEFAULT now(),
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "alerts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"message" text NOT NULL,
	"severity" "alert_severity" DEFAULT 'info' NOT NULL,
	"status" "alert_status" DEFAULT 'active' NOT NULL,
	"target_user_id" varchar,
	"target_role" "user_role",
	"related_entity_type" varchar,
	"related_entity_id" varchar,
	"acknowledged_by" varchar,
	"acknowledged_at" timestamp,
	"resolved_by" varchar,
	"resolved_at" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "training_records" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"staff_id" varchar NOT NULL,
	"training_type" varchar NOT NULL,
	"training_date" timestamp NOT NULL,
	"completion_status" varchar DEFAULT 'completed',
	"score" integer,
	"certificate_url" varchar,
	"valid_until" timestamp,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "visits" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"care_plan_id" varchar NOT NULL,
	"caregiver_id" varchar NOT NULL,
	"client_id" varchar NOT NULL,
	"scheduled_date" timestamp NOT NULL,
	"check_in_time" timestamp,
	"check_out_time" timestamp,
	"status" "visit_status" DEFAULT 'scheduled' NOT NULL,
	"location" varchar,
	"gps_coordinates" varchar,
	"tasks" jsonb,
	"notes" text,
	"duration" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "invoices" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"care_plan_id" varchar,
	"invoice_number" varchar NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"gst_amount" numeric(10, 2),
	"total_amount" numeric(10, 2) NOT NULL,
	"status" "invoice_status" DEFAULT 'draft' NOT NULL,
	"issue_date" timestamp NOT NULL,
	"due_date" timestamp NOT NULL,
	"paid_date" timestamp,
	"payment_method" varchar,
	"gst_number" varchar,
	"billing_address" text,
	"item_details" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "invoices_invoice_number_unique" UNIQUE("invoice_number")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"document_type" varchar NOT NULL,
	"related_entity_type" varchar,
	"related_entity_id" varchar,
	"file_url" varchar,
	"uploaded_by" varchar NOT NULL,
	"approved_by" varchar,
	"approved_at" timestamp,
	"expiry_date" timestamp,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "care_plans" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"referral_id" varchar,
	"implementor_id" varchar NOT NULL,
	"plan_details" jsonb,
	"goals" text,
	"interventions" text,
	"start_date" timestamp,
	"end_date" timestamp,
	"review_date" timestamp,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "family_member_access" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"family_member_id" varchar NOT NULL,
	"client_id" varchar NOT NULL,
	"access_level" varchar NOT NULL,
	"can_view_schedule" boolean DEFAULT true,
	"can_view_reports" boolean DEFAULT true,
	"can_make_payments" boolean DEFAULT false,
	"can_approve_documents" boolean DEFAULT false,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "staff_certifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"staff_id" varchar NOT NULL,
	"certification_type" varchar NOT NULL,
	"issued_by" varchar,
	"issue_date" timestamp,
	"expiry_date" timestamp,
	"document_url" varchar,
	"is_valid" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "daily_shift_reports" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"report_date" timestamp NOT NULL,
	"district_id" varchar,
	"total_scheduled_shifts" integer DEFAULT 0,
	"completed_shifts" integer DEFAULT 0,
	"missed_shifts" integer DEFAULT 0,
	"cancelled_shifts" integer DEFAULT 0,
	"total_caregivers" integer DEFAULT 0,
	"total_clients" integer DEFAULT 0,
	"total_hours" numeric(8, 2) DEFAULT '0',
	"average_shift_duration" numeric(4, 2),
	"report_data" jsonb,
	"generated_by" varchar NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar NOT NULL,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"role" "user_role" DEFAULT 'client' NOT NULL,
	"status" "user_status" DEFAULT 'active' NOT NULL,
	"phone_number" varchar,
	"address" text,
	"district" varchar,
	"language" varchar DEFAULT 'en',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"granted_by" varchar,
	"replit_user_id" varchar DEFAULT '' NOT NULL,
	"username" varchar,
	"password_hash" varchar,
	"auth_method" varchar DEFAULT 'replit',
	"last_login" timestamp,
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "shifts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"caregiver_id" varchar NOT NULL,
	"client_id" varchar NOT NULL,
	"care_plan_id" varchar,
	"shift_date" timestamp NOT NULL,
	"start_time" timestamp NOT NULL,
	"end_time" timestamp NOT NULL,
	"actual_start_time" timestamp,
	"actual_end_time" timestamp,
	"status" "shift_status" DEFAULT 'scheduled' NOT NULL,
	"shift_type" varchar NOT NULL,
	"location" varchar,
	"tasks" jsonb,
	"notes" text,
	"supervisor_id" varchar,
	"hourly_rate" numeric(8, 2),
	"total_hours" numeric(4, 2),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "service_agreements" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"referral_id" varchar NOT NULL,
	"client_id" varchar NOT NULL,
	"package_id" varchar NOT NULL,
	"selected_optional_services" jsonb,
	"total_hours_per_week" integer NOT NULL,
	"total_cost_per_week" numeric(10, 2) NOT NULL,
	"start_date" timestamp NOT NULL,
	"end_date" timestamp,
	"agreement_terms" text,
	"client_signature" varchar,
	"client_signed_at" timestamp,
	"guardian_signature" varchar,
	"guardian_signed_at" timestamp,
	"is_signed" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "care_worker_allocations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_agreement_id" varchar NOT NULL,
	"care_worker_id" varchar NOT NULL,
	"assigned_by" varchar NOT NULL,
	"is_primary" boolean DEFAULT false,
	"allocated_hours" integer NOT NULL,
	"preferred_schedule" jsonb,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "care_worker_availability" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"care_worker_id" varchar NOT NULL,
	"day_of_week" integer NOT NULL,
	"start_time" varchar NOT NULL,
	"end_time" varchar NOT NULL,
	"location" varchar,
	"coordinates" varchar,
	"max_distance_km" integer DEFAULT 10,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"title" varchar NOT NULL,
	"message" text NOT NULL,
	"type" varchar NOT NULL,
	"related_entity_type" varchar,
	"related_entity_id" varchar,
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "care_packages" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"description" text,
	"base_hours_per_week" integer NOT NULL,
	"base_cost_per_hour" numeric(10, 2) NOT NULL,
	"included_services" jsonb,
	"optional_services" jsonb,
	"target_conditions" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"description" text,
	"priority" "task_priority" DEFAULT 'standard' NOT NULL,
	"status" "task_status" DEFAULT 'pending' NOT NULL,
	"assigned_to_id" varchar,
	"assigned_to" varchar,
	"due_date" timestamp,
	"estimated_time" varchar,
	"completed_at" timestamp,
	"tags" varchar[],
	"category" varchar,
	"referral_id" varchar,
	"client_id" varchar,
	"created_by" varchar NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "districts" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"code" varchar NOT NULL,
	"state" varchar NOT NULL,
	"region" varchar NOT NULL,
	"is_active" boolean DEFAULT true,
	"created_by" varchar NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	"postcodes" varchar[] DEFAULT '{"RAY"}',
	"primary_postcode" varchar,
	"coordinates" jsonb,
	"coverage_radius" integer DEFAULT 25,
	"max_users" integer DEFAULT 50,
	"max_clients" integer DEFAULT 200,
	"allowed_roles" varchar[] DEFAULT '{"RAY['administrator'::character varying","'implementor'::character varying","'care_team_member'::character varyin"}',
	"access_level" varchar DEFAULT 'standard',
	"operating_hours" jsonb,
	"emergency_contact" varchar,
	"budget_limit" numeric(12, 2),
	"compliance_level" varchar DEFAULT 'basic',
	CONSTRAINT "districts_name_unique" UNIQUE("name"),
	CONSTRAINT "districts_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "district_access_permissions" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"district_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"role" "user_role" NOT NULL,
	"permissions" jsonb,
	"access_level" varchar DEFAULT 'read' NOT NULL,
	"can_create_referrals" boolean DEFAULT false,
	"can_assign_staff" boolean DEFAULT false,
	"can_view_reports" boolean DEFAULT true,
	"can_manage_users" boolean DEFAULT false,
	"can_access_financials" boolean DEFAULT false,
	"can_modify_settings" boolean DEFAULT false,
	"data_access_scope" varchar DEFAULT 'own',
	"temporary_access" boolean DEFAULT false,
	"access_start_date" timestamp DEFAULT now(),
	"access_end_date" timestamp,
	"granted_by" varchar NOT NULL,
	"is_active" boolean DEFAULT true,
	"last_accessed_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "role_credentials" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar NOT NULL,
	"password_hash" varchar NOT NULL,
	"role" "user_role" NOT NULL,
	"district" varchar,
	"full_name" varchar NOT NULL,
	"email" varchar,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "role_credentials_username_key" UNIQUE("username"),
	CONSTRAINT "role_credentials_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "district_audit_logs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"district_id" varchar NOT NULL,
	"user_id" varchar NOT NULL,
	"action" varchar NOT NULL,
	"entity_type" varchar NOT NULL,
	"entity_id" varchar,
	"old_values" jsonb,
	"new_values" jsonb,
	"ip_address" varchar,
	"user_agent" varchar,
	"compliance_flags" varchar[],
	"risk_level" varchar DEFAULT 'low',
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "role_permission_templates" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"role_name" varchar NOT NULL,
	"display_name" varchar NOT NULL,
	"description" text,
	"default_permissions" jsonb NOT NULL,
	"is_system_role" boolean DEFAULT false,
	"hierarchy_level" integer DEFAULT 0,
	"can_grant_roles" varchar[],
	"max_subordinates" integer DEFAULT 10,
	"required_certifications" varchar[],
	"created_by" varchar NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "role_permission_templates_role_name_unique" UNIQUE("role_name")
);
--> statement-breakpoint
CREATE TABLE "referrals" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"administrator_id" varchar,
	"implementor_id" varchar,
	"status" "referral_status" DEFAULT 'new' NOT NULL,
	"priority" "referral_priority" DEFAULT 'standard' NOT NULL,
	"referral_source" varchar,
	"referral_reason" text,
	"assessment_date" timestamp,
	"assigned_date" timestamp,
	"completed_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "password_reset_tokens" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar NOT NULL,
	"token" varchar NOT NULL,
	"expires_at" timestamp NOT NULL,
	"used" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "password_reset_tokens_token_key" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "login_audit_log" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar,
	"role" "user_role",
	"ip_address" varchar,
	"user_agent" varchar,
	"login_method" varchar NOT NULL,
	"success" boolean NOT NULL,
	"error_message" text,
	"timestamp" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "staff_capacity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"district" varchar(100) NOT NULL,
	"weekly_hours" integer DEFAULT 40,
	"available_hours" integer DEFAULT 0,
	"booked_hours" integer DEFAULT 0,
	"skills" text[] DEFAULT '{""}',
	"certifications" text[] DEFAULT '{""}',
	"employment_status" varchar(50) DEFAULT 'active',
	"last_updated" timestamp DEFAULT CURRENT_TIMESTAMP,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT "staff_capacity_user_id_key" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "referral_demand" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"district" varchar(100) NOT NULL,
	"period" varchar(20) NOT NULL,
	"total_referrals" integer DEFAULT 0,
	"hours_required" integer DEFAULT 0,
	"hours_available" integer DEFAULT 0,
	"utilization_rate" varchar(10) DEFAULT '0',
	"urgent_referrals" integer DEFAULT 0,
	"skills_required" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE "hiring_recommendations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"district" varchar(100) NOT NULL,
	"role" varchar(100) NOT NULL,
	"required_skills" text[] DEFAULT '{""}',
	"urgency_level" integer DEFAULT 1,
	"estimated_hours_gap" integer DEFAULT 0,
	"recommended_hires" integer DEFAULT 1,
	"justification" text,
	"location_preference" varchar(100),
	"salary_range" jsonb DEFAULT '{}'::jsonb,
	"status" varchar(50) DEFAULT 'planning',
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE "hr_metrics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"district" varchar(100),
	"metric_type" varchar(100) NOT NULL,
	"period" varchar(20) NOT NULL,
	"value" varchar(100) NOT NULL,
	"target" varchar(100),
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE "staff_performance" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"period" varchar(20) NOT NULL,
	"performance_score" numeric(5, 2) DEFAULT '0.00',
	"completed_tasks" integer DEFAULT 0,
	"total_hours" numeric(10, 2) DEFAULT '0.00',
	"client_satisfaction" numeric(3, 2) DEFAULT '0.00',
	"metrics" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"hours_worked" integer DEFAULT 0,
	"referrals_handled" integer DEFAULT 0,
	"efficiency_score" numeric(5, 2),
	"notes" text,
	"reviewed_by" text,
	"review_date" date
);
--> statement-breakpoint
CREATE TABLE "assessments" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar NOT NULL,
	"referral_id" varchar,
	"implementor_id" varchar NOT NULL,
	"assessment_type" varchar NOT NULL,
	"status" varchar DEFAULT 'draft',
	"medical_history" text,
	"current_medications" text,
	"mobility_level" varchar,
	"care_level" varchar,
	"adl_score" integer,
	"iadl_score" integer,
	"cognitive_status" varchar,
	"mental_health_status" varchar,
	"home_environment" jsonb,
	"recommended_services" jsonb,
	"visit_frequency" varchar,
	"session_duration" integer,
	"special_requirements" text,
	"goals" text,
	"risk_factors" text,
	"equipment_needs" text,
	"follow_up_date" timestamp,
	"reviewer_id" varchar,
	"reviewed_at" timestamp,
	"review_notes" text,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "emotion_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"client_id" varchar,
	"emotion" varchar NOT NULL,
	"intensity" integer,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	"sentiment" varchar,
	"triggers" text[],
	"context" varchar,
	"recorded_by" varchar,
	CONSTRAINT "emotion_entries_intensity_check" CHECK ((intensity >= 1) AND (intensity <= 5))
);
--> statement-breakpoint
ALTER TABLE "clients" ADD CONSTRAINT "clients_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_team_assignments" ADD CONSTRAINT "care_team_assignments_care_plan_id_care_plans_id_fk" FOREIGN KEY ("care_plan_id") REFERENCES "public"."care_plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_team_assignments" ADD CONSTRAINT "care_team_assignments_caregiver_id_users_id_fk" FOREIGN KEY ("caregiver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_target_user_id_users_id_fk" FOREIGN KEY ("target_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_acknowledged_by_users_id_fk" FOREIGN KEY ("acknowledged_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "training_records" ADD CONSTRAINT "training_records_staff_id_users_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_care_plan_id_care_plans_id_fk" FOREIGN KEY ("care_plan_id") REFERENCES "public"."care_plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_caregiver_id_users_id_fk" FOREIGN KEY ("caregiver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visits" ADD CONSTRAINT "visits_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_care_plan_id_care_plans_id_fk" FOREIGN KEY ("care_plan_id") REFERENCES "public"."care_plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_plans" ADD CONSTRAINT "care_plans_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_plans" ADD CONSTRAINT "care_plans_implementor_id_users_id_fk" FOREIGN KEY ("implementor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_plans" ADD CONSTRAINT "care_plans_referral_id_referrals_id_fk" FOREIGN KEY ("referral_id") REFERENCES "public"."referrals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_member_access" ADD CONSTRAINT "family_member_access_family_member_id_users_id_fk" FOREIGN KEY ("family_member_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "family_member_access" ADD CONSTRAINT "family_member_access_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staff_certifications" ADD CONSTRAINT "staff_certifications_staff_id_users_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_shift_reports" ADD CONSTRAINT "daily_shift_reports_generated_by_users_id_fk" FOREIGN KEY ("generated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_caregiver_id_users_id_fk" FOREIGN KEY ("caregiver_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_care_plan_id_care_plans_id_fk" FOREIGN KEY ("care_plan_id") REFERENCES "public"."care_plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_supervisor_id_users_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_agreements" ADD CONSTRAINT "service_agreements_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_agreements" ADD CONSTRAINT "service_agreements_package_id_care_packages_id_fk" FOREIGN KEY ("package_id") REFERENCES "public"."care_packages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_agreements" ADD CONSTRAINT "service_agreements_referral_id_referrals_id_fk" FOREIGN KEY ("referral_id") REFERENCES "public"."referrals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_worker_allocations" ADD CONSTRAINT "care_worker_allocations_care_worker_id_users_id_fk" FOREIGN KEY ("care_worker_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_worker_allocations" ADD CONSTRAINT "care_worker_allocations_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_worker_allocations" ADD CONSTRAINT "care_worker_allocations_service_agreement_id_service_agreements" FOREIGN KEY ("service_agreement_id") REFERENCES "public"."service_agreements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "care_worker_availability" ADD CONSTRAINT "care_worker_availability_care_worker_id_users_id_fk" FOREIGN KEY ("care_worker_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_referral_id_referrals_id_fk" FOREIGN KEY ("referral_id") REFERENCES "public"."referrals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "district_access_permissions" ADD CONSTRAINT "district_access_permissions_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "district_access_permissions" ADD CONSTRAINT "district_access_permissions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "district_access_permissions" ADD CONSTRAINT "district_access_permissions_granted_by_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "district_audit_logs" ADD CONSTRAINT "district_audit_logs_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "district_audit_logs" ADD CONSTRAINT "district_audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permission_templates" ADD CONSTRAINT "role_permission_templates_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_administrator_id_users_id_fk" FOREIGN KEY ("administrator_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_implementor_id_users_id_fk" FOREIGN KEY ("implementor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_referral_id_fkey" FOREIGN KEY ("referral_id") REFERENCES "public"."referrals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_implementor_id_fkey" FOREIGN KEY ("implementor_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessments" ADD CONSTRAINT "assessments_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emotion_entries" ADD CONSTRAINT "emotion_entries_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "emotion_entries" ADD CONSTRAINT "emotion_entries_recorded_by_fkey" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire" timestamp_ops);--> statement-breakpoint
CREATE INDEX "unique_email_role" ON "users" USING btree ("email" text_ops,"role" text_ops);--> statement-breakpoint
CREATE INDEX "idx_username_role" ON "role_credentials" USING btree ("username" text_ops,"role" text_ops);
*/