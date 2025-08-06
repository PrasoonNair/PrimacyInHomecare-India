import { authService } from "./authService";

interface RoleCredentialSeed {
  username: string;
  password: string;
  role: string;
  fullName: string;
  district?: string;
  email?: string;
}

// Default role-based credentials as defined in the CMS documentation
export const defaultRoleCredentials: RoleCredentialSeed[] = [
  // General Manager (Super Admin)
  {
    username: "gm_admin",
    password: "PIC_GM_2025!",
    role: "general_manager",
    fullName: "Priya Sharma",
    email: "gm@primacyinhomecare.in"
  },
  {
    username: "gm_mumbai",
    password: "PIC_GM_Mumbai_2025!",
    role: "general_manager",
    fullName: "Rajesh Kumar",
    district: "Mumbai",
    email: "gm.mumbai@primacyinhomecare.in"
  },

  // Administrators by District
  {
    username: "admin_mumbai",
    password: "PIC_Admin_Mumbai_2025!",
    role: "administrator",
    fullName: "Anita Desai",
    district: "Mumbai",
    email: "admin.mumbai@primacyinhomecare.in"
  },
  {
    username: "admin_delhi",
    password: "PIC_Admin_Delhi_2025!",
    role: "administrator",
    fullName: "Vikram Singh",
    district: "Delhi",
    email: "admin.delhi@primacyinhomecare.in"
  },
  {
    username: "admin_bangalore",
    password: "PIC_Admin_Bangalore_2025!",
    role: "administrator",
    fullName: "Kavya Nair",
    district: "Bangalore",
    email: "admin.bangalore@primacyinhomecare.in"
  },
  {
    username: "admin_pune",
    password: "PIC_Admin_Pune_2025!",
    role: "administrator",
    fullName: "Suresh Patil",
    district: "Pune",
    email: "admin.pune@primacyinhomecare.in"
  },
  {
    username: "admin_chennai",
    password: "PIC_Admin_Chennai_2025!",
    role: "administrator",
    fullName: "Meera Krishnan",
    district: "Chennai",
    email: "admin.chennai@primacyinhomecare.in"
  },

  // Implementors/Support Coordinators
  {
    username: "impl_mumbai_01",
    password: "PIC_Impl_Mumbai_01_2025!",
    role: "implementor",
    fullName: "Sneha Joshi",
    district: "Mumbai",
    email: "impl.mumbai.01@primacyinhomecare.in"
  },
  {
    username: "impl_mumbai_02",
    password: "PIC_Impl_Mumbai_02_2025!",
    role: "implementor",
    fullName: "Rohit Mehta",
    district: "Mumbai",
    email: "impl.mumbai.02@primacyinhomecare.in"
  },
  {
    username: "impl_delhi_01",
    password: "PIC_Impl_Delhi_01_2025!",
    role: "implementor",
    fullName: "Neha Gupta",
    district: "Delhi",
    email: "impl.delhi.01@primacyinhomecare.in"
  },
  {
    username: "impl_bangalore_01",
    password: "PIC_Impl_Bangalore_01_2025!",
    role: "implementor",
    fullName: "Arun Kumar",
    district: "Bangalore",
    email: "impl.bangalore.01@primacyinhomecare.in"
  },

  // Care Team Members
  {
    username: "care_mumbai_01",
    password: "PIC_Care_Mumbai_01_2025!",
    role: "care_team_member",
    fullName: "Sunita Yadav",
    district: "Mumbai",
    email: "care.mumbai.01@primacyinhomecare.in"
  },
  {
    username: "care_mumbai_02",
    password: "PIC_Care_Mumbai_02_2025!",
    role: "care_team_member",
    fullName: "Ravi Sharma",
    district: "Mumbai",
    email: "care.mumbai.02@primacyinhomecare.in"
  },
  {
    username: "care_delhi_01",
    password: "PIC_Care_Delhi_01_2025!",
    role: "care_team_member",
    fullName: "Pooja Agarwal",
    district: "Delhi",
    email: "care.delhi.01@primacyinhomecare.in"
  },
  {
    username: "care_bangalore_01",
    password: "PIC_Care_Bangalore_01_2025!",
    role: "care_team_member",
    fullName: "Suresh Reddy",
    district: "Bangalore",
    email: "care.bangalore.01@primacyinhomecare.in"
  },

  // HR Staff
  {
    username: "hr_central",
    password: "PIC_HR_Central_2025!",
    role: "hr",
    fullName: "Lakshmi Iyer",
    email: "hr@primacyinhomecare.in"
  },
  {
    username: "hr_mumbai",
    password: "PIC_HR_Mumbai_2025!",
    role: "hr",
    fullName: "Amit Jain",
    district: "Mumbai",
    email: "hr.mumbai@primacyinhomecare.in"
  },

  // Finance Staff
  {
    username: "finance_central",
    password: "PIC_Finance_Central_2025!",
    role: "finance",
    fullName: "Deepak Agarwal",
    email: "finance@primacyinhomecare.in"
  },
  {
    username: "finance_mumbai",
    password: "PIC_Finance_Mumbai_2025!",
    role: "finance",
    fullName: "Rashni Shah",
    district: "Mumbai",
    email: "finance.mumbai@primacyinhomecare.in"
  },

  // Client Demo Accounts
  {
    username: "client_demo_01",
    password: "PIC_Client_Demo_01_2025!",
    role: "client",
    fullName: "Ramesh Patel",
    district: "Mumbai",
    email: "client.demo.01@example.com"
  },
  {
    username: "client_demo_02",
    password: "PIC_Client_Demo_02_2025!",
    role: "client",
    fullName: "Sushma Krishnan",
    district: "Bangalore",
    email: "client.demo.02@example.com"
  },

  // Family Member Demo Accounts
  {
    username: "family_demo_01",
    password: "PIC_Family_Demo_01_2025!",
    role: "family_member",
    fullName: "Aditi Patel",
    district: "Mumbai",
    email: "family.demo.01@example.com"
  },
  {
    username: "family_demo_02",
    password: "PIC_Family_Demo_02_2025!",
    role: "family_member",
    fullName: "Kiran Krishnan",
    district: "Bangalore",
    email: "family.demo.02@example.com"
  }
];

