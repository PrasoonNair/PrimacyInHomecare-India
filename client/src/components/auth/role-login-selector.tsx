import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Settings, 
  Briefcase, 
  User, 
  Users, 
  ArrowRight,
  Crown,
  Key
} from "lucide-react";

interface UserRole {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  features: string[];
  loginPath: string;
}

const userRoles: UserRole[] = [
  {
    id: "super_admin",
    title: "Super Admin",
    description: "Complete system control and management",
    icon: <Crown className="w-6 h-6" />,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200 hover:border-purple-300",
    features: [
      "Full system access",
      "User role management",
      "System configuration",
      "All administrative functions"
    ],
    loginPath: "/api/login?role=super_admin"
  },
  {
    id: "administrator",
    title: "Administrator",
    description: "Administrative oversight and user management",
    icon: <Shield className="w-6 h-6" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200 hover:border-blue-300",
    features: [
      "User management",
      "Report generation",
      "System monitoring",
      "Team oversight"
    ],
    loginPath: "/api/login?role=administrator"
  },
  {
    id: "implementor",
    title: "Implementor",
    description: "Care plan implementation and coordination",
    icon: <Briefcase className="w-6 h-6" />,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200 hover:border-green-300",
    features: [
      "Care plan management",
      "Team coordination",
      "Progress tracking",
      "Client communication"
    ],
    loginPath: "/api/login?role=implementor"
  },
  {
    id: "client",
    title: "Client",
    description: "Access your personal care information and services",
    icon: <User className="w-6 h-6" />,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200 hover:border-orange-300",
    features: [
      "Personal care dashboard",
      "Appointment scheduling",
      "Care team communication",
      "Health records access"
    ],
    loginPath: "/api/login?role=client"
  },
  {
    id: "family_member",
    title: "Family Member",
    description: "Stay connected with your loved one's care",
    icon: <Users className="w-6 h-6" />,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    borderColor: "border-teal-200 hover:border-teal-300",
    features: [
      "Care updates and notifications",
      "Communication with care team",
      "Visit scheduling",
      "Progress monitoring"
    ],
    loginPath: "/api/login?role=family_member"
  }
];

export default function RoleLoginSelector() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleRoleLogin = (role: UserRole) => {
    setSelectedRole(role.id);
    // Redirect to login with role parameter
    window.location.href = role.loginPath;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 rounded-full mb-6">
            <Key className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to MyCareTeam
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Choose your role to access your personalized care management dashboard
          </p>
        </div>

        {/* Role Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {userRoles.map((role) => (
            <Card
              key={role.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${role.borderColor} ${
                selectedRole === role.id ? 'ring-2 ring-primary-500 shadow-lg' : ''
              }`}
              onClick={() => handleRoleLogin(role)}
              data-testid={`role-card-${role.id}`}
            >
              <CardHeader className="text-center pb-4">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${role.bgColor} ${role.color}`}>
                  {role.icon}
                </div>
                <CardTitle className="text-xl font-semibold text-gray-900">
                  {role.title}
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  {role.description}
                </p>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3 mb-6">
                  {role.features.map((feature, index) => (
                    <div key={index} className="flex items-center text-sm text-gray-600">
                      <div className={`w-1.5 h-1.5 rounded-full mr-3 ${role.color.replace('text-', 'bg-')}`} />
                      {feature}
                    </div>
                  ))}
                </div>
                
                <Button
                  className={`w-full ${role.color.replace('text-', 'bg-').replace('-600', '-500')} text-white hover:${role.color.replace('text-', 'bg-').replace('-600', '-600')}`}
                  disabled={selectedRole === role.id}
                  data-testid={`login-button-${role.id}`}
                >
                  {selectedRole === role.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Signing In...
                    </>
                  ) : (
                    <>
                      Sign In as {role.title}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Information */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-full border">
            <Shield className="w-4 h-4" />
            Secure authentication powered by Replit Auth
          </div>
        </div>
      </div>
    </div>
  );
}