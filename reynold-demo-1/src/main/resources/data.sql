-- Initial data for testing district functionality

-- Create users table if not exists
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    role VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    district VARCHAR(50),
    phone_number VARCHAR(20),
    address TEXT,
    language VARCHAR(5) DEFAULT 'en',
    auth_method VARCHAR(20) DEFAULT 'PASSWORD',
    last_login TIMESTAMP,
    granted_by VARCHAR(50),
    replit_user_id VARCHAR(100) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert test users with districts
INSERT INTO users (id, username, email, password_hash, first_name, last_name, role, status, district, phone_number, language, auth_method, granted_by, created_at, updated_at) VALUES
(RANDOM_UUID(), 'gm_admin', 'gm@primacy.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Priya', 'Sharma', 'GENERAL_MANAGER', 'ACTIVE', 'Mumbai', '+91-9876543210', 'en', 'PASSWORD', 'system', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(RANDOM_UUID(), 'admin_mumbai', 'admin.mumbai@primacy.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Anita', 'Desai', 'ADMINISTRATOR', 'ACTIVE', 'Mumbai', '+91-9876543211', 'en', 'PASSWORD', 'gm_admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(RANDOM_UUID(), 'admin_delhi', 'admin.delhi@primacy.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Vikram', 'Singh', 'ADMINISTRATOR', 'ACTIVE', 'Delhi', '+91-9876543212', 'en', 'PASSWORD', 'gm_admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
(RANDOM_UUID(), 'admin_bangalore', 'admin.bangalore@primacy.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Kavya', 'Nair', 'ADMINISTRATOR', 'ACTIVE', 'Bangalore', '+91-9876543213', 'en', 'PASSWORD', 'gm_admin', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);