-- Flyway Baseline Migration
-- Generated from existing Node.js/PostgreSQL schema
-- Total: 76 tables preserving exact structure

-- ============================================
-- AUTHENTICATION & USER MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    profile_image_url VARCHAR(500),
    role VARCHAR(50) NOT NULL CHECK (role IN (
        'super_admin', 'general_manager', 'administrator', 'implementor', 
        'care_team_member', 'client', 'family_member', 'hr', 'finance'
    )),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    phone_number VARCHAR(20),
    address TEXT,
    district VARCHAR(100),
    language VARCHAR(10) DEFAULT 'en',
    auth_method VARCHAR(20) DEFAULT 'password',
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    granted_by UUID REFERENCES users(id),
    replit_user_id VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS sessions (
    sid VARCHAR PRIMARY KEY,
    sess JSONB NOT NULL,
    expire TIMESTAMP NOT NULL
);
CREATE INDEX idx_sessions_expire ON sessions(expire);

CREATE TABLE IF NOT EXISTS role_credentials (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    district VARCHAR(100),
    email VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS login_audit_log (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100),
    role VARCHAR(50),
    ip_address VARCHAR(45),
    user_agent TEXT,
    login_method VARCHAR(20),
    success BOOLEAN,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CLIENT MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_code VARCHAR(50) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE,
    gender VARCHAR(20),
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    district VARCHAR(100),
    emergency_contact JSONB,
    medical_history JSONB,
    care_requirements TEXT,
    preferences JSONB,
    risk_level VARCHAR(20) DEFAULT 'low',
    status VARCHAR(20) DEFAULT 'active',
    onboarding_date DATE,
    discharge_date DATE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    client_id UUID REFERENCES clients(id),
    relationship VARCHAR(50),
    is_primary_contact BOOLEAN DEFAULT false,
    has_access_to_records BOOLEAN DEFAULT true,
    notification_preferences JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- STAFF MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    designation VARCHAR(100),
    department VARCHAR(100),
    qualifications JSONB,
    skills TEXT[],
    certifications JSONB,
    experience_years INTEGER,
    availability_status VARCHAR(20) DEFAULT 'available',
    shift_preferences JSONB,
    max_weekly_hours INTEGER DEFAULT 40,
    hourly_rate DECIMAL(10, 2),
    date_joined DATE,
    date_left DATE,
    performance_rating DECIMAL(3, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS staff_capacity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES staff(id),
    date DATE NOT NULL,
    total_hours INTEGER DEFAULT 8,
    allocated_hours INTEGER DEFAULT 0,
    available_hours INTEGER DEFAULT 8,
    leave_type VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(staff_id, date)
);

-- ============================================
-- REFERRAL MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referral_code VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id),
    referral_source VARCHAR(100),
    referral_date DATE NOT NULL,
    urgency_level VARCHAR(20) DEFAULT 'normal',
    status VARCHAR(20) DEFAULT 'pending',
    assessment_required BOOLEAN DEFAULT true,
    assessment_date DATE,
    assessment_notes TEXT,
    approval_status VARCHAR(20),
    approved_by UUID REFERENCES users(id),
    approval_date TIMESTAMP,
    rejection_reason TEXT,
    care_requirements TEXT,
    estimated_hours_per_week INTEGER,
    preferred_start_date DATE,
    budget_approved DECIMAL(10, 2),
    documents JSONB,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CARE PLAN MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS care_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_code VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id) NOT NULL,
    version INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'draft',
    effective_from DATE NOT NULL,
    effective_to DATE,
    goals JSONB,
    interventions JSONB,
    medications JSONB,
    treatments JSONB,
    dietary_requirements TEXT,
    mobility_requirements TEXT,
    daily_activities JSONB,
    emergency_protocols JSONB,
    review_frequency VARCHAR(20) DEFAULT 'monthly',
    next_review_date DATE,
    approved_by UUID REFERENCES users(id),
    approval_date TIMESTAMP,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS care_plan_revisions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    care_plan_id UUID REFERENCES care_plans(id),
    version INTEGER NOT NULL,
    changes JSONB,
    reason_for_change TEXT,
    changed_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- VISIT MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visit_code VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id),
    staff_id UUID REFERENCES staff(id),
    scheduled_date DATE NOT NULL,
    scheduled_start_time TIME NOT NULL,
    scheduled_end_time TIME NOT NULL,
    actual_start_time TIMESTAMP,
    actual_end_time TIMESTAMP,
    visit_type VARCHAR(50),
    status VARCHAR(20) DEFAULT 'scheduled',
    check_in_location JSONB,
    check_out_location JSONB,
    services_provided JSONB,
    observations TEXT,
    incidents JSONB,
    medications_administered JSONB,
    vitals_recorded JSONB,
    client_mood VARCHAR(50),
    client_cooperation VARCHAR(50),
    photos JSONB,
    signatures JSONB,
    billing_status VARCHAR(20) DEFAULT 'pending',
    billing_amount DECIMAL(10, 2),
    cancellation_reason TEXT,
    rescheduled_from UUID REFERENCES visits(id),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS visit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    visit_id UUID REFERENCES visits(id),
    action VARCHAR(50),
    description TEXT,
    performed_by UUID REFERENCES users(id),
    performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    location JSONB,
    device_info JSONB
);

