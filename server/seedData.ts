import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';

// Helper function to hash passwords
const hashPassword = async (password: string) => bcrypt.hash(password, 10);

// Generate demo users for each role
export const generateDemoUsers = async () => {
  const hashedPassword = await hashPassword('Password123!');
  const now = new Date();
  
  return {
    // Organizations
    organizations: [
      {
        id: 'org-1',
        name: 'CMS India Healthcare',
        code: 'CMSI',
        type: 'primary',
        address: 'Mumbai, Maharashtra',
        phone: '+91-22-12345678',
        email: 'admin@cmsindia.com',
        website: 'www.cmsindia.com',
        gstNumber: '27AAGCC2308A1ZH',
        panNumber: 'AAGCC2308A',
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Franchises
    franchises: [
      {
        id: 'franchise-1',
        organizationId: 'org-1',
        name: 'Mumbai West Franchise',
        code: 'MUM-W',
        address: 'Andheri West, Mumbai',
        phone: '+91-22-26789012',
        email: 'mumbai.west@cmsindia.com',
        postcodeRanges: ['400001-400099'],
        gstNumber: '27AABCF2308A1ZH',
        panNumber: 'AABCF2308A',
        bankDetails: 'HDFC Bank, Account: 50100234567890',
        agreementStartDate: now,
        agreementEndDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
        commissionRate: 15,
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'franchise-2',
        organizationId: 'org-1',
        name: 'Delhi NCR Franchise',
        code: 'DEL-NCR',
        address: 'Connaught Place, New Delhi',
        phone: '+91-11-23456789',
        email: 'delhi.ncr@cmsindia.com',
        postcodeRanges: ['110001-110099'],
        gstNumber: '07AABCF2308A1ZH',
        panNumber: 'AABCF2308B',
        bankDetails: 'ICICI Bank, Account: 60100234567890',
        agreementStartDate: now,
        agreementEndDate: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000),
        commissionRate: 12,
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Districts
    districts: [
      {
        id: 'district-1',
        franchiseId: 'franchise-1',
        name: 'Mumbai West - Zone 1',
        code: 'MW-Z1',
        postcodeRanges: ['400001-400030'],
        managerId: 'user-district-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'district-2',
        franchiseId: 'franchise-1',
        name: 'Mumbai West - Zone 2',
        code: 'MW-Z2',
        postcodeRanges: ['400031-400060'],
        managerId: 'user-district-2',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'district-3',
        franchiseId: 'franchise-2',
        name: 'Delhi Central',
        code: 'DEL-C',
        postcodeRanges: ['110001-110050'],
        managerId: 'user-district-3',
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Branches
    branches: [
      {
        id: 'branch-1',
        districtId: 'district-1',
        name: 'Andheri Branch',
        code: 'AND-01',
        address: 'Andheri Station Road, Mumbai',
        phone: '+91-22-26789100',
        email: 'andheri@cmsindia.com',
        postcodes: ['400047', '400053', '400058'],
        managerId: 'user-branch-1',
        capacity: 100,
        currentLoad: 45,
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'branch-2',
        districtId: 'district-1',
        name: 'Bandra Branch',
        code: 'BAN-01',
        address: 'Bandra Kurla Complex, Mumbai',
        phone: '+91-22-26789200',
        email: 'bandra@cmsindia.com',
        postcodes: ['400050', '400051', '400052'],
        managerId: 'user-branch-2',
        capacity: 80,
        currentLoad: 30,
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'branch-3',
        districtId: 'district-3',
        name: 'Connaught Place Branch',
        code: 'CP-01',
        address: 'Connaught Place, New Delhi',
        phone: '+91-11-23456800',
        email: 'cp@cmsindia.com',
        postcodes: ['110001', '110002', '110003'],
        managerId: 'user-branch-3',
        capacity: 120,
        currentLoad: 60,
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Roles
    roles: [
      {
        id: 'role-super-admin',
        name: 'Super Admin',
        code: 'super-admin',
        description: 'System administrator with full access',
        level: 1,
        permissions: ['*'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'role-org-admin',
        name: 'Organization Admin',
        code: 'org-admin',
        description: 'Organization level administrator',
        level: 2,
        permissions: ['manage_franchises', 'view_all_reports', 'manage_kpis', 'manage_workflows'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'role-franchise-owner',
        name: 'Franchise Owner',
        code: 'franchise-owner',
        description: 'Franchise level owner/administrator',
        level: 3,
        permissions: ['manage_districts', 'view_franchise_reports', 'manage_franchise_staff', 'approve_care_plans'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'role-district-manager',
        name: 'District Manager',
        code: 'district-manager',
        description: 'District level manager',
        level: 4,
        permissions: ['manage_branches', 'view_district_reports', 'manage_district_staff', 'review_care_plans'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'role-branch-manager',
        name: 'Branch Manager',
        code: 'branch-manager',
        description: 'Branch level manager',
        level: 5,
        permissions: ['manage_branch_staff', 'manage_clients', 'manage_rosters', 'create_care_plans'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'role-care-coordinator',
        name: 'Care Coordinator',
        code: 'care-coordinator',
        description: 'Care coordination staff',
        level: 6,
        permissions: ['manage_assessments', 'create_care_plans', 'manage_rosters', 'view_client_reports'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'role-caregiver',
        name: 'Caregiver',
        code: 'caregiver',
        description: 'Direct care provider',
        level: 7,
        permissions: ['view_assigned_clients', 'create_care_notes', 'view_rosters', 'update_timesheets'],
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Users - Demo users for each role
    users: [
      // Super Admin
      {
        id: 'user-super-admin',
        username: 'superadmin',
        email: 'superadmin@cmsindia.com',
        name: 'System Administrator',
        password: hashedPassword,
        phone: '+91-9876543210',
        roleId: 'role-super-admin',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      // Organization Admin
      {
        id: 'user-org-admin',
        username: 'orgadmin',
        email: 'orgadmin@cmsindia.com',
        name: 'Rajesh Kumar',
        password: hashedPassword,
        phone: '+91-9876543211',
        roleId: 'role-org-admin',
        organizationId: 'org-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      // Franchise Owners
      {
        id: 'user-franchise-1',
        username: 'franchise.mumbai',
        email: 'franchise.mumbai@cmsindia.com',
        name: 'Amit Sharma',
        password: hashedPassword,
        phone: '+91-9876543212',
        roleId: 'role-franchise-owner',
        franchiseId: 'franchise-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-franchise-2',
        username: 'franchise.delhi',
        email: 'franchise.delhi@cmsindia.com',
        name: 'Priya Verma',
        password: hashedPassword,
        phone: '+91-9876543213',
        roleId: 'role-franchise-owner',
        franchiseId: 'franchise-2',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      // District Managers
      {
        id: 'user-district-1',
        username: 'district.mw1',
        email: 'district.mw1@cmsindia.com',
        name: 'Suresh Patel',
        password: hashedPassword,
        phone: '+91-9876543214',
        roleId: 'role-district-manager',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-district-2',
        username: 'district.mw2',
        email: 'district.mw2@cmsindia.com',
        name: 'Anjali Desai',
        password: hashedPassword,
        phone: '+91-9876543215',
        roleId: 'role-district-manager',
        franchiseId: 'franchise-1',
        districtId: 'district-2',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-district-3',
        username: 'district.delhi',
        email: 'district.delhi@cmsindia.com',
        name: 'Vikram Singh',
        password: hashedPassword,
        phone: '+91-9876543216',
        roleId: 'role-district-manager',
        franchiseId: 'franchise-2',
        districtId: 'district-3',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      // Branch Managers
      {
        id: 'user-branch-1',
        username: 'branch.andheri',
        email: 'branch.andheri@cmsindia.com',
        name: 'Rohit Mehta',
        password: hashedPassword,
        phone: '+91-9876543217',
        roleId: 'role-branch-manager',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        branchId: 'branch-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-branch-2',
        username: 'branch.bandra',
        email: 'branch.bandra@cmsindia.com',
        name: 'Neha Agarwal',
        password: hashedPassword,
        phone: '+91-9876543218',
        roleId: 'role-branch-manager',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        branchId: 'branch-2',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-branch-3',
        username: 'branch.cp',
        email: 'branch.cp@cmsindia.com',
        name: 'Arjun Kapoor',
        password: hashedPassword,
        phone: '+91-9876543219',
        roleId: 'role-branch-manager',
        franchiseId: 'franchise-2',
        districtId: 'district-3',
        branchId: 'branch-3',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      // Care Coordinators
      {
        id: 'user-care-1',
        username: 'care.andheri',
        email: 'care.andheri@cmsindia.com',
        name: 'Deepa Shah',
        password: hashedPassword,
        phone: '+91-9876543220',
        roleId: 'role-care-coordinator',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        branchId: 'branch-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-care-2',
        username: 'care.bandra',
        email: 'care.bandra@cmsindia.com',
        name: 'Kiran Reddy',
        password: hashedPassword,
        phone: '+91-9876543221',
        roleId: 'role-care-coordinator',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        branchId: 'branch-2',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      // Caregivers
      {
        id: 'user-caregiver-1',
        username: 'caregiver1',
        email: 'caregiver1@cmsindia.com',
        name: 'Sunita Yadav',
        password: hashedPassword,
        phone: '+91-9876543222',
        roleId: 'role-caregiver',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        branchId: 'branch-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-caregiver-2',
        username: 'caregiver2',
        email: 'caregiver2@cmsindia.com',
        name: 'Ramesh Kumar',
        password: hashedPassword,
        phone: '+91-9876543223',
        roleId: 'role-caregiver',
        franchiseId: 'franchise-1',
        districtId: 'district-1',
        branchId: 'branch-1',
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Sample Clients
    clients: [
      {
        id: 'client-1',
        clientCode: 'CL-MUM-001',
        firstName: 'Rajesh',
        lastName: 'Gupta',
        dateOfBirth: new Date('1945-03-15'),
        gender: 'Male',
        address: 'Andheri East, Mumbai',
        phone: '+91-9876543300',
        email: 'rajesh.gupta@email.com',
        emergencyContact: 'Sunita Gupta',
        emergencyPhone: '+91-9876543301',
        medicalHistory: 'Diabetes, Hypertension',
        currentMedications: 'Metformin, Amlodipine',
        allergies: 'None',
        mobilityStatus: 'Limited Mobility',
        cognitiveStatus: 'Alert',
        status: 'Active',
        branchId: 'branch-1',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'client-2',
        clientCode: 'CL-MUM-002',
        firstName: 'Kamala',
        lastName: 'Nair',
        dateOfBirth: new Date('1950-07-22'),
        gender: 'Female',
        address: 'Bandra West, Mumbai',
        phone: '+91-9876543302',
        email: 'kamala.nair@email.com',
        emergencyContact: 'Ravi Nair',
        emergencyPhone: '+91-9876543303',
        medicalHistory: 'Arthritis',
        currentMedications: 'Diclofenac',
        allergies: 'Penicillin',
        mobilityStatus: 'Ambulatory',
        cognitiveStatus: 'Alert',
        status: 'Active',
        branchId: 'branch-2',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'client-3',
        clientCode: 'CL-DEL-001',
        firstName: 'Harish',
        lastName: 'Malhotra',
        dateOfBirth: new Date('1948-11-10'),
        gender: 'Male',
        address: 'Janpath, New Delhi',
        phone: '+91-9876543304',
        email: 'harish.malhotra@email.com',
        emergencyContact: 'Seema Malhotra',
        emergencyPhone: '+91-9876543305',
        medicalHistory: 'Heart Disease',
        currentMedications: 'Aspirin, Atorvastatin',
        allergies: 'Sulfa drugs',
        mobilityStatus: 'Wheelchair',
        cognitiveStatus: 'Alert',
        status: 'Active',
        branchId: 'branch-3',
        createdAt: now,
        updatedAt: now
      }
    ],

    // Sample Staff
    staff: [
      {
        id: 'staff-1',
        userId: 'user-caregiver-1',
        employeeCode: 'EMP-001',
        dateOfJoining: new Date('2023-01-15'),
        roleType: 'Caregiver',
        skills: ['Basic Care', 'Medication Management', 'First Aid'],
        languages: ['Hindi', 'English', 'Marathi'],
        availability: {
          monday: { start: '08:00', end: '17:00' },
          tuesday: { start: '08:00', end: '17:00' },
          wednesday: { start: '08:00', end: '17:00' },
          thursday: { start: '08:00', end: '17:00' },
          friday: { start: '08:00', end: '17:00' },
          saturday: { start: '08:00', end: '14:00' }
        },
        maxHoursPerWeek: 40,
        hourlyRate: 500,
        complianceStatus: 'Compliant',
        isAvailable: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'staff-2',
        userId: 'user-caregiver-2',
        employeeCode: 'EMP-002',
        dateOfJoining: new Date('2023-02-01'),
        roleType: 'Caregiver',
        skills: ['Basic Care', 'Physiotherapy', 'Wound Care'],
        languages: ['Hindi', 'English'],
        availability: {
          monday: { start: '09:00', end: '18:00' },
          tuesday: { start: '09:00', end: '18:00' },
          wednesday: { start: '09:00', end: '18:00' },
          thursday: { start: '09:00', end: '18:00' },
          friday: { start: '09:00', end: '18:00' }
        },
        maxHoursPerWeek: 40,
        hourlyRate: 550,
        complianceStatus: 'Compliant',
        isAvailable: true,
        createdAt: now,
        updatedAt: now
      }
    ],

    // Sample Enquiries
    enquiries: [
      {
        id: 'enq-1',
        enquiryNumber: 'ENQ-2024-001',
        source: 'Website',
        clientName: 'Anil Kumar',
        phone: '+91-9876543400',
        email: 'anil.kumar@email.com',
        address: 'Andheri West, Mumbai 400058',
        serviceType: 'Elderly Care',
        urgency: 'Medium',
        preferredDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        notes: 'Looking for daily care assistance for elderly parent',
        status: 'New',
        assignedTo: 'user-branch-1',
        assignedBranchId: 'branch-1',
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'enq-2',
        enquiryNumber: 'ENQ-2024-002',
        source: 'Phone',
        clientName: 'Meera Patel',
        phone: '+91-9876543401',
        email: 'meera.patel@email.com',
        address: 'Connaught Place, New Delhi 110001',
        serviceType: 'Post-Surgery Care',
        urgency: 'High',
        preferredDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        notes: 'Urgent requirement for post-surgery care',
        status: 'Contacted',
        assignedTo: 'user-branch-3',
        assignedBranchId: 'branch-3',
        createdAt: now,
        updatedAt: now
      }
    ]
  };
};