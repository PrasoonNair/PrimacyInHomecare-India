import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2, Shield, CheckCircle, ArrowRight, LogIn } from "lucide-react";
import { useLocation } from "wouter";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";

export default function SuperAdminDemo() {
  const [, setLocation] = useLocation();
  const [loginStep, setLoginStep] = useState(0);

  const steps = [
    {
      title: "Navigate to Login",
      description: "Access the multi-authentication login page",
      action: () => setLocation("/login")
    },
    {
      title: "Select Role-Based Login",
      description: "Choose password authentication tab",
      credentials: {
        username: "gm_admin",
        password: "MCT_GM_2025!"
      }
    },
    {
      title: "Enter Super Admin Credentials", 
      description: "Use the General Manager credentials for highest access"
    },
    {
      title: "Access Dashboard",
      description: "View the General Manager dashboard with full system control"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img 
              src={primacyLogo} 
              alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
              className="h-12 w-auto mr-4"
            />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Super Admin Login Demo
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Demonstration of General Manager (Super Admin) authentication
          </p>
          <Badge variant="secondary" className="mt-2">
            <Shield className="h-4 w-4 mr-1" />
            Highest Privilege Level
          </Badge>
        </div>

        <Card className="shadow-xl mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <LogIn className="h-5 w-5 mr-2" />
              Super Admin Credentials
            </CardTitle>
            <CardDescription>
              General Manager role with full system access and all permissions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert className="mb-4">
              <Shield className="h-4 w-4" />
              <AlertDescription>
                <strong>Role:</strong> General Manager (Super Admin) - Complete system oversight and administration
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h3 className="font-semibold mb-2">Login Credentials</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Username:</span> 
                    <code className="ml-2 bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">gm_admin</code>
                  </div>
                  <div>
                    <span className="font-medium">Password:</span> 
                    <code className="ml-2 bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">MCT_GM_2025!</code>
                  </div>
                  <div>
                    <span className="font-medium">Name:</span> Priya Sharma
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="font-semibold mb-2">Permissions & Access</h3>
                <ul className="text-sm space-y-1">
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    All dashboard access
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    User management
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    System administration
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    District oversight
                  </li>
                  <li className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    Analytics & reporting
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex gap-3 justify-center">
              <Button 
                onClick={() => setLocation("/login")}
                className="flex items-center"
                data-testid="demo-login-button"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Go to Login Page
              </Button>
              <Button 
                variant="outline"
                onClick={() => setLocation("/credentials")}
                data-testid="view-all-credentials"
              >
                View All Test Credentials
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Login Process Steps</CardTitle>
            <CardDescription>
              Follow these steps to authenticate as Super Admin
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div 
                  key={index}
                  className={`flex items-center p-4 rounded-lg border transition-colors ${
                    loginStep >= index 
                      ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700' 
                      : 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
                  }`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-4 ${
                    loginStep >= index 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-400 text-white'
                  }`}>
                    {loginStep > index ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
                    {step.credentials && (
                      <div className="mt-2 text-xs">
                        <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded mr-2">
                          {step.credentials.username}
                        </code>
                        <code className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                          {step.credentials.password}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}