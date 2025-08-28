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
    fullName: "Priya Menon",
    email: "gm@primacykeralahealthcare.in"
  },
  {
    username: "gm_kerala",
    password: "PIC_GM_Kerala_2025!",
    role: "general_manager",
    fullName: "Rajesh Nair",
    district: "Kerala",
    email: "gm.kerala@primacykeralahealthcare.in"
  },

  // Administrators by District
  {
    username: "admin_tvm",
    password: "PIC_Admin_TVM_2025!",
    role: "administrator",
    fullName: "Anitha Pillai",
    district: "Thiruvananthapuram",
    email: "admin.tvm@primacykeralahealthcare.in"
  },
  {
    username: "admin_kochi",
    password: "PIC_Admin_Kochi_2025!",
    role: "administrator",
    fullName: "Vishnu Menon",
    district: "Kochi",
    email: "admin.kochi@primacykeralahealthcare.in"
  },
  {
    username: "admin_kozhikode",
    password: "PIC_Admin_Kozhikode_2025!",
    role: "administrator",
    fullName: "Kavya Nambiar",
    district: "Kozhikode",
    email: "admin.kozhikode@primacykeralahealthcare.in"
  },
  {
    username: "admin_thrissur",
    password: "PIC_Admin_Thrissur_2025!",
    role: "administrator",
    fullName: "Suresh Varma",
    district: "Thrissur",
    email: "admin.thrissur@primacykeralahealthcare.in"
  },
  {
    username: "admin_kottayam",
    password: "PIC_Admin_Kottayam_2025!",
    role: "administrator",
    fullName: "Meera Panicker",
    district: "Kottayam",
    email: "admin.kottayam@primacykeralahealthcare.in"
  },

  // Implementors/Support Coordinators
  {
    username: "impl_tvm_01",
    password: "PIC_Impl_TVM_01_2025!",
    role: "implementor",
    fullName: "Sneha Pillai",
    district: "Thiruvananthapuram",
    email: "impl.tvm.01@primacykeralahealthcare.in"
  },
  {
    username: "impl_tvm_02",
    password: "PIC_Impl_TVM_02_2025!",
    role: "implementor",
    fullName: "Rohit Menon",
    district: "Thiruvananthapuram",
    email: "impl.tvm.02@primacykeralahealthcare.in"
  },
  {
    username: "impl_kochi_01",
    password: "PIC_Impl_Kochi_01_2025!",
    role: "implementor",
    fullName: "Neha Varma",
    district: "Kochi",
    email: "impl.kochi.01@primacykeralahealthcare.in"
  },
  {
    username: "impl_kozhikode_01",
    password: "PIC_Impl_Kozhikode_01_2025!",
    role: "implementor",
    fullName: "Arun Nair",
    district: "Kozhikode",
    email: "impl.kozhikode.01@primacykeralahealthcare.in"
  },

  // Care Team Members
  {
    username: "care_tvm_01",
    password: "PIC_Care_TVM_01_2025!",
    role: "care_team_member",
    fullName: "Sunitha Nair",
    district: "Thiruvananthapuram",
    email: "care.tvm.01@primacykeralahealthcare.in"
  },
  {
    username: "care_tvm_02",
    password: "PIC_Care_TVM_02_2025!",
    role: "care_team_member",
    fullName: "Ravi Pillai",
    district: "Thiruvananthapuram",
    email: "care.tvm.02@primacykeralahealthcare.in"
  },
  {
    username: "care_kochi_01",
    password: "PIC_Care_Kochi_01_2025!",
    role: "care_team_member",
    fullName: "Priya Menon",
    district: "Kochi",
    email: "care.kochi.01@primacykeralahealthcare.in"
  },
  {
    username: "care_kozhikode_01",
    password: "PIC_Care_Kozhikode_01_2025!",
    role: "care_team_member",
    fullName: "Suresh Kumar",
    district: "Kozhikode",
    email: "care.kozhikode.01@primacykeralahealthcare.in"
  },

  // HR Staff
  {
    username: "hr_central",
    password: "PIC_HR_Central_2025!",
    role: "hr",
    fullName: "Lakshmi Menon",
    email: "hr@primacykeralahealthcare.in"
  },
  {
    username: "hr_tvm",
    password: "PIC_HR_TVM_2025!",
    role: "hr",
    fullName: "Amit Nair",
    district: "Thiruvananthapuram",
    email: "hr.tvm@primacykeralahealthcare.in"
  },

  // Finance Staff
  {
    username: "finance_central",
    password: "PIC_Finance_Central_2025!",
    role: "finance",
    fullName: "Deepak Pillai",
    email: "finance@primacykeralahealthcare.in"
  },
  {
    username: "finance_kochi",
    password: "PIC_Finance_Kochi_2025!",
    role: "finance",
    fullName: "Rashmi Varma",
    district: "Kochi",
    email: "finance.kochi@primacykeralahealthcare.in"
  },

  // Client Demo Accounts
  {
    username: "client_demo_01",
    password: "PIC_Client_Demo_01_2025!",
    role: "client",
    fullName: "Krishnan Nair",
    district: "Thiruvananthapuram",
    email: "client.demo.01@example.com"
  },
  {
    username: "client_demo_02",
    password: "PIC_Client_Demo_02_2025!",
    role: "client",
    fullName: "Sushma Menon",
    district: "Kochi",
    email: "client.demo.02@example.com"
  },

  // Family Member Demo Accounts
  {
    username: "family_demo_01",
    password: "PIC_Family_Demo_01_2025!",
    role: "family_member",
    fullName: "Aditi Nair",
    district: "Thiruvananthapuram",
    email: "family.demo.01@example.com"
  },
  {
    username: "family_demo_02",
    password: "PIC_Family_Demo_02_2025!",
    role: "family_member",
    fullName: "Kiran Menon",
    district: "Kochi",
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