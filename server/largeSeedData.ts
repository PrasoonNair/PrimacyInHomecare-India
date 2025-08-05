import { db } from "./db";
import { users, clients, referrals, alerts, notifications } from "@shared/schema";

// Helper functions for generating realistic data
const firstNames = {
  male: ["Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan", "Krishna", "Ishaan", "Rajesh", "Suresh", "Mahesh", "Ramesh", "Dinesh", "Mukesh", "Naresh", "Umesh", "Ganesh", "Hitesh", "Rakesh", "Lokesh", "Yogesh", "Ankit", "Aryan", "Harsh", "Karan", "Kunal", "Manish", "Nikhil", "Pranay", "Raghav", "Rohit", "Saket", "Tarun", "Varun", "Yash", "Abhimanyu", "Aakash", "Atharv", "Darsh", "Kabir", "Kiaan", "Rudra", "Shivansh"],
  female: ["Saanvi", "Ananya", "Aadya", "Kiara", "Diya", "Pihu", "Prisha", "Inaya", "Riya", "Aadhya", "Kavya", "Ira", "Myra", "Anika", "Aarohi", "Sara", "Pari", "Fatima", "Aarvi", "Mehak", "Nisha", "Pooja", "Priya", "Rashni", "Simran", "Sunita", "Swati", "Ujjwala", "Vandana", "Asha", "Deepa", "Geeta", "Kavita", "Leela", "Meera", "Neeta", "Reeta", "Seeta", "Veena", "Rekha", "Shobha", "Aditi", "Avni", "Ishika", "Khushi", "Tara"]
};

const lastNames = ["Sharma", "Verma", "Singh", "Kumar", "Gupta", "Agarwal", "Mishra", "Jain", "Bansal", "Agrawal", "Goyal", "Mittal", "Joshi", "Tiwari", "Saxena", "Garg", "Singhal", "Arora", "Mahajan", "Sinha", "Chopra", "Bhatia", "Malhotra", "Khanna", "Sethi", "Shah", "Patel", "Modi", "Thakur", "Yadav", "Pandey", "Srivastava", "Shukla", "Dwivedi", "Tripathi", "Chaturvedi", "Bhargava", "Rastogi", "Kapoor", "Mehra", "Nair", "Menon", "Iyer", "Krishnan", "Reddy", "Rao", "Naidu", "Chowdhury", "Mukherjee", "Ghosh"];

const cities = ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", "Kolkata", "Pune", "Jaipur", "Lucknow", "Kanpur", "Nagpur", "Indore", "Thane", "Bhopal", "Patna", "Vadodara", "Ghaziabad"];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generatePhoneNumber(): string {
  const number = Math.floor(1000000000 + Math.random() * 9000000000);
  return `+91-${number}`;
}

