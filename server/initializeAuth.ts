import { seedRoleCredentials } from "./seedRoleCredentials";
import { seedSimplifiedCredentials } from "./simplifiedCredentials";

export async function initializeAuthentication(): Promise<void> {
  console.log("🚀 Initializing MyCareTeam Authentication System...");
  
  try {
    // Seed simplified test credentials first
    await seedSimplifiedCredentials();
    
    // Also seed the original role credentials for compatibility
    // await seedRoleCredentials();
    console.log("✅ Authentication system initialized successfully");
  } catch (error) {
    console.error("❌ Failed to initialize authentication system:", error);
    throw error;
  }
}