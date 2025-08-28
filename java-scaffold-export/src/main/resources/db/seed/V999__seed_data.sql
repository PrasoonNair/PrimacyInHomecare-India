-- Comprehensive Seed Data for Primacy In-Home Care Platform
-- Kerala-specific test data matching Node.js seed

-- ============================================
-- ROLE CREDENTIALS (Simplified Test Users)
-- ============================================

INSERT INTO role_credentials (username, password_hash, role, full_name, district, email, is_active) VALUES
-- Super Admin
('admin', '$2a$10$YourHashedPassword', 'super_admin', 'Super Admin', 'Thiruvananthapuram', 'admin@primacykeralahealthcare.in', true),

-- General Managers (District Heads)
('manager_tvm', '$2a$10$YourHashedPassword', 'general_manager', 'Rajesh Kumar', 'Thiruvananthapuram', 'manager.tvm@primacykeralahealthcare.in', true),
('manager_ekm', '$2a$10$YourHashedPassword', 'general_manager', 'Priya Nair', 'Ernakulam', 'manager.ekm@primacykeralahealthcare.in', true),

-- Administrators
('administrator', '$2a$10$YourHashedPassword', 'administrator', 'Administrator User', 'Thiruvananthapuram', 'administrator@primacykeralahealthcare.in', true),
('admin_kollam', '$2a$10$YourHashedPassword', 'administrator', 'Anitha Menon', 'Kollam', 'admin.kollam@primacykeralahealthcare.in', true),
('admin_thrissur', '$2a$10$YourHashedPassword', 'administrator', 'Suresh Pillai', 'Thrissur', 'admin.thrissur@primacykeralahealthcare.in', true),

-- Implementors
('implementor', '$2a$10$YourHashedPassword', 'implementor', 'Implementor User', 'Kochi', 'implementor@primacykeralahealthcare.in', true),
('impl_kottayam', '$2a$10$YourHashedPassword', 'implementor', 'Maya Krishnan', 'Kottayam', 'impl.kottayam@primacykeralahealthcare.in', true),

-- Care Team Members
('caregiver', '$2a$10$YourHashedPassword', 'care_team_member', 'Caregiver User', 'Thiruvananthapuram', 'caregiver@primacykeralahealthcare.in', true),
('care_001', '$2a$10$YourHashedPassword', 'care_team_member', 'Lakshmi Devi', 'Thiruvananthapuram', 'lakshmi@primacykeralahealthcare.in', true),
('care_002', '$2a$10$YourHashedPassword', 'care_team_member', 'Fatima Begum', 'Kozhikode', 'fatima@primacykeralahealthcare.in', true),
('care_003', '$2a$10$YourHashedPassword', 'care_team_member', 'Mary Joseph', 'Ernakulam', 'mary@primacykeralahealthcare.in', true),

-- Clients
('client', '$2a$10$YourHashedPassword', 'client', 'Client User', 'Thiruvananthapuram', 'client@gmail.com', true),
('client_001', '$2a$10$YourHashedPassword', 'client', 'Krishnan Nair', 'Thiruvananthapuram', 'krishnan.nair@gmail.com', true),
('client_002', '$2a$10$YourHashedPassword', 'client', 'Kamala Varma', 'Kochi', 'kamala.varma@gmail.com', true),

-- Family Members
('family', '$2a$10$YourHashedPassword', 'family_member', 'Family User', 'Thiruvananthapuram', 'family@gmail.com', true),

-- HR & Finance
('hr', '$2a$10$YourHashedPassword', 'hr', 'HR Manager', 'Thiruvananthapuram', 'hr@primacykeralahealthcare.in', true),
('finance', '$2a$10$YourHashedPassword', 'finance', 'Finance Manager', 'Thiruvananthapuram', 'finance@primacykeralahealthcare.in', true);

-- ============================================
-- USERS (Main User Table)
-- ============================================

