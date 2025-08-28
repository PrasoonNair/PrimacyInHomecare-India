import { db } from "./db";
import { users, careWorkerAvailability, careWorkerAllocations, clients, shifts, visits, visitSchedulePreferences } from "../shared/schema";
import { eq, and, gte, lte, desc, count, sql } from "drizzle-orm";

export interface AllocationCriteria {
  skillMatchWeight: number;      // 30%
  proximityWeight: number;       // 25% 
  availabilityWeight: number;    // 20%
  workloadWeight: number;        // 15%
  preferenceWeight: number;      // 10%
}

export interface OptimizedAllocation {
  careWorkerId: string;
  careWorkerName: string;
  clientId: string;
  score: number;
  reasoning: string[];
  travelTime: number;
  skillMatch: number;
  availability: number;
  workloadBalance: number;
  clientPreference: number;
  estimatedCost: number;
}

export interface AllocationRequest {
  clientId: string;
  serviceType: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  requiredSkills: string[];
  preferredCaregivers?: string[];
  blacklistedCaregivers?: string[];
  scheduledDate: Date;
  startTime: string;
  endTime: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  specialRequirements?: string[];
}

export class IntelligentAllocationEngine {
  private defaultCriteria: AllocationCriteria = {
    skillMatchWeight: 0.30,
    proximityWeight: 0.25,
    availabilityWeight: 0.20,
    workloadWeight: 0.15,
    preferenceWeight: 0.10
  };

  constructor(private criteria: AllocationCriteria = this.defaultCriteria) {}

  async findOptimalAllocation(request: AllocationRequest): Promise<OptimizedAllocation[]> {
    try {
      // Get all active care workers
      const availableCareWorkers = await this.getAvailableCareWorkers(request);
      
      // Calculate scores for each care worker
      const scoredAllocations = await Promise.all(
        availableCareWorkers.map(worker => this.calculateAllocationScore(worker, request))
      );

      // Sort by score descending and return top candidates
      return scoredAllocations
        .sort((a, b) => b.score - a.score)
        .slice(0, 5); // Return top 5 candidates

    } catch (error) {
      console.error('Error in findOptimalAllocation:', error);
      throw new Error('Failed to find optimal allocation');
    }
  }

  private async getAvailableCareWorkers(request: AllocationRequest) {
    const dayOfWeek = request.scheduledDate.getDay();
    
    return await db
      .select({
        user: users,
        availability: careWorkerAvailability
      })
      .from(users)
      .leftJoin(careWorkerAvailability, eq(users.id, careWorkerAvailability.careWorkerId))
      .where(and(
        eq(users.role, 'care_team_member'),
        eq(users.status, 'active'),
        eq(careWorkerAvailability.isActive, true),
        eq(careWorkerAvailability.dayOfWeek, dayOfWeek),
        lte(careWorkerAvailability.startTime, request.startTime),
        gte(careWorkerAvailability.endTime, request.endTime)
      ));
  }

  private async calculateAllocationScore(
    workerData: any, 
    request: AllocationRequest
  ): Promise<OptimizedAllocation> {
    const worker = workerData.user;
    const availability = workerData.availability;

    // Calculate individual scores
    const skillMatch = await this.calculateSkillMatch(worker, request);
    const proximity = await this.calculateProximity(worker, request);
    const availabilityScore = this.calculateAvailabilityScore(availability, request);
    const workloadBalance = await this.calculateWorkloadBalance(worker.id, request);
    const clientPreference = await this.calculateClientPreference(worker.id, request);

    // Calculate weighted score
    const score = 
      (skillMatch * this.criteria.skillMatchWeight) +
      (proximity * this.criteria.proximityWeight) +
      (availabilityScore * this.criteria.availabilityWeight) +
      (workloadBalance * this.criteria.workloadWeight) +
      (clientPreference * this.criteria.preferenceWeight);

    // Generate reasoning
    const reasoning = this.generateReasoning(
      skillMatch, proximity, availabilityScore, workloadBalance, clientPreference
    );

    return {
      careWorkerId: worker.id,
      careWorkerName: `${worker.firstName} ${worker.lastName}`,
      clientId: request.clientId,
      score: Math.round(score * 100) / 100,
      reasoning,
      travelTime: await this.calculateTravelTime(worker, request),
      skillMatch,
      availability: availabilityScore,
      workloadBalance,
      clientPreference,
      estimatedCost: await this.calculateEstimatedCost(worker, request)
    };
  }

  private async calculateSkillMatch(worker: any, request: AllocationRequest): Promise<number> {
    // Parse worker skills from userInfo or skills field
    const workerSkills = worker.skills || [];
    const requiredSkills = request.requiredSkills || [];

    if (requiredSkills.length === 0) return 1.0;

    const matchedSkills = requiredSkills.filter(skill => 
      workerSkills.some((ws: string) => ws.toLowerCase().includes(skill.toLowerCase()))
    );

    // Base skill match
    let skillScore = matchedSkills.length / requiredSkills.length;

    // Bonus for specialized skills
    const specializedSkills = ['dementia', 'palliative', 'rehabilitation', 'mental_health'];
    const hasSpecialized = requiredSkills.some(skill => 
      specializedSkills.includes(skill.toLowerCase())
    );
    
    if (hasSpecialized && matchedSkills.length > 0) {
      skillScore += 0.2; // 20% bonus for specialized care
    }

    return Math.min(skillScore, 1.0);
  }

