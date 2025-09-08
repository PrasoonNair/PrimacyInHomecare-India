// Import and re-export types from shared schema
import type {
  User,
  Client,
  Enquiry,
  CarePlan,
  Roster,
  CareNote,
  Incident,
  Role,
  Staff,
  Branch,
  District,
  Franchise,
  Invoice,
  Payment,
  Timesheet,
  Assessment,
  StaffCompliance,
  AuditLog,
  InsertUser,
  InsertClient,
  InsertEnquiry,
  InsertCarePlan,
  InsertRoster,
  InsertCareNote,
  InsertIncident
} from "@shared/schema";

export type {
  User,
  Client,
  Enquiry,
  CarePlan,
  Roster,
  CareNote,
  Incident,
  Role,
  Staff,
  Branch,
  District,
  Franchise,
  Invoice,
  Payment,
  Timesheet,
  Assessment,
  StaffCompliance,
  AuditLog,
  InsertUser,
  InsertClient,
  InsertEnquiry,
  InsertCarePlan,
  InsertRoster,
  InsertCareNote,
  InsertIncident
};

// Additional frontend-specific types
export interface DashboardMetrics {
  activeClients: number;
  todaysVisits: number;
  staffUtilization: number;
  monthlyRevenue: number;
  pendingApprovals: number;
  urgentAlerts: number;
}

export interface Activity {
  id: string;
  type: "client_onboarded" | "care_plan_approved" | "incident_reported" | "staff_assigned";
  title: string;
  description?: string;
  timestamp: string;
  clientName?: string;
  staffName?: string;
  assignedTo?: string;
  reportedBy?: string;
  severity?: number;
}

export interface Alert {
  id: string;
  type: "incident" | "compliance" | "system" | "payment";
  title: string;
  description: string;
  severity: 1 | 2 | 3 | 4 | 5;
  isRead: boolean;
  createdAt: string;
  actionRequired?: boolean;
  actionUrl?: string;
}

export interface Approval {
  id: string;
  type: "care_plan" | "roster_override" | "incident_resolution" | "payment_approval";
  title: string;
  description: string;
  clientId?: string;
  clientName?: string;
  staffId?: string;
  staffName?: string;
  carePlanId?: string;
  rosterId?: string;
  requestedBy: string;
  requestedAt: string;
  priority: "low" | "medium" | "high" | "urgent";
}

export interface NotificationPreferences {
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  push: boolean;
  categories: {
    incidents: boolean;
    approvals: boolean;
    schedules: boolean;
    compliance: boolean;
    payments: boolean;
  };
}

export interface UserProfile extends User {
  avatar?: string;
  bio?: string;
  preferences: NotificationPreferences;
  permissions: string[];
  lastActivity: string;
}

export interface ClientWithRelations extends Client {
  branch?: Branch;
  carePlans?: CarePlan[];
  incidents?: Incident[];
  nextAppointment?: Roster;
  assignedStaff?: Staff[];
  careNotes?: CareNote[];
}

export interface StaffWithRelations extends Staff {
  user: User;
  compliance: StaffCompliance[];
  todayRosters?: Roster[];
  upcomingRosters?: Roster[];
  branch?: Branch;
  district?: District;
}

export interface RosterWithRelations extends Roster {
  client: Client;
  staff: Staff & { user: User };
  carePlan?: CarePlan;
  timesheet?: Timesheet;
  careNotes?: CareNote[];
}

// Form schemas and validation types
export interface ClientFormData {
  personalInfo: {
    fullName: string;
    dateOfBirth?: Date;
    phone: string;
    email?: string;
    emergencyContact?: string;
    emergencyPhone?: string;
  };
  address: {
    address: string;
    postcode: string;
    city?: string;
    state?: string;
  };
  medical: {
    medicalHistory?: string;
    allergies?: string[];
    medications?: string[];
    conditions?: string[];
  };
  care: {
    careType: string;
    priority: "low" | "medium" | "high";
    specialRequirements?: string;
  };
  consent: {
    dataProcessing: boolean;
    termsOfService: boolean;
    communication: boolean;
    emergencyContact: boolean;
  };
}

export interface FilterOptions {
  status?: string[];
  priority?: string[];
  careType?: string[];
  assignedStaff?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  branch?: string[];
  district?: string[];
}

export interface SearchResult {
  type: "client" | "staff" | "incident" | "care_plan";
  id: string;
  title: string;
  subtitle: string;
  url: string;
  relevance: number;
}

// API response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: "success" | "error";
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// Component prop types
export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  className?: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export interface FormProps<T> {
  initialData?: Partial<T>;
  onSubmit: (data: T) => void | Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
  readOnly?: boolean;
}

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type OptionalFields<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
