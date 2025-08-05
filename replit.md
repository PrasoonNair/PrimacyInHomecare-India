# Overview

MyCareTeam is a comprehensive healthcare management system designed for in-home care delivery across India. The application facilitates referral management, care coordination, and compliance tracking through an integrated platform. It serves multiple user roles including general managers, administrators, care team members, clients, and family members, providing role-based access to healthcare operations.

## Key Features Completed:

**Important Note**: General Manager and Super Admin refer to the same role - the highest level administrator with full system access and user management capabilities.

### Core Authentication & Role Management - FULLY FUNCTIONAL ✅
- **Multi-Role Authentication System**: Same email can have different roles when granted by General Manager
- **Role-Based Login Interface**: Interactive role selector with clear, descriptive role names and visual cards for each user type
- **Role Management**: General Manager (Super Admin) can grant/revoke multiple roles to the same email address
- **Smart Role Routing**: Automatic redirection to appropriate dashboard based on user's role
- **Fixed All Authentication Bugs**: Corrected apiRequest parameter order, TypeScript errors, and API call patterns

### Comprehensive Dashboard System with Consistent UI/UX
- **Unified Design System**: Created standardized components (DashboardLayout, DashboardCard, DashboardStats, RoleSpecificDashboard) ensuring consistent look and feel across all user logins
- **List View Navigation**: Implemented comprehensive ListViewNavigation component with grid/list toggle, search, filtering, and sorting capabilities across all major pages
- **Role-Specific Dashboards**: All six user roles now have dedicated functional dashboards:
  - **General Manager (Super Admin)**: Cross-district performance oversight, SLA compliance tracking, strategic reporting, district management
  - **Administrator**: District-level operations, referral management Kanban, care team allocation, invoice approvals with integrated list view
  - **Implementor (Support Coordinator)**: In-home assessments, care planning workflows, follow-up tracking
  - **Care Team Member**: Mobile app interface, GPS check-in, task completion, real-time incident reporting
  - **Client**: Care schedule tracking, team assignments, service agreements, health progress goals
  - **Family Member**: Care oversight, real-time alerts, financial management, document approvals

### Advanced List Management Features - FULLY FUNCTIONAL ✅
- **Comprehensive List Views**: All major pages (Referrals, Care Teams, Reports, Shift Reports, Admin Dashboard) now feature unified list view navigation
- **Grid/List Toggle**: Users can switch between grid and list views with consistent filtering and search
- **Smart Filtering**: Advanced filtering capabilities with status, priority, date range, and assignment filters
- **Responsive Design**: Mobile-optimized interfaces with consistent action buttons (view, edit, delete)
- **Real-time Performance Tracking**: KPI dashboards for each role with specific target metrics
- **Interactive Demo Video System**: Comprehensive demo tutorials for all 6 user roles with role-specific content (4-8 minutes each)

### System-Wide Bug Fixes Completed - January 2025 ✅
- **API Request Function**: Fixed parameter order inconsistencies across entire codebase
- **TypeScript Errors**: Resolved all type safety issues in assessment forms and role management
- **Authentication Flow**: Fixed unauthorized error handling and role-based routing
- **Component Integration**: Ensured all demo video modals are properly integrated across dashboards
- **Build System**: Verified successful compilation and runtime functionality
- **Dialog Accessibility**: Fixed missing DialogDescription warnings for better accessibility compliance
- **Text-to-Speech Implementation**: Added basic speech synthesis functionality for accessibility
- **WebSocket Optimization**: Cleaned up console logging and improved error handling
- **Logout Functionality**: Fixed all logout buttons to use proper server-side navigation

### UI/UX Enhancements Completed - January 2025 ✅
- **Enhanced Loading States**: Improved loading animations with contextual messages and proper centering
- **Interactive Card Designs**: Added hover effects, colored left borders, gradient backgrounds, and trend indicators
- **Enhanced Branding**: Implemented gradient text effects and improved logo presentation with shadow effects
- **Accessibility Improvements**: Added tooltips, focus states, high contrast support, and enhanced button interactions
- **Landing Page Polish**: Added benefit badges, improved typography, and enhanced visual hierarchy
- **Role Selector Enhancements**: Improved hover animations, scaling effects, and visual feedback
- **Demo Modal Improvements**: Enhanced navigation with interactive progress indicators and better visual design
- **Custom UI Components**: Created enhanced button and card components with loading states and trend displays
- **CSS Utilities**: Added material design shadows, high contrast mode, and smooth transition effects