  private async calculateProximity(worker: any, request: AllocationRequest): Promise<number> {
    // For demonstration - in production, use actual geocoding
    const distance = await this.calculateDistance(
      worker.location || { latitude: 19.0760, longitude: 72.8777 }, // Default Mumbai
      request.location
    );

    // Score inversely related to distance (closer = higher score)
    if (distance <= 5) return 1.0;        // Within 5km = perfect
    if (distance <= 10) return 0.8;       // 5-10km = good
    if (distance <= 20) return 0.6;       // 10-20km = acceptable
    if (distance <= 30) return 0.4;       // 20-30km = poor
    return 0.2;                           // >30km = very poor
  }

  private calculateAvailabilityScore(availability: any, request: AllocationRequest): number {
    if (!availability) return 0;

    const requestStart = new Date(`2000-01-01T${request.startTime}`);
    const requestEnd = new Date(`2000-01-01T${request.endTime}`);
    const availableStart = new Date(`2000-01-01T${availability.startTime}`);
    const availableEnd = new Date(`2000-01-01T${availability.endTime}`);

    // Check if request fits within availability window
    if (requestStart >= availableStart && requestEnd <= availableEnd) {
      // Calculate buffer time for scoring
      const startBuffer = (requestStart.getTime() - availableStart.getTime()) / (1000 * 60);
      const endBuffer = (availableEnd.getTime() - requestEnd.getTime()) / (1000 * 60);
      
      // Higher score for more buffer time (flexibility)
      const totalBuffer = startBuffer + endBuffer;
      if (totalBuffer >= 120) return 1.0;  // 2+ hours buffer
      if (totalBuffer >= 60) return 0.8;   // 1-2 hours buffer
      if (totalBuffer >= 30) return 0.6;   // 30min-1hr buffer
      return 0.4;                          // Minimal buffer
    }

    return 0; // No availability overlap
  }

  private async calculateWorkloadBalance(workerId: string, request: AllocationRequest): Promise<number> {
    try {
      // Get current week's shifts
      const weekStart = this.getWeekStart(request.scheduledDate);
      const weekEnd = this.getWeekEnd(request.scheduledDate);

      const [shiftCount] = await db
        .select({ count: count() })
        .from(shifts)
        .where(and(
          eq(shifts.caregiverId, workerId),
          gte(shifts.shiftDate, weekStart),
          lte(shifts.shiftDate, weekEnd)
        ));

      const currentShifts = shiftCount.count;
      
      // Optimal workload is 25-35 hours per week (5-7 shifts)
      if (currentShifts <= 5) return 1.0;      // Under-utilized
      if (currentShifts <= 7) return 0.8;      // Optimal
      if (currentShifts <= 9) return 0.6;      // Busy
      if (currentShifts <= 12) return 0.4;     // Overloaded
      return 0.2;                              // Severely overloaded

    } catch (error) {
      console.error('Error calculating workload balance:', error);
      return 0.5; // Default neutral score
    }
  }

  private async calculateClientPreference(workerId: string, request: AllocationRequest): Promise<number> {
    try {
      // Check request-level preferences first
      if (request.preferredCaregivers?.includes(workerId)) return 1.0;
      if (request.blacklistedCaregivers?.includes(workerId)) return 0.0;

      // Check client preferences from database
      const [preferences] = await db
        .select()
        .from(visitSchedulePreferences)
        .where(eq(visitSchedulePreferences.clientId, request.clientId));

      if (!preferences) return 0.5; // Neutral if no client data

      const caregiverPrefs = preferences.caregiverPreferences as any || {};
      
      if (caregiverPrefs.preferred?.includes(workerId)) return 0.9;
      if (caregiverPrefs.blacklisted?.includes(workerId)) return 0.1;

      return 0.5; // Neutral preference
    } catch (error) {
      console.error('Error calculating client preference:', error);
      return 0.5;
    }
  }

