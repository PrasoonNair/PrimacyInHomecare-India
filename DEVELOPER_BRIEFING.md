# Primacy In-Home Care - Developer Briefing Document

## Platform Overview

**PRIMACY IN-HOME CARE** is a comprehensive healthcare management system designed specifically for in-home care delivery in Kerala, India. The platform streamlines healthcare operations across all 14 Kerala districts with multilingual support (English, Malayalam, Hindi) and serves various stakeholders including general managers, administrators, care team members, clients, and family members.

### Key Objectives
- Enhance healthcare operations efficiency
- Improve patient outcomes through coordinated care
- Boost operational efficiency with AI-powered automation
- Provide real-time insights into care delivery
- Ensure compliance with healthcare regulations

---

## Technical Architecture

### Frontend Stack
- **Framework**: React with TypeScript
- **Build Tool**: Vite for development and production builds
- **Routing**: Wouter for client-side routing
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system
- **State Management**: TanStack Query for server state and caching
- **Real-time Features**: WebSocket integration
- **Internationalization**: Full i18n support for English, Hindi, Malayalam

### Backend Stack
- **Server**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Multi-auth system supporting Replit OIDC and local authentication
- **Session Management**: PostgreSQL-backed sessions with connect-pg-simple
- **API Architecture**: RESTful API with organized route handlers
- **Real-time Communication**: WebSocket server integration

### Database Design
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations
- **Multi-tenancy**: Support for role-based access and district-based operations
- **Tables**: 50+ tables covering all aspects of healthcare management

---

## Core Feature Systems

### 1. User Management & Authentication
- **Multi-role Support**: General Manager, Administrator, Implementor, Care Team Member, HR, Finance, Client, Family Member
- **Authentication Methods**: Replit OIDC, Local password-based authentication
- **Role-based Access Control**: Granular permissions per role and district
- **District Management**: Full Kerala state coverage with 14 district administration
- **Session Security**: Secure session management with PostgreSQL storage

### 2. Referral Management System
- **Intelligent Referral Processing**: Automated intake and routing
- **Multi-source Integration**: Hospital, clinic, and direct referrals
- **SLA Tracking**: Service level agreement monitoring and alerts
- **Status Workflow**: Complete referral lifecycle management
- **Priority-based Allocation**: Urgent vs. routine referral handling

### 3. Care Plan Management (7-Feature System)
- **Care Plan Creation Wizard**: Step-by-step plan development
- **Template Library**: Pre-built care plan templates
- **Version Control**: Care plan versioning and history tracking
- **Goal Tracking**: SMART goals with progress monitoring
- **Medication Management**: Comprehensive medication tracking and alerts
- **Treatment Scheduling**: Automated scheduling with conflict resolution
- **Approval Workflow**: Multi-level approval process for care plans

### 4. AI-Powered Care Worker Allocation
- **Intelligent Matching**: AI considers skill sets, proximity, availability, workload, and client preferences
- **Automated Scheduling**: Smart scheduling with optimization algorithms
- **Real-time Allocation**: Dynamic reallocation based on changing conditions
- **Performance Analytics**: Allocation effectiveness tracking
- **Conflict Resolution**: Automated handling of scheduling conflicts

### 5. Visit Management & Documentation
- **Visit Scheduling**: Automated and manual scheduling options
- **Mobile-optimized Documentation**: Touch-friendly forms for care workers
- **GPS Integration**: Location verification for visits
- **Voice-to-text Notes**: Hands-free documentation capability
- **Photo Documentation**: Secure image capture and storage
- **Visit Verification**: Multiple verification methods including QR codes
- **Progress Notes**: Comprehensive visit documentation system

### 6. Financial Management & Billing
- **Automated Invoicing**: Smart invoice generation based on services
- **Salary Calculation**: Tiered pricing system (₹300/hr base rate with discounts)
- **Wage Management**: ₹9.62/hr calculation with ₹24,000 annual salary cap
- **Payment Tracking**: Comprehensive payment and collections management
- **Insurance Claims**: Automated insurance claim processing
- **Financial Reporting**: Detailed financial analytics and reporting
- **XERO Integration**: Ready for accounting system integration

### 7. Quality Assurance & Compliance
- **Service Quality Dashboard**: Real-time quality metrics
- **Client Feedback System**: NPS scoring and feedback collection
- **Compliance Monitoring**: Automated compliance tracking with alerts
- **Audit Trails**: Comprehensive activity logging
- **Performance Metrics**: Staff and service performance tracking

### 8. Emergency Management
- **Critical Alerts Dashboard**: Real-time emergency notifications
- **Emergency Response Tracking**: Response time and outcome monitoring
- **After-hours Support**: 24/7 emergency response system
- **Escalation Procedures**: Automated escalation workflows
- **Emergency Contact Management**: Quick access to emergency contacts

