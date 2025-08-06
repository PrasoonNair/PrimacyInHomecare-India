import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2, Shield, Users, Heart, User, DollarSign, Briefcase,
  Copy, CheckCircle, ArrowRight, TestTube
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TestCredential {
  id: string;
  username: string;
  password: string;
  role: string;
  fullName: string;
  district?: string;
  description: string;
}

const testCredentials: TestCredential[] = [
  {
    id: "gm_admin",
    username: "gm_admin",
    password: "PIC_GM_2025!",
    role: "general_manager",
    fullName: "Priya Sharma",
    description: "Super Admin - Complete system oversight and administration"
  },
  {
    id: "gm_mumbai",
    username: "gm_mumbai",
    password: "PIC_GM_Mumbai_2025!",
    role: "general_manager",
    fullName: "Rajesh Kumar",
    district: "Mumbai",
    description: "Regional General Manager - Mumbai operations"
  },
  {
    id: "admin_mumbai",
    username: "admin_mumbai",
    password: "PIC_Admin_Mumbai_2025!",
    role: "administrator",
    fullName: "Anita Desai",
    district: "Mumbai",
    description: "District Administrator - Mumbai care coordination"
  },
  {
    id: "admin_delhi",
    username: "admin_delhi",
    password: "PIC_Admin_Delhi_2025!",
    role: "administrator",
    fullName: "Vikram Singh",
    district: "Delhi",
    description: "District Administrator - Delhi operations"
  },
  {
    id: "admin_bangalore",
    username: "admin_bangalore",
    password: "PIC_Admin_Bangalore_2025!",
    role: "administrator",
    fullName: "Kavya Nair",
    district: "Bangalore",
    description: "District Administrator - Bangalore services"
  },
  {
    id: "impl_mumbai_01",
    username: "impl_mumbai_01",
    password: "PIC_Impl_Mumbai_01_2025!",
    role: "implementor",
    fullName: "Sneha Joshi",
    district: "Mumbai",
    description: "Senior Implementor - Assessment and care planning"
  },
  {
    id: "impl_delhi_01",
    username: "impl_delhi_01",
    password: "PIC_Impl_Delhi_01_2025!",
    role: "implementor",
    fullName: "Neha Gupta",
    district: "Delhi",
    description: "Implementor - Field assessments and client engagement"
  },
  {
    id: "care_mumbai_01",
    username: "care_mumbai_01",
    password: "PIC_Care_Mumbai_01_2025!",
    role: "care_team_member",
    fullName: "Sunita Yadav",
    district: "Mumbai",
    description: "Care Team Member - Direct client care services"
  },
  {
    id: "care_delhi_01",
    username: "care_delhi_01",
    password: "PIC_Care_Delhi_01_2025!",
    role: "care_team_member",
    fullName: "Pooja Agarwal",
    district: "Delhi",
    description: "Care Team Member - Home healthcare delivery"
  },
  {
    id: "client_demo_01",
    username: "client_demo_01",
    password: "PIC_Client_Demo_01_2025!",
    role: "client",
    fullName: "Ramesh Patel",
    district: "Mumbai",
    description: "Client - Receiving in-home care services"
  },
  {
    id: "client_demo_02",
    username: "client_demo_02",
    password: "PIC_Client_Demo_02_2025!",
    role: "client",
    fullName: "Sushma Krishnan",
    district: "Bangalore",
    description: "Client - Family member coordinated care"
  },
  {
    id: "family_demo_01",
    username: "family_demo_01",
    password: "PIC_Family_Demo_01_2025!",
    role: "family_member",
    fullName: "Aditi Patel",
    district: "Mumbai",
    description: "Family Member - Primary care coordinator"
  },
  {
    id: "hr_central",
    username: "hr_central",
    password: "PIC_HR_Central_2025!",
    role: "hr",
    fullName: "Lakshmi Iyer",
    description: "HR Manager - Staff management and compliance"
  },
  {
    id: "hr_mumbai",
    username: "hr_mumbai",
    password: "PIC_HR_Mumbai_2025!",
    role: "hr",
    fullName: "Amit Jain",
    district: "Mumbai",
    description: "Regional HR - Mumbai staff coordination"
  },
  {
    id: "finance_central",
    username: "finance_central",
    password: "PIC_Finance_Central_2025!",
    role: "finance",
    fullName: "Deepak Agarwal",
    description: "Finance Manager - Financial oversight and reporting"
  },
  {
    id: "finance_mumbai",
    username: "finance_mumbai",
    password: "PIC_Finance_Mumbai_2025!",
    role: "finance",
    fullName: "Rashni Shah",
    district: "Mumbai",
    description: "Regional Finance - Mumbai operations"
  }
];

interface CredentialSelectorProps {
  onCredentialSelect: (credential: TestCredential) => void;
  onAutoFill: (username: string, password: string) => void;
}

