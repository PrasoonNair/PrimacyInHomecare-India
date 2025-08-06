import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Eye, EyeOff, Building2, Shield, Users, Heart, User, DollarSign, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CredentialInfo {
  username: string;
  password: string;
  role: string;
  fullName: string;
  district?: string;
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

const testCredentials: CredentialInfo[] = [
  // General Manager
  { username: "gm_admin", password: "PIC_GM_2025!", role: "general_manager", fullName: "Priya Sharma" },
  { username: "gm_mumbai", password: "PIC_GM_Mumbai_2025!", role: "general_manager", fullName: "Rajesh Kumar", district: "Mumbai" },
  
  // Administrator
  { username: "admin_mumbai", password: "PIC_Admin_Mumbai_2025!", role: "administrator", fullName: "Anita Desai", district: "Mumbai" },
  { username: "admin_delhi", password: "PIC_Admin_Delhi_2025!", role: "administrator", fullName: "Vikram Singh", district: "Delhi" },
  { username: "admin_bangalore", password: "PIC_Admin_Bangalore_2025!", role: "administrator", fullName: "Kavya Nair", district: "Bangalore" },
  
  // Implementor
  { username: "impl_mumbai_01", password: "PIC_Impl_Mumbai_01_2025!", role: "implementor", fullName: "Sneha Joshi", district: "Mumbai" },
  { username: "impl_delhi_01", password: "PIC_Impl_Delhi_01_2025!", role: "implementor", fullName: "Neha Gupta", district: "Delhi" },
  
  // Care Team Member
  { username: "care_mumbai_01", password: "PIC_Care_Mumbai_01_2025!", role: "care_team_member", fullName: "Sunita Yadav", district: "Mumbai" },
  { username: "care_bangalore_01", password: "PIC_Care_Bangalore_01_2025!", role: "care_team_member", fullName: "Suresh Reddy", district: "Bangalore" },
  
  // HR & Finance
  { username: "hr_central", password: "PIC_HR_Central_2025!", role: "hr", fullName: "Lakshmi Iyer" },
  { username: "finance_central", password: "PIC_Finance_Central_2025!", role: "finance", fullName: "Deepak Agarwal" },
  
  // Client & Family
  { username: "client_demo_01", password: "PIC_Client_Demo_01_2025!", role: "client", fullName: "Ramesh Patel", district: "Mumbai" },
  { username: "family_demo_01", password: "PIC_Family_Demo_01_2025!", role: "family_member", fullName: "Aditi Patel", district: "Mumbai" }
];

interface CredentialCardProps {
  credential: CredentialInfo;
  showPassword: boolean;
  onTogglePassword: () => void;
}

function CredentialCard({ credential, showPassword, onTogglePassword }: CredentialCardProps) {
  const { toast } = useToast();
  const Icon = roleIcons[credential.role as keyof typeof roleIcons] || User;

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${type} copied to clipboard`,
    });
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Icon className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg">{credential.fullName}</CardTitle>
          </div>
          <Badge variant="secondary" className="capitalize">
            {credential.role.replace('_', ' ')}
          </Badge>
        </div>
        {credential.district && (
          <CardDescription>District: {credential.district}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
          <div>
            <span className="text-sm font-medium">Username: </span>
            <code className="text-sm">{credential.username}</code>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => copyToClipboard(credential.username, "Username")}
            data-testid={`copy-username-${credential.username}`}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
          <div className="flex items-center space-x-2 flex-1">
            <span className="text-sm font-medium">Password: </span>
            <code className="text-sm">
              {showPassword ? credential.password : "••••••••••"}
            </code>
          </div>
          <div className="flex space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onTogglePassword}
              data-testid={`toggle-password-${credential.username}`}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(credential.password, "Password")}
              data-testid={`copy-password-${credential.username}`}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CredentialsDisplay() {
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());

  const togglePassword = (username: string) => {
    const newVisible = new Set(visiblePasswords);
    if (newVisible.has(username)) {
      newVisible.delete(username);
    } else {
      newVisible.add(username);
    }
    setVisiblePasswords(newVisible);
  };

  const groupedCredentials = testCredentials.reduce((acc, credential) => {
    const role = credential.role;
    if (!acc[role]) {
      acc[role] = [];
    }
    acc[role].push(credential);
    return acc;
  }, {} as Record<string, CredentialInfo[]>);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          MyCareTeam Test Credentials
        </h1>
        <p className="text-gray-600">
          Role-based authentication credentials for testing and development
        </p>
        <Badge variant="outline" className="mt-2">
          Development Environment Only
        </Badge>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All Roles</TabsTrigger>
          <TabsTrigger value="management">Management</TabsTrigger>
          <TabsTrigger value="operational">Operational</TabsTrigger>
          <TabsTrigger value="care">Care Team</TabsTrigger>
          <TabsTrigger value="clients">Clients</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <ScrollArea className="h-[600px] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testCredentials.map((credential) => (
                <CredentialCard
                  key={credential.username}
                  credential={credential}
                  showPassword={visiblePasswords.has(credential.username)}
                  onTogglePassword={() => togglePassword(credential.username)}
                />
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="management" className="space-y-6">
          <ScrollArea className="h-[600px] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['general_manager', 'administrator'].flatMap(role => 
                groupedCredentials[role]?.map((credential) => (
                  <CredentialCard
                    key={credential.username}
                    credential={credential}
                    showPassword={visiblePasswords.has(credential.username)}
                    onTogglePassword={() => togglePassword(credential.username)}
                  />
                )) || []
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="operational" className="space-y-6">
          <ScrollArea className="h-[600px] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['implementor', 'hr', 'finance'].flatMap(role => 
                groupedCredentials[role]?.map((credential) => (
                  <CredentialCard
                    key={credential.username}
                    credential={credential}
                    showPassword={visiblePasswords.has(credential.username)}
                    onTogglePassword={() => togglePassword(credential.username)}
                  />
                )) || []
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="care" className="space-y-6">
          <ScrollArea className="h-[600px] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedCredentials['care_team_member']?.map((credential) => (
                <CredentialCard
                  key={credential.username}
                  credential={credential}
                  showPassword={visiblePasswords.has(credential.username)}
                  onTogglePassword={() => togglePassword(credential.username)}
                />
              )) || []}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="clients" className="space-y-6">
          <ScrollArea className="h-[600px] pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['client', 'family_member'].flatMap(role => 
                groupedCredentials[role]?.map((credential) => (
                  <CredentialCard
                    key={credential.username}
                    credential={credential}
                    showPassword={visiblePasswords.has(credential.username)}
                    onTogglePassword={() => togglePassword(credential.username)}
                  />
                )) || []
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}