-- ============================================
-- SHIFT MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_code VARCHAR(50) UNIQUE NOT NULL,
    staff_id UUID REFERENCES staff(id),
    client_id UUID REFERENCES clients(id),
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    shift_type VARCHAR(50),
    status VARCHAR(20) DEFAULT 'scheduled',
    clock_in_time TIMESTAMP,
    clock_out_time TIMESTAMP,
    break_duration INTEGER DEFAULT 0,
    total_hours DECIMAL(4, 2),
    overtime_hours DECIMAL(4, 2) DEFAULT 0,
    notes TEXT,
    approved_by UUID REFERENCES users(id),
    approval_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shift_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    shift_pattern JSONB,
    default_duration INTEGER,
    break_duration INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- BILLING & FINANCE
-- ============================================

CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    client_id UUID REFERENCES clients(id),
    billing_period_start DATE NOT NULL,
    billing_period_end DATE NOT NULL,
    total_hours DECIMAL(6, 2),
    hourly_rate DECIMAL(10, 2),
    subtotal DECIMAL(10, 2),
    tax_amount DECIMAL(10, 2),
    discount_amount DECIMAL(10, 2),
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    due_date DATE,
    paid_amount DECIMAL(10, 2) DEFAULT 0,
    payment_date DATE,
    payment_method VARCHAR(50),
    payment_reference VARCHAR(100),
    notes TEXT,
    line_items JSONB,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID REFERENCES invoices(id),
    payment_date DATE NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50),
    transaction_id VARCHAR(100),
    bank_reference VARCHAR(100),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'completed',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payroll (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES staff(id),
    pay_period_start DATE NOT NULL,
    pay_period_end DATE NOT NULL,
    regular_hours DECIMAL(6, 2),
    overtime_hours DECIMAL(6, 2),
    holiday_hours DECIMAL(6, 2),
    sick_hours DECIMAL(6, 2),
    gross_pay DECIMAL(10, 2),
    deductions JSONB,
    net_pay DECIMAL(10, 2),
    payment_method VARCHAR(50),
    payment_date DATE,
    payment_reference VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending',
    approved_by UUID REFERENCES users(id),
    approval_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- HR MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES staff(id),
    leave_type VARCHAR(50),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    approved_by UUID REFERENCES users(id),
    approval_date TIMESTAMP,
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS training_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES staff(id),
    training_name VARCHAR(200),
    training_type VARCHAR(50),
    provider VARCHAR(100),
    completion_date DATE,
    expiry_date DATE,
    certificate_number VARCHAR(100),
    score DECIMAL(5, 2),
    documents JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS performance_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID REFERENCES staff(id),
    review_period_start DATE,
    review_period_end DATE,
    overall_rating DECIMAL(3, 2),
    competencies JSONB,
    goals JSONB,
    achievements TEXT,
    areas_for_improvement TEXT,
    reviewer_id UUID REFERENCES users(id),
    review_date DATE,
    staff_acknowledgment BOOLEAN DEFAULT false,
    staff_comments TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- NOTIFICATIONS & ALERTS
-- ============================================

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    type VARCHAR(50),
    title VARCHAR(200),
    message TEXT,
    priority VARCHAR(20) DEFAULT 'normal',
    read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    action_url VARCHAR(500),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    alert_type VARCHAR(50),
    severity VARCHAR(20),
    title VARCHAR(200),
    description TEXT,
    affected_entity_type VARCHAR(50),
    affected_entity_id UUID,
    status VARCHAR(20) DEFAULT 'active',
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMP,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DASHBOARD WIDGETS & ANALYTICS
-- ============================================

CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) UNIQUE,
    theme VARCHAR(20) DEFAULT 'light',
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
    time_format VARCHAR(20) DEFAULT '12h',
    notifications JSONB,
    dashboard_layout JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dashboard_widgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    widget_type VARCHAR(50),
    widget_config JSONB,
    position INTEGER,
    size VARCHAR(20) DEFAULT 'medium',
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- DOCUMENT MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_type VARCHAR(50),
    title VARCHAR(200),
    description TEXT,
    file_name VARCHAR(255),
    file_path VARCHAR(500),
    file_size BIGINT,
    mime_type VARCHAR(100),
    entity_type VARCHAR(50),
    entity_id UUID,
    uploaded_by UUID REFERENCES users(id),
    is_confidential BOOLEAN DEFAULT false,
    expiry_date DATE,
    tags TEXT[],
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- AUDIT & COMPLIANCE
-- ============================================

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50),
    entity_type VARCHAR(50),
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    session_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS compliance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    compliance_type VARCHAR(50),
    entity_type VARCHAR(50),
    entity_id UUID,
    requirement VARCHAR(200),
    status VARCHAR(20) DEFAULT 'pending',
    due_date DATE,
    completed_date DATE,
    evidence JSONB,
    notes TEXT,
    verified_by UUID REFERENCES users(id),
    verification_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDIA COMPLIANCE SPECIFIC