export default function CredentialSelector({ onCredentialSelect, onAutoFill }: CredentialSelectorProps) {
  const [selectedCredential, setSelectedCredential] = useState<string>("");
  const { toast } = useToast();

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

  const roleGroups = {
    management: testCredentials.filter(c => c.role === 'general_manager'),
    administration: testCredentials.filter(c => c.role === 'administrator'),
    operations: testCredentials.filter(c => ['implementor', 'care_team_member'].includes(c.role)),
    clients: testCredentials.filter(c => ['client', 'family_member'].includes(c.role)),
    support: testCredentials.filter(c => ['hr', 'finance'].includes(c.role))
  };

  const handleCredentialSelect = (credentialId: string) => {
    const credential = testCredentials.find(c => c.id === credentialId);
    if (credential) {
      setSelectedCredential(credentialId);
      onCredentialSelect(credential);
    }
  };

  const handleAutoFill = (credential: TestCredential) => {
    onAutoFill(credential.username, credential.password);
    toast({
      title: "Credentials Auto-filled",
      description: `${credential.fullName} (${credential.role.replace('_', ' ')})`
    });
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: `${type} copied to clipboard`
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center">
          <TestTube className="h-5 w-5 mr-2" />
          Test Credentials Selector
        </CardTitle>
        <CardDescription>
          Quick access to all pre-populated testing credentials for each role
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="quick" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quick">Quick Select</TabsTrigger>
            <TabsTrigger value="detailed">Detailed View</TabsTrigger>
          </TabsList>

          <TabsContent value="quick" className="space-y-4">
            <div className="space-y-3">
              <Select value={selectedCredential} onValueChange={handleCredentialSelect}>
                <SelectTrigger data-testid="credential-selector">
                  <SelectValue placeholder="Select a test credential..." />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(roleGroups).map(([groupName, credentials]) => (
                    <div key={groupName}>
                      <div className="px-2 py-1 text-sm font-medium text-gray-500 capitalize">
                        {groupName}
                      </div>
                      {credentials.map((credential) => {
                        const Icon = roleIcons[credential.role as keyof typeof roleIcons] || User;
                        return (
                          <SelectItem key={credential.id} value={credential.id}>
                            <div className="flex items-center space-x-2">
                              <Icon className="h-4 w-4" />
                              <span>{credential.fullName}</span>
                              <Badge variant="outline" className="text-xs">
                                {credential.role.replace('_', ' ')}
                              </Badge>
                              {credential.district && (
                                <Badge variant="secondary" className="text-xs">
                                  {credential.district}
                                </Badge>
                              )}
                            </div>
                          </SelectItem>
                        );
                      })}
                    </div>
                  ))}
                </SelectContent>
              </Select>

              {selectedCredential && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
                  {(() => {
                    const credential = testCredentials.find(c => c.id === selectedCredential);
                    if (!credential) return null;
                    
                    const Icon = roleIcons[credential.role as keyof typeof roleIcons] || User;
                    
                    return (
                      <>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Icon className="h-5 w-5 text-blue-600" />
                            <div>
                              <h3 className="font-semibold">{credential.fullName}</h3>
                              <p className="text-sm text-gray-600">{credential.description}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Username:</span>
                              <div className="flex items-center space-x-1">
                                <code className="text-sm bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                                  {credential.username}
                                </code>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => copyToClipboard(credential.username, "Username")}
                                  data-testid="copy-username"
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Password:</span>
                              <div className="flex items-center space-x-1">
                                <code className="text-sm bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                                  {credential.password}
                                </code>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => copyToClipboard(credential.password, "Password")}
                                  data-testid="copy-password"
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col justify-center space-y-2">
                            <Button
                              onClick={() => handleAutoFill(credential)}
                              className="w-full"
                              data-testid="auto-fill-credentials"
                            >
                              <ArrowRight className="h-4 w-4 mr-2" />
                              Auto-Fill Form
                            </Button>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-4">
            <div className="space-y-4">
              {Object.entries(roleGroups).map(([groupName, credentials]) => (
                <div key={groupName}>
                  <h3 className="font-semibold mb-3 capitalize text-lg">{groupName}</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {credentials.map((credential) => {
                      const Icon = roleIcons[credential.role as keyof typeof roleIcons] || User;
                      
                      return (
                        <Card key={credential.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <Icon className="h-5 w-5 text-blue-600" />
                                <div>
                                  <h4 className="font-medium">{credential.fullName}</h4>
                                  <p className="text-sm text-gray-600">{credential.description}</p>
                                  <div className="flex items-center space-x-2 mt-1">
                                    <Badge variant="outline" className="text-xs">
                                      {credential.role.replace('_', ' ')}
                                    </Badge>
                                    {credential.district && (
                                      <Badge variant="secondary" className="text-xs">
                                        {credential.district}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    copyToClipboard(`${credential.username}:${credential.password}`, "Credentials");
                                  }}
                                  data-testid={`copy-${credential.id}`}
                                >
                                  <Copy className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleAutoFill(credential)}
                                  data-testid={`autofill-${credential.id}`}
                                >
                                  <ArrowRight className="h-3 w-3 mr-1" />
                                  Use
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}