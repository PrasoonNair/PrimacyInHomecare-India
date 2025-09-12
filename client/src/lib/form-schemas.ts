// Form schemas used throughout the application

export const enquirySchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/enquiry",
  title: "A1 Enquiry Form",
  type: "object",
  properties: {
    date: { type: "string", format: "date", title: "Date" },
    enquirer_name: { type: "string", title: "Enquirer Name" },
    relationship: { type: "string", title: "Relationship to Client" },
    client_name: { type: "string", title: "Client Name" },
    phone: { type: "string", title: "Phone Number" },
    email: { type: "string", format: "email", title: "Email Address" },
    pin_code: { type: "string", title: "PIN Code" },
    preferred_language: { 
      type: "string", 
      title: "Preferred Language",
      enum: ["English", "Hindi", "Marathi", "Gujarati", "Tamil", "Telugu", "Bengali", "Kannada", "Malayalam"]
    },
    needs_summary: { type: "string", title: "Summary of Care Needs" },
    referral_source: { type: "string", title: "Referral Source" },
    consent_to_contact: { type: "boolean", title: "Consent to Contact" }
  },
  required: ["client_name", "phone", "pin_code", "consent_to_contact"],
  additionalProperties: false
} as const;

export const referralSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/referral",
  title: "A2 Referral Intake",
  type: "object",
  properties: {
    client_id: { type: "string", title: "Client ID" },
    aadhaar: { type: "string", title: "Aadhaar Number" },
    pan: { type: "string", title: "PAN Number" },
    medical_history: { type: "string", title: "Medical History" },
    current_supports: { type: "string", title: "Current Support Services" },
    risk_flags: { type: "array", items: { type: "string" }, title: "Risk Flags" }
  },
  required: ["client_id"],
  additionalProperties: false
} as const;

export const carePlanSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/care-plan",
  title: "B2 Care Plan",
  type: "object",
  properties: {
    version: { type: "string", title: "Plan Version" },
    goals: { type: "array", items: { type: "string" }, title: "Care Goals" },
    interventions: { type: "array", items: { type: "string" }, title: "Interventions" },
    frequency: { type: "string", title: "Service Frequency" },
    duration_weeks: { type: "number", title: "Duration (weeks)" },
    staff_skills: { type: "array", items: { type: "string" }, title: "Required Staff Skills" },
    equipment: { type: "array", items: { type: "string" }, title: "Required Equipment" },
    start_date: { type: "string", format: "date", title: "Start Date" },
    next_review_date: { type: "string", format: "date", title: "Next Review Date" },
    family_approved: { type: "boolean", title: "Family Approved" }
  },
  required: ["goals", "interventions", "start_date", "family_approved"],
  additionalProperties: false
} as const;

export const serviceAgreementSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/service-agreement",
  title: "C1 Service Agreement",
  type: "object",
  properties: {
    client_id: { type: "string", title: "Client ID" },
    scope: { type: "string", title: "Service Scope" },
    rates: {
      type: "array",
      title: "Service Rates",
      items: {
        type: "object",
        properties: {
          service_code: { type: "string", title: "Service Code" },
          rate: { type: "number", title: "Rate (₹)" }
        },
        required: ["service_code", "rate"],
        additionalProperties: false
      }
    },
    sla: { type: "string", title: "Service Level Agreement" },
    cancellation_terms: { type: "string", title: "Cancellation Terms" },
    deposit_amount: { type: "number", title: "Deposit Amount (₹)" },
    effective_from: { type: "string", format: "date", title: "Effective From" },
    effective_to: { type: "string", format: "date", title: "Effective To" }
  },
  required: ["client_id", "scope", "rates", "deposit_amount", "effective_from"],
  additionalProperties: false
} as const;

export const incidentSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/incident",
  title: "D5 Incident Report",
  type: "object",
  properties: {
    client_id: { type: "string", title: "Client ID" },
    datetime: { type: "string", format: "date-time", title: "Date/Time of Incident" },
    location: { type: "string", title: "Location" },
    description: { type: "string", title: "Description" },
    severity: { type: "number", minimum: 1, maximum: 5, title: "Severity (1-5)" },
    actions_taken: { type: "string", title: "Actions Taken" },
    escalated_to: { type: "array", items: { type: "string" }, title: "Escalated To" },
    closed: { type: "boolean", title: "Case Closed" }
  },
  required: ["client_id", "datetime", "description", "severity"],
  additionalProperties: false
} as const;

