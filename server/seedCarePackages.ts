import { db } from "./db";
import { carePackages } from "@shared/schema";

const carePackageData = [
  {
    name: "Essential Care",
    description: "Basic daily support for independent seniors including medication reminders, light housekeeping, and companionship",
    baseHoursPerWeek: 15,
    baseCostPerHour: "850.00",
    includedServices: [
      "Medication reminders",
      "Meal preparation",
      "Light housekeeping", 
      "Companionship",
      "Grocery shopping",
      "Transportation assistance"
    ],
    optionalServices: [
      "Pet care",
      "Garden maintenance",
      "Technology support"
    ],
    targetConditions: "Independent seniors, mild cognitive decline, post-hospital recovery",
    isActive: true
  },
  {
    name: "Comprehensive Care",
    description: "Full support package for seniors with moderate care needs including personal care assistance and medical coordination",
    baseHoursPerWeek: 35,
    baseCostPerHour: "950.00",
    includedServices: [
      "Personal hygiene assistance",
      "Medication management",
      "Meal preparation & feeding support",
      "Mobility assistance",
      "Physical therapy exercises",
      "Doctor visit coordination",
      "24/7 emergency support",
      "Family communication"
    ],
    optionalServices: [
      "Overnight care",
      "Specialized therapy",
      "Medical equipment management"
    ],
    targetConditions: "Moderate dementia, mobility issues, chronic conditions requiring daily management",
    isActive: true
  },
  {
    name: "Specialized Medical Care",
    description: "Advanced medical care package for complex conditions requiring skilled nursing and medical oversight",
    baseHoursPerWeek: 50,
    baseCostPerHour: "1200.00",
    includedServices: [
      "Skilled nursing care",
      "IV therapy & injections",
      "Wound care management",
      "Post-surgery recovery",
      "Chronic disease management",
      "Rehabilitation therapy",
      "Medical equipment management",
      "Doctor consultations",
      "Emergency response"
    ],
    optionalServices: [
      "Live-in care",
      "Palliative care",
      "Respiratory therapy"
    ],
    targetConditions: "Post-surgical recovery, advanced chronic diseases, complex medical conditions",
    isActive: true
  },
  {
    name: "Respite Care",
    description: "Short-term care package to provide relief for family caregivers with flexible scheduling",
    baseHoursPerWeek: 10,
    baseCostPerHour: "800.00",
    includedServices: [
      "Temporary supervision",
      "Basic personal care",
      "Companionship",
      "Light meal preparation",
      "Safety monitoring"
    ],
    optionalServices: [
      "Extended hours",
      "Weekend coverage",
      "Holiday care"
    ],
    targetConditions: "Family caregiver relief, temporary care needs, social engagement",
    isActive: true
  },
  {
    name: "Palliative Care",
    description: "Compassionate end-of-life care focusing on comfort, dignity, and family support",
    baseHoursPerWeek: 40,
    baseCostPerHour: "1100.00",
    includedServices: [
      "Pain management support",
      "Comfort care",
      "Emotional support",
      "Family counseling",
      "Spiritual care coordination",
      "Hospice liaison",
      "24/7 on-call support"
    ],
    optionalServices: [
      "Live-in support",
      "Bereavement counseling",
      "Memorial service coordination"
    ],
    targetConditions: "Terminal illness, end-of-life care, comfort-focused treatment",
    isActive: true
  },
  {
    name: "Rehabilitation Support",
    description: "Targeted care for clients recovering from illness, injury, or surgery with therapy focus",
    baseHoursPerWeek: 25,
    baseCostPerHour: "1000.00",
    includedServices: [
      "Physical therapy assistance",
      "Occupational therapy support",
      "Exercise supervision",
      "Recovery monitoring",
      "Equipment training",
      "Progress tracking",
      "Medical appointment coordination"
    ],
    optionalServices: [
      "Speech therapy",
      "Specialized equipment",
      "Extended therapy sessions"
    ],
    targetConditions: "Post-stroke recovery, joint replacement, cardiac rehabilitation, injury recovery",
    isActive: true
  }
];

export async function seedCarePackages() {
  try {
    console.log("Seeding care packages...");
    
    for (const packageData of carePackageData) {
      await db.insert(carePackages).values({
        ...packageData,
        includedServices: packageData.includedServices,
        optionalServices: packageData.optionalServices
      }).onConflictDoNothing();
    }
    
    console.log(`✅ Successfully seeded ${carePackageData.length} care packages`);
    return { success: true, count: carePackageData.length };
  } catch (error) {
    console.error("❌ Error seeding care packages:", error);
    throw error;
  }
}