### 9. HR & Workforce Management
- **Hiring Workflow**: Complete recruitment process automation
- **Staff Onboarding**: Digital onboarding with task tracking
- **Performance Management**: Staff performance evaluation system
- **Training Compliance**: Training requirement tracking
- **Capacity Planning**: Workforce demand forecasting
- **Scheduling Optimization**: Smart staff scheduling algorithms

### 10. Customizable Dashboard Widget System
- **Drag-and-Drop Interface**: User-customizable dashboard layouts
- **6 Widget Types**: Stats, Charts, Activities, Tasks, Notifications, Calendar
- **Persistent Layouts**: User preferences saved to database
- **Real-time Data**: Live data updates across all widgets
- **Role-based Widgets**: Widget availability based on user roles
- **Responsive Design**: Optimized for desktop and mobile devices

---

## Advanced Features

### AI & Automation
- **Predictive Analytics**: AI-powered insights for care optimization
- **Intelligent Recommendations**: Smart suggestions for care improvements
- **Automated Workflows**: Process automation to reduce manual tasks
- **Demand Forecasting**: AI-driven demand prediction for resource planning

### Mobile Optimization
- **Progressive Web App**: Full PWA capabilities for offline functionality
- **Touch-optimized UI**: Mobile-first design for care workers
- **GPS Integration**: Location services for visit verification
- **Offline Documentation**: Sync capability for areas with poor connectivity
- **Voice Commands**: Voice-to-text for hands-free operation

### Integration Capabilities
- **API-First Design**: RESTful APIs for third-party integrations
- **Webhook Support**: Real-time event notifications
- **Export/Import**: Data portability and backup capabilities
- **Third-party Systems**: Ready for EHR, billing, and other healthcare system integrations

---

## Security & Compliance

### Data Security
- **Encryption**: End-to-end encryption for sensitive data
- **Access Controls**: Role-based access with principle of least privilege
- **Audit Logging**: Comprehensive activity and access logging
- **Session Security**: Secure session management with automatic timeouts

### Compliance Features
- **Healthcare Regulations**: Built for Indian healthcare compliance requirements
- **Data Privacy**: GDPR-style privacy controls and data handling
- **Consent Management**: Patient consent tracking and management
- **Document Security**: Secure document storage and access controls

---

## Performance & Scalability

### Optimization Features
- **Database Optimization**: Indexed queries and optimized database design
- **Caching Strategy**: Multi-level caching for improved performance
- **Lazy Loading**: Efficient resource loading for better user experience
- **Bundle Optimization**: Optimized JavaScript bundles (4.11MB production build)

### Scalability Architecture
- **Horizontal Scaling**: Designed for multi-server deployment
- **Database Scaling**: PostgreSQL optimization for large datasets
- **CDN Ready**: Static asset optimization for content delivery networks
- **Load Balancer Friendly**: Stateless design for load balancing

---

## Deployment & Infrastructure

### Deployment Options
- **Replit Deployment**: One-click deployment to Replit cloud
- **Cloud Platform Support**: AWS, Google Cloud, Azure compatibility
- **Container Ready**: Docker containerization support
- **Environment Management**: Comprehensive environment variable management

### Monitoring & Maintenance
- **Health Checks**: Automated system health monitoring
- **Error Tracking**: Comprehensive error logging and alerting
- **Performance Monitoring**: Real-time performance metrics
- **Automated Backups**: Regular database and file backups

---

## API Documentation

### Authentication Endpoints
- `POST /api/auth/manual-login` - Local authentication
- `GET /api/auth/user` - Get current user information
- `POST /api/auth/logout` - User logout
- `GET /api/login` - Replit OIDC login
- `GET /api/callback` - OIDC callback handler

### Core Business Logic APIs

#### Referral Management
- `GET /api/referrals` - List all referrals
- `POST /api/referrals` - Create new referral
- `PUT /api/referrals/:id` - Update referral
- `GET /api/referrals/:id` - Get referral details
- `POST /api/referrals/:id/assign` - Assign referral to care worker

#### Care Plan Management
- `GET /api/care-plans` - List care plans
- `POST /api/care-plans` - Create care plan
- `PUT /api/care-plans/:id` - Update care plan
- `GET /api/care-plans/:id/goals` - Get care plan goals
- `POST /api/care-plans/:id/medications` - Add medication
- `GET /api/care-plans/:id/schedules` - Get treatment schedules

#### Visit Management
- `GET /api/visits` - List visits
- `POST /api/visits` - Create visit
- `PUT /api/visits/:id` - Update visit
- `POST /api/visits/:id/verify` - Verify visit completion
- `GET /api/visits/:id/documentation` - Get visit documentation

