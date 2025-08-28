import { db } from "./db";
import { users, clients, referrals, shifts, visits, carePlans, districts, districtAccessPermissions, staffCapacity, carePlanTemplates } from "@shared/schema";
import bcrypt from "bcryptjs";
import { eq, sql } from "drizzle-orm";

// Indian names database
const indianFirstNames = {
  male: ["Rajesh", "Amit", "Vijay", "Suresh", "Ramesh", "Mahesh", "Arun", "Prakash", "Sanjay", "Deepak", 
         "Ashok", "Ravi", "Krishna", "Mohan", "Ganesh", "Harish", "Lokesh", "Mukesh", "Naresh", "Pankaj",
         "Rahul", "Sachin", "Tarun", "Umesh", "Vinod", "Yogesh", "Zaheer", "Ajay", "Brijesh", "Chetan"],
  female: ["Priya", "Anita", "Sunita", "Kavita", "Geeta", "Meera", "Pooja", "Neha", "Rashmi", "Swati",
           "Anjali", "Bhavna", "Deepa", "Ekta", "Fatima", "Gayatri", "Heena", "Indira", "Jaya", "Kamla",
           "Lata", "Mamta", "Nandini", "Padma", "Radha", "Sarita", "Tanuja", "Uma", "Vandana", "Yamini"]
};

const indianLastNames = ["Sharma", "Kumar", "Patel", "Singh", "Reddy", "Gupta", "Joshi", "Nair", "Mehta", "Shah",
                         "Desai", "Rao", "Iyer", "Agarwal", "Jain", "Verma", "Malhotra", "Chopra", "Bose", "Das",
                         "Mukherjee", "Chatterjee", "Banerjee", "Kapoor", "Khanna", "Mishra", "Pandey", "Dubey", "Tiwari", "Shukla"];

const cities = {
  Mumbai: ["Andheri", "Bandra", "Borivali", "Dadar", "Goregaon", "Juhu", "Kandivali", "Malad", "Powai", "Vikhroli"],
  Delhi: ["Connaught Place", "Karol Bagh", "Dwarka", "Rohini", "Saket", "Vasant Kunj", "Janakpuri", "Pitampura", "Lajpat Nagar", "Greater Kailash"],
  Bangalore: ["Koramangala", "Indiranagar", "Whitefield", "Electronic City", "Jayanagar", "BTM Layout", "HSR Layout", "Marathahalli", "JP Nagar", "Malleshwaram"],
  Chennai: ["T Nagar", "Mylapore", "Adyar", "Velachery", "Anna Nagar", "Tambaram", "Guindy", "Egmore", "Nungambakkam", "Besant Nagar"],
  Pune: ["Kothrud", "Baner", "Wakad", "Hinjewadi", "Kalyani Nagar", "Viman Nagar", "Hadapsar", "Magarpatta", "Aundh", "Shivajinagar"]
};

const healthConditions = [
  "Diabetes Type 2", "Hypertension", "Arthritis", "Dementia", "Parkinson's Disease",
  "Heart Disease", "COPD", "Stroke Recovery", "Cancer Recovery", "Mobility Issues",
  "Visual Impairment", "Hearing Loss", "Depression", "Anxiety", "Chronic Pain",
  "Kidney Disease", "Liver Disease", "Osteoporosis", "Alzheimer's", "Multiple Sclerosis"
];

const languages = ["English", "Hindi", "Marathi", "Gujarati", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Punjabi"];

const specializations = [
  "Elderly Care", "Dementia Care", "Palliative Care", "Post-Surgery Recovery", "Chronic Disease Management",
  "Physical Therapy Support", "Medication Management", "Wound Care", "Diabetes Management", "Cardiac Care",
  "Respiratory Therapy", "Mental Health Support", "Mobility Assistance", "Nutrition Support", "Pain Management"
];

const certifications = [
  "Certified Nursing Assistant (CNA)", "Basic Life Support (BLS)", "Advanced Cardiac Life Support (ACLS)",
  "First Aid Certified", "CPR Certified", "Dementia Care Certified", "Palliative Care Certified",
  "Wound Care Certified", "Diabetes Educator", "Physical Therapy Assistant", "Medication Administration Certified",
  "Mental Health First Aid", "Geriatric Care Manager", "Home Health Aide (HHA)", "Patient Care Technician"
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomElements<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, array.length));
}

