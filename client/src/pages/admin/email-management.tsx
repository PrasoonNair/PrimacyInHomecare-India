import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Mail, Users, Settings, Send, UserPlus, Shield } from "lucide-react";

interface EmailAccount {
  id: string;
  userId: string;
  emailAddress: string;
  displayName: string;
  accountType: string;
  isActive: boolean;
  createdAt: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  htmlBody?: string;
  category: string;
  variables: string[];
  isActive: boolean;
}

interface StaffEmailData {
  staffName: string;
  staffId: string;
  email: string;
  role: string;
  franchise: string;
  district: string;
  branch: string;
  temporaryPassword: string;
  loginUrl: string;
  supportContact: string;
  language?: 'english' | 'hindi' | 'malayalam' | 'tamil';
}

export default function EmailManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("accounts");

  // Email Accounts
  const { data: emailAccounts, isLoading: accountsLoading } = useQuery({
    queryKey: ['/api/emails/accounts'],
    queryFn: async () => {
      const response = await fetch('/api/emails/accounts');
      if (!response.ok) throw new Error('Failed to fetch email accounts');
      return response.json() as Promise<EmailAccount[]>;
    }
  });

  // Email Templates
  const { data: emailTemplates, isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/emails/templates'],
    queryFn: async () => {
      const response = await fetch('/api/emails/templates');
      if (!response.ok) throw new Error('Failed to fetch email templates');
      return response.json() as Promise<EmailTemplate[]>;
    }
  });

  // Create Staff Email Mutation
  const createStaffEmailMutation = useMutation({
    mutationFn: async (staffData: StaffEmailData) => {
      const response = await fetch('/api/emails/staff/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staffData)
      });
      if (!response.ok) throw new Error('Failed to create staff email');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Staff email account created successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/emails/accounts'] });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Send Admin Access Mutation
  const sendAdminAccessMutation = useMutation({
    mutationFn: async (data: { adminEmail: string; accessLevel: string; features: string[] }) => {
      const response = await fetch('/api/emails/admin/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to send admin access notification');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Admin access notification sent successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Send Family Notification Mutation
  const sendFamilyNotificationMutation = useMutation({
    mutationFn: async (data: {
      familyEmails: string[];
      clientName: string;
      updateType: string;
      details: string;
      language: string;
    }) => {
      const response = await fetch('/api/emails/family/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to send family notification');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Family notification sent successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  return (
    <div className="container mx-auto p-6 space-y-8" data-testid="page-email-management">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Email Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage email accounts, templates, and notifications for your healthcare CMS
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Mail className="w-4 h-4 mr-1" />
            Email System Active
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="accounts" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Accounts
          </TabsTrigger>
          <TabsTrigger value="staff-onboarding" className="flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            Staff Onboarding
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Send className="w-4 h-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="admin-access" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Admin Access
          </TabsTrigger>
        </TabsList>

        {/* Email Accounts Tab */}
        <TabsContent value="accounts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Accounts Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {accountsLoading ? (
                <div className="text-center py-8">Loading email accounts...</div>
              ) : (
                <div className="grid gap-4">
                  {emailAccounts?.map((account) => (
                    <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Mail className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">{account.displayName}</h3>
                          <p className="text-sm text-gray-600">{account.emailAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={account.isActive ? "default" : "secondary"}>
                          {account.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <Badge variant="outline">{account.accountType}</Badge>
                      </div>
                    </div>
                  ))}
                  {!emailAccounts?.length && (
                    <div className="text-center py-8 text-gray-500">
                      No email accounts found
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Staff Onboarding Tab */}
        <TabsContent value="staff-onboarding" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="w-5 h-5" />
                Automatic Staff Email Creation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const staffData: StaffEmailData = {
                    staffName: formData.get('staffName') as string,
                    staffId: `STAFF_${Date.now()}`,
                    email: '', // Will be generated
                    role: formData.get('role') as string,
                    franchise: formData.get('franchise') as string,
                    district: formData.get('district') as string,
                    branch: formData.get('branch') as string,
                    temporaryPassword: `Temp${Math.random().toString(36).slice(-8)}`,
                    loginUrl: `${window.location.origin}/login`,
                    supportContact: 'support@primacycare.in',
                    language: formData.get('language') as any
                  };
                  createStaffEmailMutation.mutate(staffData);
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="staffName">Staff Name</Label>
                    <Input
                      id="staffName"
                      name="staffName"
                      placeholder="Enter staff member's full name"
                      required
                      data-testid="input-staff-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Select name="role" required>
                      <SelectTrigger data-testid="select-role">
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nurse">Nurse</SelectItem>
                        <SelectItem value="caregiver">Caregiver</SelectItem>
                        <SelectItem value="therapist">Therapist</SelectItem>
                        <SelectItem value="administrator">Administrator</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="franchise">Franchise</Label>
                    <Input
                      id="franchise"
                      name="franchise"
                      placeholder="Franchise name"
                      required
                      data-testid="input-franchise"
                    />
                  </div>
                  <div>
                    <Label htmlFor="district">District</Label>
                    <Input
                      id="district"
                      name="district"
                      placeholder="District name"
                      required
                      data-testid="input-district"
                    />
                  </div>
                  <div>
                    <Label htmlFor="branch">Branch</Label>
                    <Input
                      id="branch"
                      name="branch"
                      placeholder="Branch name"
                      required
                      data-testid="input-branch"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="language">Preferred Language</Label>
                  <Select name="language" defaultValue="english">
                    <SelectTrigger data-testid="select-language">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="hindi">हिन्दी (Hindi)</SelectItem>
                      <SelectItem value="malayalam">മലയാളം (Malayalam)</SelectItem>
                      <SelectItem value="tamil">தமிழ் (Tamil)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  disabled={createStaffEmailMutation.isPending}
                  className="w-full"
                  data-testid="button-create-staff-email"
                >
                  {createStaffEmailMutation.isPending ? "Creating..." : "Create Staff Email Account"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Family Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Family Care Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const familyEmails = (formData.get('familyEmails') as string).split(',').map(email => email.trim());
                  sendFamilyNotificationMutation.mutate({
                    familyEmails,
                    clientName: formData.get('clientName') as string,
                    updateType: formData.get('updateType') as string,
                    details: formData.get('details') as string,
                    language: formData.get('notificationLanguage') as string
                  });
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientName">Client Name</Label>
                    <Input
                      id="clientName"
                      name="clientName"
                      placeholder="Patient/client name"
                      required
                      data-testid="input-client-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="updateType">Update Type</Label>
                    <Select name="updateType" required>
                      <SelectTrigger data-testid="select-update-type">
                        <SelectValue placeholder="Select update type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="care_update">Routine Care Update</SelectItem>
                        <SelectItem value="emergency">Emergency Alert</SelectItem>
                        <SelectItem value="medication">Medication Change</SelectItem>
                        <SelectItem value="appointment">Appointment Reminder</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="familyEmails">Family Email Addresses (comma-separated)</Label>
                  <Input
                    id="familyEmails"
                    name="familyEmails"
                    placeholder="email1@example.com, email2@example.com"
                    required
                    data-testid="input-family-emails"
                  />
                </div>

                <div>
                  <Label htmlFor="details">Update Details</Label>
                  <Textarea
                    id="details"
                    name="details"
                    placeholder="Describe the care update or alert details..."
                    rows={4}
                    required
                    data-testid="textarea-details"
                  />
                </div>

                <div>
                  <Label htmlFor="notificationLanguage">Language</Label>
                  <Select name="notificationLanguage" defaultValue="english">
                    <SelectTrigger data-testid="select-notification-language">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">English</SelectItem>
                      <SelectItem value="hindi">हिन्दी (Hindi)</SelectItem>
                      <SelectItem value="malayalam">മലയാളം (Malayalam)</SelectItem>
                      <SelectItem value="tamil">தமிழ் (Tamil)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  type="submit" 
                  disabled={sendFamilyNotificationMutation.isPending}
                  className="w-full"
                  data-testid="button-send-notification"
                >
                  {sendFamilyNotificationMutation.isPending ? "Sending..." : "Send Family Notification"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Admin Access Tab */}
        <TabsContent value="admin-access" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Admin Portal Access Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const features = (formData.get('features') as string).split(',').map(f => f.trim());
                  sendAdminAccessMutation.mutate({
                    adminEmail: formData.get('adminEmail') as string,
                    accessLevel: formData.get('accessLevel') as string,
                    features
                  });
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="adminEmail">Admin Email Address</Label>
                    <Input
                      id="adminEmail"
                      name="adminEmail"
                      type="email"
                      placeholder="admin@example.com"
                      required
                      data-testid="input-admin-email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="accessLevel">Access Level</Label>
                    <Select name="accessLevel" required>
                      <SelectTrigger data-testid="select-access-level">
                        <SelectValue placeholder="Select access level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Super Admin">Super Admin</SelectItem>
                        <SelectItem value="Franchise Owner">Franchise Owner</SelectItem>
                        <SelectItem value="District Manager">District Manager</SelectItem>
                        <SelectItem value="Branch Manager">Branch Manager</SelectItem>
                        <SelectItem value="System Admin">System Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="features">Available Features (comma-separated)</Label>
                  <Textarea
                    id="features"
                    name="features"
                    placeholder="User Management, Email Management, KPI Management, Reports, Audit Logs"
                    defaultValue="User Management, Email Management, KPI Management, Reports, Audit Logs"
                    rows={3}
                    required
                    data-testid="textarea-features"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={sendAdminAccessMutation.isPending}
                  className="w-full"
                  data-testid="button-send-admin-access"
                >
                  {sendAdminAccessMutation.isPending ? "Sending..." : "Send Admin Access Notification"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Email Templates</CardTitle>
            </CardHeader>
            <CardContent>
              {templatesLoading ? (
                <div className="text-center py-8">Loading templates...</div>
              ) : (
                <div className="grid gap-4">
                  {emailTemplates?.map((template) => (
                    <div key={template.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{template.name}</h3>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{template.category}</Badge>
                          <Badge variant={template.isActive ? "default" : "secondary"}>
                            {template.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{template.subject}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>Variables: {template.variables.join(', ')}</span>
                      </div>
                    </div>
                  ))}
                  {!emailTemplates?.length && (
                    <div className="text-center py-8 text-gray-500">
                      No email templates found
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}