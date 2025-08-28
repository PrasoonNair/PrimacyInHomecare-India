import { AuthService } from "./authService";

// Simplified test credentials for easier access
export const testCredentials = [
  // Easy Access Credentials
  { username: "admin", password: "admin123", role: "general_manager", name: "Super Admin", email: "admin@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "manager", password: "manager123", role: "general_manager", name: "General Manager", email: "manager@primacykeralahealthcare.in", district: "Kerala" },
  
  // Role-based simple credentials
  { username: "administrator", password: "admin123", role: "administrator", name: "Admin User", email: "administrator@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "implementor", password: "impl123", role: "implementor", name: "Implementor User", email: "implementor@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "caregiver", password: "care123", role: "care_team_member", name: "Care Team Member", email: "caregiver@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "client", password: "client123", role: "client", name: "Test Client", email: "client@gmail.com", district: "Thiruvananthapuram" },
  { username: "family", password: "family123", role: "family_member", name: "Family Member", email: "family@gmail.com", district: "Thiruvananthapuram" },
  { username: "hr", password: "hr123", role: "hr", name: "HR Manager", email: "hr@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "finance", password: "finance123", role: "finance", name: "Finance Manager", email: "finance@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  
  // District-specific administrators
  { username: "tvm_admin", password: "admin123", role: "administrator", name: "TVM Administrator", email: "tvm.admin@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "kochi_admin", password: "admin123", role: "administrator", name: "Kochi Administrator", email: "kochi.admin@primacykeralahealthcare.in", district: "Kochi" },
  
  // Quick test accounts
  { username: "test", password: "test123", role: "general_manager", name: "Test User", email: "test@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "demo", password: "demo123", role: "administrator", name: "Demo User", email: "demo@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
  { username: "user", password: "user123", role: "care_team_member", name: "Regular User", email: "user@primacykeralahealthcare.in", district: "Thiruvananthapuram" },
];

export async function seedSimplifiedCredentials(): Promise<void> {
  console.log('🔑 Seeding simplified test credentials...');
  
  const authService = AuthService.getInstance();
  let createdCount = 0;
  let skippedCount = 0;
  
  for (const cred of testCredentials) {
    try {
      const existingUser = await authService.getRoleCredentialByUsernameAndRole(cred.username, cred.role as any);
      if (existingUser) {
        console.log(`⚠️  Skipped ${cred.username} (${cred.role}) - already exists`);
        skippedCount++;
        continue;
      }
      
      await authService.createRoleCredential(
        cred.username,
        cred.password,
        cred.role,
        cred.name,
        cred.district,
        cred.email
      );
      
      console.log(`✅ Created ${cred.username} (${cred.role}) - Password: ${cred.password}`);
      createdCount++;
    } catch (error) {
      console.error(`❌ Error creating ${cred.username}:`, error);
    }
  }
  
  console.log(`🎯 Simplified credentials seeding completed: ${createdCount} created, ${skippedCount} skipped\n`);
  
  // Print simple login guide
  console.log('📋 SIMPLIFIED LOGIN GUIDE:');
  console.log('==================================================');
  console.log('EASY ACCESS CREDENTIALS (Username / Password):');
  console.log('---');
  console.log('🔧 Super Admin: admin / admin123');
  console.log('👔 Administrator: administrator / admin123');
  console.log('🏥 Implementor: implementor / impl123');
  console.log('👩‍⚕️ Caregiver: caregiver / care123');
  console.log('🏠 Client: client / client123');
  console.log('👨‍👩‍👧‍👦 Family: family / family123');
  console.log('💼 HR: hr / hr123');
  console.log('💰 Finance: finance / finance123');
  console.log('---');
  console.log('🧪 Quick Test: test / test123');
  console.log('🎭 Demo: demo / demo123');
  console.log('👤 User: user / user123');
  console.log('==================================================\n');
}