INSERT INTO users (id, username, email, password_hash, first_name, last_name, role, status, district, language, phone_number, address) VALUES
(gen_random_uuid(), 'admin', 'admin@primacykeralahealthcare.in', '$2a$10$YourHashedPassword', 'Super', 'Admin', 'super_admin', 'active', 'Thiruvananthapuram', 'en', '+919876543210', 'Admin Office, Thiruvananthapuram'),
(gen_random_uuid(), 'manager_tvm', 'manager.tvm@primacykeralahealthcare.in', '$2a$10$YourHashedPassword', 'Rajesh', 'Kumar', 'general_manager', 'active', 'Thiruvananthapuram', 'en', '+919876543211', 'District Office, Thiruvananthapuram'),
(gen_random_uuid(), 'care_001', 'lakshmi@primacykeralahealthcare.in', '$2a$10$YourHashedPassword', 'Lakshmi', 'Devi', 'care_team_member', 'active', 'Thiruvananthapuram', 'ml', '+919876543220', 'Pettah, Thiruvananthapuram'),
(gen_random_uuid(), 'care_002', 'fatima@primacykeralahealthcare.in', '$2a$10$YourHashedPassword', 'Fatima', 'Begum', 'care_team_member', 'active', 'Kozhikode', 'ml', '+919876543221', 'Beach Road, Kozhikode'),
(gen_random_uuid(), 'care_003', 'mary@primacykeralahealthcare.in', '$2a$10$YourHashedPassword', 'Mary', 'Joseph', 'care_team_member', 'active', 'Ernakulam', 'en', '+919876543222', 'MG Road, Kochi');

-- ============================================
-- CLIENTS (Sample Clients across Kerala)
-- ============================================

INSERT INTO clients (id, client_code, first_name, last_name, date_of_birth, gender, email, phone, address, district, risk_level, status, care_requirements) VALUES
(gen_random_uuid(), 'CL000001', 'Krishnan', 'Nair', '1945-03-15', 'male', 'krishnan.nair@gmail.com', '+919876543230', 'Vazhuthacaud, Thiruvananthapuram', 'Thiruvananthapuram', 'medium', 'active', 'Diabetes management, mobility assistance, medication reminders'),
(gen_random_uuid(), 'CL000002', 'Kamala', 'Varma', '1950-06-20', 'female', 'kamala.varma@gmail.com', '+919876543231', 'Fort Kochi', 'Ernakulam', 'low', 'active', 'General companionship, light housework'),
(gen_random_uuid(), 'CL000003', 'Abdullah', 'Sheikh', '1948-11-10', 'male', 'abdullah.s@gmail.com', '+919876543232', 'Nadakkavu, Kozhikode', 'Kozhikode', 'high', 'active', 'Post-surgery care, wound dressing, physiotherapy'),
(gen_random_uuid(), 'CL000004', 'Mariamma', 'Thomas', '1952-08-25', 'female', 'mariamma.t@gmail.com', '+919876543233', 'Baker Hill, Kottayam', 'Kottayam', 'medium', 'active', 'Dementia care, personal hygiene assistance'),
(gen_random_uuid(), 'CL000005', 'Rajan', 'Pillai', '1940-12-05', 'male', 'rajan.pillai@gmail.com', '+919876543234', 'Punkunnam, Thrissur', 'Thrissur', 'critical', 'active', 'Palliative care, 24/7 monitoring, oxygen support');

-- ============================================
-- STAFF (Care Team Members)
-- ============================================

INSERT INTO staff (id, user_id, employee_id, designation, department, experience_years, hourly_rate, availability_status, performance_rating, skills, date_joined) VALUES
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'care_001'), 'EMP001', 'Senior Care Specialist', 'Home Care', 5, 12.50, 'available', 4.5, ARRAY['Diabetes Management', 'Wound Care', 'Malayalam', 'Hindi'], '2020-01-15'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'care_002'), 'EMP002', 'Care Associate', 'Home Care', 3, 10.00, 'available', 4.2, ARRAY['Personal Care', 'Companionship', 'Malayalam', 'English'], '2021-06-01'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'care_003'), 'EMP003', 'Physiotherapist', 'Rehabilitation', 7, 15.00, 'on_duty', 4.8, ARRAY['Physiotherapy', 'Post-Surgery Care', 'English', 'Malayalam'], '2018-03-20');

-- ============================================
-- CARE PACKAGES (Kerala Pricing Model)
-- ============================================

INSERT INTO care_packages (id, package_code, name, description, category, min_hours, max_hours, price_per_hour, discount_percentage, validity_days, is_active) VALUES
(gen_random_uuid(), 'PKG001', 'Basic Care', 'Essential daily care services', 'Standard', 20, 50, 300.00, 0.00, 30, true),
(gen_random_uuid(), 'PKG002', 'Silver Care', 'Enhanced care with additional services', 'Premium', 51, 100, 300.00, 10.00, 30, true),
(gen_random_uuid(), 'PKG003', 'Gold Care', 'Comprehensive care package', 'Premium', 101, 150, 300.00, 15.00, 30, true),
(gen_random_uuid(), 'PKG004', 'Platinum Care', '24/7 care with all services', 'Luxury', 151, 999, 300.00, 20.00, 30, true),
(gen_random_uuid(), 'PKG005', 'Respite Care', 'Short-term relief care', 'Temporary', 8, 40, 350.00, 5.00, 7, true);

