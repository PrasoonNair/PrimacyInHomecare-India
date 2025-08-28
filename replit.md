# Overview
PRIMACY IN-HOME CARE is a comprehensive healthcare management system designed to streamline in-home care delivery in Kerala, India. Optimized for Kerala's healthcare landscape, it serves all 14 districts with multilingual support (English, Malayalam, Hindi). It offers integrated referral management, care coordination, and compliance tracking with role-based access for various stakeholders including general managers, administrators, care team members, clients, and family members. The system aims to enhance healthcare operations, improve patient outcomes, boost operational efficiency, and provide real-time insights into care delivery. Key capabilities include AI-powered allocation, smart scheduling, comprehensive care plan management, visit documentation, and robust billing & invoicing.

- **Comprehensive UI/UX Enhancement**: Completed major user interface overhaul with modern design patterns. Implemented gradient buttons with hover animations, enhanced cards with glassmorphism effects, improved form inputs with better focus states, modern badges with gradient styles. Added animations (float, bounce, shimmer), neumorphism effects, smooth scrollbars, and hover-lift interactions. Enhanced tables with better styling and transitions. Logo sizes increased significantly (h-24) with floating animations for better visual impact. All components now have improved shadows, spacing, and responsive design. (Aug 28, 2025)

- **Production-Ready Deployment Configuration**: Completed comprehensive deployment preparation with production build optimization (4.11MB bundle), security hardening, environment validation, and deployment readiness verification. Created deployment checklist, automated validation script, and production configuration. All 27 critical deployment checks passed with only 7 optional warnings for enhanced features. Platform ready for immediate deployment to Replit or any cloud platform with comprehensive documentation and monitoring setup (Aug 28, 2025)

- **Customizable Dashboard Widget System**: Implemented a comprehensive drag-and-drop widget system using @hello-pangea/dnd allowing users to personalize their dashboards. Features include 6 widget types (StatsWidget, ChartWidget, ActivityWidget, TaskListWidget, NotificationWidget, CalendarWidget), dynamic widget sizing (small/medium/large/full), persistent layout storage per user in PostgreSQL, real-time data updates, and role-based widget availability. Users can add, remove, resize, and rearrange widgets with smooth animations and visual feedback. Widget configurations are automatically saved and restored per user session. (Aug 28, 2025)

- **Primacy Brand Integration**: Implemented comprehensive Primacy In-Home Care branding throughout the platform including new logo design featuring partnership with Primacy Group Australia and MyCareTeam.online. Updated color palette to Primacy professional colors (blue #1e40af, green #059669, orange #ea580c, purple #7c3aed). Applied consistent branding across landing pages, careers page, and all user interfaces. Removed salary suggestions from careers page as requested. (Aug 28, 2025)

- **Simplified Test Credentials System**: Updated authentication system with easy-to-remember test credentials for platform demonstration and testing. Replaced complex passwords with simple format (admin123, test123, etc.) while maintaining security. Created comprehensive credential matrix covering all roles: Super Admin (admin/admin123), Administrator (administrator/admin123), Implementor (implementor/impl123), Caregiver (caregiver/care123), Client (client/client123), Family (family/family123), HR (hr/hr123), Finance (finance/finance123). System displays clear login guide on startup for easy access during development and demonstrations. (Aug 28, 2025)

- **Kerala State Localization**: Fully localized the platform for Kerala state operations. Updated all location references from multiple Indian cities to Kerala districts (Thiruvananthapuram, Kochi, Kozhikode, Thrissur, Kottayam). Updated credentials, contact information, and seed data with Kerala-specific districts and culturally appropriate names. Changed email domains to primacykeralahealthcare.in. Platform now serves all 14 Kerala districts with focused healthcare delivery. (Jan 25, 2025)

# User Preferences
Preferred communication style: Simple, everyday language.
Default language: English (always start with English as default, user can change if needed).
Market focus: Kerala, India - optimize for Kerala's healthcare market with WhatsApp integration priority and Malayalam language support.
Key priorities: Mobile-first design, regional language support, payment gateway integration.

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript, utilizing Vite for development and Wouter for routing. UI components are developed using shadcn/ui on top of Radix UI primitives, ensuring accessibility and customizability. State management relies on TanStack Query for server state and caching. The application supports internationalization (English, Hindi, Malayalam) and real-time features via WebSockets. A unified design system employs consistent layout components, a list view navigation system with advanced filtering, and responsive design patterns tailored for a modern, Indian-centric aesthetic with professional healthcare branding. Role-specific dashboards are implemented to provide tailored interfaces for each user type, including mobile optimizations for care team members (e.g., GPS integration, offline documentation, voice-to-text notes).

## Backend Architecture
The backend is a RESTful API developed with Express.js and TypeScript. It integrates with Replit's OpenID Connect (OIDC) via Passport.js for session-based authentication, storing session data in PostgreSQL. A storage abstraction layer ensures modularity, and API routes are organized by feature domains with consistent error handling and logging. WebSocket integration enables real-time communication capabilities.

## Database Design
PostgreSQL serves as the primary database, managed with Drizzle ORM for type-safe operations. The schema supports multi-tenant operations and role-based access, encompassing tables for users, clients, referrals, care plans, visits, alerts, invoices, and family member access. Drizzle Kit is used for database migrations.

## Authentication & Authorization
Authentication uses Replit's OIDC provider with session-based state management, supporting multiple user roles with granular permissions. Session data is persisted in PostgreSQL. Authorization middleware protects API routes, ensuring secure, role-based access to sensitive healthcare data.

## System Design Choices & Features
- **AI-Powered Insights & Automation**: Includes intelligent recommendation systems, an AI-powered care worker allocation engine (considering skill, proximity, availability, workload, client preference), and automated workflow optimization.
- **Role-Based Workflows**: Tailored interfaces and quick actions for General Managers, Administrators, and Care Team members, with specific dashboards for productivity monitoring, resource forecasting, and operations management.
- **Comprehensive Care Management**: Features include a 7-feature care plan management system (creation wizard, templates, versioning, goal tracking, medication management, treatment scheduling, approval workflow), geriatric assessment forms, visit documentation, and progress notes history.
- **Financial Management**: Integrated billing and invoicing system with XERO integration, salary calculation based on tiered pricing, payment tracking, and financial reconciliation.
- **Quality Assurance & Compliance**: Includes a Service Quality Dashboard, Client Feedback System (NPS), and Compliance Monitoring with automated alerts.
- **Emergency Management**: Critical Alerts Dashboard, Emergency Response Tracking, and After-Hours Support.
- **Multilingual Support**: Full i18n integration for English, Hindi, and Malayalam.
- **UI/UX**: Modern, sleek design tailored for the Indian healthcare market with a professional color palette (blue, green, orange accents), consistent UX patterns, and responsive design optimized for mobile usage.

# External Dependencies

## Database Services
- PostgreSQL (Neon Database serverless)
- Drizzle ORM
- connect-pg-simple

## Authentication Services
- Replit OIDC
- Passport.js
- express-session

## UI Framework & Styling
- React
- Radix UI
- shadcn/ui
- Tailwind CSS
- Lucide React

## Development & Build Tools
- Vite
- TypeScript
- ESBuild

## Real-time & Communication
- WebSocket (ws)
- TanStack Query

## AI Integration
- OpenAI (optional for enhanced insights)