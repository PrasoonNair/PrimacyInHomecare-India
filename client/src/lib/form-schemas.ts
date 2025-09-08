// Form schemas used throughout the application

export const enquirySchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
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
  title: "B2 Care Plan",
  type: "object",
  properties: {
    version: { type: "string", title: "Plan Version" },
    goals: { type: "array", items: { type: "string" }, title: "Care Goals" },
    interventions: { type: "array", items: { type: "string" }, title: "Interventions" },
    frequency: { type: "string", title: "Service Frequency" },
    duration_weeks: { type: "integer", title: "Duration (weeks)" },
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
  title: "D5 Incident Report",
  type: "object",
  properties: {
    client_id: { type: "string", title: "Client ID" },
    datetime: { type: "string", format: "date-time", title: "Date/Time of Incident" },
    location: { type: "string", title: "Location" },
    description: { type: "string", title: "Description" },
    severity: { type: "integer", minimum: 1, maximum: 5, title: "Severity (1-5)" },
    actions_taken: { type: "string", title: "Actions Taken" },
    escalated_to: { type: "array", items: { type: "string" }, title: "Escalated To" },
    closed: { type: "boolean", title: "Case Closed" }
  },
  required: ["client_id", "datetime", "description", "severity"],
  additionalProperties: false
} as const;

export const timesheetSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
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

// Default forms list
export const DEFAULT_FORMS = [
  { code: "enquiry", name: "Enquiry Form", category: "intake", schema: enquirySchema },
  { code: "referral", name: "Referral Intake", category: "intake", schema: referralSchema },
  { code: "care_plan", name: "Care Plan", category: "care", schema: carePlanSchema },
  { code: "service_agreement", name: "Service Agreement", category: "agreement", schema: serviceAgreementSchema },
  { code: "incident", name: "Incident Report", category: "compliance", schema: incidentSchema },
  { code: "timesheet", name: "Timesheet", category: "operations", schema: timesheetSchema },
  { code: "invoice", name: "Invoice", category: "finance", schema: invoiceSchema },
  { code: "staff_compliance", name: "Staff Compliance", category: "compliance", schema: staffComplianceSchema }
];