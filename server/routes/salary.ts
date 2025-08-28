import { Router } from "express";
import { db } from "../db";
import { salaryRecommendations, timesheets, payrollSummaries, billingRates, users } from "@shared/schema";
import { eq, and, between, gte, lte, desc } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// Configuration based on document
const WAGE_CONFIG = {
  maxAnnualSalary: 24000,
  defaultWeeklyHours: 48,
  weeksPerYear: 52,
};

const BILLING_CONFIG = {
  baseRate: 300,
  packages: {
    "2-6": 300,
    "8": 250,
    "12": 180,
    "24": 80,
  },
  interpolateBetween6And24: true,
};

// Calculate hourly wage from annual salary
function calculateHourlyWage(annualSalary: number, weeklyHours: number = 48): number {
  const cappedSalary = Math.min(annualSalary, WAGE_CONFIG.maxAnnualSalary);
  const totalAnnualHours = weeklyHours * WAGE_CONFIG.weeksPerYear;
  return Number((cappedSalary / totalAnnualHours).toFixed(2));
}

// Calculate billing rate based on package hours
function calculateBillingRate(hours: number): { hourlyRate: number; totalCost: number } {
  let hourlyRate: number;
  
  if (hours >= 2 && hours <= 6) {
    hourlyRate = BILLING_CONFIG.packages["2-6"];
  } else if (hours === 8) {
    hourlyRate = BILLING_CONFIG.packages["8"];
  } else if (hours === 12) {
    hourlyRate = BILLING_CONFIG.packages["12"];
  } else if (hours === 24) {
    hourlyRate = BILLING_CONFIG.packages["24"];
  } else if (hours > 6 && hours < 24 && BILLING_CONFIG.interpolateBetween6And24) {
    // Interpolation formula: rate(h) = 300 - {(300 - 80) / (24 - 6)} * (h - 6)
    const slope = (BILLING_CONFIG.baseRate - BILLING_CONFIG.packages["24"]) / (24 - 6);
    hourlyRate = BILLING_CONFIG.baseRate - slope * (hours - 6);
  } else {
    hourlyRate = BILLING_CONFIG.baseRate;
  }
  
  const totalCost = Number((hours * hourlyRate).toFixed(2));
  return { hourlyRate: Number(hourlyRate.toFixed(2)), totalCost };
}

// Calculate margin (revenue - wage cost)
function calculateMargin(revenue: number, wageCost: number): number {
  return Number((revenue - wageCost).toFixed(2));
}

// Validation schemas
const wageComputeSchema = z.object({
  annualSalary: z.number().positive().max(1000000),
  weeklyHours: z.number().min(1).max(168).default(48),
});

const pricingQuoteSchema = z.object({
  hours: z.number().min(2).max(24),
});

const salaryRecommendationSchema = z.object({
  userId: z.string(),
  role: z.string(),
  experienceYears: z.number().optional(),
  currentSalary: z.number().optional(),
  performanceScore: z.number().min(0).max(10).optional(),
});

// API Routes

