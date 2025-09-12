import { db } from "./db";
import { 
  organizations, franchises, districts, branches, roles, users,
  clients, staff, enquiries, staffCompliance
} from "@shared/schema";
import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';

export async function initializeDatabase() {
  try {
    console.log("Starting database initialization...");
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    const now = new Date();
    
    // Check if data already exists
    const existingOrgs = await db.select().from(organizations);
    if (existingOrgs.length > 0) {
      console.log("Database already initialized");
      return { success: true, message: "Database already initialized" };
    }

    // Create Organization
    const [org] = await db.insert(organizations).values({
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
    }).returning();

    // Create Franchises
    const [franchise1] = await db.insert(franchises).values({
      id: 'franchise-1',
      organizationId: org.id,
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
    }).returning();

    const [franchise2] = await db.insert(franchises).values({
      id: 'franchise-2',
      organizationId: org.id,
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
    }).returning();

    // Create Districts
    const [district1] = await db.insert(districts).values({
      id: 'district-1',
      franchiseId: franchise1.id,
      name: 'Mumbai West - Zone 1',
      code: 'MW-Z1',
      postcodeRanges: ['400001-400030'],
      managerId: 'user-district-1',
      isActive: true,
      createdAt: now,
      updatedAt: now
    }).returning();

    const [district2] = await db.insert(districts).values({
      id: 'district-2',
      franchiseId: franchise1.id,
      name: 'Mumbai West - Zone 2',
      code: 'MW-Z2',
      postcodeRanges: ['400031-400060'],
      managerId: 'user-district-2',
      isActive: true,
      createdAt: now,
      updatedAt: now
    }).returning();

    const [district3] = await db.insert(districts).values({
      id: 'district-3',
      franchiseId: franchise2.id,
      name: 'Delhi Central',
      code: 'DEL-C',
      postcodeRanges: ['110001-110050'],
      managerId: 'user-district-3',
      isActive: true,
      createdAt: now,
      updatedAt: now
    }).returning();

    // Create Branches
    const [branch1] = await db.insert(branches).values({
      id: 'branch-1',
      districtId: district1.id,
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
    }).returning();

    const [branch2] = await db.insert(branches).values({
      id: 'branch-2',
      districtId: district1.id,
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
    }).returning();

    const [branch3] = await db.insert(branches).values({
      id: 'branch-3',
      districtId: district3.id,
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
    }).returning();

    // Create Roles
    const rolesData = [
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
    ];

    await db.insert(roles).values(rolesData);

    // Create Demo Users
    const usersData = [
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
      {
        id: 'user-franchise-1',
        username: 'franchise.mumbai',
        email: 'franchise.mumbai@cmsindia.com',
        name: 'Amit Sharma',
        password: hashedPassword,
        phone: '+91-9876543212',
        roleId: 'role-franchise-owner',
        franchiseId: franchise1.id,
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-district-1',
        username: 'district.mw1',
        email: 'district.mw1@cmsindia.com',
        name: 'Suresh Patel',
        password: hashedPassword,
        phone: '+91-9876543214',
        roleId: 'role-district-manager',
        franchiseId: franchise1.id,
        districtId: district1.id,
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-branch-1',
        username: 'branch.andheri',
        email: 'branch.andheri@cmsindia.com',
        name: 'Rohit Mehta',
        password: hashedPassword,
        phone: '+91-9876543217',
        roleId: 'role-branch-manager',
        franchiseId: franchise1.id,
        districtId: district1.id,
        branchId: branch1.id,
        isActive: true,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'user-caregiver-1',
        username: 'caregiver1',
        email: 'caregiver1@cmsindia.com',
        name: 'Sunita Yadav',
        password: hashedPassword,
        phone: '+91-9876543222',
        roleId: 'role-caregiver',
        franchiseId: franchise1.id,
        districtId: district1.id,
        branchId: branch1.id,
        isActive: true,
        createdAt: now,
        updatedAt: now
      }
    ];

    await db.insert(users).values(usersData);

    // Create Sample Clients
    const clientsData = [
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
        branchId: branch1.id,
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
        branchId: branch2.id,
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
        branchId: branch3.id,
        createdAt: now,
        updatedAt: now
      }
    ];

    await db.insert(clients).values(clientsData);

    // Create Sample Staff
    const staffData = [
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
      }
    ];

    await db.insert(staff).values(staffData);

    // Create Sample Enquiries
    const enquiriesData = [
      {
        id: 'enq-1',
        enquiryNumber: 'ENQ-2024-001',
        source: 'Website',
        clientName: 'Anil Kumar',
        phone: '+91-9876543400',
        email: 'anil.kumar@email.com',
        address: 'Andheri West, Mumbai 400058',
        postcode: '400058',
        serviceType: 'Elderly Care',
        urgency: 'Medium',
        preferredDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        notes: 'Looking for daily care assistance for elderly parent',
        status: 'New',
        assignedTo: 'user-branch-1',
        assignedBranchId: branch1.id,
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
        postcode: '110001',
        serviceType: 'Post-Surgery Care',
        urgency: 'High',
        preferredDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        notes: 'Urgent requirement for post-surgery care',
        status: 'Contacted',
        assignedTo: 'user-branch-3',
        assignedBranchId: branch3.id,
        createdAt: now,
        updatedAt: now
      }
    ];

    await db.insert(enquiries).values(enquiriesData);

    // Initialize Report Templates
    console.log("Initializing predefined report templates...");
    try {
      const { initializeReportTemplates } = await import('./reportTemplates');
      await initializeReportTemplates();
      console.log("Report templates initialized successfully");
    } catch (error) {
      console.error("Report template initialization failed:", error);
      // Continue with initialization even if report templates fail
    }

    console.log("Database initialization completed successfully");
    return { 
      success: true, 
      message: "Database initialized successfully",
      summary: {
        organizations: 1,
        franchises: 2,
        districts: 3,
        branches: 3,
        roles: 7,
        users: 5,
        clients: 3,
        staff: 1,
        enquiries: 2
      }
    };

  } catch (error) {
    console.error("Database initialization error:", error);
    return { 
      success: false, 
      message: "Database initialization failed", 
      error: error instanceof Error ? error.message : String(error) 
    };
  }
}