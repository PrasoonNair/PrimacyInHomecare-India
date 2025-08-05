import { db } from "./db";
import { 
  users, 
  clients, 
  referrals, 
  visits, 
  alerts, 
  invoices, 
  shifts, 
  dailyShiftReports,
  districts,
  assessments,
  carePackages,
  serviceAgreements,
  notifications,
  tasks
} from "@shared/schema";

export async function seedDatabase() {
  console.log("Starting database seeding...");

  try {
    // Get existing admin user to use as creator
    const existingUsers = await db.select().from(users).limit(1);
    const createdBy = existingUsers[0]?.id || 'system';

    // Seed Districts
    const districtData = [
      { name: "Mumbai Central", code: "MUM-C", state: "Maharashtra", region: "West", createdBy, isActive: true },
      { name: "Mumbai West", code: "MUM-W", state: "Maharashtra", region: "West", createdBy, isActive: true },
      { name: "Pune", code: "PUN", state: "Maharashtra", region: "West", createdBy, isActive: true },
      { name: "Bengaluru North", code: "BLR-N", state: "Karnataka", region: "South", createdBy, isActive: true },
      { name: "Chennai Central", code: "CHE-C", state: "Tamil Nadu", region: "South", createdBy, isActive: true },
      { name: "Delhi NCR", code: "DEL", state: "Delhi", region: "North", createdBy, isActive: true },
      { name: "Hyderabad", code: "HYD", state: "Telangana", region: "South", createdBy, isActive: true },
      { name: "Kolkata", code: "KOL", state: "West Bengal", region: "East", createdBy, isActive: true }
    ];

    await db.insert(districts).values(districtData).onConflictDoUpdate({ 
      target: districts.name, 
      set: { isActive: true } 
    });

    // Seed Users with diverse roles
    const userData = [
      // General Managers
      {
        email: "gm.mumbai@mycareTeam.in",
        firstName: "Rajesh",
        lastName: "Sharma",
        role: "general_manager" as const,
        status: "active" as const,
        phoneNumber: "+91-9876543210",
        address: "Bandra West, Mumbai",
        district: "Mumbai Central",
        language: "en" as const,
        replitUserId: "gm_mumbai_1"
      },
      {
        email: "gm.bangalore@mycareTeam.in",
        firstName: "Priya",
        lastName: "Nair",
        role: "general_manager" as const,
        status: "active" as const,
        phoneNumber: "+91-9876543211",
        address: "Koramangala, Bengaluru",
        district: "Bengaluru North",
        language: "en" as const,
        replitUserId: "gm_blr_1"
      },
      // Administrators
      {
        email: "admin.mumbai@mycareTeam.in",
        firstName: "Sneha",
        lastName: "Patel",
        role: "administrator",
        status: "active",
        phoneNumber: "+91-9876543212",
        address: "Andheri East, Mumbai",
        district: "Mumbai Central",
        language: "en",
        replitUserId: "admin_mumbai_1"
      },
      {
        email: "admin.pune@mycareTeam.in",
        firstName: "Amit",
        lastName: "Deshmukh",
        role: "administrator",
        status: "active",
        phoneNumber: "+91-9876543213",
        address: "Hinjewadi, Pune",
        district: "Pune",
        language: "en",
        replitUserId: "admin_pune_1"
      },
      {
        email: "admin.chennai@mycareTeam.in",
        firstName: "Lakshmi",
        lastName: "Krishnan",
        role: "administrator",
        status: "active",
        phoneNumber: "+91-9876543214",
        address: "T. Nagar, Chennai",
        district: "Chennai Central",
        language: "en",
        replitUserId: "admin_chennai_1"
      },
      // Implementors
      {
        email: "implementor1@mycareTeam.in",
        firstName: "Dr. Arjun",
        lastName: "Mehta",
        role: "implementor",
        status: "active",
        phoneNumber: "+91-9876543215",
        address: "Juhu, Mumbai",
        district: "Mumbai West",
        language: "en",
        replitUserId: "impl_1"
      },
      {
        email: "implementor2@mycareTeam.in",
        firstName: "Dr. Kavya",
        lastName: "Reddy",
        role: "implementor",
        status: "active",
        phoneNumber: "+91-9876543216",
        address: "Whitefield, Bengaluru",
        district: "Bengaluru North",
        language: "en",
        replitUserId: "impl_2"
      },
      {
        email: "implementor3@mycareTeam.in",
        firstName: "Dr. Suresh",
        lastName: "Kumar",
        role: "implementor",
        status: "active",
        phoneNumber: "+91-9876543217",
        address: "Model Colony, Pune",
        district: "Pune",
        language: "en",
        replitUserId: "impl_3"
      },
      // Care Team Members
      {
        email: "nurse1@mycareTeam.in",
        firstName: "Asha",
        lastName: "Singh",
        role: "care_team_member",
        status: "active",
        phoneNumber: "+91-9876543218",
        address: "Powai, Mumbai",
        district: "Mumbai Central",
        language: "hi",
        replitUserId: "ctm_1"
      },
      {
        email: "nurse2@mycareTeam.in",
        firstName: "Mary",
        lastName: "Joseph",
        role: "care_team_member",
        status: "active",
        phoneNumber: "+91-9876543219",
        address: "Indiranagar, Bengaluru",
        district: "Bengaluru North",
        language: "en",
        replitUserId: "ctm_2"
      },
      {
        email: "physiotherapist1@mycareTeam.in",
        firstName: "Ravi",
        lastName: "Gupta",
        role: "care_team_member",
        status: "active",
        phoneNumber: "+91-9876543220",
        address: "Viman Nagar, Pune",
        district: "Pune",
        language: "en",
        replitUserId: "ctm_3"
      },
      {
        email: "attendant1@mycareTeam.in",
        firstName: "Sunita",
        lastName: "Yadav",
        role: "care_team_member",
        status: "active",
        phoneNumber: "+91-9876543221",
        address: "Ghatkopar, Mumbai",
        district: "Mumbai Central",
        language: "hi",
        replitUserId: "ctm_4"
      },
      {
        email: "therapist1@mycareTeam.in",
        firstName: "Deepa",
        lastName: "Iyer",
        role: "care_team_member",
        status: "active",
        phoneNumber: "+91-9876543222",
        address: "Adyar, Chennai",
        district: "Chennai Central",
        language: "en",
        replitUserId: "ctm_5"
      },
      // HR Staff
      {
        email: "hr1@mycareTeam.in",
        firstName: "Meera",
        lastName: "Joshi",
        role: "hr",
        status: "active",
        phoneNumber: "+91-9876543223",
        address: "Bandra Kurla Complex, Mumbai",
        district: "Mumbai Central",
        language: "en",
        replitUserId: "hr_1"
      },
      {
        email: "hr2@mycareTeam.in",
        firstName: "Vikram",
        lastName: "Agarwal",
        role: "hr",
        status: "active",
        phoneNumber: "+91-9876543224",
        address: "Connaught Place, Delhi",
        district: "Delhi NCR",
        language: "en",
        replitUserId: "hr_2"
      },
      // Finance Staff
      {
        email: "finance1@mycareTeam.in",
        firstName: "Rohit",
        lastName: "Bansal",
        role: "finance",
        status: "active",
        phoneNumber: "+91-9876543225",
        address: "Lower Parel, Mumbai",
        district: "Mumbai Central",
        language: "en",
        replitUserId: "finance_1"
      },
      {
        email: "finance2@mycareTeam.in",
        firstName: "Anita",
        lastName: "Chopra",
        role: "finance",
        status: "active",
        phoneNumber: "+91-9876543226",
        address: "Salt Lake, Kolkata",
        district: "Kolkata",
        language: "en",
        replitUserId: "finance_2"
      }
    ];

    await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.email,
      set: { status: 'active' as const }
    });

    // Seed Clients
    const clientData = [
      {
        firstName: "Ramesh",
        lastName: "Agarwal",
        email: "ramesh.agarwal@email.com",
        phoneNumber: "+91-9876543301",
        address: "15, MG Road, Mumbai",
        dateOfBirth: new Date("1945-03-15"),
        gender: "male",
        emergencyContact: "+91-9876543302",
        medicalConditions: ["Diabetes", "Hypertension"],
        status: "active",
        district: "Mumbai Central"
      },
      {
        firstName: "Sunita",
        lastName: "Devi",
        email: "sunita.devi@email.com",
        phoneNumber: "+91-9876543303",
        address: "Block A, Sector 12, Pune",
        dateOfBirth: new Date("1950-07-22"),
        gender: "female",
        emergencyContact: "+91-9876543304",
        medicalConditions: ["Arthritis", "Heart Disease"],
        status: "active",
        district: "Pune"
      },
      {
        firstName: "Kumar",
        lastName: "Swamy",
        email: "kumar.swamy@email.com",
        phoneNumber: "+91-9876543305",
        address: "3rd Cross, Jayanagar, Bengaluru",
        dateOfBirth: new Date("1948-11-08"),
        gender: "male",
        emergencyContact: "+91-9876543306",
        medicalConditions: ["Stroke Recovery", "Diabetes"],
        status: "active",
        district: "Bengaluru North"
      },
      {
        firstName: "Lakshmi",
        lastName: "Venkatesh",
        email: "lakshmi.venkatesh@email.com",
        phoneNumber: "+91-9876543307",
        address: "Anna Nagar, Chennai",
        dateOfBirth: new Date("1952-05-18"),
        gender: "female",
        emergencyContact: "+91-9876543308",
        medicalConditions: ["Parkinson's Disease"],
        status: "active",
        district: "Chennai Central"
      },
      {
        firstName: "Mahesh",
        lastName: "Singh",
        email: "mahesh.singh@email.com",
        phoneNumber: "+91-9876543309",
        address: "Lajpat Nagar, Delhi",
        dateOfBirth: new Date("1940-12-03"),
        gender: "male",
        emergencyContact: "+91-9876543310",
        medicalConditions: ["COPD", "Hypertension"],
        status: "active",
        district: "Delhi NCR"
      },
      {
        firstName: "Geeta",
        lastName: "Banerjee",
        email: "geeta.banerjee@email.com",
        phoneNumber: "+91-9876543311",
        address: "Park Street, Kolkata",
        dateOfBirth: new Date("1947-09-25"),
        gender: "female",
        emergencyContact: "+91-9876543312",
        medicalConditions: ["Dementia", "Diabetes"],
        status: "active",
        district: "Kolkata"
      },
      {
        firstName: "Rajesh",
        lastName: "Rao",
        email: "rajesh.rao@email.com",
        phoneNumber: "+91-9876543313",
        address: "Banjara Hills, Hyderabad",
        dateOfBirth: new Date("1949-01-14"),
        gender: "male",
        emergencyContact: "+91-9876543314",
        medicalConditions: ["Kidney Disease", "Hypertension"],
        status: "active",
        district: "Hyderabad"
      }
    ];

    await db.insert(clients).values(clientData).onConflictDoUpdate({
      target: clients.email,
      set: { status: 'active' as const }
    });

    // Get inserted user and client IDs for referrals
    const insertedUsers = await db.select().from(users);
    const insertedClients = await db.select().from(clients);
    
    const implementors = insertedUsers.filter(u => u.role === 'implementor');
    const careTeamMembers = insertedUsers.filter(u => u.role === 'care_team_member');

    // Seed Referrals
    const referralData = [
      {
        clientId: insertedClients[0].id,
        referralDate: new Date("2024-12-01"),
        urgency: "high",
        priority: "high",
        medicalCondition: "Post-stroke rehabilitation needed",
        requestedServices: ["Physical Therapy", "Nursing Care"],
        referralSource: "Hospital Discharge",
        assignedTo: implementors[0]?.id,
        status: "in_progress",
        district: "Mumbai Central",
        estimatedDuration: 30,
        notes: "Patient requires immediate physiotherapy and daily nursing care"
      },
      {
        clientId: insertedClients[1].id,
        referralDate: new Date("2024-12-02"),
        urgency: "medium",
        priority: "medium",
        medicalCondition: "Diabetes management and medication assistance",
        requestedServices: ["Medication Management", "Health Monitoring"],
        referralSource: "Family Request",
        assignedTo: implementors[1]?.id,
        status: "pending",
        district: "Pune",
        estimatedDuration: 60,
        notes: "Client needs help with insulin administration and blood sugar monitoring"
      },
      {
        clientId: insertedClients[2].id,
        referralDate: new Date("2024-12-03"),
        urgency: "low",
        priority: "medium",
        medicalCondition: "General elderly care and companionship",
        requestedServices: ["Companionship", "Personal Care"],
        referralSource: "Doctor Referral",
        assignedTo: implementors[2]?.id,
        status: "completed",
        district: "Bengaluru North",
        estimatedDuration: 90,
        notes: "Client lives alone and needs social interaction and basic care assistance"
      },
      {
        clientId: insertedClients[3].id,
        referralDate: new Date("2024-12-04"),
        urgency: "high",
        priority: "high",
        medicalCondition: "Parkinson's disease management",
        requestedServices: ["Occupational Therapy", "Nursing Care"],
        referralSource: "Neurologist Referral",
        assignedTo: implementors[0]?.id,
        status: "assessment_scheduled",
        district: "Chennai Central",
        estimatedDuration: 45,
        notes: "Requires specialized care for movement disorders and medication timing"
      },
      {
        clientId: insertedClients[4].id,
        referralDate: new Date("2024-12-05"),
        urgency: "medium",
        priority: "low",
        medicalCondition: "COPD care and respiratory therapy",
        requestedServices: ["Respiratory Therapy", "Personal Care"],
        referralSource: "Pulmonologist",
        assignedTo: implementors[1]?.id,
        status: "pending",
        district: "Delhi NCR",
        estimatedDuration: 30,
        notes: "Patient needs help with breathing exercises and oxygen equipment"
      }
    ];

    const insertedReferrals = await db.insert(referrals).values(referralData).onConflictDoUpdate({
      target: [referrals.clientId, referrals.referralDate],
      set: { status: referralData[0].status as any }
    }).returning();

    // Seed Care Packages
    const carePackageData = [
      {
        name: "Basic Elderly Care",
        description: "Essential daily care services for elderly clients",
        services: ["Personal Care", "Medication Reminders", "Meal Assistance"],
        duration: 30,
        price: 15000,
        isActive: true
      },
      {
        name: "Post-Surgery Recovery",
        description: "Comprehensive care for post-operative patients",
        services: ["Wound Care", "Physical Therapy", "Nursing Care", "Medication Management"],
        duration: 45,
        price: 25000,
        isActive: true
      },
      {
        name: "Chronic Disease Management",
        description: "Specialized care for patients with chronic conditions",
        services: ["Health Monitoring", "Medication Management", "Therapeutic Services"],
        duration: 60,
        price: 30000,
        isActive: true
      },
      {
        name: "Palliative Care",
        description: "Comfort care for end-of-life patients",
        services: ["Pain Management", "Emotional Support", "Family Counseling"],
        duration: 90,
        price: 40000,
        isActive: true
      }
    ];

    await db.insert(carePackages).values(carePackageData).onConflictDoUpdate({
      target: carePackages.name,
      set: { isActive: true }
    });

    // Seed Alerts
    const alertData = [
      {
        title: "High Priority Referral",
        description: "Urgent stroke patient requires immediate attention",
        type: "high_priority_referral",
        priority: "high",
        status: "active",
        userId: implementors[0]?.id,
        relatedEntityId: insertedClients[0].id,
        relatedEntityType: "referral"
      },
      {
        title: "Medication Reminder",
        description: "Patient medication schedule needs review",
        type: "medication_alert",
        priority: "medium",
        status: "active",
        userId: careTeamMembers[0]?.id,
        relatedEntityId: insertedClients[1].id,
        relatedEntityType: "client"
      },
      {
        title: "Staff Shortage Alert",
        description: "Mumbai Central district needs additional care team members",
        type: "staffing_alert",
        priority: "high",
        status: "active",
        userId: insertedUsers.find(u => u.role === 'administrator')?.id,
        relatedEntityId: null,
        relatedEntityType: "system"
      }
    ];

    await db.insert(alerts).values(alertData).onConflictDoUpdate({
      target: [alerts.title, alerts.userId],
      set: { status: 'active' as const }
    });

    // Seed Invoices
    const invoiceData = [
      {
        clientId: insertedClients[0].id,
        invoiceNumber: "INV-2024-001",
        amount: 15000,
        currency: "INR",
        issueDate: new Date("2024-12-01"),
        dueDate: new Date("2024-12-15"),
        status: "paid",
        services: ["Physical Therapy - 10 sessions", "Nursing Care - 15 days"],
        paymentMethod: "bank_transfer"
      },
      {
        clientId: insertedClients[1].id,
        invoiceNumber: "INV-2024-002",
        amount: 12000,
        currency: "INR",
        issueDate: new Date("2024-12-05"),
        dueDate: new Date("2024-12-20"),
        status: "pending",
        services: ["Medication Management - 1 month", "Health Monitoring"],
        paymentMethod: null
      },
      {
        clientId: insertedClients[2].id,
        invoiceNumber: "INV-2024-003",
        amount: 25000,
        currency: "INR",
        issueDate: new Date("2024-11-20"),
        dueDate: new Date("2024-12-05"),
        status: "overdue",
        services: ["Comprehensive Care Package - 1 month"],
        paymentMethod: null
      }
    ];

    await db.insert(invoices).values(invoiceData).onConflictDoUpdate({
      target: invoices.invoiceNumber,
      set: { amount: invoiceData[0].amount }
    });

    // Seed Visits
    const visitData = [
      {
        clientId: insertedClients[0].id,
        careWorkerId: careTeamMembers[0]?.id,
        scheduledDate: new Date("2024-12-10T10:00:00Z"),
        duration: 120,
        visitType: "nursing_care",
        status: "completed",
        notes: "Vital signs checked, medication administered, patient responding well",
        servicesProvided: ["Vital Signs Check", "Medication Administration", "Wound Dressing"]
      },
      {
        clientId: insertedClients[1].id,
        careWorkerId: careTeamMembers[1]?.id,
        scheduledDate: new Date("2024-12-11T14:00:00Z"),
        duration: 90,
        visitType: "physical_therapy",
        status: "completed",
        notes: "Physiotherapy session completed, good progress in mobility",
        servicesProvided: ["Range of Motion Exercises", "Strength Training", "Mobility Assessment"]
      },
      {
        clientId: insertedClients[2].id,
        careWorkerId: careTeamMembers[2]?.id,
        scheduledDate: new Date("2024-12-12T16:00:00Z"),
        duration: 60,
        visitType: "companionship",
        status: "scheduled",
        notes: null,
        servicesProvided: ["Social Interaction", "Light Household Tasks"]
      }
    ];

    await db.insert(visits).values(visitData).onConflictDoUpdate({
      target: [visits.clientId, visits.scheduledDate],
      set: { status: visitData[0].status as any }
    });

    // Seed Tasks
    const taskData = [
      {
        title: "Complete initial assessment for new client",
        description: "Conduct comprehensive health assessment for Ramesh Agarwal",
        assignedTo: implementors[0]?.id,
        assignedBy: insertedUsers.find(u => u.role === 'administrator')?.id,
        priority: "high",
        status: "in_progress",
        dueDate: new Date("2024-12-15"),
        category: "assessment",
        relatedEntityId: insertedClients[0].id,
        relatedEntityType: "client"
      },
      {
        title: "Review medication schedule",
        description: "Update medication timing for diabetes management",
        assignedTo: careTeamMembers[0]?.id,
        assignedBy: implementors[1]?.id,
        priority: "medium",
        status: "pending",
        dueDate: new Date("2024-12-13"),
        category: "medication",
        relatedEntityId: insertedClients[1].id,
        relatedEntityType: "client"
      },
      {
        title: "Recruit additional nurses",
        description: "Hire 3 additional nurses for Mumbai Central district",
        assignedTo: insertedUsers.find(u => u.role === 'hr')?.id,
        assignedBy: insertedUsers.find(u => u.role === 'general_manager')?.id,
        priority: "high",
        status: "pending",
        dueDate: new Date("2024-12-20"),
        category: "hr",
        relatedEntityId: null,
        relatedEntityType: "system"
      }
    ];

    await db.insert(tasks).values(taskData).onConflictDoUpdate({
      target: [tasks.title, tasks.assignedTo],
      set: { status: taskData[0].status as any }
    });

    // Seed Notifications
    const notificationData = [
      {
        userId: implementors[0]?.id,
        title: "New High Priority Referral",
        message: "You have been assigned a high priority stroke rehabilitation case",
        type: "referral_assignment",
        isRead: false,
        relatedEntityId: insertedClients[0].id,
        relatedEntityType: "referral"
      },
      {
        userId: careTeamMembers[0]?.id,
        title: "Visit Reminder",
        message: "You have a scheduled visit with Ramesh Agarwal tomorrow at 10:00 AM",
        type: "visit_reminder",
        isRead: false,
        relatedEntityId: insertedClients[0].id,
        relatedEntityType: "visit"
      },
      {
        userId: insertedUsers.find(u => u.role === 'administrator')?.id,
        title: "Monthly Report Ready",
        message: "December monthly performance report is ready for review",
        type: "report_ready",
        isRead: true,
        relatedEntityId: null,
        relatedEntityType: "system"
      }
    ];

    await db.insert(notifications).values(notificationData).onConflictDoUpdate({
      target: [notifications.title, notifications.userId],
      set: { isRead: false }
    });

    console.log("Database seeding completed successfully!");
    console.log("Seeded data includes:");
    console.log("- 8 Districts across major Indian cities");
    console.log("- 18 Users with diverse roles (GM, Admin, Implementor, Care Team, HR, Finance)");
    console.log("- 7 Clients with varied medical conditions");
    console.log("- 5 Referrals with different priorities and statuses");
    console.log("- 4 Care Packages for different service levels");
    console.log("- 3 Active alerts for testing");
    console.log("- 3 Invoices with different payment statuses");
    console.log("- 3 Visits (completed and scheduled)");
    console.log("- 3 Tasks for workflow testing");
    console.log("- 3 Notifications for user engagement testing");

  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}