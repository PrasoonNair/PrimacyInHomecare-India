import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Building2, Shield, Users, Heart, User, DollarSign, Briefcase,
  Copy, ArrowRight, TestTube, CheckCircle, Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface PreFilledCredential {
  username: string;
  password: string;
  role: string;
  fullName: string;
  district?: string;
  description: string;
  features: string[];
}

const preFilledCredentials: PreFilledCredential[] = [
  {
    username: "gm_admin",
    password: "MCT_GM_2025!",
    role: "general_manager",
    fullName: "Priya Sharma",
    description: "Super Admin - Complete system oversight",
    features: ["Cross-district management", "System administration", "Global analytics", "User management"]
  },
  {
    username: "admin_mumbai",
    password: "MCT_Admin_Mumbai_2025!",
    role: "administrator",
    fullName: "Anita Desai",
    district: "Mumbai",
    description: "District Administrator - Mumbai operations",
    features: ["District coordination", "Referral management", "Team oversight", "Local reporting"]
  },
  {
    username: "impl_mumbai_01",
    password: "MCT_Impl_Mumbai_01_2025!",
    role: "implementor", 
    fullName: "Sneha Joshi",
    district: "Mumbai",
    description: "Senior Implementor - Assessment specialist",
    features: ["Client assessments", "Care planning", "Field operations", "Quality tracking"]
  },
  {
    username: "care_mumbai_01",
    password: "MCT_Care_Mumbai_01_2025!",
    role: "care_team_member",
    fullName: "Sunita Yadav",
    district: "Mumbai", 
    description: "Care Team Member - Direct services",
    features: ["Client visits", "Care documentation", "Task management", "Emergency protocols"]
  },
  {
    username: "client_demo_01",
    password: "MCT_Client_Demo_01_2025!",
    role: "client",
    fullName: "Ramesh Patel",
    district: "Mumbai",
    description: "Client - Care recipient",
    features: ["Care plan access", "Service scheduling", "Health tracking", "Family coordination"]
  },
  {
    username: "family_demo_01",
    password: "MCT_Family_Demo_01_2025!",
    role: "family_member",
    fullName: "Aditi Patel",
    district: "Mumbai",
    description: "Family Member - Care coordinator",
    features: ["Care oversight", "Communication portal", "Progress monitoring", "Support coordination"]
  },
  {
    username: "hr_central",
    password: "MCT_HR_Central_2025!",
    role: "hr",
    fullName: "Lakshmi Iyer",
    description: "HR Manager - Staff operations",
    features: ["Staff management", "Training tracking", "Compliance monitoring", "Performance reviews"]
  },
  {
    username: "finance_central",
    password: "MCT_Finance_Central_2025!",
    role: "finance",
    fullName: "Deepak Agarwal",
    description: "Finance Manager - Financial oversight",
    features: ["Invoice management", "Payment tracking", "Financial reporting", "Budget oversight"]
  }
];

export default function CredentialsPreFilled() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const roleIcons = {
    general_manager: Building2,
    administrator: Shield,
    implementor: Users,
    care_team_member: Heart,
    client: User,
    family_member: User,
    hr: Briefcase,
    finance: DollarSign
  };

  const navigateToLogin = () => {
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <TestTube className="h-12 w-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              User Role Information
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Different access levels available for various healthcare management roles
          </p>
          <Badge variant="secondary" className="mt-2">
            <CheckCircle className="h-4 w-4 mr-1" />
            8 Roles Available
          </Badge>
        </div>

        <Alert className="mb-8">
          <Info className="h-4 w-4" />
          <AlertDescription>
            <strong>Role-Based Access:</strong> Each role provides access to specific dashboards and features. 
            Contact your administrator for login credentials to access the system.
            Different roles have different levels of access and functionality.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {preFilledCredentials.map((credential) => {
            const Icon = roleIcons[credential.role as keyof typeof roleIcons] || User;
            
            return (
              <Card key={credential.username} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Icon className="h-6 w-6 text-blue-600" />
                      <div>
                        <CardTitle className="text-lg">{credential.fullName}</CardTitle>
                        <CardDescription className="text-sm">
                          {credential.role.replace('_', ' ').toUpperCase()}
                          {credential.district && ` • ${credential.district}`}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    {credential.description}
                  </p>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="space-y-2 text-sm">
                      <div className="text-center">
                        <span className="font-medium text-gray-600 dark:text-gray-400">
                          Role-specific access available for testing
                        </span>
                      </div>
                      <div className="text-center text-xs text-gray-500">
                        Contact administrator for login credentials
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-2">Key Features:</h4>
                    <div className="space-y-1">
                      {credential.features.slice(0, 3).map((feature, idx) => (
                        <div key={idx} className="flex items-center text-xs text-gray-600 dark:text-gray-400">
                          <CheckCircle className="h-3 w-3 mr-2 text-green-500" />
                          {feature}
                        </div>
                      ))}
                      {credential.features.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{credential.features.length - 3} more features
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => setLocation("/login")}
                      className="flex-1"
                      data-testid={`login-as-${credential.role}`}
                    >
                      <ArrowRight className="h-3 w-3 mr-1" />
                      Go to Login
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <Button
            onClick={() => setLocation("/login")}
            size="lg"
            className="mr-4"
            data-testid="go-to-login"
          >
            Go to Login Page
          </Button>
          <Button
            onClick={() => setLocation("/test-roles")}
            size="lg"
            variant="outline"
            data-testid="go-to-testing-portal"
          >
            Advanced Testing Portal
          </Button>
        </div>

        <div className="mt-8 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          <h3 className="font-semibold mb-3">Access Guide:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-blue-600">1. Select Role</h4>
              <p className="text-gray-600">Choose any of the 8 pre-configured roles above</p>
            </div>
            <div>
              <h4 className="font-medium text-blue-600">2. Get Access</h4>
              <p className="text-gray-600">Contact administrator for login credentials</p>
            </div>
            <div>
              <h4 className="font-medium text-blue-600">3. Test Dashboard</h4>
              <p className="text-gray-600">Access role-specific features and functionality</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}