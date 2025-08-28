# System Requirements - Primacy In-Home Care Platform

## Overview
This document outlines the complete system requirements for running the Primacy In-Home Care healthcare management platform. Last updated: August 28, 2025.

## Technical Stack

### Core Technologies
- **Runtime**: Node.js 20.x LTS (minimum v18.x)
- **Package Manager**: npm 10.x
- **Framework**: React 18.3.x with TypeScript 5.x
- **Build Tool**: Vite 5.x
- **Backend**: Express.js 4.x
- **Database**: PostgreSQL 15+ (Neon Serverless)
- **ORM**: Drizzle ORM 0.36.x

## Minimum System Requirements

### Development Environment
- **Operating System**: Windows 10/11, macOS 12+, Ubuntu 20.04+
- **RAM**: 8 GB minimum (16 GB recommended)
- **Storage**: 5 GB free space
- **CPU**: Dual-core 2.0 GHz minimum
- **Network**: Stable internet connection (for database and API access)

### Production Environment
- **Server RAM**: 4 GB minimum (8 GB recommended)
- **CPU**: 2 vCPUs minimum (4 vCPUs recommended)
- **Storage**: 20 GB SSD
- **Database**: PostgreSQL 15+ (managed service recommended)
- **SSL Certificate**: Required for production deployment
- **Domain**: Custom domain with SSL support

## Browser Requirements

### Supported Browsers (Latest Versions)
- Google Chrome 120+
- Mozilla Firefox 120+
- Microsoft Edge 120+
- Safari 16+ (macOS/iOS)
- Mobile browsers: Chrome Mobile, Safari Mobile

### Browser Features Required
- JavaScript ES2020+ support
- WebSocket support
- Local Storage support
- Service Worker support (for PWA features)
- Geolocation API (for mobile features)

## Required Dependencies

### Frontend Dependencies
```json
{
  "react": "^18.3.1",
  "react-dom": "^18.3.1",
  "typescript": "^5.6.2",
  "@tanstack/react-query": "^5.59.0",
  "wouter": "^3.3.5",
  "tailwindcss": "^3.4.14",
  "vite": "^5.4.10",
  "@radix-ui/*": "Latest stable versions",
  "lucide-react": "^0.454.0",
  "date-fns": "^4.1.0",
  "recharts": "^2.13.0",
  "framer-motion": "^11.11.10"
}
```

### Backend Dependencies
```json
{
  "express": "^4.21.1",
  "drizzle-orm": "^0.36.0",
  "@neondatabase/serverless": "^0.10.1",
  "passport": "^0.7.0",
  "express-session": "^1.18.1",
  "connect-pg-simple": "^10.0.0",
  "bcryptjs": "^2.4.3",
  "helmet": "^8.0.0",
  "express-rate-limit": "^7.4.1",
  "ws": "^8.18.0"
}
```

## Environment Variables

### Required Variables
```bash
# Database
DATABASE_URL=              # PostgreSQL connection string
PGHOST=                    # Database host
PGUSER=                    # Database user
PGPASSWORD=                # Database password
PGDATABASE=                # Database name
PGPORT=                    # Database port (default: 5432)

# Authentication
SESSION_SECRET=            # Session encryption key (min 32 chars)
REPLIT_DOMAINS=           # Authorized domains for OAuth
REPL_ID=                  # Application identifier
ISSUER_URL=               # OAuth issuer URL

# Application
NODE_ENV=                 # Environment (development/production)
PORT=                     # Server port (default: 5000)
```

### Optional Variables
```bash
# Email Service (SendGrid)
SENDGRID_API_KEY=         # SendGrid API key for email

# Payment Processing (Stripe)
VITE_STRIPE_PUBLIC_KEY=   # Stripe publishable key
STRIPE_SECRET_KEY=        # Stripe secret key

# AI Features (OpenAI)
OPENAI_API_KEY=           # OpenAI API key for AI insights

# Object Storage
PUBLIC_OBJECT_SEARCH_PATHS=  # Storage paths for public assets
PRIVATE_OBJECT_DIR=           # Directory for private objects

# Monitoring
SENTRY_DSN=               # Error tracking
ANALYTICS_ID=             # Google Analytics ID
```

## Database Requirements

### PostgreSQL Setup
- Version: 15.0 or higher
- Extensions required:
  - uuid-ossp
  - pgcrypto
- Minimum connections: 20
- Maximum connections: 100
- Storage: 1 GB minimum (scales with data)

### Database Schema
- Automatic migrations via Drizzle Kit
- Session storage table required
- User authentication tables
- Full-text search capability recommended

## Network Requirements

### Ports
- HTTP: 5000 (development)
- HTTPS: 443 (production)
- WebSocket: Same as HTTP/HTTPS
- PostgreSQL: 5432 (default)

