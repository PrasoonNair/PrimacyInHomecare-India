import { Router } from "express";
import { storage } from "../storage";
import { insertJobPostingSchema, insertJobApplicationSchema, insertInterviewScheduleSchema, insertInterviewFeedbackSchema, insertHiringContractSchema, insertStaffProfileSchema, insertOnboardingTaskSchema } from "@shared/schema";
import { z } from "zod";

const router = Router();

// Middleware to check HR role authorization
const requireHRRole = (req: any, res: any, next: any) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  const userRole = req.user?.role || req.user?.claims?.role;
  if (userRole !== 'hr') {
    return res.status(403).json({ error: "Access denied. HR role required." });
  }
  
  next();
};

// ==================== JOB POSTINGS ====================

// Create a new job posting
router.post("/job-postings", requireHRRole, async (req, res) => {
  try {
    const validatedData = insertJobPostingSchema.parse({
      ...req.body,
      createdBy: req.user?.id || req.user?.claims?.sub
    });
    
    const jobPosting = await storage.createJobPosting(validatedData);
    res.status(201).json(jobPosting);
  } catch (error: any) {
    console.error("Error creating job posting:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get all job postings
router.get("/job-postings", requireHRRole, async (req, res) => {
  try {
    const jobPostings = await storage.getAllJobPostings();
    res.json(jobPostings);
  } catch (error: any) {
    console.error("Error fetching job postings:", error);
    res.status(500).json({ error: "Failed to fetch job postings" });
  }
});

// Get specific job posting
router.get("/job-postings/:id", requireHRRole, async (req, res) => {
  try {
    const jobPosting = await storage.getJobPosting(req.params.id);
    if (!jobPosting) {
      return res.status(404).json({ error: "Job posting not found" });
    }
    res.json(jobPosting);
  } catch (error: any) {
    console.error("Error fetching job posting:", error);
    res.status(500).json({ error: "Failed to fetch job posting" });
  }
});

// Update job posting
router.put("/job-postings/:id", requireHRRole, async (req, res) => {
  try {
    const updates = insertJobPostingSchema.partial().parse(req.body);
    const jobPosting = await storage.updateJobPosting(req.params.id, updates);
    res.json(jobPosting);
  } catch (error: any) {
    console.error("Error updating job posting:", error);
    res.status(400).json({ error: error.message });
  }
});

// Delete job posting
router.delete("/job-postings/:id", requireHRRole, async (req, res) => {
  try {
    const success = await storage.deleteJobPosting(req.params.id);
    if (!success) {
      return res.status(404).json({ error: "Job posting not found" });
    }
    res.json({ message: "Job posting deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting job posting:", error);
    res.status(500).json({ error: "Failed to delete job posting" });
  }
});

// ==================== JOB APPLICATIONS ====================

// Public endpoint for job application submission (no auth required)
router.post("/job-applications", async (req, res) => {
  try {
    const validatedData = insertJobApplicationSchema.parse(req.body);
    const application = await storage.submitJobApplication(validatedData);
    res.status(201).json(application);
  } catch (error: any) {
    console.error("Error submitting job application:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get job applications (HR only)
router.get("/job-applications", requireHRRole, async (req, res) => {
  try {
    const { jobPostingId, status } = req.query;
    const applications = await storage.getJobApplications(
      jobPostingId as string,
      status as string
    );
    res.json(applications);
  } catch (error: any) {
    console.error("Error fetching job applications:", error);
    res.status(500).json({ error: "Failed to fetch job applications" });
  }
});

// Get specific job application
router.get("/job-applications/:id", requireHRRole, async (req, res) => {
  try {
    const application = await storage.getJobApplication(req.params.id);
    if (!application) {
      return res.status(404).json({ error: "Job application not found" });
    }
    res.json(application);
  } catch (error: any) {
    console.error("Error fetching job application:", error);
    res.status(500).json({ error: "Failed to fetch job application" });
  }
});

// Update job application status
router.put("/job-applications/:id/status", requireHRRole, async (req, res) => {
  try {
    const { status, hrNotes } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    
    const application = await storage.updateJobApplicationStatus(
      req.params.id,
      status,
      hrNotes
    );
    res.json(application);
  } catch (error: any) {
    console.error("Error updating application status:", error);
    res.status(400).json({ error: error.message });
  }
});

// Update job application rating
router.put("/job-applications/:id/rating", requireHRRole, async (req, res) => {
  try {
    const { rating, hrNotes } = req.body;
    if (rating === undefined || rating < 1 || rating > 10) {
      return res.status(400).json({ error: "Rating must be between 1 and 10" });
    }
    
    const application = await storage.updateJobApplicationRating(
      req.params.id,
      rating,
      hrNotes
    );
    res.json(application);
  } catch (error: any) {
    console.error("Error updating application rating:", error);
    res.status(400).json({ error: error.message });
  }
});

// ==================== INTERVIEW SCHEDULING ====================

// Schedule interview
router.post("/interview-schedules", requireHRRole, async (req, res) => {
  try {
    const validatedData = insertInterviewScheduleSchema.parse({
      ...req.body,
      createdBy: req.user?.id || req.user?.claims?.sub
    });
    
    const interview = await storage.scheduleInterview(validatedData);
    res.status(201).json(interview);
  } catch (error: any) {
    console.error("Error scheduling interview:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get interview schedules
router.get("/interview-schedules", requireHRRole, async (req, res) => {
  try {
    const { applicationId } = req.query;
    const interviews = await storage.getInterviewSchedules(applicationId as string);
    res.json(interviews);
  } catch (error: any) {
    console.error("Error fetching interview schedules:", error);
    res.status(500).json({ error: "Failed to fetch interview schedules" });
  }
});

// Get specific interview schedule
router.get("/interview-schedules/:id", requireHRRole, async (req, res) => {
  try {
    const interview = await storage.getInterviewSchedule(req.params.id);
    if (!interview) {
      return res.status(404).json({ error: "Interview schedule not found" });
    }
    res.json(interview);
  } catch (error: any) {
    console.error("Error fetching interview schedule:", error);
    res.status(500).json({ error: "Failed to fetch interview schedule" });
  }
});

// Update interview schedule
router.put("/interview-schedules/:id", requireHRRole, async (req, res) => {
  try {
    const updates = insertInterviewScheduleSchema.partial().parse(req.body);
    const interview = await storage.updateInterviewSchedule(req.params.id, updates);
    res.json(interview);
  } catch (error: any) {
    console.error("Error updating interview schedule:", error);
    res.status(400).json({ error: error.message });
  }
});

// ==================== INTERVIEW FEEDBACK ====================

// Submit interview feedback (can be used by interviewers too)
router.post("/interview-feedback", async (req, res) => {
  try {
    const validatedData = insertInterviewFeedbackSchema.parse({
      ...req.body,
      interviewerId: req.user?.id || req.user?.claims?.sub
    });
    
    const feedback = await storage.submitInterviewFeedback(validatedData);
    res.status(201).json(feedback);
  } catch (error: any) {
    console.error("Error submitting interview feedback:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get interview feedback
router.get("/interview-feedback/:interviewId", requireHRRole, async (req, res) => {
  try {
    const feedback = await storage.getInterviewFeedback(req.params.interviewId);
    res.json(feedback);
  } catch (error: any) {
    console.error("Error fetching interview feedback:", error);
    res.status(500).json({ error: "Failed to fetch interview feedback" });
  }
});

// ==================== HIRING CONTRACTS ====================

// Create hiring contract
router.post("/hiring-contracts", requireHRRole, async (req, res) => {
  try {
    const validatedData = insertHiringContractSchema.parse({
      ...req.body,
      createdBy: req.user?.id || req.user?.claims?.sub
    });
    
    const contract = await storage.createHiringContract(validatedData);
    res.status(201).json(contract);
  } catch (error: any) {
    console.error("Error creating hiring contract:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get hiring contracts
router.get("/hiring-contracts", requireHRRole, async (req, res) => {
  try {
    const { applicationId } = req.query;
    const contracts = await storage.getHiringContracts(applicationId as string);
    res.json(contracts);
  } catch (error: any) {
    console.error("Error fetching hiring contracts:", error);
    res.status(500).json({ error: "Failed to fetch hiring contracts" });
  }
});

// Get specific hiring contract
router.get("/hiring-contracts/:id", requireHRRole, async (req, res) => {
  try {
    const contract = await storage.getHiringContract(req.params.id);
    if (!contract) {
      return res.status(404).json({ error: "Hiring contract not found" });
    }
    res.json(contract);
  } catch (error: any) {
    console.error("Error fetching hiring contract:", error);
    res.status(500).json({ error: "Failed to fetch hiring contract" });
  }
});

// Update contract status (e.g., when signed)
router.put("/hiring-contracts/:id/status", requireHRRole, async (req, res) => {
  try {
    const { status, signedDate } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    
    const contract = await storage.updateHiringContractStatus(
      req.params.id,
      status,
      signedDate ? new Date(signedDate) : undefined
    );
    res.json(contract);
  } catch (error: any) {
    console.error("Error updating contract status:", error);
    res.status(400).json({ error: error.message });
  }
});

// ==================== STAFF PROFILES ====================

// Create staff profile (after contract is signed)
router.post("/staff-profiles", requireHRRole, async (req, res) => {
  try {
    const validatedData = insertStaffProfileSchema.parse(req.body);
    const profile = await storage.createStaffProfile(validatedData);
    res.status(201).json(profile);
  } catch (error: any) {
    console.error("Error creating staff profile:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get all staff profiles
router.get("/staff-profiles", requireHRRole, async (req, res) => {
  try {
    const profiles = await storage.getStaffProfiles();
    res.json(profiles);
  } catch (error: any) {
    console.error("Error fetching staff profiles:", error);
    res.status(500).json({ error: "Failed to fetch staff profiles" });
  }
});

// Get specific staff profile
router.get("/staff-profiles/:id", requireHRRole, async (req, res) => {
  try {
    const profile = await storage.getStaffProfile(req.params.id);
    if (!profile) {
      return res.status(404).json({ error: "Staff profile not found" });
    }
    res.json(profile);
  } catch (error: any) {
    console.error("Error fetching staff profile:", error);
    res.status(500).json({ error: "Failed to fetch staff profile" });
  }
});

// Update staff profile
router.put("/staff-profiles/:id", requireHRRole, async (req, res) => {
  try {
    const updates = insertStaffProfileSchema.partial().parse(req.body);
    const profile = await storage.updateStaffProfile(req.params.id, updates);
    res.json(profile);
  } catch (error: any) {
    console.error("Error updating staff profile:", error);
    res.status(400).json({ error: error.message });
  }
});

// ==================== ONBOARDING TASKS ====================

// Create onboarding task
router.post("/onboarding-tasks", requireHRRole, async (req, res) => {
  try {
    const validatedData = insertOnboardingTaskSchema.parse({
      ...req.body,
      assignedTo: req.body.assignedTo || req.user?.id || req.user?.claims?.sub
    });
    
    const task = await storage.createOnboardingTask(validatedData);
    res.status(201).json(task);
  } catch (error: any) {
    console.error("Error creating onboarding task:", error);
    res.status(400).json({ error: error.message });
  }
});

// Get onboarding tasks for a staff profile
router.get("/onboarding-tasks/:staffProfileId", requireHRRole, async (req, res) => {
  try {
    const tasks = await storage.getOnboardingTasks(req.params.staffProfileId);
    res.json(tasks);
  } catch (error: any) {
    console.error("Error fetching onboarding tasks:", error);
    res.status(500).json({ error: "Failed to fetch onboarding tasks" });
  }
});

// Update onboarding task status
router.put("/onboarding-tasks/:id/status", requireHRRole, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    
    const task = await storage.updateOnboardingTaskStatus(
      req.params.id,
      status,
      req.user?.id || req.user?.claims?.sub
    );
    res.json(task);
  } catch (error: any) {
    console.error("Error updating onboarding task status:", error);
    res.status(400).json({ error: error.message });
  }
});

// ==================== BULK OPERATIONS ====================

// Get hiring pipeline overview
router.get("/hiring-pipeline", requireHRRole, async (req, res) => {
  try {
    const applications = await storage.getJobApplications();
    
    const pipeline = {
      submitted: applications.filter(app => app.status === 'submitted').length,
      reviewing: applications.filter(app => app.status === 'reviewing').length,
      shortlisted: applications.filter(app => app.status === 'shortlisted').length,
      interviewScheduled: applications.filter(app => app.status === 'interview_scheduled').length,
      interviewed: applications.filter(app => app.status === 'interviewed').length,
      selected: applications.filter(app => app.status === 'selected').length,
      hired: applications.filter(app => app.status === 'hired').length,
      rejected: applications.filter(app => app.status === 'rejected').length,
      total: applications.length
    };
    
    res.json(pipeline);
  } catch (error: any) {
    console.error("Error fetching hiring pipeline:", error);
    res.status(500).json({ error: "Failed to fetch hiring pipeline" });
  }
});

// Get HR dashboard data
router.get("/dashboard", requireHRRole, async (req, res) => {
  try {
    const [applications, jobPostings, interviews, contracts, staffProfiles] = await Promise.all([
      storage.getJobApplications(),
      storage.getAllJobPostings(),
      storage.getInterviewSchedules(),
      storage.getHiringContracts(),
      storage.getStaffProfiles()
    ]);
    
    const dashboardData = {
      activeJobPostings: jobPostings.filter(job => job.status === 'active').length,
      totalApplications: applications.length,
      newApplications: applications.filter(app => 
        new Date(app.applicationDate).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
      ).length,
      scheduledInterviews: interviews.filter(interview => 
        interview.status === 'scheduled' && 
        new Date(interview.scheduledDate) > new Date()
      ).length,
      pendingContracts: contracts.filter(contract => 
        contract.status === 'sent'
      ).length,
      activeStaff: staffProfiles.filter(profile => 
        profile.status === 'active'
      ).length,
      onProbation: staffProfiles.filter(profile => 
        profile.status === 'probation'
      ).length
    };
    
    res.json(dashboardData);
  } catch (error: any) {
    console.error("Error fetching HR dashboard data:", error);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

export default router;