# User Preferences

Preferred communication style: Simple, everyday language.
Default language: English (always start with English as default, user can change if needed).

# System Architecture

## Frontend Architecture
The frontend is built using React with TypeScript, implementing a modern component-based architecture. The application uses Vite for development and build tooling, with Wouter for client-side routing. The UI is constructed using shadcn/ui components built on top of Radix UI primitives, providing accessible and customizable interface elements.

State management is handled through TanStack Query (React Query) for server state management and API caching. The application supports internationalization with translations for English, Hindi, and Malayalam languages. Real-time features are implemented using WebSocket connections for live notifications and alerts.

**Unified Design System Architecture:**
- **Consistent Layout Components**: DashboardLayout, DashboardCard, DashboardStats, and RoleSpecificDashboard components ensure uniform structure across all user roles
- **List View Navigation System**: Comprehensive ListViewNavigation component with grid/list toggle, advanced filtering, search, and sorting capabilities implemented across all major pages
- **Role-Based Authentication Guards**: RoleSpecificDashboard component handles authentication checks and role-based access control automatically
- **Responsive Design Patterns**: Mobile-first approach with consistent breakpoints and interaction patterns across all dashboards
- **Standardized Action Patterns**: Uniform button styles, loading states, and user feedback mechanisms across all user interfaces

**Role-Specific Dashboard Architecture:**
- Each role has a dedicated dashboard component with specific functional areas
- Smart routing automatically directs users to their appropriate dashboard
- Real-time data fetching with role-based API endpoints
- Mobile-optimized interfaces for Care Team Members with GPS integration capabilities
- Interactive KPI tracking with color-coded performance indicators
- Consistent list management with search, filter, and sort functionality

The styling system uses Tailwind CSS with CSS custom properties for theming, supporting both light and dark modes. The design system includes Material Design-inspired shadows and healthcare-specific color schemes tailored for each role's interface, with standardized component variants ensuring visual consistency.

## Backend Architecture
The backend follows a RESTful API architecture built with Express.js and TypeScript. The server implements session-based authentication using Replit's OpenID Connect (OIDC) integration with Passport.js strategies. Session data is stored in PostgreSQL using connect-pg-simple.

The application uses a storage abstraction layer that defines interfaces for all data operations, promoting modularity and testability. API routes are organized by feature domains (auth, dashboard, referrals, care teams, etc.) with consistent error handling and logging middleware.

WebSocket integration provides real-time communication capabilities for notifications and live updates across the application.

## Database Design
The system uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes comprehensive tables for users, clients, referrals, care plans, visits, alerts, invoices, and family member access controls.

Database migrations are managed through Drizzle Kit, with the schema designed to support multi-tenant operations and role-based access patterns. The design includes enums for user roles and statuses, ensuring data consistency across the application.

## Authentication & Authorization
Authentication is implemented using Replit's OIDC provider with session-based state management. The system supports multiple user roles with granular permissions, storing session data in PostgreSQL for persistence and scalability.

Authorization middleware protects API routes based on user authentication status and role permissions, ensuring secure access to sensitive healthcare data.

# External Dependencies

## Database Services
- **PostgreSQL**: Primary database using Neon Database serverless PostgreSQL
- **Drizzle ORM**: Type-safe database operations and schema management
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Authentication Services
- **Replit OIDC**: Primary authentication provider
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **express-session**: Session management middleware

## UI Framework & Styling
- **React**: Core frontend framework with TypeScript
- **Radix UI**: Accessible component primitives
- **shadcn/ui**: Pre-built component library
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

## Development & Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Backend bundling for production builds

## Real-time & Communication
- **WebSocket (ws)**: Real-time bidirectional communication
- **TanStack Query**: Server state management and caching