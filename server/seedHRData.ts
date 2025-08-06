import { storage } from "./storage";

export async function seedHRData() {
  console.log('🏢 Seeding HR sample data...');
  
  try {
    const districts = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Chennai'];
    
    // Get existing users to create staff capacity records
    const allUsers = await storage.getAllUsers();
    const staffUsers = allUsers.filter(user => 
      ['care_team_member', 'implementor', 'administrator'].includes(user.role as string)
    );

    // Seed staff capacity data
    for (const user of staffUsers) {
      if (!user.district) continue;
      
      try {
        const existingCapacity = await storage.getStaffCapacity(user.id);
        if (!existingCapacity) {
          await storage.createStaffCapacity({
            userId: user.id,
            district: user.district,
            weeklyHours: user.role === 'care_team_member' ? 40 : user.role === 'implementor' ? 35 : 30,
            availableHours: user.role === 'care_team_member' ? 35 : user.role === 'implementor' ? 30 : 25,
            bookedHours: user.role === 'care_team_member' ? 28 : user.role === 'implementor' ? 20 : 15,
            skills: user.role === 'care_team_member' 
              ? ['patient_care', 'medication_management', 'elderly_care']
              : user.role === 'implementor'
              ? ['assessment', 'care_planning', 'documentation']
              : ['team_management', 'compliance', 'reporting'],
            certifications: user.role === 'care_team_member' 
              ? ['Basic Life Support', 'First Aid']
              : user.role === 'implementor'
              ? ['Healthcare Assessment', 'Care Planning']
              : ['Healthcare Management', 'Leadership'],
            employmentStatus: 'active'
          });
        }
      } catch (error) {
        // Skip if capacity already exists or other error
        console.log(`Skipped staff capacity for ${user.fullName} (${user.role})`);
      }
    }

    // Seed referral demand data for current month
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
    
    for (const district of districts) {
      try {
        const existingDemand = await storage.getReferralDemandByDistrict(district, currentMonth);
        if (existingDemand.length === 0) {
          // Create realistic demand based on district size
          const baseDemand = district === 'Mumbai' ? 45 : district === 'Delhi' ? 38 : district === 'Bangalore' ? 42 : 28;
          
          await storage.createReferralDemand({
            district,
            period: currentMonth,
            totalReferrals: baseDemand + Math.floor(Math.random() * 10),
            hoursRequired: (baseDemand + Math.floor(Math.random() * 10)) * 8, // 8 hours per referral average
            hoursAvailable: Math.floor((baseDemand * 8) * 0.75), // 75% capacity utilization
            utilizationRate: (75 + Math.floor(Math.random() * 20)).toString(), // 75-95% utilization
            urgentReferrals: Math.floor(Math.random() * 8) + 2,
            skillsRequired: {
              'patient_care': Math.floor(baseDemand * 0.8),
              'medication_management': Math.floor(baseDemand * 0.6),
              'elderly_care': Math.floor(baseDemand * 0.7),
              'assessment': Math.floor(baseDemand * 0.3),
              'care_planning': Math.floor(baseDemand * 0.3)
            }
          });
        }
      } catch (error) {
        console.log(`Skipped referral demand for ${district}: ${error}`);
      }
    }

    // Seed some hiring recommendations
    for (const district of districts) {
      try {
        const existingRecs = await storage.getHiringRecommendations(district);
        if (existingRecs.length < 2) {
          // Generate 1-2 hiring recommendations per district
          const shouldCreateRec = Math.random() > 0.3; // 70% chance
          if (shouldCreateRec) {
            const hoursGap = Math.floor(Math.random() * 100) + 20; // 20-120 hours gap
            const recommendedHires = Math.ceil(hoursGap / 35);
            
            await storage.createHiringRecommendation({
              district,
              role: 'care_team_member',
              requiredSkills: ['patient_care', 'medication_management'],
              urgencyLevel: hoursGap > 80 ? 5 : hoursGap > 50 ? 3 : 2,
              estimatedHoursGap: hoursGap,
              recommendedHires,
              justification: `Current demand exceeds capacity by ${hoursGap} hours. Recommend hiring ${recommendedHires} care team members to maintain service quality.`,
              locationPreference: district,
              salaryRange: { min: 25000, max: 35000 },
              status: Math.random() > 0.5 ? 'planning' : 'open'
            });
          }
        }
      } catch (error) {
        console.log(`Skipped hiring recommendation for ${district}: ${error}`);
      }
    }

    // Seed HR metrics
    const metricTypes = ['staff_utilization', 'hiring_efficiency', 'retention_rate', 'training_completion'];
    const today = new Date().toISOString().split('T')[0];
    
    for (const district of districts) {
      for (const metricType of metricTypes) {
        try {
          const existingMetrics = await storage.getHrMetrics(district, metricType);
          if (existingMetrics.length === 0) {
            let value: number;
            let target: number;
            
            switch (metricType) {
              case 'staff_utilization':
                value = Math.floor(Math.random() * 30) + 70; // 70-100%
                target = 85;
                break;
              case 'hiring_efficiency':
                value = Math.floor(Math.random() * 20) + 80; // 80-100%
                target = 90;
                break;
              case 'retention_rate':
                value = Math.floor(Math.random() * 15) + 85; // 85-100%
                target = 92;
                break;
              case 'training_completion':
                value = Math.floor(Math.random() * 10) + 90; // 90-100%
                target = 95;
                break;
              default:
                value = 85;
                target = 90;
            }
            
            await storage.createHrMetric({
              district,
              metricType,
              period: today,
              value: value.toString(),
              target: target.toString(),
              metadata: {
                calculatedAt: new Date().toISOString(),
                source: 'system_generated'
              }
            });
          }
        } catch (error) {
          console.log(`Skipped HR metric ${metricType} for ${district}: ${error}`);
        }
      }
    }

    console.log('✅ HR sample data seeded successfully');
    
    return {
      staffCapacityRecords: staffUsers.length,
      referralDemandRecords: districts.length,
      hiringRecommendations: 'multiple',
      hrMetrics: districts.length * metricTypes.length
    };
    
  } catch (error) {
    console.error('❌ Error seeding HR data:', error);
    throw error;
  }
}