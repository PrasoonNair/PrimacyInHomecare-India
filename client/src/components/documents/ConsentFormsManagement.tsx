import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileCheck, Edit, Send, Download, Eye, Clock, User, CheckCircle, XCircle, AlertCircle, Pen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ConsentForm {
  id: string;
  title: string;
  description: string;
  type: 'care_service' | 'medical_procedure' | 'information_sharing' | 'photography' | 'medication' | 'emergency_contact';
  status: 'draft' | 'sent' | 'signed' | 'expired' | 'declined';
  clientId: string;
  clientName: string;
  createdBy: string;
  createdByName: string;
  createdDate: string;
  sentDate?: string;
  signedDate?: string;
  expiryDate?: string;
  signedBy?: string;
  signedByName?: string;
  digitalSignature?: string;
  version: string;
  isRequired: boolean;
  content: string;
}

interface ConsentTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  content: string;
  isActive: boolean;
  lastModified: string;
}

const mockConsentForms: ConsentForm[] = [
  {
    id: "1",
    title: "In-Home Care Services Consent",
    description: "Consent for receiving comprehensive in-home care services",
    type: 'care_service',
    status: 'signed',
    clientId: "client_1",
    clientName: "Ramesh Patel",
    createdBy: "user_1",
    createdByName: "Dr. Priya Sharma",
    createdDate: "2025-01-08T10:00:00Z",
    sentDate: "2025-01-08T11:00:00Z",
    signedDate: "2025-01-08T14:30:00Z",
    expiryDate: "2026-01-08T10:00:00Z",
    signedBy: "client_1",
    signedByName: "Ramesh Patel",
    digitalSignature: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    version: "v1.2",
    isRequired: true,
    content: "I hereby consent to receive in-home care services as outlined in the care plan..."
  },
  {
    id: "2",
    title: "Medical Information Sharing",
    description: "Consent for sharing medical information with care team",
    type: 'information_sharing',
    status: 'sent',
    clientId: "client_2",
    clientName: "Sushma Krishnan",
    createdBy: "user_2",
    createdByName: "Nurse Anita Desai",
    createdDate: "2025-01-09T09:00:00Z",
    sentDate: "2025-01-09T10:00:00Z",
    expiryDate: "2025-02-09T09:00:00Z",
    version: "v1.0",
    isRequired: true,
    content: "I authorize the sharing of my medical information with the designated care team members..."
  },
  {
    id: "3",
    title: "Emergency Contact Authorization",
    description: "Authorization for emergency contact procedures",
    type: 'emergency_contact',
    status: 'draft',
    clientId: "client_1",
    clientName: "Ramesh Patel",
    createdBy: "user_3",
    createdByName: "Implementor Sneha Joshi",
    createdDate: "2025-01-10T08:00:00Z",
    version: "v1.0",
    isRequired: false,
    content: "In case of emergency, I authorize the following contacts to be notified..."
  }
];

const mockTemplates: ConsentTemplate[] = [
  {
    id: "1",
    name: "Standard Care Services Consent",
    type: "care_service",
    description: "Template for general in-home care services consent",
    content: "Standard template content for care services...",
    isActive: true,
    lastModified: "2025-01-01T00:00:00Z"
  },
  {
    id: "2",
    name: "Medical Information Sharing",
    type: "information_sharing",
    description: "Template for medical information sharing consent",
    content: "Standard template content for information sharing...",
    isActive: true,
    lastModified: "2025-01-01T00:00:00Z"
  }
];

const consentTypes = [
  { value: 'care_service', label: 'Care Service' },
  { value: 'medical_procedure', label: 'Medical Procedure' },
  { value: 'information_sharing', label: 'Information Sharing' },
  { value: 'photography', label: 'Photography' },
  { value: 'medication', label: 'Medication' },
  { value: 'emergency_contact', label: 'Emergency Contact' }
];