export const timesheetSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/timesheet",
  title: "Timesheet",
  type: "object",
  properties: {
    roster_id: { type: "string", title: "Roster ID" },
    staff_id: { type: "string", title: "Staff ID" },
    clock_in: { type: "string", format: "date-time", title: "Clock In Time" },
    clock_out: { type: "string", format: "date-time", title: "Clock Out Time" },
    geo_in: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2, title: "Location (Clock In)" },
    geo_out: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2, title: "Location (Clock Out)" },
    km: { type: "number", title: "Distance Traveled (km)" }
  },
  required: ["roster_id", "staff_id", "clock_in", "clock_out"],
  additionalProperties: false
} as const;

export const invoiceSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/invoice",
  title: "Invoice",
  type: "object",
  properties: {
    invoice_no: { type: "string", title: "Invoice Number" },
    client_id: { type: "string", title: "Client ID" },
    service_period: { type: "string", title: "Service Period" },
    line_items: {
      type: "array",
      title: "Line Items",
      items: {
        type: "object",
        properties: {
          description: { type: "string", title: "Description" },
          qty: { type: "number", title: "Quantity" },
          rate: { type: "number", title: "Rate (₹)" }
        },
        required: ["description", "qty", "rate"],
        additionalProperties: false
      }
    },
    gst: { type: "number", title: "GST (₹)" },
    total: { type: "number", title: "Total (₹)" },
    paid: { type: "number", title: "Amount Paid (₹)" }
  },
  required: ["invoice_no", "client_id", "line_items", "total"],
  additionalProperties: false
} as const;

export const staffComplianceSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/staff-compliance",
  title: "Staff Compliance",
  type: "object",
  properties: {
    staff_id: { type: "string", title: "Staff ID" },
    type: { 
      type: "string", 
      title: "Compliance Type",
      enum: ["PCC", "License", "MedicalFitness", "Training", "Background Check"]
    },
    number: { type: "string", title: "Document Number" },
    issue_date: { type: "string", format: "date", title: "Issue Date" },
    expiry_date: { type: "string", format: "date", title: "Expiry Date" },
    file_url: { type: "string", title: "Document URL" }
  },
  required: ["staff_id", "type", "expiry_date"],
  additionalProperties: false
} as const;

// === INDIAN CMS FORMS PACK ===

