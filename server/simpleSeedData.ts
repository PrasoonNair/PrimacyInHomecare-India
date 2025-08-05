import { db } from "./db";
import { users } from "@shared/schema";

export async function seedSimpleTestData() {
  console.log("Adding simple test data for dashboard visibility...");

  try {
    // Add a few simple users for testing - using basic fields only
    const simpleUsers = [
      {
        email: "admin.test@example.com",
        firstName: "Test",
        lastName: "Admin",
        role: "administrator" as const,
        status: "active" as const,
        replitUserId: "test_admin_1"
      },
      {
        email: "manager.test@example.com", 
        firstName: "Test",
        lastName: "Manager",
        role: "general_manager" as const,
        status: "active" as const,
        replitUserId: "test_gm_1"
      },
      {
        email: "implementor.test@example.com",
        firstName: "Test", 
        lastName: "Implementor",
        role: "implementor" as const,
        status: "active" as const,
        replitUserId: "test_impl_1"
      },
      {
        email: "nurse.test@example.com",
        firstName: "Test",
        lastName: "Nurse", 
        role: "care_team_member" as const,
        status: "active" as const,
        replitUserId: "test_ctm_1"
      },
      {
        email: "finance.test@example.com",
        firstName: "Test",
        lastName: "Finance", 
        role: "finance" as const,
        status: "active" as const,
        replitUserId: "test_finance_1"
      },
      {
        email: "hr.test@example.com",
        firstName: "Test",
        lastName: "HR", 
        role: "hr" as const,
        status: "active" as const,
        replitUserId: "test_hr_1"
      }
    ];

    // Insert test users
    await db.insert(users).values(simpleUsers).onConflictDoUpdate({
      target: users.email,
      set: { status: 'active' as const }
    });

    // Get count of all users for statistics
    const allUsers = await db.select().from(users);
    
    console.log("Simple test data added successfully!");
    console.log(`Total users in system: ${allUsers.length}`);
    console.log("Test users by role:");
    const roleCounts = allUsers.reduce((acc: Record<string, number>, user) => {
      acc[user.role || 'unknown'] = (acc[user.role || 'unknown'] || 0) + 1;
      return acc;
    }, {});
    console.log(roleCounts);

    return {
      message: "Test data seeded successfully",
      totalUsers: allUsers.length,
      roleDistribution: roleCounts,
      testUsersAdded: simpleUsers.length
    };

  } catch (error) {
    console.error("Error adding simple test data:", error);
    throw error;
  }
}