function generatePhoneNumber(): string {
  const prefix = ["98", "97", "96", "95", "94", "93", "92", "91", "90", "89"];
  return `+91-${getRandomElement(prefix)}${Math.floor(10000000 + Math.random() * 90000000)}`;
}

function generateEmail(firstName: string, lastName: string): string {
  const domains = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "rediffmail.com"];
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${getRandomElement(domains)}`;
}

function generateAddress(city: string, area: string): string {
  const houseNo = Math.floor(1 + Math.random() * 999);
  const streets = ["Main Road", "Cross Street", "Park Avenue", "Gandhi Nagar", "Nehru Street", "MG Road", "Station Road", "Market Street"];
  return `${houseNo}, ${getRandomElement(streets)}, ${area}`;
}

export async function seedComprehensiveData() {
  console.log("🧹 Cleaning existing test data...");
  
  try {
    // Clean existing data in correct order (respecting foreign key constraints)
    await db.delete(visits);
    await db.delete(shifts);
    await db.delete(carePlans);
    await db.delete(referrals);
    await db.delete(staffCapacity);
    await db.delete(clients);
    await db.delete(districtAccessPermissions);
    await db.delete(districts).where(
      sql`${districts.code} LIKE '%test%'`
    );
    
    // Don't delete all users, just the test ones (preserve system users)
    await db.delete(users).where(
      sql`${users.email} LIKE '%test%' OR ${users.email} LIKE '%demo%' OR ${users.email} LIKE '%bloggs%' OR ${users.email} LIKE '%jones%'`
    );
    
    console.log("✅ Test data cleaned successfully");
    
    // Create districts if they don't exist
    console.log("🏙️ Creating districts...");
    const districtData = Object.keys(cities).map(city => ({
      id: `district_test_${city.toLowerCase()}_${Date.now()}`,
      name: `${city} Test`,
      code: `TST_${city.toUpperCase().substring(0, 3)}`,
      state: city === "Mumbai" || city === "Pune" ? "Maharashtra" : 
             city === "Delhi" ? "Delhi" :
             city === "Bangalore" ? "Karnataka" :
             city === "Chennai" ? "Tamil Nadu" : "Maharashtra",
      region: city === "Mumbai" || city === "Pune" ? "West" : 
              city === "Delhi" ? "North" : 
              city === "Chennai" ? "South" : "South",
      primaryPostcode: city === "Mumbai" ? "400001" :
                       city === "Delhi" ? "110001" :
                       city === "Bangalore" ? "560001" :
                       city === "Chennai" ? "600001" :
                       city === "Pune" ? "411001" : "400001",
      coverageRadius: 25,
      isActive: true,
      createdBy: "system",
      maxUsers: 50,
      maxClients: 200,
      emergencyContact: generatePhoneNumber(),
      budgetLimit: "1000000",
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    for (const district of districtData) {
      await db.insert(districts).values(district).onConflictDoNothing();
    }
    
    // Create 100 clients
    console.log("👥 Creating 100 dummy clients...");
    const clientsData = [];
    const clientUsers = [];
    
    for (let i = 1; i <= 100; i++) {
      const isMale = Math.random() > 0.5;
      const firstName = getRandomElement(isMale ? indianFirstNames.male : indianFirstNames.female);
      const lastName = getRandomElement(indianLastNames);
      const city = getRandomElement(Object.keys(cities));
      const area = getRandomElement(cities[city as keyof typeof cities]);
      const age = 55 + Math.floor(Math.random() * 30); // Age 55-85
      const districtId = districtData.find(d => d.name.includes(city))?.id || districtData[0].id;
      
      const userId = `client_${i}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const hashedPassword = await bcrypt.hash(`Client@${i}2025`, 10);
      
      // Create user account
      clientUsers.push({
        id: userId,
        username: `client${i}_test`,
        email: generateEmail(firstName, lastName),
        passwordHash: hashedPassword,
        authMethod: "password" as const,
        role: "client" as const,
        status: "active" as const,
        firstName,
        lastName,
        phoneNumber: generatePhoneNumber(),
        address: generateAddress(city, area),
        district: districtId,
        language: "en",
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      // Create client record
      clientsData.push({
        id: `client_${i}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        userId,
        age,
        medicalConditions: getRandomElements(healthConditions, Math.floor(1 + Math.random() * 4)).join(", "),
        emergencyContact: `${getRandomElement(indianFirstNames[isMale ? "female" : "male"])} ${lastName}`,
        emergencyContactPhone: generatePhoneNumber(),
        careNeeds: `${getRandomElement(["Daily", "Weekly", "Bi-weekly"])} care visits needed. ${getRandomElement(["Medication management", "Mobility assistance", "Personal care", "Meal preparation"])} required.`,
        riskLevel: getRandomElement(["low", "medium", "high", "critical"]),
        createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000), // Random date within last year
        updatedAt: new Date()
      });
    }
    
    await db.insert(users).values(clientUsers);
    await db.insert(clients).values(clientsData);
    console.log(`✅ Created ${clientsData.length} clients`);
    
    // Create 50 staff members with diverse portfolios
    console.log("👨‍⚕️ Creating 50 staff members with diverse portfolios...");
    const staffUsers = [];
    
    const roles = [
      { role: "care_team_member", count: 30 },
      { role: "implementor", count: 10 },
      { role: "administrator", count: 5 },
      { role: "hr", count: 3 },
      { role: "finance", count: 2 }
    ];
    
    let staffIndex = 1;
    for (const roleConfig of roles) {
      for (let i = 0; i < roleConfig.count; i++) {
        const isMale = Math.random() > 0.5;
        const firstName = getRandomElement(isMale ? indianFirstNames.male : indianFirstNames.female);
        const lastName = getRandomElement(indianLastNames);
        const city = getRandomElement(Object.keys(cities));
        const districtId = districtData.find(d => d.name.includes(city))?.id || districtData[0].id;
        
        const userId = `staff_${staffIndex}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
        const hashedPassword = await bcrypt.hash(`Staff@${staffIndex}2025`, 10);
        
        // Create user account with additional fields matching schema
        staffUsers.push({
          id: userId,
          username: `staff${staffIndex}_test`,
          email: generateEmail(firstName, lastName),
          passwordHash: hashedPassword,
          authMethod: "password" as const,
          role: roleConfig.role as any,
          status: "active" as const,
          firstName,
          lastName,
          phoneNumber: generatePhoneNumber(),
          address: generateAddress(city, getRandomElement(cities[city as keyof typeof cities])),
          district: roleConfig.role === "hr" || roleConfig.role === "finance" ? null : districtId,
          language: "en",
          createdAt: new Date(),
          updatedAt: new Date()
        });
        
        staffIndex++;
      }
    }
    
    await db.insert(users).values(staffUsers);
    console.log(`✅ Created ${staffUsers.length} staff members`);
    
    // Create staff capacity records for care team members
    console.log("📊 Creating staff capacity records...");
    const capacityData = [];
    const careStaff = staffUsers.filter(s => s.role === "care_team_member" || s.role === "implementor");
    
    for (const staff of careStaff) {
      capacityData.push({
        id: `capacity_${staff.id}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        userId: staff.id,
        district: staff.district || districtData[0].id,
        weeklyHours: 40,
        availableHours: 30 + Math.floor(Math.random() * 10), // 30-40 hours available
        bookedHours: Math.floor(Math.random() * 20), // 0-20 hours booked
        skills: getRandomElements(specializations, Math.floor(2 + Math.random() * 3)),
        certifications: getRandomElements(certifications, Math.floor(1 + Math.random() * 3)),
        employmentStatus: "active" as const,
        lastUpdated: new Date(),
        createdAt: new Date()
      });
    }
    
    await db.insert(staffCapacity).values(capacityData);
    console.log(`✅ Created ${capacityData.length} staff capacity records`);
    
    // Create sample referrals
    console.log("📋 Creating sample referrals...");
    const referralData = [];
    const activeClients = clientsData.filter((_, index) => index < 30); // First 30 clients
    const administrators = staffUsers.filter(s => s.role === "administrator");
    const implementors = staffUsers.filter(s => s.role === "implementor");
    
    for (let i = 0; i < activeClients.length; i++) {
      const client = activeClients[i];
      const referralDate = new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000); // Within last 60 days
      const admin = getRandomElement(administrators);
      const implementor = Math.random() > 0.5 ? getRandomElement(implementors) : null;
      
      referralData.push({
        id: `referral_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        clientId: client.id,
        administratorId: admin?.id,
        implementorId: implementor?.id,
        referralSource: getRandomElement(["hospital", "general_practitioner", "specialist", "self", "family", "insurance"]),
        referralDate,
        referralNotes: `Client needs ${client.careNeeds}. ${getRandomElement(["Urgent attention required", "Regular care sufficient", "Complex care needs"])}`,
        priority: getRandomElement(["low", "standard", "urgent", "critical"]) as any,
        status: getRandomElement(["new", "assigned", "assessment_in_progress", "assessment_completed", "service_active"]) as any,
        assessmentDate: new Date(referralDate.getTime() + 2 * 24 * 60 * 60 * 1000),
        assessmentNotes: Math.random() > 0.3 ? "Initial assessment completed. Care plan recommended." : null,
        serviceStartDate: Math.random() > 0.4 ? new Date(referralDate.getTime() + 7 * 24 * 60 * 60 * 1000) : null,
        serviceEndDate: null,
        reasonForReferral: `${client.medicalConditions}. Requires assistance with daily activities.`,
        insuranceApproved: Math.random() > 0.4,
        createdAt: referralDate,
        updatedAt: new Date()
      });
    }
    
    await db.insert(referrals).values(referralData);
    console.log(`✅ Created ${referralData.length} referrals`);
    
    // Create care plans for active referrals
    console.log("📋 Creating care plans...");
    const carePlanData = [];
    const activeReferrals = referralData.filter(r => r.status === "service_active" || r.status === "assessment_completed");
    
    for (let i = 0; i < activeReferrals.length; i++) {
      const referral = activeReferrals[i];
      const client = clientsData.find(c => c.id === referral.clientId);
      const implementor = implementors.find(u => u.id === referral.implementorId) || getRandomElement(implementors);
      if (!client || !implementor) continue;
      
      carePlanData.push({
        id: `care_plan_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        clientId: referral.clientId,
        referralId: referral.id,
        implementorId: implementor.id,
        title: `Care Plan for ${client.emergencyContact || "Client"}`,
        description: `Comprehensive care plan addressing ${client.medicalConditions}`,
        objectives: JSON.stringify([
          "Maintain independence in daily activities",
          "Manage chronic conditions effectively",
          "Prevent hospital readmissions",
          "Improve quality of life",
          "Ensure medication compliance"
        ]),
        interventions: JSON.stringify([
          { type: "Personal Care", frequency: "Daily", duration: "1 hour" },
          { type: "Medication Management", frequency: "Twice daily", duration: "30 minutes" },
          { type: "Health Monitoring", frequency: "Daily", duration: "15 minutes" },
          { type: "Mobility Support", frequency: "As needed", duration: "Variable" },
          { type: "Meal Preparation", frequency: "Twice daily", duration: "45 minutes" }
        ]),
        startDate: referral.serviceStartDate || new Date(),
        endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months from now
        reviewSchedule: getRandomElement(["weekly", "bi-weekly", "monthly"]),
        nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        status: "active" as const,
        approvedBy: getRandomElement(administrators)?.id,
        approvedAt: new Date(),
        version: "1.0",
        notes: `Care plan created for ${client.careNeeds}`,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    await db.insert(carePlans).values(carePlanData);
    console.log(`✅ Created ${carePlanData.length} care plans`);
    
    // Create sample visits
    console.log("🏠 Creating sample visits...");
    const visitData = [];
    const careWorkers = staffUsers.filter(s => s.role === "care_team_member");
    
    for (let i = 0; i < Math.min(200, carePlanData.length * 5); i++) {
      const carePlan = getRandomElement(carePlanData);
      const client = clientsData.find(c => c.id === carePlan.clientId);
      const careWorker = getRandomElement(careWorkers);
      const visitDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000); // Within last 30 days
      
      visitData.push({
        id: `visit_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        carePlanId: carePlan.id,
        caregiverId: careWorker.id,
        clientId: carePlan.clientId,
        scheduledDate: visitDate,
        checkInTime: Math.random() > 0.2 ? new Date(visitDate.getTime() + Math.random() * 60 * 60 * 1000) : null,
        checkOutTime: Math.random() > 0.2 ? new Date(visitDate.getTime() + (2 + Math.random()) * 60 * 60 * 1000) : null,
        status: Math.random() > 0.1 ? "completed" : getRandomElement(["scheduled", "in_progress", "cancelled"]) as any,
        visitType: getRandomElement(["regular", "emergency", "assessment", "follow_up"]),
        location: client?.emergencyContactPhone || "Client residence",
        checkInGpsCoordinates: Math.random() > 0.5 ? `${19.0760 + Math.random() * 0.1},${72.8777 + Math.random() * 0.1}` : null,
        checkOutGpsCoordinates: Math.random() > 0.5 ? `${19.0760 + Math.random() * 0.1},${72.8777 + Math.random() * 0.1}` : null,
        verificationMethod: getRandomElement(["gps", "qr_code", "client_confirmation"]),
        verificationData: JSON.stringify({ verified: true, timestamp: new Date() }),
        tasks: JSON.stringify([
          "Personal care", "Medication management", "Health monitoring"
        ]),
        completedTasks: JSON.stringify([
          "Personal care", "Medication management"
        ]),
        notes: `Visit ${Math.random() > 0.8 ? "completed successfully" : "routine, no issues"}.`,
        clientCondition: `Client ${getRandomElement(["stable", "improving", "needs attention"])}.`,
        incidentReport: Math.random() > 0.95 ? "Minor incident, resolved" : null,
        duration: 60 + Math.floor(Math.random() * 60), // 60-120 minutes
        plannedDuration: 90,
        actualDuration: Math.random() > 0.5 ? 60 + Math.floor(Math.random() * 60) : null,
        milesTraveled: String(5 + Math.random() * 20),
        transportationMode: getRandomElement(["car", "bike", "public_transport", "walking"]),
        weatherConditions: getRandomElement(["sunny", "cloudy", "rainy", "clear"]),
        emergencyContact: client?.emergencyContact,
        supervisorNotified: false,
        caregiverRating: Math.floor(3 + Math.random() * 3), // 3-5 rating
        createdAt: visitDate,
        updatedAt: new Date()
      });
    }
    
    await db.insert(visits).values(visitData);
    console.log(`✅ Created ${visitData.length} visits`);
    
    // Create sample shifts
    console.log("📅 Creating sample shifts...");
    const shiftData = [];
    
    for (let i = 0; i < 100; i++) {
      const careWorker = getRandomElement(careWorkers);
      const client = getRandomElement(clientsData);
      const carePlan = carePlanData.find(cp => cp.clientId === client.id) || getRandomElement(carePlanData);
      const shiftDate = new Date(Date.now() + (Math.random() - 0.5) * 60 * 24 * 60 * 60 * 1000); // +/- 30 days
      const startHour = 6 + Math.floor(Math.random() * 4) * 2; // 6, 8, 10, 12
      const duration = 4 + Math.floor(Math.random() * 4); // 4-8 hours
      
      shiftData.push({
        id: `shift_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        caregiverId: careWorker.id,
        clientId: client.id,
        carePlanId: carePlan?.id,
        shiftDate: shiftDate,
        startTime: new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour, 0),
        endTime: new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour + duration, 0),
        actualStartTime: shiftDate < new Date() && Math.random() > 0.3 ? 
          new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour, Math.floor(Math.random() * 30)) : null,
        actualEndTime: shiftDate < new Date() && Math.random() > 0.3 ? 
          new Date(shiftDate.getFullYear(), shiftDate.getMonth(), shiftDate.getDate(), startHour + duration, Math.floor(Math.random() * 30)) : null,
        status: shiftDate < new Date() ? "completed" : getRandomElement(["scheduled", "started"]) as any,
        shiftType: getRandomElement(["morning", "afternoon", "evening", "night"]),
        location: client.emergencyContactPhone || "Client residence",
        tasks: JSON.stringify([
          "Personal care", "Medication management", "Meal preparation", "Health monitoring"
        ]),
        notes: Math.random() > 0.7 ? "Shift notes: All tasks completed successfully" : null,
        supervisorId: getRandomElement(administrators)?.id,
        hourlyRate: String(500 + Math.floor(Math.random() * 500)),
        totalHours: String(duration),
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    
    await db.insert(shifts).values(shiftData);
    console.log(`✅ Created ${shiftData.length} shifts`);
    
    console.log("\n🎉 Comprehensive data seeding completed successfully!");
    console.log("════════════════════════════════════════════════════════");
    console.log("📊 Summary:");
    console.log(`   ✅ ${clientsData.length} Clients created`);
    console.log(`   ✅ ${staffUsers.length} Staff members created`);
    console.log(`      - ${staffUsers.filter(s => s.role === "care_team_member").length} Care Workers`);
    console.log(`      - ${staffUsers.filter(s => s.role === "implementor").length} Implementors`);
    console.log(`      - ${staffUsers.filter(s => s.role === "administrator").length} Administrators`);
    console.log(`      - ${staffUsers.filter(s => s.role === "hr").length} HR Managers`);
    console.log(`      - ${staffUsers.filter(s => s.role === "finance").length} Finance Managers`);
    console.log(`   ✅ ${referralData.length} Referrals created`);
    console.log(`   ✅ ${carePlanData.length} Care Plans created`);
    console.log(`   ✅ ${visitData.length} Visits scheduled/completed`);
    console.log(`   ✅ ${shiftData.length} Shifts created`);
    console.log(`   ✅ ${capacityData.length} Staff capacity records`);
    console.log("════════════════════════════════════════════════════════");
    console.log("\n📝 Sample Login Credentials:");
    console.log("════════════════════════════════════════════════════════");
    console.log("Clients:");
    for (let i = 1; i <= 5; i++) {
      console.log(`   Username: client${i}_test | Password: Client@${i}2025`);
    }
    console.log("\nCare Team Members:");
    for (let i = 1; i <= 5; i++) {
      console.log(`   Username: staff${i}_test | Password: Staff@${i}2025`);
    }
    console.log("\nImplementors:");
    for (let i = 31; i <= 35; i++) {
      console.log(`   Username: staff${i}_test | Password: Staff@${i}2025`);
    }
    console.log("\nAdministrators:");
    for (let i = 41; i <= 45; i++) {
      console.log(`   Username: staff${i}_test | Password: Staff@${i}2025`);
    }
    console.log("════════════════════════════════════════════════════════");
    
    return {
      clients: clientsData.length,
      staff: staffUsers.length,
      referrals: referralData.length,
      carePlans: carePlanData.length,
      visits: visitData.length,
      shifts: shiftData.length,
      capacityRecords: capacityData.length,
      districts: districtData.length
    };
    
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    throw error;
  }
}

// Export the function for use in routes
export default seedComprehensiveData;