// Detailed Geriatric In-Home Assessment
export const geriatricAssessmentSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/geriatric-assessment",
  title: "Detailed Geriatric In-Home Assessment",
  type: "object",
  properties: {
    // Client Information
    client_name: { type: "string", title: "Client Name" },
    age: { type: "number", minimum: 0, maximum: 150, title: "Age" },
    gender: { type: "string", enum: ["Male", "Female", "Other"], title: "Gender" },
    address: { type: "string", title: "Address" },
    phone_number: { type: "string", title: "Phone Number" },
    email: { type: "string", format: "email", title: "Email" },
    next_of_kin: { type: "string", title: "Next of Kin" },
    relationship: { type: "string", title: "Relationship" },
    emergency_contact: { type: "string", title: "Emergency Contact Number" },
    language_spoken: { 
      type: "string", 
      title: "Language Spoken",
      enum: ["English", "Hindi", "Marathi", "Gujarati", "Tamil", "Telugu", "Bengali", "Kannada", "Malayalam"]
    },
    religion_culture: { type: "string", title: "Religion / Cultural Considerations" },
    referred_by: { type: "string", title: "Referred By (Doctor/Hospital)" },
    assessment_date: { type: "string", format: "date", title: "Assessment Date" },
    assessed_by: { type: "string", title: "Assessed By" },
    
    // Medical History
    medical_conditions: {
      type: "object",
      title: "Medical Conditions",
      additionalProperties: false,
      properties: {
        hypertension: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        diabetes: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        cardiac_issues: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        stroke: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        respiratory_problems: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        kidney_disease: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        liver_disease: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        dementia_cognitive: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        mental_health: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        arthritis_joint_pain: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        hearing_loss: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        vision_loss: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        urinary_incontinence: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        falls_history: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false },
        recent_hospitalisation: { type: "object", properties: { present: { type: "boolean" }, comments: { type: "string" } }, additionalProperties: false }
      }
    },
    
    // Functional Assessment (ADLs)
    activities_daily_living: {
      type: "object",
      title: "Activities of Daily Living (ADLs)",
      additionalProperties: false,
      properties: {
        bathing: { type: "string", enum: ["Independent", "Requires Assistance", "Dependent"], title: "Bathing" },
        dressing: { type: "string", enum: ["Independent", "Requires Assistance", "Dependent"], title: "Dressing" },
        eating: { type: "string", enum: ["Independent", "Requires Assistance", "Dependent"], title: "Eating" },
        toileting: { type: "string", enum: ["Independent", "Requires Assistance", "Dependent"], title: "Toileting" },
        transferring: { type: "string", enum: ["Independent", "Requires Assistance", "Dependent"], title: "Transferring" },
        continence: { type: "string", enum: ["Independent", "Requires Assistance", "Dependent"], title: "Continence" }
      }
    },
    
    // Instrumental Activities of Daily Living (IADLs)
    instrumental_activities: {
      type: "object",
      title: "Instrumental Activities of Daily Living (IADLs)",
      additionalProperties: false,
      properties: {
        shopping: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Shopping" },
        cooking: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Cooking" },
        housekeeping: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Housekeeping" },
        laundry: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Laundry" },
        transportation: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Transportation" },
        medication_management: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Medication Management" },
        financial_management: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Financial Management" },
        telephone_use: { type: "string", enum: ["Independent", "Requires Assistance", "Unable"], title: "Telephone Use" }
      }
    },
    
    // Risk Assessment
    risk_assessment: {
      type: "object",
      title: "Risk Assessment",
      additionalProperties: false,
      properties: {
        fall_risk: { type: "string", enum: ["Low", "Medium", "High"], title: "Fall Risk" },
        cognitive_risk: { type: "string", enum: ["Low", "Medium", "High"], title: "Cognitive Risk" },
        medication_risk: { type: "string", enum: ["Low", "Medium", "High"], title: "Medication Risk" },
        social_isolation_risk: { type: "string", enum: ["Low", "Medium", "High"], title: "Social Isolation Risk" },
        financial_abuse_risk: { type: "string", enum: ["Low", "Medium", "High"], title: "Financial Abuse Risk" },
        overall_risk_level: { type: "string", enum: ["Low", "Medium", "High", "Critical"], title: "Overall Risk Level" }
      }
    },
    
    // Care Plan Recommendations
    care_recommendations: { type: "string", title: "Care Plan Recommendations" },
    equipment_needed: { type: "array", items: { type: "string" }, title: "Equipment Needed" },
    service_frequency: { type: "string", title: "Recommended Service Frequency" },
    care_package_level: { 
      type: "string", 
      enum: ["Bronze", "Silver", "Gold"], 
      title: "Recommended Care Package Level" 
    },
    
    // Assessment Completion
    assessment_complete: { type: "boolean", title: "Assessment Complete" },
    family_consent: { type: "boolean", title: "Family Consent Obtained" },
    next_review_date: { type: "string", format: "date", title: "Next Review Date" }
  },
  required: ["client_name", "age", "gender", "assessment_date", "assessed_by", "assessment_complete", "family_consent"],
  additionalProperties: false
} as const;