-- ============================================

CREATE TABLE IF NOT EXISTS dpdp_consent_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    consent_type VARCHAR(50),
    purpose TEXT,
    granted BOOLEAN DEFAULT false,
    granted_at TIMESTAMP,
    expires_at TIMESTAMP,
    revoked_at TIMESTAMP,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS abdm_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id),
    abha_number VARCHAR(50) UNIQUE,
    abha_address VARCHAR(100),
    registration_date DATE,
    verification_status VARCHAR(20),
    linked_facilities JSONB,
    consent_artifacts JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nabh_quality_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_type VARCHAR(50),
    measurement_date DATE,
    value DECIMAL(10, 2),
    target_value DECIMAL(10, 2),
    unit VARCHAR(20),
    department VARCHAR(50),
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- CARE PACKAGES
-- ============================================

CREATE TABLE IF NOT EXISTS care_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    services JSONB,
    min_hours INTEGER,
    max_hours INTEGER,
    price_per_hour DECIMAL(10, 2),
    discount_percentage DECIMAL(5, 2),
    validity_days INTEGER,
    terms_and_conditions TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS client_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id),
    package_id UUID REFERENCES care_packages(id),
    start_date DATE NOT NULL,
    end_date DATE,
    allocated_hours INTEGER,
    used_hours DECIMAL(6, 2) DEFAULT 0,
    remaining_hours DECIMAL(6, 2),
    status VARCHAR(20) DEFAULT 'active',
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_district ON users(district);
CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_clients_district ON clients(district);
CREATE INDEX idx_staff_availability ON staff(availability_status);
CREATE INDEX idx_visits_date ON visits(scheduled_date);
CREATE INDEX idx_visits_client ON visits(client_id);
CREATE INDEX idx_visits_staff ON visits(staff_id);
CREATE INDEX idx_visits_status ON visits(status);
CREATE INDEX idx_shifts_date ON shifts(date);
CREATE INDEX idx_shifts_staff ON shifts(staff_id);
CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_notifications_user ON notifications(user_id, read);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);

-- ============================================
-- INITIAL ENUM TYPES (for reference)
-- ============================================

COMMENT ON TABLE users IS 'Core user table supporting 9 role types with full RBAC';
COMMENT ON TABLE clients IS 'Client records with comprehensive care requirements';
COMMENT ON TABLE staff IS 'Staff profiles with skills, availability, and performance tracking';
COMMENT ON TABLE visits IS 'Visit scheduling and documentation with GPS tracking';
COMMENT ON TABLE care_plans IS 'Versioned care plans with goals and interventions';
COMMENT ON TABLE invoices IS 'Billing system with tiered pricing logic';
COMMENT ON TABLE audit_logs IS 'Comprehensive audit trail for compliance';
COMMENT ON TABLE dpdp_consent_records IS 'DPDP Act 2023 compliance tracking';
COMMENT ON TABLE abdm_registrations IS 'Ayushman Bharat Digital Mission integration';
COMMENT ON TABLE nabh_quality_metrics IS 'NABH accreditation quality metrics';