#### Financial Management
- `GET /api/invoices` - List invoices
- `POST /api/invoices` - Create invoice
- `PUT /api/invoices/:id` - Update invoice
- `GET /api/salary/calculate` - Calculate salary
- `POST /api/payments` - Process payment

#### Widget System APIs
- `GET /api/widgets/:userId` - Get user widget configuration
- `POST /api/widgets/:userId` - Save widget configuration
- `GET /api/widgets/stats` - Get statistics data
- `GET /api/widgets/activities` - Get activity feed
- `GET /api/widgets/tasks` - Get task list
- `GET /api/widgets/notifications` - Get notifications
- `GET /api/widgets/calendar` - Get calendar events
- `GET /api/widgets/chart/:type` - Get chart data

### User Management APIs
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `GET /api/districts` - List districts
- `POST /api/districts` - Create district

---

## Database Schema Overview

### Core Tables
- `users` - User accounts and authentication
- `sessions` - Session management
- `clients` - Client/patient information
- `referrals` - Referral records
- `care_plans` - Care plan definitions
- `visits` - Visit records and documentation
- `invoices` - Billing and invoicing
- `districts` - Geographic district management
- `widget_configurations` - User dashboard preferences

### Specialized Tables
- `care_plan_templates` - Reusable care plan templates
- `medications` - Medication management
- `treatment_schedules` - Treatment scheduling
- `visit_verifications` - Visit verification records
- `alerts` - System alerts and notifications
- `staff_certifications` - Staff qualification tracking
- `care_worker_allocations` - AI allocation records
- `job_postings` - HR hiring workflow
- `staff_performance` - Performance tracking

---

## Configuration & Environment

### Required Environment Variables
```bash
# Database
DATABASE_URL=postgresql://...
PGHOST=localhost
PGPORT=5432
PGDATABASE=healthcare_db
PGUSER=db_user
PGPASSWORD=db_password

# Authentication
SESSION_SECRET=your_session_secret
REPL_ID=your_repl_id
REPLIT_DOMAINS=your_domain.replit.app
ISSUER_URL=https://replit.com/oidc

# Optional Integrations
OPENAI_API_KEY=your_openai_key
STRIPE_SECRET_KEY=your_stripe_key
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
SENDGRID_API_KEY=your_sendgrid_key
```

### Default User Credentials
```
General Manager:
- Username: gm_admin
- Password: PIC_GM_2025!

Administrator (Thiruvananthapuram):
- Username: admin_tvm
- Password: PIC_Admin_TVM_2025!

Care Team Member:
- Username: care_tvm_01
- Password: PIC_Care_TVM_01_2025!
```

---

## Development Guidelines

### Code Organization
- **Modular Architecture**: Feature-based code organization
- **Type Safety**: Full TypeScript implementation
- **Component Reusability**: Shared component library
- **API Consistency**: Standardized API patterns
- **Error Handling**: Comprehensive error management

### Testing Strategy
- **Unit Testing**: Component and function testing
- **Integration Testing**: API endpoint testing
- **E2E Testing**: Complete workflow testing
- **Performance Testing**: Load and stress testing

### Deployment Process
1. **Development**: Local development with hot reload
2. **Staging**: Pre-production testing environment
3. **Production**: Optimized production deployment
4. **Monitoring**: Continuous monitoring and alerting

---

## Browser Support
- **Modern Browsers**: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+
- **Mobile Browsers**: iOS Safari 13+, Chrome Mobile 80+
- **Progressive Enhancement**: Graceful degradation for older browsers

---

## Performance Metrics
- **Load Time**: < 3 seconds initial load
- **Bundle Size**: 4.11MB production build
- **Database Queries**: Optimized with proper indexing
- **API Response Time**: < 500ms average response time
- **Mobile Performance**: 90+ Lighthouse score

---

## Support & Documentation
- **Technical Documentation**: Comprehensive API and component documentation
- **User Manuals**: Role-specific user guides
- **Training Materials**: Video tutorials and training resources
- **Support Channels**: Technical support and maintenance procedures

---

## Future Roadmap
- **AI Enhancement**: Advanced AI features for predictive analytics
- **Mobile App**: Native mobile applications for iOS and Android
- **Telemedicine**: Video consultation integration
- **IoT Integration**: Medical device connectivity
- **Analytics Dashboard**: Advanced reporting and analytics

---

## Contact Information
- **Platform**: Primacy In-Home Care Kerala
- **Email Domain**: @primacykeralahealthcare.in
- **Geographic Coverage**: All 14 Kerala Districts
- **Partnership**: Primacy Group Australia & MyCareTeam.online

---

*This document provides a comprehensive overview of the Primacy In-Home Care platform. For detailed technical specifications, API documentation, or implementation guidance, refer to the individual component documentation files.*

**Last Updated**: August 28, 2025
**Version**: 1.0
**Status**: Production Ready