// Get pricing quote for package
router.post("/pricing/quote", async (req, res) => {
  try {
    const { hours } = pricingQuoteSchema.parse(req.body);
    const result = calculateBillingRate(hours);
    
    res.json({
      hours,
      hourlyRate: result.hourlyRate,
      totalCost: result.totalCost,
      currency: "INR",
      packageType: hours <= 6 ? "2-6hrs" : hours === 8 ? "8hrs" : hours === 12 ? "12hrs" : hours === 24 ? "24hrs" : "custom",
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Compute wage for staff
router.post("/wage/compute", async (req, res) => {
  try {
    const { annualSalary, weeklyHours } = wageComputeSchema.parse(req.body);
    const hourlyWage = calculateHourlyWage(annualSalary, weeklyHours);
    
    res.json({
      annualSalary,
      annualSalaryCapped: Math.min(annualSalary, WAGE_CONFIG.maxAnnualSalary),
      weeklyHours,
      totalAnnualHours: weeklyHours * WAGE_CONFIG.weeksPerYear,
      hourlyWage,
      currency: "INR",
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Generate salary recommendation
router.post("/salary/recommend", async (req, res) => {
  try {
    const data = salaryRecommendationSchema.parse(req.body);
    
    // Base salary calculation
    let recommendedSalary = 18000; // Base for care workers
    
    // Adjust based on role
    if (data.role === "nurse") {
      recommendedSalary = 50000;
    } else if (data.role === "supervisor") {
      recommendedSalary = 35000;
    }
    
    // Adjust based on experience
    if (data.experienceYears) {
      recommendedSalary += data.experienceYears * 1000; // ₹1000 per year of experience
    }
    
    // Adjust based on performance
    if (data.performanceScore) {
      const performanceMultiplier = 1 + (data.performanceScore - 5) * 0.05; // +/- 5% per point above/below 5
      recommendedSalary *= performanceMultiplier;
    }
    
    // Calculate ranges
    const minSalary = recommendedSalary * 0.85;
    const maxSalary = Math.min(recommendedSalary * 1.15, WAGE_CONFIG.maxAnnualSalary);
    recommendedSalary = Math.min(recommendedSalary, WAGE_CONFIG.maxAnnualSalary);
    
    // Calculate hourly rate
    const hourlyRate = calculateHourlyWage(recommendedSalary, WAGE_CONFIG.defaultWeeklyHours);
    
    // Save recommendation
    const [recommendation] = await db.insert(salaryRecommendations).values({
      userId: data.userId,
      role: data.role,
      experienceYears: data.experienceYears,
      currentSalary: data.currentSalary?.toString(),
      recommendedSalary: recommendedSalary.toFixed(2),
      minSalary: minSalary.toFixed(2),
      maxSalary: maxSalary.toFixed(2),
      hourlyRate: hourlyRate.toString(),
      weeklyHours: WAGE_CONFIG.defaultWeeklyHours,
      calculationMethod: "experience_based",
      performanceScore: data.performanceScore?.toString(),
      approvalStatus: "pending",
    }).returning();
    
    res.json(recommendation);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get salary recommendations for a user
router.get("/salary/recommendations/:userId", async (req, res) => {
  try {
    const recommendations = await db
      .select()
      .from(salaryRecommendations)
      .where(eq(salaryRecommendations.userId, req.params.userId))
      .orderBy(desc(salaryRecommendations.createdAt));
    
    res.json(recommendations);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Submit timesheet entry
router.post("/timesheet/submit", async (req, res) => {
  try {
    const { userId, shiftId, clockIn, clockOut, breakMinutes = 0, clientId, packageType } = req.body;
    
    // Calculate hours worked
    const startTime = new Date(clockIn);
    const endTime = new Date(clockOut);
    const hoursWorked = (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60) - (breakMinutes / 60);
    
    // Get user's hourly rate
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId));
    
    const [latestRecommendation] = await db
      .select()
      .from(salaryRecommendations)
      .where(and(
        eq(salaryRecommendations.userId, userId),
        eq(salaryRecommendations.approvalStatus, "approved")
      ))
      .orderBy(desc(salaryRecommendations.effectiveDate))
      .limit(1);
    
    const hourlyRate = latestRecommendation?.hourlyRate || "9.62"; // Default rate
    
    // Calculate billing rate if client is specified
    let billingRate = null;
    if (clientId && packageType) {
      const hours = packageType === "2-6hrs" ? 4 : 
                    packageType === "8hrs" ? 8 : 
                    packageType === "12hrs" ? 12 : 
                    packageType === "24hrs" ? 24 : hoursWorked;
      const { hourlyRate: clientRate } = calculateBillingRate(hours);
      billingRate = clientRate.toString();
    }
    
    // Calculate earnings
    const regularHours = Math.min(hoursWorked, 8);
    const overtimeHours = Math.max(hoursWorked - 8, 0);
    const regularPay = regularHours * parseFloat(hourlyRate);
    const overtimePay = overtimeHours * parseFloat(hourlyRate) * 1.5; // 1.5x for overtime
    const totalEarnings = regularPay + overtimePay;
    
    // Create timesheet entry
    const [timesheet] = await db.insert(timesheets).values({
      employeeId: userId,
      shiftId,
      date: startTime.toISOString(),
      clockIn: startTime.toISOString(),
      clockOut: endTime.toISOString(),
      breakMinutes,
      totalHours: hoursWorked.toFixed(2),
      hourlyRate,
      regularHours: regularHours.toFixed(2),
      overtimeHours: overtimeHours.toFixed(2),
      totalEarnings: totalEarnings.toFixed(2),
      status: "submitted",
      clientId,
      packageType,
      billingRate,
    }).returning();
    
    res.json({
      timesheet,
      margin: billingRate ? calculateMargin(
        parseFloat(billingRate) * hoursWorked,
        totalEarnings
      ) : null,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get timesheets for a user
router.get("/timesheet/:userId", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let query = db.select().from(timesheets).where(eq(timesheets.employeeId, req.params.userId));
    
    if (startDate && endDate) {
      query = query.where(and(
        eq(timesheets.employeeId, req.params.userId),
        between(timesheets.date, new Date(startDate as string), new Date(endDate as string))
      ));
    }
    
    const entries = await query.orderBy(desc(timesheets.date));
    
    res.json(entries);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Generate payroll summary
router.post("/payroll/generate", async (req, res) => {
  try {
    const { userId, payPeriodStart, payPeriodEnd } = req.body;
    
    // Get all approved timesheets for the period
    const timesheetEntries = await db
      .select()
      .from(timesheets)
      .where(and(
        eq(timesheets.employeeId, userId),
        eq(timesheets.status, "approved"),
        between(timesheets.date, new Date(payPeriodStart), new Date(payPeriodEnd))
      ));
    
    // Calculate totals
    const totals = timesheetEntries.reduce((acc, entry) => ({
      regularHours: acc.regularHours + parseFloat(entry.regularHours || "0"),
      overtimeHours: acc.overtimeHours + parseFloat(entry.overtimeHours || "0"),
      holidayHours: acc.holidayHours + parseFloat(entry.holidayHours || "0"),
      nightHours: acc.nightHours + parseFloat(entry.nightShiftHours || "0"),
      earnings: acc.earnings + parseFloat(entry.totalEarnings || "0"),
    }), {
      regularHours: 0,
      overtimeHours: 0,
      holidayHours: 0,
      nightHours: 0,
      earnings: 0,
    });
    
    // Create payroll summary
    const [summary] = await db.insert(payrollSummaries).values({
      employeeId: userId,
      payPeriodStart: new Date(payPeriodStart).toISOString(),
      payPeriodEnd: new Date(payPeriodEnd).toISOString(),
      totalRegularHours: totals.regularHours.toFixed(2),
      totalOvertimeHours: totals.overtimeHours.toFixed(2),
      totalHolidayHours: totals.holidayHours.toFixed(2),
      totalNightHours: totals.nightHours.toFixed(2),
      regularPay: totals.earnings.toFixed(2),
      grossPay: totals.earnings.toFixed(2),
      netPay: (totals.earnings * 0.9).toFixed(2), // Assuming 10% deductions
      deductions: (totals.earnings * 0.1).toFixed(2),
      paymentStatus: "pending",
    }).returning();
    
    res.json(summary);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Seed billing rates
router.post("/billing/seed-rates", async (req, res) => {
  try {
    const rates = [
      { packageType: "2-6hrs", minHours: 2, maxHours: 6, baseRate: "300", finalRate: "300" },
      { packageType: "8hrs", minHours: 8, maxHours: 8, baseRate: "300", discountPercentage: "16.67", finalRate: "250" },
      { packageType: "12hrs", minHours: 12, maxHours: 12, baseRate: "300", discountPercentage: "40", finalRate: "180" },
      { packageType: "24hrs", minHours: 24, maxHours: 24, baseRate: "300", discountPercentage: "73.33", finalRate: "80" },
    ];
    
    for (const rate of rates) {
      await db
        .insert(billingRates)
        .values({
          ...rate,
          description: `${rate.minHours}-${rate.maxHours} hour package`,
          isActive: true,
          effectiveFrom: new Date().toISOString(),
        })
        .onConflictDoNothing();
    }
    
    res.json({ message: "Billing rates seeded successfully", rates });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;