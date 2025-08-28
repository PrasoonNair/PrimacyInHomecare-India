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
import primacyLogo from "@/assets/primacy-logo-new.jpg";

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
    id: "general_manager",
    title: "General Manager",
    description: "Cross-district performance oversight and strategic management",
    icon: <Crown className="w-6 h-6" />,
    color: "text-primacy-purple",
    bgColor: "bg-primacy-purple bg-opacity-10",
    borderColor: "border-primacy-purple hover:border-primacy-purple",
    features: [
      "Cross-district KPI monitoring",
      "SLA compliance tracking",
      "Strategic reporting & analysis",
      "Multi-role user management"
    ],
    loginPath: "/api/login?role=general_manager"
  },
  {
    id: "administrator",
    title: "Administrator",
    description: "District-level operations and end-to-end workflow management",
    icon: <Shield className="w-6 h-6" />,
    color: "text-primacy-blue",
    bgColor: "bg-primacy-blue bg-opacity-10",
    borderColor: "border-primacy-blue hover:border-primacy-blue",
    features: [
      "Referral management & triage",
      "Care team allocation",
      "Invoice approvals",
      "District compliance monitoring"
    ],
    loginPath: "/api/login?role=administrator"
  },
  {
    id: "implementor",
    title: "Implementor (Support Coordinator)",
    description: "In-home assessments, care planning, and service coordination",
    icon: <Briefcase className="w-6 h-6" />,
    color: "text-primacy-green",
    bgColor: "bg-primacy-green bg-opacity-10",
    borderColor: "border-primacy-green hover:border-primacy-green",
    features: [
      "Comprehensive needs assessments",
      "Care package recommendations",
      "Service agreement generation",
      "Monthly follow-up reviews"
    ],
    loginPath: "/api/login?role=implementor"
  },
  {
    id: "care_team_member",
    title: "Care Team Member",
    description: "Direct in-home care delivery with mobile app access",
    icon: <User className="w-6 h-6" />,
    color: "text-primacy-purple",
    bgColor: "bg-primacy-purple bg-opacity-10",
    borderColor: "border-primacy-purple hover:border-primacy-purple",
    features: [
      "GPS-based check-in/check-out",
      "Task checklists from care plans",
      "Real-time incident reporting",
      "Secure team communication"
    ],
    loginPath: "/api/login?role=care_team_member"
  },
  {
    id: "client",
    title: "Client",
    description: "Care recipient portal with schedule tracking and feedback",
    icon: <User className="w-6 h-6" />,
    color: "text-primacy-orange",
    bgColor: "bg-primacy-orange bg-opacity-10",
    borderColor: "border-primacy-orange hover:border-primacy-orange",
    features: [
      "Care schedule & team assignments",
      "Digital service agreements",
      "Visit feedback & ratings",
      "Family member access sharing"
    ],
    loginPath: "/api/login?role=client"
  },
  {
    id: "family_member",
    title: "Family Member / Responsible Person",
    description: "Care oversight, approvals, and communication with care teams",
    icon: <Users className="w-6 h-6" />,
    color: "text-primacy-green",
    bgColor: "bg-primacy-green bg-opacity-10",
    borderColor: "border-primacy-green hover:border-primacy-green",
    features: [
      "Service agreement approvals",
      "Real-time visit alerts & updates",
      "Invoice access & payment",
      "Emergency communication"
    ],
    loginPath: "/api/login?role=family_member"
  }
];

export default function RoleLoginSelector() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleRoleLogin = (role: UserRole) => {
    setSelectedRole(role.id);
    // Redirect to login with role parameter
    const loginUrl = `/api/login?role=${role.id}`;
    window.location.href = loginUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primacy-blue/10 via-white to-primacy-purple/10 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <img 
              src={primacyLogo} 
              alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
              className="h-16 w-auto"
            />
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
              className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 ${role.borderColor} ${
                selectedRole === role.id ? 'ring-2 ring-primary-500 shadow-xl scale-105' : ''
              } group`}
              onClick={() => handleRoleLogin(role)}
              data-testid={`role-card-${role.id}`}
            >
              <CardHeader className="text-center pb-4">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 ${role.bgColor} ${role.color} transition-all duration-300 group-hover:scale-110 shadow-lg`}>
                  {role.icon}
                </div>
                <CardTitle className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                  {role.title}
                </CardTitle>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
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
                  className="w-full bg-primacy-blue text-white hover:bg-primacy-blue/90 transform hover:scale-105 transition-all duration-200"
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
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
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