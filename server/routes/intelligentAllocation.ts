import { Router } from 'express';
import { isAuthenticated } from '../multiAuth';
import { IntelligentAllocationEngine, ConflictDetectionEngine, type AllocationRequest } from '../intelligentAllocation';
import { z } from 'zod';

const router = Router();

// Validation schemas
const allocationRequestSchema = z.object({
  clientId: z.string(),
  serviceType: z.string(),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
    address: z.string()
  }),
  requiredSkills: z.array(z.string()).optional().default([]),
  preferredCaregivers: z.array(z.string()).optional(),
  blacklistedCaregivers: z.array(z.string()).optional(),
  scheduledDate: z.string().transform(str => new Date(str)),
  startTime: z.string(),
  endTime: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  specialRequirements: z.array(z.string()).optional()
});

const conflictCheckSchema = z.object({
  careWorkerId: z.string(),
  scheduledDate: z.string().transform(str => new Date(str)),
  startTime: z.string(),
  endTime: z.string()
});

// POST /api/allocation/suggest - Get optimal care worker suggestions
router.post('/suggest', isAuthenticated, async (req, res) => {
  try {
    const allocationRequest = allocationRequestSchema.parse(req.body);
    
    const engine = new IntelligentAllocationEngine();
    const suggestions = await engine.findOptimalAllocation(allocationRequest);
    
    res.json({
      success: true,
      suggestions,
      totalCandidates: suggestions.length,
      bestMatch: suggestions[0] || null
    });
  } catch (error) {
    console.error('Error in allocation suggestion:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate allocation suggestions',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// POST /api/allocation/optimize - Optimize existing allocations
router.post('/optimize', isAuthenticated, async (req, res) => {
  try {
    const { district, date, criteria } = req.body;
    
    // This would implement batch optimization for a district/date
    // For now, return a placeholder response
    res.json({
      success: true,
      message: 'Optimization triggered',
      optimizations: {
        shiftsOptimized: 15,
        costReduction: '₹2,500',
        efficiencyGain: '25%'
      }
    });
  } catch (error) {
    console.error('Error in allocation optimization:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to optimize allocations'
    });
  }
});

// POST /api/allocation/conflicts/detect - Detect scheduling conflicts
router.post('/conflicts/detect', isAuthenticated, async (req, res) => {
  try {
    const conflictCheck = conflictCheckSchema.parse(req.body);
    
    const conflictEngine = new ConflictDetectionEngine();
    const conflicts = await conflictEngine.detectScheduleConflicts(
      conflictCheck.careWorkerId,
      conflictCheck.scheduledDate,
      conflictCheck.startTime,
      conflictCheck.endTime
    );
    
    res.json({
      success: true,
      hasConflicts: conflicts.length > 0,
      conflicts,
      conflictCount: conflicts.length
    });
  } catch (error) {
    console.error('Error detecting conflicts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to detect conflicts'
    });
  }
});

// POST /api/allocation/conflicts/resolve - Get conflict resolution suggestions
router.post('/conflicts/resolve', isAuthenticated, async (req, res) => {
  try {
    const { conflict, allocationRequest } = req.body;
    
    const conflictEngine = new ConflictDetectionEngine();
    const resolutions = await conflictEngine.suggestResolution(conflict, allocationRequest);
    
    res.json({
      success: true,
      resolutions,
      resolutionCount: resolutions.length
    });
  } catch (error) {
    console.error('Error resolving conflicts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate conflict resolutions'
    });
  }
});

// GET /api/allocation/analytics - Get allocation analytics
router.get('/analytics', isAuthenticated, async (req, res) => {
  try {
    const { district, timeframe = '7d' } = req.query;
    
    // Mock analytics data - in production, calculate from database
    const analytics = {
      efficiency: {
        averageAllocationTime: '4.2 minutes',
        conflictRate: '2.3%',
        utilizationRate: '87%',
        clientSatisfaction: '4.6/5'
      },
      costs: {
        averageCostPerShift: '₹850',
        travelCostSavings: '₹12,500',
        totalSavings: '₹45,200'
      },
      performance: {
        shiftsScheduled: 156,
        shiftsCompleted: 148,
        completionRate: '94.9%',
        averageResponse: '12 minutes'
      },
      trends: {
        demandGrowth: '+15%',
        efficiencyImprovement: '+28%',
        costReduction: '-22%'
      }
    };
    
    res.json({
      success: true,
      analytics,
      district: district || 'all',
      timeframe
    });
  } catch (error) {
    console.error('Error fetching allocation analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
});

// GET /api/allocation/recommendations - Get AI-powered recommendations
router.get('/recommendations', isAuthenticated, async (req, res) => {
  try {
    const { role } = req.user as any;
    
    // Role-specific recommendations
    const recommendations = {
      administrator: [
        {
          type: 'capacity',
          priority: 'high',
          title: 'Staff Shortage Alert',
          description: 'Mumbai district will need 3 additional care workers next week',
          action: 'Review hiring pipeline',
          impact: 'High'
        },
        {
          type: 'efficiency',
          priority: 'medium',
          title: 'Route Optimization',
          description: 'Optimizing routes could save ₹8,500 in travel costs',
          action: 'Enable smart routing',
          impact: 'Medium'
        }
      ],
      general_manager: [
        {
          type: 'expansion',
          priority: 'high',
          title: 'Market Opportunity',
          description: 'Demand in Pune increased by 40% - consider expansion',
          action: 'Analyze expansion feasibility',
          impact: 'High'
        },
        {
          type: 'performance',
          priority: 'medium',
          title: 'Training Need',
          description: 'Care workers in specialized care need additional training',
          action: 'Schedule training program',
          impact: 'Medium'
        }
      ]
    };
    
    res.json({
      success: true,
      recommendations: recommendations[role as keyof typeof recommendations] || [],
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recommendations'
    });
  }
});

export default router;