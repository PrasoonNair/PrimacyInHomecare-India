import { db } from "./db";
import { jobPostings, jobApplications, interviewSchedules, hiringContracts, staffProfiles } from "@shared/schema";

export async function seedHRHiringData() {
  try {
    console.log("🏢 Seeding HR hiring workflow sample data...");

    // Check if tables exist by trying to count records
    try {
      await db.select().from(jobPostings).limit(1);
      console.log("✅ HR hiring tables already exist and accessible");
      return;
    } catch (error) {
      console.log("⚠️ HR hiring tables don't exist yet. This is expected for first-time setup.");
      console.log("The tables will be created when the schema is properly synced.");
      return;
    }

    // Sample job postings
    const sampleJobPostings = [
      {
        title: "Senior Care Worker",
        department: "Care Team",
        location: "Mumbai, Maharashtra",
        jobType: "full_time" as const,
        experienceLevel: "mid_level" as const,
        description: "We are looking for a compassionate and experienced care worker to join our team in Mumbai. You will be responsible for providing high-quality in-home care services to elderly clients.",
        requirements: "• Minimum 2 years experience in elderly care\n• Valid care certification\n• Excellent communication skills in Hindi and English\n• Ability to work flexible hours\n• Own transportation preferred",
        benefits: "• Competitive salary ₹35,000 - ₹45,000\n• Health insurance\n• Paid training and development\n• Flexible scheduling\n• Performance bonuses",
        salaryMin: 35000,
        salaryMax: 45000,
        status: "active" as const,
        applicationDeadline: new Date("2025-09-30"),
        createdBy: "hr_central",
      },
      {
        title: "Care Coordinator",
        department: "Implementation Team", 
        location: "Delhi, NCR",
        jobType: "full_time" as const,
        experienceLevel: "senior_level" as const,
        description: "Join our Implementation team as a Care Coordinator to manage care plans and coordinate between families, care workers, and medical professionals.",
        requirements: "• Bachelor's degree in Healthcare, Social Work, or related field\n• 3+ years experience in care coordination\n• Strong organizational and communication skills\n• Proficiency in care management software\n• Valid driver's license",
        benefits: "• Salary range ₹50,000 - ₹65,000\n• Comprehensive health benefits\n• Professional development opportunities\n• Work-from-home flexibility\n• Annual performance review and increments",
        salaryMin: 50000,
        salaryMax: 65000,
        status: "active" as const,
        applicationDeadline: new Date("2025-10-15"),
        createdBy: "hr_central",
      }
    ];

    // Insert sample data only if tables exist
    await db.insert(jobPostings).values(sampleJobPostings);
    console.log(`✅ Seeded ${sampleJobPostings.length} job postings`);

    console.log("🎯 HR hiring workflow sample data seeding completed");

  } catch (error) {
    console.error("⚠️ Error seeding HR hiring data (this is expected if tables don't exist yet):", error);
  }
}