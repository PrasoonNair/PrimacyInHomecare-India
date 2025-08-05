import { seedRoleCredentials } from "./seedRoleCredentials";

export async function initializeAuthentication(): Promise<void> {
  console.log("🚀 Initializing MyCareTeam Authentication System...");
  
  try {
    await seedRoleCredentials();
    console.log("✅ Authentication system initialized successfully");
  } catch (error) {
    console.error("❌ Failed to initialize authentication system:", error);
    throw error;
  }
}