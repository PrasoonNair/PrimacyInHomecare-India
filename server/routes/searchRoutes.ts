import { Router } from 'express';
import { db } from '../db';
import { users, clients, referrals, shifts, invoices, carePlans, alerts } from '@shared/schema';
import { like, or, and, eq, desc, sql } from 'drizzle-orm';
import { isAuthenticated } from '../replitAuth';

const router = Router();

// Comprehensive search endpoint
router.get('/api/search', isAuthenticated, async (req: any, res) => {
  try {
    const { query, category, filters } = req.query;
    const userId = req.user?.id;
    const userRole = req.user?.role;
    
    if (!query || query.length < 2) {
      return res.json([]);
    }

    const searchTerm = `%${query.toLowerCase()}%`;
    const results = [];

    // Search Clients
    if (category === 'all' || category === 'client') {
      const clientResults = await db
        .select({
          id: clients.id,
          firstName: clients.firstName,
          lastName: clients.lastName,
          status: clients.status,
          district: clients.district,
          phoneNumber: clients.phoneNumber
        })
        .from(clients)
        .where(
          or(
            like(sql`LOWER(${clients.firstName})`, searchTerm),
            like(sql`LOWER(${clients.lastName})`, searchTerm),
            like(sql`LOWER(${clients.phoneNumber})`, searchTerm)
          )
        )
        .limit(10);

      clientResults.forEach(client => {
        results.push({
          id: `client-${client.id}`,
          title: `${client.firstName} ${client.lastName}`,
          subtitle: `Client • ${client.district || 'Unknown'} • ${client.status}`,
          type: 'client',
          url: `/clients/${client.id}`,
          metadata: {
            status: client.status,
            phone: client.phoneNumber
          }
        });
      });
    }

    // Search Referrals
    if (category === 'all' || category === 'referral') {
      const referralResults = await db
        .select({
          id: referrals.id,
          clientName: referrals.clientName,
          referralSource: referrals.referralSource,
          status: referrals.status,
          priority: referrals.priority
        })
        .from(referrals)
        .where(
          or(
            like(sql`LOWER(${referrals.clientName})`, searchTerm),
            like(sql`LOWER(${referrals.referralSource})`, searchTerm)
          )
        )
        .limit(10);

      referralResults.forEach(referral => {
        results.push({
          id: `referral-${referral.id}`,
          title: `Referral - ${referral.clientName}`,
          subtitle: `${referral.referralSource} • ${referral.status} • ${referral.priority} priority`,
          type: 'referral',
          url: `/referrals/${referral.id}`,
          metadata: {
            status: referral.status,
            priority: referral.priority
          }
        });
      });
    }

    // Search Invoices
    if (category === 'all' || category === 'invoice') {
      const invoiceResults = await db
        .select({
          id: invoices.id,
          invoiceNumber: invoices.invoiceNumber,
          amount: invoices.amount,
          status: invoices.status,
          dueDate: invoices.dueDate
        })
        .from(invoices)
        .where(
          like(sql`LOWER(${invoices.invoiceNumber})`, searchTerm)
        )
        .limit(10);

      invoiceResults.forEach(invoice => {
        results.push({
          id: `invoice-${invoice.id}`,
          title: invoice.invoiceNumber,
          subtitle: `₹${invoice.amount.toLocaleString()} • ${invoice.status}`,
          type: 'invoice',
          url: `/billing/invoices/${invoice.id}`,
          metadata: {
            amount: invoice.amount,
            status: invoice.status,
            dueDate: invoice.dueDate
          }
        });
      });
    }

    // Search Shifts
    if (category === 'all' || category === 'shift') {
      const shiftResults = await db
        .select({
          id: shifts.id,
          date: shifts.date,
          startTime: shifts.startTime,
          endTime: shifts.endTime,
          status: shifts.status,
          clientId: shifts.clientId
        })
        .from(shifts)
        .where(
          or(
            like(sql`CAST(${shifts.date} AS TEXT)`, searchTerm),
            like(sql`LOWER(${shifts.status})`, searchTerm)
          )
        )
        .limit(10);

      shiftResults.forEach(shift => {
        results.push({
          id: `shift-${shift.id}`,
          title: `Shift - ${new Date(shift.date).toLocaleDateString()}`,
          subtitle: `${shift.startTime} - ${shift.endTime} • ${shift.status}`,
          type: 'shift',
          url: `/shifts/${shift.id}`,
          metadata: {
            status: shift.status,
            time: shift.startTime
          }
        });
      });
    }

    // Search Care Plans
    if (category === 'all' || category === 'care-plan') {
      const carePlanResults = await db
        .select({
          id: carePlans.id,
          planType: carePlans.planType,
          status: carePlans.status,
          clientId: carePlans.clientId
        })
        .from(carePlans)
        .where(
          or(
            like(sql`LOWER(${carePlans.planType})`, searchTerm),
            like(sql`LOWER(${carePlans.status})`, searchTerm)
          )
        )
        .limit(10);

      carePlanResults.forEach(plan => {
        results.push({
          id: `care-plan-${plan.id}`,
          title: plan.planType,
          subtitle: `Care Plan • ${plan.status}`,
          type: 'care-plan',
          url: `/care-plans/${plan.id}`,
          metadata: {
            status: plan.status
          }
        });
      });
    }

    // Search Staff
    if (category === 'all' || category === 'staff') {
      const staffResults = await db
        .select({
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          role: users.role,
          district: users.district
        })
        .from(users)
        .where(
          and(
            or(
              eq(users.role, 'care_team_member'),
              eq(users.role, 'administrator'),
              eq(users.role, 'implementor')
            ),
            or(
              like(sql`LOWER(${users.firstName})`, searchTerm),
              like(sql`LOWER(${users.lastName})`, searchTerm)
            )
          )
        )
        .limit(10);

      staffResults.forEach(staff => {
        results.push({
          id: `staff-${staff.id}`,
          title: `${staff.firstName} ${staff.lastName}`,
          subtitle: `${staff.role.replace('_', ' ')} • ${staff.district || 'All Districts'}`,
          type: 'staff',
          url: `/staff/${staff.id}`,
          metadata: {
            role: staff.role,
            district: staff.district
          }
        });
      });
    }

    // Search Alerts
    if (category === 'all' || category === 'alert') {
      const alertResults = await db
        .select({
          id: alerts.id,
          type: alerts.type,
          severity: alerts.severity,
          message: alerts.message,
          status: alerts.status
        })
        .from(alerts)
        .where(
          or(
            like(sql`LOWER(${alerts.type})`, searchTerm),
            like(sql`LOWER(${alerts.message})`, searchTerm)
          )
        )
        .limit(10);

      alertResults.forEach(alert => {
        results.push({
          id: `alert-${alert.id}`,
          title: alert.message,
          subtitle: `${alert.type} • ${alert.severity} • ${alert.status}`,
          type: 'alert',
          url: `/alerts/${alert.id}`,
          metadata: {
            severity: alert.severity,
            status: alert.status
          }
        });
      });
    }

    // Sort results by relevance (basic scoring)
    results.sort((a, b) => {
      // Prioritize exact matches
      const aExact = a.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
      const bExact = b.title.toLowerCase().includes(query.toLowerCase()) ? 1 : 0;
      return bExact - aExact;
    });

    res.json(results);
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});

// Get trending searches
router.get('/api/search/trending', async (req, res) => {
  try {
    // In a real app, this would be based on analytics
    const trending = [
      'Active Shifts Today',
      'Pending Invoices',
      'New Referrals',
      'Care Plan Reviews',
      'Staff Schedule',
      'Critical Alerts',
      'Client Assessments',
      'Performance Reports'
    ];
    
    res.json(trending);
  } catch (error) {
    console.error('Trending search error:', error);
    res.status(500).json({ error: 'Failed to get trending searches' });
  }
});

export default router;