-- ============================================
-- REFERRALS (Sample Referrals)
-- ============================================

INSERT INTO referrals (id, referral_code, client_id, referral_source, referral_date, urgency_level, status, assessment_required, care_requirements, estimated_hours_per_week, preferred_start_date) VALUES
(gen_random_uuid(), 'REF000001', (SELECT id FROM clients WHERE client_code = 'CL000001'), 'Government Hospital TVM', CURRENT_DATE - INTERVAL '5 days', 'normal', 'approved', true, 'Diabetes management and daily monitoring', 20, CURRENT_DATE + INTERVAL '2 days'),
(gen_random_uuid(), 'REF000002', (SELECT id FROM clients WHERE client_code = 'CL000003'), 'Medical College Kozhikode', CURRENT_DATE - INTERVAL '2 days', 'urgent', 'pending', true, 'Post-operative care following hip surgery', 40, CURRENT_DATE),
(gen_random_uuid(), 'REF000003', (SELECT id FROM clients WHERE client_code = 'CL000005'), 'Palliative Care Unit Thrissur', CURRENT_DATE - INTERVAL '1 day', 'emergency', 'approved', false, 'End-of-life care and comfort measures', 168, CURRENT_DATE);

-- ============================================
-- CARE PLANS (Active Care Plans)
-- ============================================

INSERT INTO care_plans (id, plan_code, client_id, version, status, effective_from, effective_to, review_frequency, next_review_date) VALUES
(gen_random_uuid(), 'CP000001', (SELECT id FROM clients WHERE client_code = 'CL000001'), 1, 'active', CURRENT_DATE, CURRENT_DATE + INTERVAL '3 months', 'monthly', CURRENT_DATE + INTERVAL '1 month'),
(gen_random_uuid(), 'CP000002', (SELECT id FROM clients WHERE client_code = 'CL000002'), 1, 'active', CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE + INTERVAL '2 months', 'monthly', CURRENT_DATE + INTERVAL '15 days'),
(gen_random_uuid(), 'CP000003', (SELECT id FROM clients WHERE client_code = 'CL000003'), 2, 'active', CURRENT_DATE - INTERVAL '7 days', CURRENT_DATE + INTERVAL '1 month', 'weekly', CURRENT_DATE + INTERVAL '7 days');

-- ============================================
-- VISITS (Scheduled Visits for Current Week)
-- ============================================

INSERT INTO visits (id, visit_code, client_id, staff_id, scheduled_date, scheduled_start_time, scheduled_end_time, visit_type, status) VALUES
(gen_random_uuid(), 'V000001', (SELECT id FROM clients WHERE client_code = 'CL000001'), (SELECT id FROM staff WHERE employee_id = 'EMP001'), CURRENT_DATE, '09:00', '13:00', 'routine_care', 'scheduled'),
(gen_random_uuid(), 'V000002', (SELECT id FROM clients WHERE client_code = 'CL000002'), (SELECT id FROM staff WHERE employee_id = 'EMP002'), CURRENT_DATE, '14:00', '18:00', 'companionship', 'scheduled'),
(gen_random_uuid(), 'V000003', (SELECT id FROM clients WHERE client_code = 'CL000003'), (SELECT id FROM staff WHERE employee_id = 'EMP003'), CURRENT_DATE + INTERVAL '1 day', '10:00', '12:00', 'physiotherapy', 'scheduled'),
(gen_random_uuid(), 'V000004', (SELECT id FROM clients WHERE client_code = 'CL000001'), (SELECT id FROM staff WHERE employee_id = 'EMP001'), CURRENT_DATE + INTERVAL '2 days', '09:00', '13:00', 'routine_care', 'scheduled'),
(gen_random_uuid(), 'V000005', (SELECT id FROM clients WHERE client_code = 'CL000004'), (SELECT id FROM staff WHERE employee_id = 'EMP002'), CURRENT_DATE + INTERVAL '3 days', '08:00', '12:00', 'personal_care', 'scheduled');

-- ============================================
-- SHIFTS (Staff Shifts for Current Month)
-- ============================================

INSERT INTO shifts (id, shift_code, staff_id, client_id, date, start_time, end_time, shift_type, status) VALUES
(gen_random_uuid(), 'SH000001', (SELECT id FROM staff WHERE employee_id = 'EMP001'), (SELECT id FROM clients WHERE client_code = 'CL000001'), CURRENT_DATE, '09:00', '17:00', 'day_shift', 'scheduled'),
(gen_random_uuid(), 'SH000002', (SELECT id FROM staff WHERE employee_id = 'EMP002'), (SELECT id FROM clients WHERE client_code = 'CL000002'), CURRENT_DATE, '14:00', '22:00', 'evening_shift', 'scheduled'),
(gen_random_uuid(), 'SH000003', (SELECT id FROM staff WHERE employee_id = 'EMP003'), NULL, CURRENT_DATE + INTERVAL '1 day', '10:00', '18:00', 'day_shift', 'scheduled');

