# Overview

This is a comprehensive In-Home Care Case Management System (CMS) designed specifically for the Indian healthcare market. The application implements a multi-tenant, franchise-enabled platform that manages the complete client journey from initial enquiry through service delivery. The system supports a hierarchical organizational structure with franchise-based operations mapped to postcodes, enabling efficient management of in-home care services across different regions in India.

The platform provides end-to-end workflow management including client onboarding, care plan creation and approval, staff rostering, service delivery tracking, and comprehensive reporting. It emphasizes role-based access control (RBAC) with geographic scoping to ensure data security and operational efficiency.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Shadcn/UI components built on Radix UI primitives for accessibility and consistency
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Authentication**: JWT-based authentication with context providers for user state

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM for type-safe database interactions and migrations
- **Authentication**: JWT tokens with bcrypt for password hashing
- **Middleware**: Custom authentication and role-based authorization middleware
- **API Design**: RESTful endpoints with standardized error handling and logging

## Data Storage
- **Primary Database**: PostgreSQL configured for production use with Neon serverless
- **Connection Pooling**: Neon serverless pool for efficient database connections
- **Schema Management**: Drizzle Kit for database migrations and schema synchronization
- **Data Validation**: Zod schemas shared between frontend and backend for consistent validation

## Role-Based Access Control (RBAC)
- **Hierarchical Structure**: Multi-level organizational hierarchy from Super Admin to Family Members
- **Geographic Scoping**: Access control based on franchise territories and postcode ranges
- **Permission System**: Granular permissions mapped to specific roles and organizational levels
- **Data Isolation**: Franchise-level data segregation with branch and district filtering

## Authentication & Authorization
- **JWT Implementation**: Secure token-based authentication with configurable expiration
- **Password Security**: Bcrypt hashing with salt for secure password storage
- **Session Management**: Token refresh and automatic logout mechanisms
- **Protected Routes**: Frontend route protection with authentication state management

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with automatic scaling and connection pooling
- **Connection Management**: WebSocket support for real-time database connections

## UI Component Libraries
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility and customization
- **Lucide React**: Icon library providing consistent iconography across the application
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development

## Development Tools
- **Replit Integration**: Development environment optimization with runtime error handling and cartographer support
- **TypeScript**: Static type checking for improved code quality and developer experience
- **ESLint/Prettier**: Code formatting and linting for consistent code style

## Build & Deployment
- **Vite**: Modern build tool with hot module replacement and optimized production builds
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer plugins
- **ESBuild**: Fast JavaScript bundler for server-side code compilation

## Form & Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation for runtime type checking
- **Hookform Resolvers**: Integration between React Hook Form and Zod validation

## Date & Time Handling
- **date-fns**: Lightweight date utility library for formatting and manipulation

## Communication & Notifications
- **Toast Notifications**: Built-in toast system for user feedback and alerts
- **Real-time Updates**: Polling-based updates for dashboard metrics and activity feeds