// Sales Lead Scoring & CRM Form
export const salesLeadSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/sales-lead",
  title: "Sales Lead & Opportunity Management",
  type: "object",
  properties: {
    // Lead Information
    lead_id: { type: "string", title: "Lead ID" },
    enquirer_name: { type: "string", title: "Enquirer Name" },
    contact_phone: { type: "string", title: "Contact Phone" },
    contact_email: { type: "string", format: "email", title: "Contact Email" },
    service_area: { type: "string", title: "Service Area/PIN Code" },
    lead_source: { 
      type: "string", 
      enum: ["Website", "WhatsApp", "Phone", "Referral", "Social Media", "Print Ad", "Walk-in"],
      title: "Lead Source" 
    },
    lead_type: { type: "string", enum: ["B2C Individual", "B2B Corporate"], title: "Lead Type" },
    
    // B2C Scoring Criteria
    urgency_level: { 
      type: "string", 
      enum: ["Immediate", "Within 1 week", "Within 1 month", "Future planning"], 
      title: "Urgency Level" 
    },
    budget_known: { type: "boolean", title: "Budget Information Available" },
    budget_range: { 
      type: "string", 
      enum: ["Under ₹10,000/month", "₹10,000-25,000/month", "₹25,000-50,000/month", "Above ₹50,000/month"],
      title: "Budget Range" 
    },
    whatsapp_responded: { type: "boolean", title: "Responded to WhatsApp" },
    
    // B2B Scoring Criteria
    company_segment: { 
      type: "string", 
      enum: ["Healthcare", "IT/Tech", "Manufacturing", "Financial Services", "Other"],
      title: "Company Segment" 
    },
    employee_count: { 
      type: "string", 
      enum: ["1-50", "51-200", "201-500", "500+"],
      title: "Employee Count" 
    },
    rfp_received: { type: "boolean", title: "RFP/Formal Request Received" },
    meeting_booked: { type: "boolean", title: "Meeting Booked" },
    multiple_contacts: { type: "boolean", title: "Multiple Contacts Engaged" },
    
    // Pipeline Stage
    pipeline_stage: {
      type: "string",
      enum: ["New", "Attempted", "Qualified", "Assessment Booked", "Proposal Sent", "Won", "Onboarding", "Nurture", "Disqualified"],
      title: "Pipeline Stage"
    },
    
    // Calculated Scores
    lead_score: { type: "number", minimum: 0, maximum: 100, title: "Lead Score" },
    mql_status: { type: "boolean", title: "Marketing Qualified Lead (≥30 points)" },
    sql_status: { type: "boolean", title: "Sales Qualified Lead (≥50 points)" },
    
    // SLA Tracking
    response_time_minutes: { type: "number", title: "Response Time (minutes)" },
    sla_met: { type: "boolean", title: "SLA Met (15m B2C, 2h B2B)" },
    next_action_date: { type: "string", format: "date-time", title: "Next Action Date" },
    
    // Opportunity Details
    estimated_value: { type: "number", title: "Estimated Deal Value (₹)" },
    close_probability: { type: "number", minimum: 0, maximum: 100, title: "Close Probability (%)" },
    expected_close_date: { type: "string", format: "date", title: "Expected Close Date" },
    
    // Notes and Actions
    notes: { type: "string", title: "Lead Notes" },
    next_action: { type: "string", title: "Next Action Required" },
    assigned_to: { type: "string", title: "Assigned Sales Rep" }
  },
  required: ["enquirer_name", "contact_phone", "service_area", "lead_source", "lead_type", "pipeline_stage"],
  additionalProperties: false
} as const;