### Security
- HTTPS required for production
- CORS configuration for API access
- Rate limiting enabled (100 requests/15 minutes)
- Helmet.js security headers
- Session-based authentication

## Performance Requirements

### Response Times
- API responses: < 200ms average
- Page load: < 3 seconds
- Database queries: < 100ms average
- WebSocket latency: < 50ms

### Scalability
- Supports 500+ concurrent users
- Horizontal scaling ready
- CDN compatible for static assets
- Database connection pooling

## Mobile Requirements

### Progressive Web App (PWA)
- Service Worker enabled
- Offline capability
- Push notifications support
- App manifest configured
- Responsive design (320px - 2560px)

### Mobile-Specific Features
- Touch-optimized UI
- GPS/Location services
- Camera access for document upload
- Voice-to-text support
- Offline data sync

## Compliance & Security

### Healthcare Compliance
- HIPAA-compliant infrastructure capable
- Audit logging enabled
- Data encryption at rest and in transit
- Role-based access control (RBAC)
- Session timeout (30 minutes default)

### Security Features
- Password hashing (bcrypt)
- SQL injection prevention
- XSS protection
- CSRF protection
- Input validation
- File upload restrictions

## Monitoring & Logging

### Required Services
- Application logs (Express/Node.js)
- Database query logs
- Error tracking (console/file)
- Performance monitoring
- Health check endpoints

### Recommended Services
- Sentry for error tracking
- Google Analytics for usage metrics
- Uptime monitoring service
- Database backup automation

## Deployment Requirements

### Supported Platforms
- **Replit**: Native support with automatic configuration
- **Vercel**: Frontend deployment ready
- **Railway**: Full-stack deployment support
- **AWS/GCP/Azure**: Container or VM deployment
- **Docker**: Containerization ready

### CI/CD Requirements
- Node.js build environment
- PostgreSQL for testing
- Environment variable management
- Automated testing capability
- Build optimization (production mode)

## Development Tools

### Required
- Node.js 20.x LTS
- npm or yarn
- Git
- Code editor (VS Code recommended)
- PostgreSQL client (pgAdmin, DBeaver, etc.)

### Recommended
- ESLint for code quality
- Prettier for formatting
- Chrome DevTools
- React Developer Tools
- Redux DevTools (for state debugging)

## Testing Requirements

### Unit Testing
- Jest or Vitest
- React Testing Library
- Coverage > 70% recommended

### Integration Testing
- API endpoint testing
- Database transaction testing
- Authentication flow testing

### E2E Testing
- Playwright or Cypress
- Critical user journey coverage
- Cross-browser testing

## Backup & Recovery

### Database
- Daily automated backups
- Point-in-time recovery capability
- Backup retention: 30 days minimum
- Geographic redundancy recommended

### Application
- Version control (Git)
- Code repository backups
- Configuration backups
- Documentation versioning

## Support & Maintenance

### Regular Updates
- Security patches: Monthly
- Dependency updates: Quarterly
- Feature releases: As needed
- Database maintenance: Weekly

### Monitoring Checklist
- [ ] Application uptime > 99.9%
- [ ] Database response time < 100ms
- [ ] API availability monitoring
- [ ] Error rate < 1%
- [ ] SSL certificate expiry monitoring

## Getting Started

### Installation Steps
1. Clone the repository
2. Install Node.js 20.x LTS
3. Run `npm install`
4. Configure environment variables
5. Set up PostgreSQL database
6. Run `npm run db:push` for database setup
7. Run `npm run dev` to start development server

### Verification Commands
```bash
# Check Node version
node --version  # Should be >= 18.x

# Check npm version
npm --version   # Should be >= 10.x

# Check database connection
npm run db:check

# Run system diagnostics
npm run system:check

# Start development server
npm run dev
```

## Troubleshooting

### Common Issues
1. **Database Connection Failed**: Check DATABASE_URL and network access
2. **Port Already in Use**: Change PORT in .env or kill existing process
3. **Memory Issues**: Increase Node.js heap size with --max-old-space-size
4. **Build Failures**: Clear node_modules and package-lock.json, then reinstall
5. **Session Issues**: Verify SESSION_SECRET is set and persistent

### Support Resources
- Documentation: /docs
- Issue Tracker: GitHub Issues
- Community Support: Discord/Slack
- Email Support: support@primacykeralahealthcare.in

## License & Compliance

- Platform License: Proprietary
- Third-party licenses: See package.json
- Data compliance: HIPAA, GDPR capable
- Regional compliance: Kerala healthcare regulations

---

**Last Updated**: August 28, 2025
**Version**: 2.0.0
**Status**: Production Ready