  private async calculateDistance(location1: any, location2: any): Promise<number> {
    // Haversine formula for calculating distance between two points
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(location2.latitude - location1.latitude);
    const dLon = this.deg2rad(location2.longitude - location1.longitude);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(location1.latitude)) * Math.cos(this.deg2rad(location2.latitude)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  private async calculateTravelTime(worker: any, request: AllocationRequest): Promise<number> {
    const distance = await this.calculateDistance(
      worker.location || { latitude: 19.0760, longitude: 72.8777 },
      request.location
    );
    
    // Estimate travel time based on distance and Indian traffic conditions
    if (distance <= 5) return 15;      // 15 minutes for short distances
    if (distance <= 10) return 30;     // 30 minutes for medium distances
    if (distance <= 20) return 60;     // 1 hour for longer distances
    return Math.min(120, distance * 4); // Max 2 hours
  }

  private async calculateEstimatedCost(worker: any, request: AllocationRequest): Promise<number> {
    const baseCost = 500; // Base cost per hour in INR
    const travelCost = (await this.calculateTravelTime(worker, request)) * 2; // Travel compensation
    const duration = this.calculateDurationHours(request.startTime, request.endTime);
    
    let multiplier = 1.0;
    
    // Priority multiplier
    switch (request.priority) {
      case 'urgent': multiplier = 1.5; break;
      case 'high': multiplier = 1.3; break;
      case 'medium': multiplier = 1.1; break;
      default: multiplier = 1.0;
    }

    // Specialized care multiplier
    const specializedSkills = ['dementia', 'palliative', 'rehabilitation'];
    if (request.requiredSkills?.some(skill => specializedSkills.includes(skill))) {
      multiplier += 0.2;
    }

    return Math.round((baseCost * duration * multiplier) + travelCost);
  }

  private calculateDurationHours(startTime: string, endTime: string): number {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  }

  private generateReasoning(
    skillMatch: number, 
    proximity: number, 
    availability: number, 
    workload: number, 
    preference: number
  ): string[] {
    const reasoning: string[] = [];

    if (skillMatch >= 0.8) reasoning.push("Excellent skill match for required services");
    else if (skillMatch >= 0.6) reasoning.push("Good skill match with minor gaps");
    else if (skillMatch >= 0.4) reasoning.push("Adequate skills with some training needed");
    else reasoning.push("Limited skill match - may require supervision");

    if (proximity >= 0.8) reasoning.push("Very close to client location");
    else if (proximity >= 0.6) reasoning.push("Reasonable travel distance");
    else if (proximity >= 0.4) reasoning.push("Moderate travel required");
    else reasoning.push("Significant travel time and cost");

    if (availability >= 0.8) reasoning.push("Excellent availability with flexible timing");
    else if (availability >= 0.6) reasoning.push("Good availability match");
    else if (availability >= 0.4) reasoning.push("Tight schedule fit");
    else reasoning.push("Schedule conflicts may arise");

    if (workload >= 0.8) reasoning.push("Well-balanced current workload");
    else if (workload >= 0.6) reasoning.push("Optimal utilization level");
    else if (workload >= 0.4) reasoning.push("High current workload");
    else reasoning.push("Overloaded schedule - may affect quality");

    if (preference >= 0.8) reasoning.push("Preferred by client or family");
    else if (preference <= 0.2) reasoning.push("Not preferred by client");

    return reasoning;
  }

  private getWeekStart(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  }

  private getWeekEnd(date: Date): Date {
    const weekStart = this.getWeekStart(date);
    return new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000);
  }
}

// Conflict detection and resolution
export class ConflictDetectionEngine {
  async detectScheduleConflicts(careWorkerId: string, scheduledDate: Date, startTime: string, endTime: string) {
    try {
      const conflicts = await db
        .select()
        .from(shifts)
        .where(and(
          eq(shifts.caregiverId, careWorkerId),
          eq(shifts.shiftDate, scheduledDate),
          sql`(
            (${shifts.startTime} <= ${startTime} AND ${shifts.endTime} > ${startTime}) OR
            (${shifts.startTime} < ${endTime} AND ${shifts.endTime} >= ${endTime}) OR
            (${shifts.startTime} >= ${startTime} AND ${shifts.endTime} <= ${endTime})
          )`
        ));

      return conflicts;
    } catch (error) {
      console.error('Error detecting conflicts:', error);
      return [];
    }
  }

  async suggestResolution(conflict: any, request: AllocationRequest) {
    const resolutions = [];

    // Try to find alternative time slots
    const alternativeTimes = await this.findAlternativeTimeSlots(
      request.clientId, 
      request.scheduledDate
    );
    
    if (alternativeTimes.length > 0) {
      resolutions.push({
        type: 'reschedule',
        description: 'Reschedule to alternative time slot',
        alternatives: alternativeTimes
      });
    }

    // Try to find alternative care workers
    const engine = new IntelligentAllocationEngine();
    const alternatives = await engine.findOptimalAllocation(request);
    
    if (alternatives.length > 1) {
      resolutions.push({
        type: 'reassign',
        description: 'Assign to alternative care worker',
        alternatives: alternatives.slice(1) // Exclude the conflicted worker
      });
    }

    return resolutions;
  }

  private async findAlternativeTimeSlots(clientId: string, date: Date) {
    // Implementation for finding alternative time slots
    // This would check client preferences and availability
    return [
      { startTime: '09:00', endTime: '12:00' },
      { startTime: '14:00', endTime: '17:00' }
    ];
  }
}

export default IntelligentAllocationEngine;