export function ConsentFormsManagement() {
  const [newFormData, setNewFormData] = useState({
    title: "",
    description: "",
    type: "",
    clientId: "",
    templateId: "",
    content: "",
    expiryDays: 365,
    isRequired: true
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const consentForms = mockConsentForms;
  const templates = mockTemplates;

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'signed':
        return 'bg-green-100 text-green-800';
      case 'sent':
        return 'bg-blue-100 text-blue-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'declined':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'signed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'sent':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'draft':
        return <Edit className="h-4 w-4 text-gray-500" />;
      case 'expired':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'declined':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const isExpiring = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    return expiry <= thirtyDaysFromNow;
  };

  const handleCreateForm = async () => {
    if (!newFormData.title || !newFormData.type || !newFormData.clientId) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      toast({
        title: "Consent Form Created",
        description: "Consent form has been created successfully",
      });
      
      // Reset form
      setNewFormData({
        title: "",
        description: "",
        type: "",
        clientId: "",
        templateId: "",
        content: "",
        expiryDays: 365,
        isRequired: true
      });
    } catch (error) {
      toast({
        title: "Creation Failed",
        description: "Failed to create consent form. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSendForm = (formId: string) => {
    toast({
      title: "Consent Form Sent",
      description: "Consent form has been sent to the client for signing",
    });
    queryClient.invalidateQueries({ queryKey: ["/api/consent-forms"] });
  };

  const handleDownloadPDF = (formId: string) => {
    toast({
      title: "Download Started",
      description: "Consent form PDF download has been initiated",
    });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="forms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="forms">Consent Forms</TabsTrigger>
          <TabsTrigger value="create">Create New</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="signatures">Digital Signatures</TabsTrigger>
        </TabsList>

        <TabsContent value="forms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Consent Forms Management
              </CardTitle>
              <CardDescription>
                Manage consent forms, track signatures, and monitor compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Form Details</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {consentForms.map((form) => (
                    <TableRow key={form.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {form.title}
                            {form.isRequired && (
                              <Badge variant="outline" className="text-xs">Required</Badge>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{form.description}</div>
                          <div className="text-xs text-gray-400">v{form.version}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{form.clientName}</div>
                          <div className="text-sm text-gray-500">ID: {form.clientId}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {consentTypes.find(t => t.value === form.type)?.label || form.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(form.status)}
                          <Badge className={getStatusColor(form.status)}>
                            {form.status}
                          </Badge>
                          {form.expiryDate && isExpiring(form.expiryDate) && (
                            <AlertCircle className="h-4 w-4 text-orange-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm">{formatDateTime(form.createdDate)}</div>
                          <div className="text-xs text-gray-500">by {form.createdByName}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {form.expiryDate ? (
                          <div className={isExpiring(form.expiryDate) ? "text-orange-600" : ""}>
                            {formatDateTime(form.expiryDate)}
                          </div>
                        ) : (
                          <span className="text-gray-500">No expiry</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDownloadPDF(form.id)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          {form.status === 'draft' && (
                            <Button variant="ghost" size="sm" onClick={() => handleSendForm(form.id)}>
                              <Send className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="create" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Create New Consent Form
              </CardTitle>
              <CardDescription>
                Create a new consent form from template or custom content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Form Title</Label>
                  <Input
                    id="title"
                    placeholder="Enter consent form title"
                    value={newFormData.title}
                    onChange={(e) => setNewFormData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Consent Type</Label>
                  <Select 
                    value={newFormData.type} 
                    onValueChange={(value) => setNewFormData(prev => ({ ...prev, type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select consent type" />
                    </SelectTrigger>
                    <SelectContent>
                      {consentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="client">Client</Label>
                  <Select 
                    value={newFormData.clientId} 
                    onValueChange={(value) => setNewFormData(prev => ({ ...prev, clientId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="client_1">Ramesh Patel</SelectItem>
                      <SelectItem value="client_2">Sushma Krishnan</SelectItem>
                      <SelectItem value="client_3">Anjali Desai</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="template">Use Template (Optional)</Label>
                  <Select 
                    value={newFormData.templateId} 
                    onValueChange={(value) => setNewFormData(prev => ({ ...prev, templateId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select template" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No template (Custom)</SelectItem>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Brief description of the consent form"
                  value={newFormData.description}
                  onChange={(e) => setNewFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Form Content</Label>
                <Textarea
                  id="content"
                  placeholder="Enter the consent form content..."
                  value={newFormData.content}
                  onChange={(e) => setNewFormData(prev => ({ ...prev, content: e.target.value }))}
                  rows={8}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry Days</Label>
                  <Select 
                    value={newFormData.expiryDays.toString()} 
                    onValueChange={(value) => setNewFormData(prev => ({ ...prev, expiryDays: parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                      <SelectItem value="180">180 Days</SelectItem>
                      <SelectItem value="365">1 Year</SelectItem>
                      <SelectItem value="0">No Expiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2 pt-8">
                  <input
                    type="checkbox"
                    id="required"
                    checked={newFormData.isRequired}
                    onChange={(e) => setNewFormData(prev => ({ ...prev, isRequired: e.target.checked }))}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="required">This consent is required</Label>
                </div>
              </div>

              <Button onClick={handleCreateForm} className="w-full">
                <FileCheck className="h-4 w-4 mr-2" />
                Create Consent Form
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5" />
                Consent Form Templates
              </CardTitle>
              <CardDescription>
                Manage and create templates for consent forms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button className="w-full md:w-auto">
                  <FileCheck className="h-4 w-4 mr-2" />
                  Create New Template
                </Button>
                
                <div className="grid gap-4">
                  {templates.map((template) => (
                    <div key={template.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{template.name}</h4>
                            <Badge variant="outline">{template.type}</Badge>
                            {template.isActive && (
                              <Badge className="bg-green-100 text-green-800">Active</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Last modified: {formatDateTime(template.lastModified)}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatures" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pen className="h-5 w-5" />
                Digital Signatures
              </CardTitle>
              <CardDescription>
                View and verify digital signatures on consent forms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {consentForms.filter(form => form.status === 'signed').map((form) => (
                  <div key={form.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium">{form.title}</h4>
                        <div className="text-sm text-gray-600 mt-1">
                          Signed by: {form.signedByName} on {form.signedDate && formatDateTime(form.signedDate)}
                        </div>
                        <div className="text-xs text-gray-400">
                          Client: {form.clientName}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500" />
                        <Badge className="bg-green-100 text-green-800">Verified</Badge>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}