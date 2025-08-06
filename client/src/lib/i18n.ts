import { useState, useEffect } from "react";

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export const availableLanguages: Language[] = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "hi", name: "Hindi", nativeName: "हिंदी" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം" },
];

const translations = {
  en: {
    // Navigation
    dashboard: "Dashboard",
    referrals: "Referrals",
    careTeams: "Care Teams",
    taskManagement: "Task Management",
    reports: "Reports",
    
    // Common actions
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    add: "Add",
    search: "Search",
    submit: "Submit",
    create: "Create",
    update: "Update",
    back: "Back",
    next: "Next",
    previous: "Previous",
    
    // Status messages
    loading: "Loading...",
    error: "Error",
    success: "Success",
    warning: "Warning",
    info: "Information",
    
    // Dashboard
    welcomeMessage: "Welcome to PRIMACY IN-HOME CARE",
    totalClients: "Total Clients",
    activeClients: "Active Clients",
    activeReferrals: "Active Referrals",
    pendingReferrals: "Pending Referrals",
    teamMembers: "Team Members",
    revenue: "Revenue (₹)",
    liveAlerts: "Live Alerts",
    todaysSchedule: "Today's Schedule",
    quickStats: "Quick Stats",
    kpiMetrics: "KPI Metrics",
    fromLastMonth: "from last month",
    overdueItems: "overdue items",
    certificationAlert: "3 care team members have expiring certifications within 7 days",
    reviewCertifications: "Review and update certifications",
    
    // Referrals
    newReferral: "New Referral",
    referralStatus: "Status",
    priority: "Priority",
    clientName: "Client Name",
    referralManagement: "Referral Management",
    createNewReferral: "Create New Referral",
    clientReferral: "New Client Referral",
    
    // Forms - Referral
    clientInformation: "Client Information",
    fullName: "Full Name",
    age: "Age",
    gender: "Gender",
    phoneNumber: "Phone Number",
    emailOptional: "Email (Optional)",
    addressInformation: "Address Information",
    completeAddress: "Complete Address",
    district: "District",
    state: "State",
    pincode: "Pincode",
    medicalInformation: "Medical Information",
    primaryCondition: "Primary Medical Condition",
    secondaryConditions: "Secondary Conditions (Optional)",
    currentMedications: "Current Medications (Optional)",
    allergies: "Allergies (Optional)",
    mobilityLevel: "Mobility Level",
    careRequirements: "Care Requirements",
    careType: "Type of Care Needed",
    frequency: "Frequency",
    duration: "Expected Duration",
    urgency: "Urgency Level",
    primaryCaregiverInfo: "Primary Caregiver Information",
    referralCaregiverName: "Caregiver Name",
    caregiverPhone: "Caregiver Phone",
    relationshipToClient: "Relationship to Client",
    insurancePayment: "Insurance & Payment Information",
    paymentMethod: "Payment Method",
    insuranceProvider: "Insurance Provider (Optional)",
    insuranceNumber: "Insurance Number (Optional)",
    additionalInformation: "Additional Information",
    preferredLanguage: "Preferred Language",
    specialInstructions: "Special Instructions (Optional)",
    accessibilityNeeds: "Accessibility Needs (Optional)",
    
    // Forms - Assessment
    clinicalAssessment: "Clinical Assessment Form",
    assessmentInformation: "Assessment Information",
    referralId: "Referral ID",
    assessmentDate: "Assessment Date",
    assessorName: "Assessor Name",
    assessorRole: "Assessor Role",
    vitalSigns: "Vital Signs",
    bloodPressure: "Blood Pressure",
    heartRate: "Heart Rate",
    temperature: "Temperature",
    respiratoryRate: "Respiratory Rate",
    oxygenSaturation: "O2 Saturation",
    activitiesOfDailyLiving: "Activities of Daily Living (ADL)",
    bathing: "Bathing",
    dressing: "Dressing",
    toileting: "Toileting",
    transferring: "Transferring",
    continence: "Continence",
    feeding: "Feeding",
    instrumentalADL: "Instrumental Activities of Daily Living (IADL)",
    shopping: "Shopping",
    housework: "Housework",
    managingFinances: "Managing Finances",
    foodPreparation: "Food Preparation",
    transportation: "Transportation",
    cognitiveAssessment: "Cognitive & Mental Health Assessment",
    cognitiveStatus: "Cognitive Status",
    mentalHealthStatus: "Mental Health Status",
    homeEnvironment: "Home Environment Assessment",
    accessibility: "Accessibility",
    safety: "Safety",
    cleanliness: "Cleanliness",
    utilities: "Utilities",
    recommendedServices: "Recommended Services",
    selectServices: "Select Services",
    priorityLevel: "Priority Level",
    clinicalNotes: "Clinical Assessment Notes",
    clinicalFindings: "Clinical Findings",
    goalsOfCare: "Goals of Care",
    riskFactors: "Risk Factors (Optional)",
    barriersTocare: "Barriers to Care (Optional)",
    followupRequirements: "Follow-up Requirements",
    followupDate: "Follow-up Date (Optional)",
    nextReviewDate: "Next Review Date",
    assessmentStatus: "Assessment Status",
    
    // Care Teams
    careTeamMember: "Care Team Member",
    careTeamRole: "Role",
    careTeamStatus: "Status",
    careTeamManagement: "Care Team Management",
    addTeamMember: "Add Team Member",
    
    // Common fields
    name: "Name",
    email: "Email",
    phone: "Phone",
    address: "Address",
    date: "Date",
    notes: "Notes",
    
    // Status values
    active: "Active",
    inactive: "Inactive",
    pending: "Pending",
    statusCompleted: "Completed",
    statusCancelled: "Cancelled",
    
    // Priority values
    low: "Low",
    medium: "Medium",
    high: "High",
    urgent: "Urgent",
    critical: "Critical",
    
    // Care types
    skilledNursing: "Skilled Nursing",
    physiotherapy: "Physiotherapy",
    occupationalTherapy: "Occupational Therapy",
    speechTherapy: "Speech Therapy",
    medicalSocialWork: "Medical Social Work",
    homeHealthAide: "Home Health Aide",
    
    // Mobility levels
    independent: "Independent",
    assisted: "Assisted",
    wheelchairBound: "Wheelchair Bound",
    bedridden: "Bedridden",
    
    // Assessment levels
    normal: "Normal",
    mildImpairment: "Mild Impairment",
    moderateImpairment: "Moderate Impairment",
    severeImpairment: "Severe Impairment",
    
    // Messages
    noActiveAlerts: "No active alerts",
    createReferralSuccess: "Referral created successfully",
    assessmentCompleteSuccess: "Assessment completed successfully",
    unauthorized: "Unauthorized",
    accessDenied: "Access Denied",
    returnToDashboard: "Return to Dashboard",
    logout: "Logout",
    
    // Shift Reports
    dailyShiftReports: "Daily Shift Reports",
    shiftAllocationReport: "Shift Allocation Report",
    selectDate: "Select Date",
    selectDistrict: "Select District",
    allDistricts: "All Districts",
    generateReport: "Generate Report",
    exportCSV: "Export CSV",
    refresh: "Refresh",
    shiftSummary: "Shift Summary",
    totalScheduled: "Total Scheduled",
    shiftCompleted: "Completed",
    missed: "Missed",
    shiftCancelled: "Cancelled",
    inProgress: "In Progress",
    totalHours: "Total Hours",
    averageDuration: "Average Duration",
    completionRate: "Completion Rate",
    shiftDetails: "Shift Details",
    shiftCaregiverName: "Caregiver Name",
    shiftClientName: "Client Name",
    shiftType: "Shift Type",
    scheduledTime: "Scheduled Time",
    shiftStatus: "Status",
    location: "Location",
    actualHours: "Actual Hours",
    shiftReportNotes: "Notes",
    noShiftsScheduled: "No shifts scheduled for the selected date and district",
  },
  hi: {
    // Navigation
    dashboard: "डैशबोर्ड",
    referrals: "रेफ़रल",
    careTeams: "देखभाल टीम",
    reports: "रिपोर्ट्स",
    shiftReports: "शिफ्ट रिपोर्ट्स",
    
    // Common actions
    save: "सहेजें",
    cancel: "रद्द करें",
    edit: "संपादित करें",
    delete: "हटाएं",
    add: "जोड़ें",
    search: "खोजें",
    submit: "जमा करें",
    create: "बनाएं",
    update: "अपडेट करें",
    back: "वापस",
    next: "अगला",
    previous: "पिछला",
    
    // Status messages
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    success: "सफलता",
    warning: "चेतावनी",
    info: "जानकारी",
    
    // Dashboard
    welcomeMessage: "माईकेयरटीम में आपका स्वागत है",
    totalClients: "कुल ग्राहक",
    activeClients: "सक्रिय ग्राहक",
    activeReferrals: "सक्रिय रेफ़रल",
    pendingReferrals: "लंबित रेफ़रल",
    teamMembers: "टीम सदस्य",
    revenue: "राजस्व (₹)",
    liveAlerts: "लाइव अलर्ट",
    todaysSchedule: "आज का कार्यक्रम",
    quickStats: "त्वरित आंकड़े",
    kpiMetrics: "KPI मेट्रिक्स",
    fromLastMonth: "पिछले महीने से",
    overdueItems: "अतिदेय आइटम",
    certificationAlert: "3 देखभाल टीम सदस्यों के प्रमाणपत्र 7 दिनों में समाप्त हो रहे हैं",
    reviewCertifications: "प्रमाणपत्रों की समीक्षा और अपडेट करें",
    
    // Referrals
    newReferral: "नया रेफ़रल",
    referralStatus: "स्थिति",
    priority: "प्राथमिकता",
    clientName: "ग्राहक का नाम",
    referralManagement: "रेफ़रल प्रबंधन",
    createNewReferral: "नया रेफ़रल बनाएं",
    clientReferral: "नया ग्राहक रेफ़रल",
    
    // Forms - Referral
    clientInformation: "ग्राहक जानकारी",
    fullName: "पूरा नाम",
    age: "आयु",
    gender: "लिंग",
    phoneNumber: "फ़ोन नंबर",
    emailOptional: "ईमेल (वैकल्पिक)",
    addressInformation: "पता जानकारी",
    completeAddress: "पूरा पता",
    district: "जिला",
    state: "राज्य",
    pincode: "पिन कोड",
    medicalInformation: "चिकित्सा जानकारी",
    primaryCondition: "मुख्य चिकित्सा स्थिति",
    secondaryConditions: "द्वितीयक स्थितियां (वैकल्पिक)",
    currentMedications: "वर्तमान दवाएं (वैकल्पिक)",
    allergies: "एलर्जी (वैकल्पिक)",
    mobilityLevel: "गतिशीलता स्तर",
    careRequirements: "देखभाल आवश्यकताएं",
    careType: "देखभाल का प्रकार",
    frequency: "आवृत्ति",
    duration: "अपेक्षित अवधि",
    urgency: "तात्कालिकता स्तर",
    primaryCaregiverInfo: "मुख्य देखभालकर्ता जानकारी",
    referralCaregiverName: "देखभालकर्ता का नाम",
    caregiverPhone: "देखभालकर्ता फ़ोन",
    relationshipToClient: "ग्राहक के साथ संबंध",
    insurancePayment: "बीमा और भुगतान जानकारी",
    paymentMethod: "भुगतान विधि",
    insuranceProvider: "बीमा प्रदाता (वैकल्पिक)",
    insuranceNumber: "बीमा नंबर (वैकल्पिक)",
    additionalInformation: "अतिरिक्त जानकारी",
    preferredLanguage: "पसंदीदा भाषा",
    specialInstructions: "विशेष निर्देश (वैकल्पिक)",
    accessibilityNeeds: "पहुंच आवश्यकताएं (वैकल्पिक)",
    
    // Forms - Assessment
    clinicalAssessment: "नैदानिक मूल्यांकन फॉर्म",
    assessmentInformation: "मूल्यांकन जानकारी",
    referralId: "रेफ़रल आईडी",
    assessmentDate: "मूल्यांकन दिनांक",
    assessorName: "मूल्यांकनकर्ता का नाम",
    assessorRole: "मूल्यांकनकर्ता की भूमिका",
    vitalSigns: "महत्वपूर्ण संकेत",
    bloodPressure: "रक्तचाप",
    heartRate: "हृदय गति",
    temperature: "तापमान",
    respiratoryRate: "श्वसन दर",
    oxygenSaturation: "ऑक्सीजन संतृप्ति",
    activitiesOfDailyLiving: "दैनिक जीवन की गतिविधियां (ADL)",
    bathing: "स्नान",
    dressing: "कपड़े पहनना",
    toileting: "शौचालय का उपयोग",
    transferring: "स्थानांतरण",
    continence: "संयम",
    feeding: "भोजन",
    instrumentalADL: "उपकरण आधारित दैनिक गतिविधियां (IADL)",
    shopping: "खरीदारी",
    housework: "घर का काम",
    managingFinances: "वित्त प्रबंधन",
    foodPreparation: "भोजन तैयारी",
    transportation: "परिवहन",
    cognitiveAssessment: "संज्ञानात्मक और मानसिक स्वास्थ्य मूल्यांकन",
    cognitiveStatus: "संज्ञानात्मक स्थिति",
    mentalHealthStatus: "मानसिक स्वास्थ्य स्थिति",
    homeEnvironment: "घरेलू वातावरण मूल्यांकन",
    accessibility: "पहुंच",
    safety: "सुरक्षा",
    cleanliness: "स्वच्छता",
    utilities: "उपयोगिताएं",
    recommendedServices: "अनुशंसित सेवाएं",
    selectServices: "सेवाएं चुनें",
    priorityLevel: "प्राथमिकता स्तर",
    clinicalNotes: "नैदानिक मूल्यांकन नोट्स",
    clinicalFindings: "नैदानिक निष्कर्ष",
    goalsOfCare: "देखभाल के लक्ष्य",
    riskFactors: "जोखिम कारक (वैकल्पिक)",
    barriersTocare: "देखभाल में बाधाएं (वैकल्पिक)",
    followupRequirements: "फॉलो-अप आवश्यकताएं",
    followupDate: "फॉलो-अप दिनांक (वैकल्पिक)",
    nextReviewDate: "अगली समीक्षा दिनांक",
    assessmentStatus: "मूल्यांकन स्थिति",
    
    // Care Teams
    careTeamMember: "देखभाल टीम सदस्य",
    careTeamRole: "भूमिका",
    careTeamStatus: "स्थिति",
    careTeamManagement: "देखभाल टीम प्रबंधन",
    addTeamMember: "टीम सदस्य जोड़ें",
    
    // Common fields
    name: "नाम",
    email: "ईमेल",
    phone: "फ़ोन",
    address: "पता",
    date: "दिनांक",
    generalNotes: "नोट्स",
    
    // Status values
    active: "सक्रिय",
    inactive: "निष्क्रिय",
    pending: "लंबित",
    statusCompleted: "पूर्ण",
    statusCancelled: "रद्द",
    
    // Priority values
    low: "कम",
    medium: "मध्यम",
    high: "उच्च",
    urgent: "तत्काल",
    critical: "गंभीर",
    
    // Care types
    skilledNursing: "कुशल नर्सिंग",
    physiotherapy: "फिजियोथेरेपी",
    occupationalTherapy: "व्यावसायिक चिकित्सा",
    speechTherapy: "भाषण चिकित्सा",
    medicalSocialWork: "चिकित्सा सामाजिक कार्य",
    homeHealthAide: "गृह स्वास्थ्य सहायक",
    
    // Mobility levels
    independent: "स्वतंत्र",
    assisted: "सहायता प्राप्त",
    wheelchairBound: "व्हीलचेयर बाउंड",
    bedridden: "बिस्तर पर",
    
    // Assessment levels
    normal: "सामान्य",
    mildImpairment: "हल्की हानि",
    moderateImpairment: "मध्यम हानि",
    severeImpairment: "गंभीर हानि",
    
    // Messages
    noActiveAlerts: "कोई सक्रिय अलर्ट नहीं",
    createReferralSuccess: "रेफ़रल सफलतापूर्वक बनाया गया",
    assessmentCompleteSuccess: "मूल्यांकन सफलतापूर्वक पूरा हुआ",
    unauthorized: "अनधिकृत",
    accessDenied: "पहुंच से इनकार",
    returnToDashboard: "डैशबोर्ड पर वापस जाएं",
    logout: "लॉग आउट",
    
    // Shift Reports
    dailyShiftReports: "दैनिक शिफ्ट रिपोर्ट",
    shiftAllocationReport: "शिफ्ट आवंटन रिपोर्ट",
    selectDate: "तारीख चुनें",
    selectDistrict: "जिला चुनें", 
    allDistricts: "सभी जिले",
    generateReport: "रिपोर्ट तैयार करें",
    exportCSV: "CSV निर्यात करें",
    refresh: "रीफ्रेश करें",
    shiftSummary: "शिफ्ट सारांश",
    totalScheduled: "कुल निर्धारित",
    shiftCompleted: "पूर्ण",
    missed: "छूटे",
    shiftCancelled: "रद्द",
    inProgress: "प्रगति में",
    totalHours: "कुल घंटे",
    averageDuration: "औसत अवधि",
    completionRate: "पूर्णता दर",
    shiftDetails: "शिफ्ट विवरण",
    shiftCaregiverName: "देखभालकर्ता का नाम",
    shiftClientName: "ग्राहक का नाम",
    shiftType: "शिफ्ट प्रकार",
    scheduledTime: "निर्धारित समय",
    shiftStatus: "स्थिति",
    location: "स्थान",
    actualHours: "वास्तविक घंटे",
    shiftNotes: "टिप्पणियां",
    noShiftsScheduled: "चयनित तारीख और जिले के लिए कोई शिफ्ट निर्धारित नहीं",
  },
  ml: {
    // Navigation
    dashboard: "ഡാഷ്ബോർഡ്",
    referrals: "റഫറലുകൾ",
    careTeams: "കെയർ ടീം",
    reports: "റിപ്പോർട്ടുകൾ",
    shiftReports: "ഷിഫ്റ്റ് റിപ്പോർട്ടുകൾ",
    
    // Common actions
    save: "സേവ് ചെയ്യുക",
    cancel: "റദ്ദാക്കുക",
    edit: "എഡിറ്റ് ചെയ്യുക",
    delete: "ഇല്ലാതാക്കുക",
    add: "ചേർക്കുക",
    search: "തിരയുക",
    submit: "സമർപ്പിക്കുക",
    create: "സൃഷ്ടിക്കുക",
    update: "അപ്ഡേറ്റ് ചെയ്യുക",
    back: "തിരികെ",
    next: "അടുത്തത്",
    previous: "മുൻപത്തെ",
    
    // Status messages
    loading: "ലോഡ് ചെയ്യുന്നു...",
    error: "പിശക്",
    success: "വിജയം",
    warning: "മുന്നറിയിപ്പ്",
    info: "വിവരം",
    
    // Dashboard
    welcomeMessage: "മൈകെയർടീമിലേക്ക് സ്വാഗതം",
    totalClients: "മൊത്തം ക്ലയന്റുകൾ",
    activeClients: "സജീവ ക്ലയന്റുകൾ",
    activeReferrals: "സജീവ റഫറലുകൾ",
    pendingReferrals: "തീർപ്പുകൽപ്പിക്കാത്ത റഫറലുകൾ",
    teamMembers: "ടീം അംഗങ്ങൾ",
    revenue: "വരുമാനം (₹)",
    liveAlerts: "ലൈവ് അലർട്ടുകൾ",
    todaysSchedule: "ഇന്നത്തെ ഷെഡ്യൂൾ",
    quickStats: "പെട്ടെന്നുള്ള സ്ഥിതിവിവരക്കണക്കുകൾ",
    kpiMetrics: "KPI മെട്രിക്സ്",
    fromLastMonth: "കഴിഞ്ഞ മാസത്തിൽ നിന്ന്",
    overdueItems: "കാലാവധി കഴിഞ്ഞ ഇനങ്ങൾ",
    certificationAlert: "3 കെയർ ടീം അംഗങ്ങളുടെ സർട്ടിഫിക്കേഷൻ 7 ദിവസത്തിനുള്ളിൽ കാലഹരണപ്പെടുന്നു",
    reviewCertifications: "സർട്ടിഫിക്കേഷനുകൾ അവലോകനം ചെയ്യുകയും അപ്ഡേറ്റ് ചെയ്യുകയും ചെയ്യുക",
    
    // Referrals
    newReferral: "പുതിയ റഫറൽ",
    referralStatus: "നില",
    priority: "മുൻഗണന",
    clientName: "ക്ലയന്റിന്റെ പേര്",
    referralManagement: "റഫറൽ മാനേജ്മെന്റ്",
    createNewReferral: "പുതിയ റഫറൽ സൃഷ്ടിക്കുക",
    clientReferral: "പുതിയ ക്ലയന്റ് റഫറൽ",
    
    // Forms - Referral
    clientInformation: "ക്ലയന്റ് വിവരങ്ങൾ",
    fullName: "പൂർണ്ണ നാമം",
    age: "പ്രായം",
    gender: "ലിംഗം",
    phoneNumber: "ഫോൺ നമ്പർ",
    emailOptional: "ഇമെയിൽ (ഓപ്ഷണൽ)",
    addressInformation: "വിലാസ വിവരങ്ങൾ",
    completeAddress: "പൂർണ്ണ വിലാസം",
    district: "ജില്ല",
    state: "സംസ്ഥാനം",
    pincode: "പിൻകോഡ്",
    medicalInformation: "മെഡിക്കൽ വിവരങ്ങൾ",
    primaryCondition: "പ്രാഥമിക മെഡിക്കൽ അവസ്ഥ",
    secondaryConditions: "ദ്വിതീയ അവസ്ഥകൾ (ഓപ്ഷണൽ)",
    currentMedications: "നിലവിലെ മരുന്നുകൾ (ഓപ്ഷണൽ)",
    allergies: "അലർജികൾ (ഓപ്ഷണൽ)",
    mobilityLevel: "ചലനശേഷി നില",
    careRequirements: "പരിചരണ ആവശ്യകതകൾ",
    careType: "പരിചരണ തരം",
    frequency: "ആവൃത്തി",
    duration: "പ്രതീക്ഷിക്കുന്ന കാലാവധി",
    urgency: "അടിയന്തിര നില",
    primaryCaregiverInfo: "പ്രാഥമിക പരിചാരകന്റെ വിവരങ്ങൾ",
    referralCaregiverName: "പരിചാരകന്റെ പേര്",
    caregiverPhone: "പരിചാരകന്റെ ഫോൺ",
    relationshipToClient: "ക്ലയന്റുമായുള്ള ബന്ധം",
    insurancePayment: "ഇൻഷുറൻസ് & പേയ്മെന്റ് വിവരങ്ങൾ",
    paymentMethod: "പേയ്മെന്റ് രീതി",
    insuranceProvider: "ഇൻഷുറൻസ് പ്രൊവൈഡർ (ഓപ്ഷണൽ)",
    insuranceNumber: "ഇൻഷുറൻസ് നമ്പർ (ഓപ്ഷണൽ)",
    additionalInformation: "അധിക വിവരങ്ങൾ",
    preferredLanguage: "ഇഷ്ടപ്പെട്ട ഭാഷ",
    specialInstructions: "പ്രത്യേക നിർദ്ദേശങ്ങൾ (ഓപ്ഷണൽ)",
    accessibilityNeeds: "പ്രവേശനക്ഷമത ആവശ്യകതകൾ (ഓപ്ഷണൽ)",
    
    // Forms - Assessment
    clinicalAssessment: "ക്ലിനിക്കൽ അസസ്മെന്റ് ഫോം",
    assessmentInformation: "അസസ്മെന്റ് വിവരങ്ങൾ",
    referralId: "റഫറൽ ഐഡി",
    assessmentDate: "അസസ്മെന്റ് തീയതി",
    assessorName: "അസസ്സറുടെ പേര്",
    assessorRole: "അസസ്സറുടെ റോൾ",
    vitalSigns: "വൈറ്റൽ സൈനുകൾ",
    bloodPressure: "രക്തസമ്മർദ്ദം",
    heartRate: "ഹൃദയമിടിപ്പ്",
    temperature: "താപനില",
    respiratoryRate: "ശ്വസന നിരക്ക്",
    oxygenSaturation: "ഓക്സിജൻ സാച്ചുറേഷൻ",
    activitiesOfDailyLiving: "ദൈനംദിന ജീവിത പ്രവർത്തനങ്ങൾ (ADL)",
    bathing: "കുളിക്കൽ",
    dressing: "വസ്ത്രധാരണം",
    toileting: "ടോയ്ലറ്റ് ഉപയോഗം",
    transferring: "മാറ്റം",
    continence: "നിയന്ത്രണം",
    feeding: "ഭക്ഷണം",
    instrumentalADL: "ഇൻസ്ട്രുമെന്റൽ ദൈനംദിന പ്രവർത്തനങ്ങൾ (IADL)",
    shopping: "ഷോപ്പിംഗ്",
    housework: "വീട്ടുജോലി",
    managingFinances: "ധനകാര്യ മാനേജ്മെന്റ്",
    foodPreparation: "ഭക്ഷണ തയ്യാറാക്കൽ",
    transportation: "ഗതാഗതം",
    cognitiveAssessment: "വൈജ്ഞാനിക & മാനസിക ആരോഗ്യ വിലയിരുത്തൽ",
    cognitiveStatus: "വൈജ്ഞാനിക അവസ്ഥ",
    mentalHealthStatus: "മാനസികാരോഗ്യ നില",
    homeEnvironment: "ഗൃഹ പരിസ്ഥിതി വിലയിരുത്തൽ",
    accessibility: "പ്രവേശനക്ഷമത",
    safety: "സുരക്ഷ",
    cleanliness: "ശുചിത്വം",
    utilities: "യൂട്ടിലിറ്റികൾ",
    recommendedServices: "ശുപാർശ ചെയ്യുന്ന സേവനങ്ങൾ",
    selectServices: "സേവനങ്ങൾ തിരഞ്ഞെടുക്കുക",
    priorityLevel: "മുൻഗണന നില",
    clinicalNotes: "ക്ലിനിക്കൽ അസസ്മെന്റ് കുറിപ്പുകൾ",
    clinicalFindings: "ക്ലിനിക്കൽ കണ്ടെത്തലുകൾ",
    goalsOfCare: "പരിചരണ ലക്ഷ്യങ്ങൾ",
    riskFactors: "അപകട ഘടകങ്ങൾ (ഓപ്ഷണൽ)",
    barriersTocare: "പരിചരണത്തിലെ തടസ്സങ്ങൾ (ഓപ്ഷണൽ)",
    followupRequirements: "ഫോളോ-അപ്പ് ആവശ്യകതകൾ",
    followupDate: "ഫോളോ-അപ്പ് തീയതി (ഓപ്ഷണൽ)",
    nextReviewDate: "അടുത്ത അവലോകന തീയതി",
    assessmentStatus: "അസസ്മെന്റ് നില",
    
    // Care Teams
    careTeamMember: "കെയർ ടീം അംഗം",
    careTeamRole: "റോൾ",
    careTeamStatus: "നില",
    careTeamManagement: "കെയർ ടീം മാനേജ്മെന്റ്",
    addTeamMember: "ടീം അംഗം ചേർക്കുക",
    
    // Common fields
    name: "പേര്",
    email: "ഇമെയിൽ",
    phone: "ഫോൺ",
    address: "വിലാസം",
    date: "തീയതി",
    
    // Status values
    active: "സജീവം",
    inactive: "നിഷ്ക്രിയം",
    pending: "തീർപ്പുകൽപ്പിക്കാത്ത",
    statusCompleted: "പൂർത്തിയായി",
    statusCancelled: "റദ്ദാക്കി",
    
    // Priority values
    low: "കുറഞ്ഞ",
    medium: "ഇടത്തരം",
    high: "ഉയർന്ന",
    urgent: "അടിയന്തിരം",
    critical: "ഗുരുതരം",
    
    // Care types
    skilledNursing: "വിദഗ്ധ നഴ്സിംഗ്",
    physiotherapy: "ഫിസിയോതെറാപ്പി",
    occupationalTherapy: "ഒക്യുപേഷണൽ തെറാപ്പി",
    speechTherapy: "സ്പീച്ച് തെറാപ്പി",
    medicalSocialWork: "മെഡിക്കൽ സോഷ്യൽ വർക്ക്",
    homeHealthAide: "ഹോം ഹെൽത്ത് എയ്ഡ്",
    
    // Mobility levels
    independent: "സ്വതന്ത്രം",
    assisted: "സഹായത്തോടെ",
    wheelchairBound: "വീൽചെയർ ബന്ധിതം",
    bedridden: "കിടപ്പിലാണ്",
    
    // Assessment levels
    normal: "സാധാരണം",
    mildImpairment: "നേരിയ വൈകല്യം",
    moderateImpairment: "മിതമായ വൈകല്യം",
    severeImpairment: "ഗുരുതര വൈകല്യം",
    
    // Messages
    noActiveAlerts: "സജീവ അലർട്ടുകൾ ഇല്ല",
    createReferralSuccess: "റഫറൽ വിജയകരമായി സൃഷ്ടിച്ചു",
    assessmentCompleteSuccess: "അസസ്മെന്റ് വിജയകരമായി പൂർത്തിയാക്കി",
    unauthorized: "അനധികൃതം",
    accessDenied: "പ്രവേശനം നിഷേധിച്ചു",
    returnToDashboard: "ഡാഷ്ബോർഡിലേക്ക് മടങ്ങുക",
    logout: "ലോഗൗട്ട്",
    
    // Shift Reports
    dailyShiftReports: "ദൈനംദിന ഷിഫ്റ്റ് റിപ്പോർട്ടുകൾ",
    shiftAllocationReport: "ഷിഫ്റ്റ് അലോക്കേഷൻ റിപ്പോർട്ട്",
    selectDate: "തീയതി തിരഞ്ഞെടുക്കുക",
    selectDistrict: "ജില്ല തിരഞ്ഞെടുക്കുക",
    allDistricts: "എല്ലാ ജില്ലകളും",
    generateReport: "റിപ്പോർട്ട് ജനറേറ്റ് ചെയ്യുക",
    exportCSV: "CSV എക്സ്പോർട്ട് ചെയ്യുക",
    refresh: "റിഫ്രഷ് ചെയ്യുക",
    shiftSummary: "ഷിഫ്റ്റ് സംഗ്രഹം",
    totalScheduled: "ആകെ ഷെഡ്യൂൾ ചെയ്തത്",
    shiftCompleted: "പൂർത്തിയായി",
    missed: "കാണാതായത്",
    shiftCancelled: "റദ്ദാക്കി",
    inProgress: "പുരോഗതിയിൽ",
    totalHours: "ആകെ മണിക്കൂറുകൾ",
    averageDuration: "ശരാശരി കാലാവധി",
    completionRate: "പൂർത്തിയാക്കൽ നിരക്ക്",
    shiftDetails: "ഷിഫ്റ്റ് വിശദാംശങ്ങൾ",
    shiftCaregiverName: "പരിചാരകന്റെ പേര്",
    shiftClientName: "ക്ലയന്റിന്റെ പേര്",
    shiftType: "ഷിഫ്റ്റ് തരം",
    scheduledTime: "ഷെഡ്യൂൾ ചെയ്ത സമയം",
    shiftStatus: "നില",
    location: "സ്ഥലം",
    actualHours: "യഥാർത്ഥ മണിക്കൂറുകൾ",
    notes: "കുറിപ്പുകൾ",
    noShiftsScheduled: "തിരഞ്ഞെടുത്ത തീയതിയിലും ജില്ലയിലും ഷിഫ്റ്റുകൾ ഷെഡ്യൂൾ ചെയ്തിട്ടില്ല",
  },
};

export function useI18n() {
  const [currentLanguage, setCurrentLanguage] = useState<string>(() => {
    // Always default to English as per user preference
    if (typeof window !== 'undefined') {
      // Clear any existing language preference to ensure English default
      localStorage.setItem('preferred-language', 'en');
    }
    return 'en';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('preferred-language', currentLanguage);
    }
  }, [currentLanguage]);

  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = translations[currentLanguage as keyof typeof translations];
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to English if translation not found
        value = translations.en;
        for (const fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey];
          } else {
            return key; // Return key if no translation found
          }
        }
        break;
      }
    }
    
    return typeof value === 'string' ? value : key;
  };

  const setLanguage = (langCode: string) => {
    if (availableLanguages.some(lang => lang.code === langCode)) {
      setCurrentLanguage(langCode);
      if (typeof window !== 'undefined') {
        localStorage.setItem('preferred-language', langCode);
      }
    }
  };

  return {
    t,
    currentLanguage,
    setLanguage,
    availableLanguages,
  };
}