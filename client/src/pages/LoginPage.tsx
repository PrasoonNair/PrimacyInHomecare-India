import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Shield, Users, Building2, Heart, User, DollarSign, Briefcase } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import CredentialSelector from "@/components/auth/CredentialSelector";
import primacyLogo from "@/assets/primacy-logo-new.jpg";

interface LoginCredentials {
  username: string;
  password: string;
}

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

const roleDescriptions = {
  general_manager: "Oversees all operations and strategic decisions",
  administrator: "Manages district-level operations and user coordination",
  implementor: "Implements care plans and coordinates services",
  care_team_member: "Provides direct care and support services",
  client: "Receives care services and manages personal health",
  family_member: "Supports family members and manages care coordination",
  hr: "Manages human resources and staff operations",
  finance: "Handles financial operations and billing"
};

export default function LoginPage() {
  const [location, setLocation] = useLocation();
  const [credentials, setCredentials] = useState<LoginCredentials>({ username: "admin_mumbai", password: "PIC_Admin_Mumbai_2025!" });
  const [selectedRole, setSelectedRole] = useState<string>("administrator");
  const [authMethod, setAuthMethod] = useState<"password" | "replit">("password");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async (data: LoginCredentials) => {
      console.log('Attempting login with:', data.username);
      
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: data.username,
          password: data.password,
          role: selectedRole || "administrator" // Default to administrator to match the credential
        }),
      });
      
      console.log('Login response status:', response.status);
      console.log('Login response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Login failed");
      }
      
      const result = await response.json();
      console.log('Login successful, result:', result);
      return result;
    },
    onSuccess: (data) => {
      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.user?.fullName || data.user?.username}!`
      });
      
      // Force refresh authentication state
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
      
      // Redirect to main dashboard immediately (role-based routing will handle the rest)
      setTimeout(() => {
        // Force page refresh to ensure authentication state is properly loaded
        window.location.href = "/";
      }, 500);
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!credentials.username || !credentials.password) {
      toast({
        title: "Validation Error",
        description: "Please enter both username and password.",
        variant: "destructive"
      });
      return;
    }
    loginMutation.mutate(credentials);
  };

  const handleReplitLogin = () => {
    const roleParam = selectedRole ? `?role=${selectedRole}` : "";
    window.location.href = `/api/login${roleParam}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primacy-blue/10 via-white to-primacy-purple/10 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <img 
              src={primacyLogo} 
              alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
              className="h-20 w-auto mr-4"
            />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Primacy In-Home Care
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Comprehensive Healthcare CMS Platform for India
          </p>
          <Badge variant="secondary" className="mt-2">
            Multi-Role Authentication System
          </Badge>
        </div>

        <Card className="shadow-xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>
              Choose your authentication method to access the MyCareTeam platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={authMethod} onValueChange={(value) => setAuthMethod(value as "password" | "replit")} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="password">Role-Based Login</TabsTrigger>
                <TabsTrigger value="replit">Replit OIDC</TabsTrigger>
              </TabsList>

              <TabsContent value="password" className="space-y-6">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Use your assigned role credentials to access the system with appropriate permissions.
                  </AlertDescription>
                </Alert>

                <div className="space-y-6">
                  <CredentialSelector
                    onCredentialSelect={(credential) => {
                      setCredentials({
                        username: credential.username,
                        password: credential.password
                      });
                      setSelectedRole(credential.role);
                    }}
                    onAutoFill={(username, password) => {
                      setCredentials({ username, password });
                    }}
                  />

                  <form onSubmit={handlePasswordLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        data-testid="input-username"
                        type="text"
                        placeholder="Enter your username"
                        value={credentials.username}
                        onChange={(e) => setCredentials(prev => ({ ...prev, username: e.target.value }))}
                        disabled={loginMutation.isPending}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        id="password"
                        data-testid="input-password"
                        type="password"
                        placeholder="Enter your password"
                        value={credentials.password}
                        onChange={(e) => setCredentials(prev => ({ ...prev, password: e.target.value }))}
                        disabled={loginMutation.isPending}
                      />
                    </div>
                    <Button 
                      type="submit" 
                      data-testid="button-login"
                      className="w-full" 
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? "Signing In..." : "Sign In"}
                    </Button>
                  </form>
                </div>

                <div className="mt-6">
                  <h3 className="font-semibold mb-3 text-center">Available Roles</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(roleIcons).map(([role, Icon]) => (
                      <div 
                        key={role} 
                        className="flex flex-col items-center p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <Icon className="h-6 w-6 text-primacy-blue mb-2" />
                        <span className="text-xs font-medium capitalize">
                          {role.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="replit" className="space-y-6">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Login with your Replit account. You can optionally select a role to be assigned automatically.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="role-select">Select Role (Optional)</Label>
                    <Select value={selectedRole} onValueChange={setSelectedRole}>
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Choose a role or leave default" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(roleDescriptions).map(([role, description]) => {
                          const Icon = roleIcons[role as keyof typeof roleIcons];
                          return (
                            <SelectItem key={role} value={role}>
                              <div className="flex items-center">
                                <Icon className="h-4 w-4 mr-2" />
                                <div>
                                  <div className="font-medium capitalize">
                                    {role.replace('_', ' ')}
                                  </div>
                                  <div className="text-xs text-gray-500">{description}</div>
                                </div>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button 
                    onClick={handleReplitLogin}
                    data-testid="button-replit-login"
                    className="w-full"
                    variant="outline"
                  >
                    Continue with Replit
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center space-y-3">
              <Button
                variant="link"
                onClick={() => navigate("/login-guide")}
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-2 mx-auto"
                data-testid="button-login-guide"
              >
                📖 View All Login Credentials & Guide
              </Button>
              <Button
                variant="link"
                onClick={() => navigate("/role-testing-portal")}
                className="text-gray-600 hover:text-gray-800 text-sm"
              >
                Access Testing Portal →
              </Button>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Need help? Contact your system administrator
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Comprehensive Healthcare Management Platform • Version 2.0 • Powered by AI
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
            © 2025 Primacy In-Home Care. In Partnership with Primacy Group Australia and MyCareTeam.online. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Built with ❤️ for Kerala's Healthcare Community
          </p>
        </div>
      </div>
    </div>
  );
}