export async function seedRoleCredentials(): Promise<void> {
  console.log("🔐 Seeding role-based credentials...");
  
  let created = 0;
  let skipped = 0;

  for (const credentialData of defaultRoleCredentials) {
    try {
      await authService.createRoleCredential(
        credentialData.username,
        credentialData.password,
        credentialData.role,
        credentialData.fullName,
        credentialData.district,
        credentialData.email
      );
      created++;
      console.log(`✅ Created credential for ${credentialData.username} (${credentialData.role})`);
    } catch (error: any) {
      if (error.message?.includes('duplicate') || error.code === '23505') {
        skipped++;
        console.log(`⚠️  Skipped ${credentialData.username} (already exists)`);
      } else {
        console.error(`❌ Failed to create credential for ${credentialData.username}:`, error.message);
      }
    }
  }

  console.log(`🎯 Role credentials seeding completed: ${created} created, ${skipped} skipped`);
  console.log("\n📋 Login Information Summary:");
  console.log("=".repeat(50));
  
  const roleGroups = defaultRoleCredentials.reduce((acc, cred) => {
    if (!acc[cred.role]) acc[cred.role] = [];
    acc[cred.role].push(cred);
    return acc;
  }, {} as Record<string, RoleCredentialSeed[]>);

  Object.entries(roleGroups).forEach(([role, credentials]) => {
    console.log(`\n${role.toUpperCase().replace('_', ' ')}:`);
    credentials.forEach(cred => {
      console.log(`  Username: ${cred.username}`);
      console.log(`  Password: ${cred.password}`);
      console.log(`  Name: ${cred.fullName}`);
      if (cred.district) console.log(`  District: ${cred.district}`);
      console.log(`  ---`);
    });
  });
}