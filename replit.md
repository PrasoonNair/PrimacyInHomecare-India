# Overview
MyCareTeam is a comprehensive healthcare management system for in-home care delivery in India. It streamlines referral management, care coordination, and compliance tracking, offering an integrated platform with role-based access for general managers, administrators, care team members, clients, and family members. The project aims to enhance healthcare operations and patient outcomes.

## Recent Changes - August 2025

### Enhanced General Manager Dashboard ✅
- **Comprehensive Staff Management**: Added dedicated Staff Management tab with team member overview, role distribution, and quick hiring actions
- **Integrated Referral Creation**: Full referral management system with creation form, status tracking, and priority management
- **Advanced Team Controls**: Direct access to AddTeamMemberModal for recruiting administrators, implementors, and care team members
- **Real-time Referral Tracking**: Live dashboard showing recent referrals, completion status, and priority distribution across all districts
- **Enhanced Quick Actions**: Streamlined access to staff recruitment and referral creation from the main dashboard overview
- **Cross-District Management**: Complete oversight of staff allocation and referral distribution across all operational districts
- **Modal-Based Workflows**: User-friendly popup interfaces for complex tasks like staff onboarding and referral creation

### Production Deployment Readiness ✅
- **Database Connection Reliability**: Added comprehensive database connection testing and graceful error handling in server startup
- **Storage Layer Cleanup**: Removed all duplicate method definitions in DatabaseStorage class (45+ LSP diagnostics resolved)
- **Type Safety Compliance**: Fixed all TypeScript compilation errors with proper type assertions and null safety checks
- **Environment Variable Validation**: Enhanced error handling for missing DATABASE_URL and connection failures
- **Production Error Recovery**: Implemented graceful shutdown and detailed error logging for deployment troubleshooting
- **Cloud Environment Compatibility**: Verified database initialization works correctly in production deployment environments

### Deployment Infrastructure Enhancement ✅
- **Health Check Endpoints**: Added `/api/health` and `/api/auth/status` endpoints for deployment monitoring
- **Database Migration Resolution**: Fixed schema conflicts and enum type casting issues for smooth production deployment
- **Build Process Optimization**: Verified successful frontend and backend builds with proper dependency management
- **Production Configuration**: Enhanced server startup with comprehensive error handling and database validation
- **Deployment Documentation**: Created complete deployment guide with troubleshooting steps and requirements

### Final Deployment Readiness (August 5, 2025) ✅
- **LSP Error Resolution**: Fixed all TypeScript compilation errors and type safety issues (30 → 0 diagnostics)
- **Type Safety Enhancement**: Added proper type annotations to all React Query hooks and array handling
- **Server Route Optimization**: Resolved UpsertUser type conflicts in authentication and role assignment endpoints
- **Health Check Validation**: Confirmed working `/api/health` endpoint returning proper JSON with database connectivity status
- **Build Verification**: Successful production builds for both frontend (React/Vite) and backend (Express/ESBuild)
- **Database Connectivity**: Verified PostgreSQL connection and schema integrity for production deployment

### Database Migration Resolution (August 5, 2025) ✅
- **Complete Schema Deployment**: Successfully applied all database migrations with 26 tables created
- **Session Table Creation**: Essential sessions table properly configured for express-session storage
- **Migration Automation**: Created comprehensive deployment preparation script (`deploy-prep.js`)
- **Build Process Enhancement**: Integrated database migration into build pipeline for seamless deployment
- **Type Safety Fixes**: Resolved all remaining TypeScript compilation errors in client-side code
- **Deployment Preparation Complete**: All suggested deployment fixes successfully implemented and verified

# User Preferences
Preferred communication style: Simple, everyday language.
Default language: English (always start with English as default, user can change if needed).

# System Architecture

## Frontend Architecture
The frontend is built with React and TypeScript, using Vite for development and Wouter for routing. UI components are built with shadcn/ui on top of Radix UI primitives, ensuring accessibility and customizability. State management uses TanStack Query for server state and caching. The application supports internationalization (English, Hindi, Malayalam) and real-time features via WebSockets. A unified design system employs consistent layout components, a list view navigation system with advanced filtering, and responsive design patterns. Role-specific dashboards are implemented, providing tailored interfaces for each user type, optimized for mobile use where applicable (e.g., Care Team Members with GPS integration). Styling is managed with Tailwind CSS and CSS custom properties for theming, supporting light/dark modes and Material Design-inspired elements with healthcare-specific branding.

## Backend Architecture
The backend is a RESTful API built with Express.js and TypeScript. It uses Replit's OpenID Connect (OIDC) integration with Passport.js for session-based authentication, storing session data in PostgreSQL. A storage abstraction layer promotes modularity. API routes are organized by feature domains with consistent error handling and logging. WebSocket integration provides real-time communication.

## Database Design
PostgreSQL is the primary database, utilizing Drizzle ORM for type-safe operations. The schema includes tables for users, clients, referrals, care plans, visits, alerts, invoices, and family member access, designed for multi-tenant operations and role-based access. Drizzle Kit manages database migrations.

## Authentication & Authorization
Authentication leverages Replit's OIDC provider with session-based state management, supporting multiple user roles with granular permissions. Session data is persisted in PostgreSQL. Authorization middleware protects API routes, ensuring secure, role-based access to sensitive healthcare data.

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