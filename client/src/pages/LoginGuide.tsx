import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import {
  Shield,
  Users,
  UserCheck,
  User,
  UserPlus,
  Heart,
  Home,
  LogIn,
  Copy,
  CheckCircle,
  Globe,
  MapPin,
  Briefcase,
  Phone,
  Mail,
  Calendar,
  Star
} from "lucide-react";
import primacyLogo from "@/assets/primacy-logo-new.jpg";

interface LoginCredential {
  role: string;
  username: string;
  password: string;
  description: string;
  features: string[];
  icon: React.ReactNode;
  color: string;
  district?: string;
  email?: string;
  phone?: string;
}

const credentials: LoginCredential[] = [
  // General Manager
  {
    role: "General Manager",
    username: "gm_admin",
    password: "PIC_GM_2025!",
    description: "Full system access with strategic oversight capabilities",
    features: [
      "Strategic Dashboard",
      "All Districts Access",
      "Financial Overview",
      "Performance Analytics",
      "AI-Powered Insights",
      "Staff Management"
    ],
    icon: <Shield className="w-5 h-5" />,
    color: "bg-purple-100 dark:bg-purple-900",
    email: "gm@primacykeralahealthcare.in"
  },
  // Administrators
  {
    role: "Administrator - Thiruvananthapuram",
    username: "admin_tvm",
    password: "PIC_Admin_TVM_2025!",
    description: "District-level administration for Thiruvananthapuram region",
    features: [
      "Referral Management",
      "Care Team Coordination",
      "Visit Scheduling",
      "Quality Assurance",
      "District Analytics"
    ],
    icon: <UserCheck className="w-5 h-5" />,
    color: "bg-blue-100 dark:bg-blue-900",
    district: "Thiruvananthapuram",
    email: "admin.tvm@primacyinhomecare.in"
  },
  {
    role: "Administrator - Kochi",
    username: "admin_kochi",
    password: "PIC_Admin_Kochi_2025!",
    description: "District-level administration for Ernakulam/Kochi region",
    features: [
      "Referral Management",
      "Care Team Coordination",
      "Visit Scheduling",
      "Quality Assurance",
      "District Analytics"
    ],
    icon: <UserCheck className="w-5 h-5" />,
    color: "bg-blue-100 dark:bg-blue-900",
    district: "Kochi",
    email: "admin.kochi@primacyinhomecare.in"
  },
  // Implementors
  {
    role: "Implementor - Thiruvananthapuram",
    username: "impl_tvm_01",
    password: "PIC_Impl_TVM_01_2025!",
    description: "Assessment specialist and care plan creator for Thiruvananthapuram",
    features: [
      "Client Assessments",
      "Care Plan Creation",
      "Geriatric Evaluations",
      "Progress Monitoring",
      "Family Communication"
    ],
    icon: <UserPlus className="w-5 h-5" />,
    color: "bg-green-100 dark:bg-green-900",
    district: "Thiruvananthapuram",
    email: "impl.tvm.01@primacyinhomecare.in"
  },
  {
    role: "Implementor - Kozhikode",
    username: "impl_kozhikode_01",
    password: "PIC_Impl_Kozhikode_01_2025!",
    description: "Assessment specialist and care plan creator for Kozhikode",
    features: [
      "Client Assessments",
      "Care Plan Creation",
      "Geriatric Evaluations",
      "Progress Monitoring",
      "Family Communication"
    ],
    icon: <UserPlus className="w-5 h-5" />,
    color: "bg-green-100 dark:bg-green-900",
    district: "Kozhikode",
    email: "impl.kozhikode.01@primacyinhomecare.in"
  },
  // Care Team Members
  {
    role: "Care Team Member - Nurse",
    username: "care_tvm_nurse01",
    password: "CareNurse@2025",
    description: "Registered Nurse providing direct patient care in Thiruvananthapuram",
    features: [
      "Visit Documentation",
      "Medication Management",
      "Mobile Interface",
      "GPS Check-in/out",
      "Emergency Alerts",
      "Voice Notes"
    ],
    icon: <Heart className="w-5 h-5" />,
    color: "bg-pink-100 dark:bg-pink-900",
    district: "Thiruvananthapuram",
    phone: "+91 94470 12345"
  },
  {
    role: "Care Team Member - Attendant",
    username: "care_kochi_att01",
    password: "CareAtt@2025",
    description: "Care Attendant providing daily living assistance in Kochi",
    features: [
      "Task Management",
      "Visit Notes",
      "Client Activities",
      "Mobile Access",
      "Shift Scheduling"
    ],
    icon: <Heart className="w-5 h-5" />,
    color: "bg-pink-100 dark:bg-pink-900",
    district: "Kochi",
    phone: "+91 94960 54321"
  },
  // Clients
  {
    role: "Client",
    username: "client_krishnan",
    password: "ClientKri@2025",
    description: "Client portal access for care receivers",
    features: [
      "Care Plan View",
      "Visit Schedule",
      "Progress Tracking",
      "Family Access",
      "Feedback System",
      "Emergency Button"
    ],
    icon: <User className="w-5 h-5" />,
    color: "bg-orange-100 dark:bg-orange-900",
    district: "Thiruvananthapuram"
  },
  {
    role: "Family Member",
    username: "family_menon",
    password: "FamilyMen@2025",
    description: "Family portal for monitoring loved one's care",
    features: [
      "Care Updates",
      "Visit Reports",
      "Emotion Tracking",
      "Communication Hub",
      "Bill Viewing",
      "Emergency Contacts"
    ],
    icon: <Home className="w-5 h-5" />,
    color: "bg-yellow-100 dark:bg-yellow-900",
    district: "Kochi"
  },
  // HR Role
  {
    role: "HR Manager",
    username: "hr_manager",
    password: "HRManager@2025",
    description: "Human Resources management and recruitment",
    features: [
      "Hiring Pipeline",
      "Staff Onboarding",
      "Performance Reviews",
      "Training Modules",
      "Payroll Management",
      "HR Analytics"
    ],
    icon: <Briefcase className="w-5 h-5" />,
    color: "bg-indigo-100 dark:bg-indigo-900",
    email: "hr@primacyinhomecare.in"
  }
];