function generateEmail(firstName: string, lastName: string, domain?: string): string {
  const domains = domain ? [domain] : ["gmail.com", "yahoo.com", "outlook.com"];
  const selectedDomain = getRandomElement(domains);
  const randomNum = Math.floor(Math.random() * 999);
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomNum}@${selectedDomain}`;
}

export async function seedLargeDataSet() {
  console.log("Starting large dataset seeding (800+ entities)...");
  const startTime = Date.now();

  try {
    let totalUsers = 0;
    let totalClients = 0;
    let totalReferrals = 0;
    let totalAlerts = 0;
    let totalNotifications = 0;

    // 1. Generate 50 Admin Users
    console.log("Creating 50 admin users...");
    const adminUsers = [];
    const adminRoles = ["administrator", "general_manager", "hr", "finance"] as const;
    
    for (let i = 0; i < 50; i++) {
      const isGender = Math.random() > 0.5 ? "male" : "female";
      const firstName = getRandomElement(firstNames[isGender]);
      const lastName = getRandomElement(lastNames);
      const role = getRandomElement(adminRoles);
      
      adminUsers.push({
        email: generateEmail(firstName, lastName, "mycareTeam.in"),
        firstName,
        lastName,
        role: role,
        status: "active" as const,
        phoneNumber: generatePhoneNumber(),
        address: `${Math.floor(Math.random() * 999) + 1}, ${getRandomElement(cities)}`,
        district: getRandomElement(cities),
        language: getRandomElement(["en", "hi", "ml"]) as const,
        replitUserId: `admin_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`
      });
    }

    await db.insert(users).values(adminUsers).onConflictDoUpdate({
      target: users.email,
      set: { status: 'active' as const }
    });
    totalUsers += 50;

    // 2. Generate 150 Care Staff
    console.log("Creating 150 care staff...");
    const careStaff = [];
    const careRoles = ["care_team_member", "implementor"] as const;
    
    for (let i = 0; i < 150; i++) {
      const isGender = Math.random() > 0.5 ? "male" : "female";
      const firstName = getRandomElement(firstNames[isGender]);
      const lastName = getRandomElement(lastNames);
      const role = getRandomElement(careRoles);
      
      careStaff.push({
        email: generateEmail(firstName, lastName),
        firstName,
        lastName,
        role: role,
        status: getRandomElement(["active", "inactive"]) as const,
        phoneNumber: generatePhoneNumber(),
        address: `${Math.floor(Math.random() * 999) + 1}, ${getRandomElement(cities)}`,
        district: getRandomElement(cities),
        language: getRandomElement(["en", "hi", "ml"]) as const,
        replitUserId: `staff_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`
      });
    }

    await db.insert(users).values(careStaff).onConflictDoUpdate({
      target: users.email,
      set: { status: 'active' as const }
    });
    totalUsers += 150;

    // 3. Generate 300 Client Users
    console.log("Creating 300 client users...");
    const clientUsers = [];
    
    for (let i = 0; i < 300; i++) {
      const isGender = Math.random() > 0.5 ? "male" : "female";
      const firstName = getRandomElement(firstNames[isGender]);
      const lastName = getRandomElement(lastNames);
      
      clientUsers.push({
        email: generateEmail(firstName, lastName),
        firstName,
        lastName,
        role: "client" as const,
        status: getRandomElement(["active", "inactive"]) as const,
        phoneNumber: generatePhoneNumber(),
        address: `${Math.floor(Math.random() * 999) + 1}, ${getRandomElement(cities)}`,
        district: getRandomElement(cities),
        language: getRandomElement(["en", "hi", "ml"]) as const,
        replitUserId: `client_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`
      });
    }

    await db.insert(users).values(clientUsers).onConflictDoUpdate({
      target: users.email,
      set: { status: 'active' as const }
    });
    totalUsers += 300;

    // 4. Generate 300 Family Member Users
    console.log("Creating 300 family member users...");
    const familyUsers = [];
    
    for (let i = 0; i < 300; i++) {
      const isGender = Math.random() > 0.5 ? "male" : "female";
      const firstName = getRandomElement(firstNames[isGender]);
      const lastName = getRandomElement(lastNames);
      
      familyUsers.push({
        email: generateEmail(firstName, lastName),
        firstName,
        lastName,
        role: "family_member" as const,
        status: getRandomElement(["active", "inactive"]) as const,
        phoneNumber: generatePhoneNumber(),
        address: `${Math.floor(Math.random() * 999) + 1}, ${getRandomElement(cities)}`,
        district: getRandomElement(cities),
        language: getRandomElement(["en", "hi", "ml"]) as const,
        replitUserId: `family_${i + 1}_${Date.now()}_${Math.floor(Math.random() * 1000)}`
      });
    }

    await db.insert(users).values(familyUsers).onConflictDoUpdate({
      target: users.email,
      set: { status: 'active' as const }
    });
    totalUsers += 300;

    // 5. Create client profiles for the client users
    console.log("Creating 300 client profiles...");
    const allUsers = await db.select().from(users);
    const clientUsersList = allUsers.filter(u => u.role === 'client');
    const clientProfiles = [];
    
    for (let i = 0; i < Math.min(300, clientUsersList.length); i++) {
      const user = clientUsersList[i];
      const birthYear = 1940 + Math.floor(Math.random() * 50); // Ages 30-85
      
      clientProfiles.push({
        userId: user.replitUserId || `client_${i + 1}`,
        firstName: user.firstName || "Client",
        lastName: user.lastName || "User",
        phoneNumber: user.phoneNumber || generatePhoneNumber(),
        dateOfBirth: new Date(birthYear, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        gender: Math.random() > 0.5 ? "male" as const : "female" as const,
        address: user.address || `${getRandomElement(cities)}, India`,
        emergencyContact: generatePhoneNumber(),
        medicalConditions: getRandomElement(["Diabetes", "Hypertension", "Heart Disease", "Arthritis", "COPD"])
      });
    }

    await db.insert(clients).values(clientProfiles).onConflictDoUpdate({
      target: clients.userId,
      set: { emergencyContact: clientProfiles[0]?.emergencyContact || "+91-9999999999" }
    });
    totalClients = clientProfiles.length;

    // 6. Create referrals for some clients
    console.log("Creating referrals...");
    const implementors = allUsers.filter(u => u.role === 'implementor');
    const insertedClients = await db.select().from(clients);
    const referralData = [];
    
    const clientsWithReferrals = insertedClients.slice(0, Math.floor(insertedClients.length * 0.4)); // 40% have referrals
    
    for (const client of clientsWithReferrals) {
      const assignedImplementor = getRandomElement(implementors);
      
      referralData.push({
        clientId: client.id,
        urgency: getRandomElement(["low", "medium", "high"]) as const,
        priority: getRandomElement(["low", "medium", "high"]) as const,
        medicalCondition: client.medicalConditions || "General care needed",
        requestedServices: ["Nursing Care", "Physical Therapy"],
        referralSource: getRandomElement(["Hospital", "Family", "Doctor"]),
        assignedTo: assignedImplementor?.id,
        status: getRandomElement(["new", "assigned", "in_progress", "completed"]) as const,
        notes: `Referral for ${client.firstName} ${client.lastName} - ${client.medicalConditions || 'general care'}`
      });
    }

    if (referralData.length > 0) {
      await db.insert(referrals).values(referralData).onConflictDoUpdate({
        target: referrals.clientId,
        set: { status: referralData[0].status }
      });
      totalReferrals = referralData.length;
    }

    // 7. Create alerts for high priority cases
    console.log("Creating alerts...");
    const highPriorityReferrals = referralData.filter(r => r.priority === 'high');
    const alertData = [];
    
    for (let i = 0; i < Math.min(15, highPriorityReferrals.length); i++) {
      const referral = highPriorityReferrals[i];
      const assignedUser = implementors.find(u => u.id === referral.assignedTo) || getRandomElement(implementors);
      
      if (assignedUser) {
        alertData.push({
          title: `High Priority Referral Alert`,
          message: `Urgent case: ${referral.medicalCondition}`,
          type: "high_priority_referral",
          priority: "high" as const,
          status: "active" as const,
          assignedTo: assignedUser.id,
          relatedEntityId: referral.clientId,
          relatedEntityType: "referral"
        });
      }
    }

    if (alertData.length > 0) {
      await db.insert(alerts).values(alertData).onConflictDoUpdate({
        target: [alerts.title, alerts.assignedTo],
        set: { status: 'active' as const }
      });
      totalAlerts = alertData.length;
    }

    // 8. Create notifications for users
    console.log("Creating notifications...");
    const notificationData = [];
    const activeImplementors = implementors.slice(0, 20); // First 20 implementors
    
    for (const user of activeImplementors) {
      notificationData.push({
        userId: user.id,
        title: "New Assignment",
        message: `You have been assigned a new case`,
        type: "referral_assignment",
        isRead: Math.random() > 0.7, // 30% read
        relatedEntityId: getRandomElement(insertedClients).id,
        relatedEntityType: "referral"
      });
    }

    if (notificationData.length > 0) {
      await db.insert(notifications).values(notificationData).onConflictDoUpdate({
        target: [notifications.title, notifications.userId],
        set: { isRead: false }
      });
      totalNotifications = notificationData.length;
    }

    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;

    const result = {
      message: "Large dataset seeding completed successfully",
      duration: `${duration.toFixed(2)} seconds`,
      breakdown: {
        adminUsers: 50,
        careStaff: 150,
        clients: 300,
        familyMembers: 300,
        totalUsers,
        totalClients,
        totalReferrals,
        totalAlerts,
        totalNotifications
      },
      summary: `Successfully created ${totalUsers} users, ${totalClients} client profiles, ${totalReferrals} referrals, ${totalAlerts} alerts, and ${totalNotifications} notifications`
    };

    console.log("\n=== LARGE DATASET SEEDING COMPLETED ===");
    console.log(`Duration: ${duration.toFixed(2)} seconds`);
    console.log(`Total Users: ${totalUsers}`);
    console.log(`- Admin Users: 50`);
    console.log(`- Care Staff: 150`);
    console.log(`- Clients: 300`);
    console.log(`- Family Members: 300`);
    console.log(`Client Profiles: ${totalClients}`);
    console.log(`Referrals: ${totalReferrals}`);
    console.log(`Alerts: ${totalAlerts}`);
    console.log(`Notifications: ${totalNotifications}`);
    console.log("==========================================\n");

    return result;

  } catch (error) {
    console.error("Error in large dataset seeding:", error);
    throw error;
  }
}