// Package of Care Proposal Form
export const carePackageProposalSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/care-package-proposal",
  title: "Package of Care Proposal",
  type: "object",
  properties: {
    // Client Information
    client_id: { type: "string", title: "Client ID" },
    client_name: { type: "string", title: "Client Name" },
    assessment_id: { type: "string", title: "Assessment ID" },
    
    // Package Selection
    package_type: {
      type: "string",
      enum: ["Bronze", "Silver", "Gold"],
      title: "Package Type"
    },
    
    // Bronze Package (Basic in-home support)
    bronze_services: {
      type: "array",
      title: "Bronze Package Services",
      items: {
        type: "object",
        properties: {
          service_name: { type: "string" },
          frequency: { type: "string" },
          duration_hours: { type: "number" },
          rate_per_hour: { type: "number" }
        },
        additionalProperties: false
      }
    },
    
    // Silver Package (Bronze + Coordination + monthly review)
    silver_additional_services: {
      type: "array",
      title: "Silver Package Additional Services",
      items: {
        type: "object",
        properties: {
          service_name: { type: "string" },
          frequency: { type: "string" },
          monthly_fee: { type: "number" }
        },
        additionalProperties: false
      }
    },
    
    // Gold Package (Silver + 24/7 concierge)
    gold_premium_services: {
      type: "array",
      title: "Gold Package Premium Services",
      items: {
        type: "object",
        properties: {
          service_name: { type: "string" },
          availability: { type: "string" },
          monthly_fee: { type: "number" }
        },
        additionalProperties: false
      }
    },
    
    // Pricing
    base_monthly_cost: { type: "number", title: "Base Monthly Cost (₹)" },
    coordination_fee: { type: "number", title: "Care Coordination Fee (₹)" },
    concierge_fee: { type: "number", title: "24/7 Concierge Fee (₹)" },
    total_monthly_cost: { type: "number", title: "Total Monthly Cost (₹)" },
    
    // Discounts
    duration_commitment: {
      type: "string",
      enum: ["Monthly", "3 Months", "6 Months", "12 Months"],
      title: "Duration Commitment"
    },
    duration_discount_percent: { type: "number", title: "Duration Discount (%)" },
    corporate_discount_percent: { type: "number", title: "Corporate Discount (%)" },
    total_discount: { type: "number", title: "Total Discount (₹)" },
    final_monthly_cost: { type: "number", title: "Final Monthly Cost (₹)" },
    
    // Deposit & Payment Terms
    deposit_amount: { type: "number", title: "Deposit Amount (₹)" },
    payment_terms: {
      type: "string",
      enum: ["Monthly", "Quarterly", "Half-yearly", "Yearly"],
      title: "Payment Terms"
    },
    
    // Service Level Agreement
    sla_response_time: { type: "string", title: "SLA Response Time" },
    sla_service_hours: { type: "string", title: "Service Hours" },
    sla_backup_arrangements: { type: "string", title: "Backup Arrangements" },
    
    // Approval and Signatures
    family_approved: { type: "boolean", title: "Family Approved" },
    contract_signed: { type: "boolean", title: "Contract Signed" },
    deposit_paid: { type: "boolean", title: "Deposit Paid" },
    service_start_date: { type: "string", format: "date", title: "Service Start Date" },
    
    // Additional Terms
    cancellation_notice: { type: "string", title: "Cancellation Notice Period" },
    special_requirements: { type: "string", title: "Special Requirements" },
    emergency_contacts: {
      type: "array",
      title: "Emergency Contacts",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          relationship: { type: "string" },
          phone: { type: "string" }
        },
        additionalProperties: false
      }
    }
  },
  required: ["client_id", "client_name", "package_type", "total_monthly_cost", "deposit_amount", "family_approved"],
  additionalProperties: false
} as const;

// Indian Compliance & Consent Form
export const indianComplianceSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/indian-compliance",
  title: "Indian Compliance & Consent Form",
  type: "object",
  properties: {
    // Personal Identification
    client_id: { type: "string", title: "Client ID" },
    aadhaar_number: { type: "string", pattern: "^[0-9]{12}$", title: "Aadhaar Number" },
    pan_number: { type: "string", pattern: "^[A-Z]{5}[0-9]{4}[A-Z]{1}$", title: "PAN Number" },
    
    // Consent Management
    data_processing_consent: { type: "boolean", title: "Consent for Data Processing" },
    medical_info_sharing_consent: { type: "boolean", title: "Consent for Medical Information Sharing" },
    marketing_communication_consent: { type: "boolean", title: "Consent for Marketing Communications" },
    photo_video_consent: { type: "boolean", title: "Consent for Photos/Videos" },
    third_party_sharing_consent: { type: "boolean", title: "Consent for Third-party Sharing" },
    
    // DND Compliance
    dnd_status: { type: "boolean", title: "Do Not Disturb (DND) Status" },
    preferred_communication: {
      type: "array",
      title: "Preferred Communication Channels",
      items: {
        type: "string",
        enum: ["Phone", "SMS", "WhatsApp", "Email", "Postal Mail"]
      }
    },
    
    // GST Information
    gst_applicable: { type: "boolean", title: "GST Applicable" },
    client_gstin: { type: "string", title: "Client GSTIN (if applicable)" },
    service_location_state: {
      type: "string",
      enum: ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"],
      title: "Service Location State"
    },
    igst_applicable: { type: "boolean", title: "IGST Applicable (Inter-state)" },
    
    // Audit Trail
    consent_obtained_by: { type: "string", title: "Consent Obtained By" },
    consent_date: { type: "string", format: "date-time", title: "Consent Date & Time" },
    consent_location: { type: "string", title: "Consent Location" },
    witness_name: { type: "string", title: "Witness Name (if applicable)" },
    
    // Document URLs (for uploaded signed forms)
    signed_consent_form_url: { type: "string", title: "Signed Consent Form URL" },
    aadhaar_copy_url: { type: "string", title: "Aadhaar Copy URL" },
    pan_copy_url: { type: "string", title: "PAN Copy URL" },
    
    // Legal Compliance
    data_retention_acknowledged: { type: "boolean", title: "Data Retention Policy Acknowledged" },
    right_to_withdraw_acknowledged: { type: "boolean", title: "Right to Withdraw Consent Acknowledged" },
    privacy_policy_accepted: { type: "boolean", title: "Privacy Policy Accepted" },
    terms_conditions_accepted: { type: "boolean", title: "Terms & Conditions Accepted" }
  },
  required: ["client_id", "data_processing_consent", "medical_info_sharing_consent", "service_location_state", "consent_obtained_by", "consent_date", "privacy_policy_accepted", "terms_conditions_accepted"],
  additionalProperties: false
} as const;