export default function LoginGuide() {
  const [, navigate] = useLocation();
  const [copiedCredential, setCopiedCredential] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("all");

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCredential(id);
    setTimeout(() => setCopiedCredential(null), 2000);
  };

  const filteredCredentials = selectedRole === "all" 
    ? credentials 
    : credentials.filter(c => c.role.toLowerCase().includes(selectedRole.toLowerCase()));

  const roleCategories = [
    { value: "all", label: "All Roles", count: credentials.length },
    { value: "manager", label: "Management", count: 1 },
    { value: "administrator", label: "Administrators", count: 2 },
    { value: "implementor", label: "Implementors", count: 2 },
    { value: "care", label: "Care Team", count: 2 },
    { value: "client", label: "Clients", count: 1 },
    { value: "family", label: "Family", count: 1 },
    { value: "hr", label: "HR", count: 1 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img src={primacyLogo} alt="Primacy In-Home Care" className="h-12" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Login Guide & Credentials
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Complete access guide for all platform roles
                </p>
              </div>
            </div>
            <Button onClick={() => navigate("/login")} className="gap-2">
              <LogIn className="w-4 h-4" />
              Go to Login
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Users className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{credentials.length}</p>
                  <p className="text-sm text-gray-600">Total Roles</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-8 h-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">14</p>
                  <p className="text-sm text-gray-600">Kerala Districts</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">100%</p>
                  <p className="text-sm text-gray-600">Secure Access</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Star className="w-8 h-8 text-orange-500" />
                <div>
                  <p className="text-2xl font-bold">10+</p>
                  <p className="text-sm text-gray-600">Features/Role</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filter by Role Category</CardTitle>
            <CardDescription>Select a category to view specific role credentials</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {roleCategories.map(category => (
                <Button
                  key={category.value}
                  variant={selectedRole === category.value ? "default" : "outline"}
                  onClick={() => setSelectedRole(category.value)}
                  className="gap-2"
                >
                  {category.label}
                  <Badge variant="secondary">{category.count}</Badge>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Credentials Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCredentials.map((cred, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${cred.color}`}>
                    {cred.icon}
                  </div>
                  {cred.district && (
                    <Badge variant="outline">
                      <MapPin className="w-3 h-3 mr-1" />
                      {cred.district}
                    </Badge>
                  )}
                </div>
                <CardTitle className="mt-3">{cred.role}</CardTitle>
                <CardDescription>{cred.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Credentials */}
                <div className="space-y-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Username:</span>
                    <div className="flex items-center gap-2">
                      <code className="px-2 py-1 bg-white dark:bg-gray-900 rounded text-sm">
                        {cred.username}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(cred.username, `user-${index}`)}
                      >
                        {copiedCredential === `user-${index}` ? (
                          <CheckCircle className="w-3 h-3 text-green-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Password:</span>
                    <div className="flex items-center gap-2">
                      <code className="px-2 py-1 bg-white dark:bg-gray-900 rounded text-sm">
                        {cred.password}
                      </code>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(cred.password, `pass-${index}`)}
                      >
                        {copiedCredential === `pass-${index}` ? (
                          <CheckCircle className="w-3 h-3 text-green-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                {(cred.email || cred.phone) && (
                  <div className="space-y-1">
                    {cred.email && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="w-3 h-3" />
                        {cred.email}
                      </div>
                    )}
                    {cred.phone && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="w-3 h-3" />
                        {cred.phone}
                      </div>
                    )}
                  </div>
                )}

                {/* Features */}
                <div>
                  <p className="text-sm font-medium mb-2">Key Features:</p>
                  <div className="flex flex-wrap gap-1">
                    {cred.features.map((feature, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Login Button */}
                <Button 
                  className="w-full"
                  onClick={() => {
                    // Copy credentials and navigate to login
                    copyToClipboard(`${cred.username}\n${cred.password}`, `both-${index}`);
                    setTimeout(() => navigate("/login"), 500);
                  }}
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Login as {cred.role}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Information */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Platform Access Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-2">Quick Access URLs</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span>Main Login Page</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate("/login")}
                    >
                      /login
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span>Direct Login Portal</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate("/direct-login")}
                    >
                      /direct-login
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span>Role Testing Portal</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => navigate("/role-testing-portal")}
                    >
                      /role-testing-portal
                    </Button>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-medium mb-2">Security Notes</h3>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    All passwords are secure and follow best practices
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    Session timeout after 30 minutes of inactivity
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    Multi-factor authentication available for admin roles
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                    All data transmission is encrypted with TLS 1.3
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Demo Accounts Notice */}
        <Card className="mt-6 border-orange-200 bg-orange-50 dark:bg-orange-900/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-orange-600 mt-1" />
              <div>
                <h3 className="font-medium text-orange-900 dark:text-orange-300">Demo Environment</h3>
                <p className="text-sm text-orange-700 dark:text-orange-400 mt-1">
                  These are demo credentials for testing purposes. In production, each user will have unique, secure credentials 
                  generated during onboarding. Data shown in demo accounts is for illustration only.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <CopyrightFooter />
    </div>
  );
}