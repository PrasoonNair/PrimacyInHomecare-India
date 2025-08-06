import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

const roles = [
  {
    role: "general_manager",
    title: "General Manager",
    description: "Complete healthcare operations oversight",
    path: "/?role=general_manager",
    color: "bg-purple-500"
  },
  {
    role: "administrator", 
    title: "Administrator",
    description: "Regional administrative management",
    path: "/?role=administrator",
    color: "bg-blue-500"
  },
  {
    role: "implementor",
    title: "Implementor", 
    description: "Assessment and implementation workflow",
    path: "/?role=implementor",
    color: "bg-green-500"
  },
  {
    role: "care_team_member",
    title: "Care Team Member",
    description: "Direct patient care and mobile interface",
    path: "/?role=care_team_member", 
    color: "bg-orange-500"
  },
  {
    role: "client",
    title: "Client",
    description: "Patient care management and family portal",
    path: "/?role=client",
    color: "bg-teal-500"
  },
  {
    role: "family_member",
    title: "Family Member",
    description: "Family access to care information",
    path: "/?role=family_member",
    color: "bg-pink-500"
  },
  {
    role: "hr",
    title: "HR Manager",
    description: "Staff management and recruitment",
    path: "/?role=hr",
    color: "bg-indigo-500"
  },
  {
    role: "finance",
    title: "Finance Manager", 
    description: "Financial oversight and billing",
    path: "/?role=finance",
    color: "bg-red-500"
  }
];

export default function RoleDashboardTester() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              🚀 PRIMACY IN-HOME CARE Role Dashboard Tester
            </CardTitle>
            <p className="text-center text-gray-600">
              Authentication temporarily bypassed - Test all role-specific dashboards directly
            </p>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((roleData) => (
            <Card key={roleData.role} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg ${roleData.color} flex items-center justify-center mb-4`}>
                  <span className="text-white font-bold text-lg">
                    {roleData.title.charAt(0)}
                  </span>
                </div>
                <CardTitle className="text-lg">{roleData.title}</CardTitle>
                <p className="text-sm text-gray-600">
                  {roleData.description}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button 
                    onClick={() => setLocation(roleData.path)}
                    className="w-full"
                    data-testid={`button-test-${roleData.role}`}
                  >
                    Full Dashboard
                  </Button>
                  <Button 
                    onClick={() => setLocation(`${roleData.path}&quick=true`)}
                    className="w-full"
                    variant="outline"
                    data-testid={`button-quick-${roleData.role}`}
                  >
                    Quick Access
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Quick Access Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {roles.map((roleData) => (
                <Button
                  key={roleData.role}
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation(roleData.path)}
                  data-testid={`link-${roleData.role}`}
                >
                  {roleData.title}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Testing Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold">Authentication Status:</h4>
              <p className="text-green-600">✅ Temporarily bypassed for testing</p>
            </div>
            
            <div>
              <h4 className="font-semibold">How to Test:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li><strong>Full Dashboard:</strong> Complete role-specific interface with all features</li>
                <li><strong>Quick Access:</strong> Streamlined dashboard with priority actions and shortcuts</li>
                <li>Each dashboard loads with mock user data for that role</li>
                <li>Navigate through different features and workflows</li>
                <li>Test mobile responsiveness on different screen sizes</li>
                <li>Return here anytime to switch to a different role</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold">Available Testing Tools:</h4>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/e2e-test")}
                >
                  E2E Test
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/test-roles")}
                >
                  Role Testing Portal
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/credentials-filled")}
                >
                  Credential Manager
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/demo-super-admin")}
                >
                  Super Admin Demo
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setLocation("/quick-access")}
                >
                  Quick Access Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}