// Corporate Contract & SLA Form
export const corporateContractSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  $id: "https://primacy.care/schemas/corporate-contract",
  title: "Corporate Contract & SLA Agreement",
  type: "object",
  properties: {
    // Contract Basics
    contract_id: { type: "string", title: "Contract ID" },
    company_name: { type: "string", title: "Company Name" },
    company_gstin: { type: "string", title: "Company GSTIN" },
    contract_type: {
      type: "string",
      enum: ["Employee Benefits", "Family Coverage", "Executive Care", "Bulk Service"],
      title: "Contract Type"
    },
    
    // Coverage Details
    covered_employees: { type: "number", minimum: 1, title: "Number of Covered Employees" },
    family_members_included: { type: "boolean", title: "Family Members Included" },
    service_locations: {
      type: "array",
      title: "Service Locations",
      items: {
        type: "object",
        properties: {
          city: { type: "string" },
          postal_codes: { type: "array", items: { type: "string" } },
          estimated_users: { type: "number" }
        },
        additionalProperties: false
      }
    },
    
    // Service Level Agreement
    sla_response_time: {
      type: "string",
      enum: ["2 hours", "4 hours", "8 hours", "24 hours"],
      title: "SLA Response Time"
    },
    sla_service_availability: {
      type: "string",
      enum: ["Business Hours", "Extended Hours", "24/7"],
      title: "Service Availability"
    },
    sla_backup_arrangements: { type: "string", title: "Backup Arrangements" },
    sla_escalation_matrix: {
      type: "array",
      title: "Escalation Matrix",
      items: {
        type: "object",
        properties: {
          level: { type: "number" },
          contact_person: { type: "string" },
          contact_details: { type: "string" },
          escalation_time: { type: "string" }
        },
        additionalProperties: false
      }
    },
    
    // Pricing Structure
    pricing_model: {
      type: "string",
      enum: ["Per Employee Per Month", "Per Service", "Retainer", "Hybrid"],
      title: "Pricing Model"
    },
    monthly_retainer: { type: "number", title: "Monthly Retainer (₹)" },
    per_service_rates: {
      type: "array",
      title: "Per Service Rates",
      items: {
        type: "object",
        properties: {
          service_type: { type: "string" },
          rate: { type: "number" },
          unit: { type: "string" }
        },
        additionalProperties: false
      }
    },
    volume_discounts: {
      type: "array",
      title: "Volume Discounts",
      items: {
        type: "object",
        properties: {
          threshold: { type: "number" },
          discount_percent: { type: "number" }
        },
        additionalProperties: false
      }
    },
    
    // Payment Terms
    payment_terms: {
      type: "string",
      enum: ["Net 30", "Net 45", "Net 60", "Advance"],
      title: "Payment Terms"
    },
    billing_frequency: {
      type: "string",
      enum: ["Monthly", "Quarterly", "Half-yearly", "Yearly"],
      title: "Billing Frequency"
    },
    
    // Contract Terms
    contract_duration: {
      type: "string",
      enum: ["12 months", "24 months", "36 months"],
      title: "Contract Duration"
    },
    auto_renewal: { type: "boolean", title: "Auto Renewal" },
    termination_notice: {
      type: "string",
      enum: ["30 days", "60 days", "90 days"],
      title: "Termination Notice Period"
    },
    
    // Performance Metrics
    kpi_metrics: {
      type: "array",
      title: "KPI Metrics",
      items: {
        type: "object",
        properties: {
          metric_name: { type: "string" },
          target_value: { type: "string" },
          measurement_frequency: { type: "string" }
        },
        additionalProperties: false
      }
    },
    
    // Compliance Requirements
    compliance_requirements: {
      type: "array",
      title: "Compliance Requirements",
      items: { type: "string" }
    },
    insurance_requirements: { type: "string", title: "Insurance Requirements" },
    
    // Contract Status
    contract_status: {
      type: "string",
      enum: ["Draft", "Under Review", "Approved", "Signed", "Active", "Terminated"],
      title: "Contract Status"
    },
    signed_date: { type: "string", format: "date", title: "Contract Signed Date" },
    effective_from: { type: "string", format: "date", title: "Effective From" },
    effective_to: { type: "string", format: "date", title: "Effective To" },
    
    // Authorized Signatories
    company_signatory_name: { type: "string", title: "Company Signatory Name" },
    company_signatory_designation: { type: "string", title: "Company Signatory Designation" },
    primacy_signatory_name: { type: "string", title: "Primacy Care Signatory Name" },
    
    // Document URLs
    signed_contract_url: { type: "string", title: "Signed Contract URL" },
    company_registration_url: { type: "string", title: "Company Registration Certificate URL" }
  },
  required: ["contract_id", "company_name", "contract_type", "covered_employees", "sla_response_time", "pricing_model", "contract_duration", "contract_status"],
  additionalProperties: false
} as const;