-- ============================================
-- USER PREFERENCES (Dashboard Customization)
-- ============================================

INSERT INTO user_preferences (id, user_id, theme, language, timezone, date_format, time_format, dashboard_layout) VALUES
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'admin'), 'light', 'en', 'Asia/Kolkata', 'DD/MM/YYYY', '12h', '{"widgets": ["stats", "charts", "alerts", "calendar"]}'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'manager_tvm'), 'dark', 'en', 'Asia/Kolkata', 'DD/MM/YYYY', '24h', '{"widgets": ["performance", "allocation", "finance"]}'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'care_001'), 'light', 'ml', 'Asia/Kolkata', 'DD/MM/YYYY', '12h', '{"widgets": ["schedule", "tasks", "clients"]}');

-- ============================================
-- NOTIFICATIONS (Sample Notifications)
-- ============================================

INSERT INTO notifications (id, user_id, type, title, message, priority, created_at) VALUES
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'admin'), 'system', 'System Update', 'New features have been deployed to the platform', 'normal', CURRENT_TIMESTAMP),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'manager_tvm'), 'alert', 'Staff Shortage Alert', 'Only 3 care workers available for tomorrow in Thiruvananthapuram district', 'high', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'care_001'), 'visit', 'Upcoming Visit', 'You have a visit scheduled with Mr. Krishnan Nair at 9:00 AM tomorrow', 'normal', CURRENT_TIMESTAMP - INTERVAL '1 day');

-- ============================================
-- COMPLIANCE RECORDS (India Compliance)
-- ============================================

INSERT INTO compliance_records (id, compliance_type, entity_type, entity_id, requirement, status, due_date) VALUES
(gen_random_uuid(), 'NABH', 'organization', gen_random_uuid(), 'Annual Quality Audit', 'pending', CURRENT_DATE + INTERVAL '30 days'),
(gen_random_uuid(), 'DPDP', 'client', (SELECT id FROM clients WHERE client_code = 'CL000001'), 'Data Consent Renewal', 'completed', CURRENT_DATE - INTERVAL '10 days'),
(gen_random_uuid(), 'ABDM', 'client', (SELECT id FROM clients WHERE client_code = 'CL000002'), 'ABHA Registration', 'pending', CURRENT_DATE + INTERVAL '15 days');

-- ============================================
-- AUDIT LOG (Sample Audit Entries)
-- ============================================

INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, ip_address, user_agent, created_at) VALUES
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'admin'), 'LOGIN', 'user', (SELECT id FROM users WHERE username = 'admin'), '192.168.1.1', 'Mozilla/5.0', CURRENT_TIMESTAMP - INTERVAL '3 hours'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'manager_tvm'), 'UPDATE', 'client', (SELECT id FROM clients WHERE client_code = 'CL000001'), '192.168.1.2', 'Chrome/120.0', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(gen_random_uuid(), (SELECT id FROM users WHERE username = 'care_001'), 'CREATE', 'visit', gen_random_uuid(), '192.168.1.3', 'Mobile App/2.1', CURRENT_TIMESTAMP - INTERVAL '1 hour');

-- ============================================
-- INVOICES (Sample Invoices)
-- ============================================

INSERT INTO invoices (id, invoice_number, client_id, billing_period_start, billing_period_end, total_hours, hourly_rate, subtotal, tax_amount, discount_amount, total_amount, status, due_date) VALUES
(gen_random_uuid(), 'INV-2025-01-00001', (SELECT id FROM clients WHERE client_code = 'CL000001'), CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE, 80.00, 300.00, 24000.00, 4320.00, 2400.00, 25920.00, 'sent', CURRENT_DATE + INTERVAL '30 days'),
(gen_random_uuid(), 'INV-2025-01-00002', (SELECT id FROM clients WHERE client_code = 'CL000002'), CURRENT_DATE - INTERVAL '30 days', CURRENT_DATE, 40.00, 300.00, 12000.00, 2160.00, 0.00, 14160.00, 'paid', CURRENT_DATE + INTERVAL '15 days'),
(gen_random_uuid(), 'INV-2025-01-00003', (SELECT id FROM clients WHERE client_code = 'CL000003'), CURRENT_DATE - INTERVAL '15 days', CURRENT_DATE, 160.00, 300.00, 48000.00, 8640.00, 9600.00, 47040.00, 'draft', CURRENT_DATE + INTERVAL '45 days');