// Default forms list
export const DEFAULT_FORMS = [
  { code: "enquiry", name: "Enquiry Form", category: "intake", schema: enquirySchema },
  { code: "referral", name: "Referral Intake", category: "intake", schema: referralSchema },
  { code: "care_plan", name: "Care Plan", category: "care", schema: carePlanSchema },
  { code: "service_agreement", name: "Service Agreement", category: "agreement", schema: serviceAgreementSchema },
  { code: "incident", name: "Incident Report", category: "compliance", schema: incidentSchema },
  { code: "timesheet", name: "Timesheet", category: "operations", schema: timesheetSchema },
  { code: "invoice", name: "Invoice", category: "finance", schema: invoiceSchema },
  { code: "staff_compliance", name: "Staff Compliance", category: "compliance", schema: staffComplianceSchema },
  
  // === INDIAN CMS FORMS PACK ===
  { code: "geriatric_assessment", name: "Detailed Geriatric Assessment", category: "assessment", schema: geriatricAssessmentSchema },
  { code: "sales_lead", name: "Sales Lead & Opportunity", category: "sales", schema: salesLeadSchema },
  { code: "care_package_proposal", name: "Package of Care Proposal", category: "proposal", schema: carePackageProposalSchema },
  { code: "indian_compliance", name: "Indian Compliance & Consent", category: "compliance", schema: indianComplianceSchema },
  { code: "corporate_contract", name: "Corporate Contract & SLA", category: "contract", schema: corporateContractSchema }
];


// Form category mappings
export const FORM_CATEGORIES = {
  intake: "Client Intake",
  assessment: "Clinical Assessment", 
  care: "Care Planning",
  proposal: "Care Proposals",
  agreement: "Service Agreements",
  contract: "Corporate Contracts",
  sales: "Sales & Marketing",
  compliance: "Compliance & Legal",
  operations: "Daily Operations",
  finance: "Finance & Billing"
} as const;

// Indian CMS specific form groups
export const INDIAN_CMS_FORM_GROUPS = {
  clinical: ["geriatric_assessment", "care_plan", "incident"],
  sales_marketing: ["sales_lead", "care_package_proposal", "enquiry"],
  compliance: ["indian_compliance", "staff_compliance"],
  contracts: ["corporate_contract", "service_agreement"],
  operations: ["timesheet", "referral"],
  finance: ["invoice"]
} as const;