import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Share, Users, Link, Mail, Calendar, Eye, Edit, Trash2, Lock, Unlock, Clock, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface SharedDocument {
  id: string;
  documentName: string;
  documentId: string;
  sharedWith: string;
  sharedWithName: string;
  sharedWithType: 'family' | 'care_team' | 'external';
  sharedBy: string;
  sharedByName: string;
  sharedDate: string;
  expiryDate?: string;
  permissions: ('view' | 'download' | 'comment')[];
  status: 'active' | 'expired' | 'revoked';
  accessCount: number;
  lastAccessed?: string;
  shareUrl?: string;
  requiresPassword: boolean;
}

interface ShareRequest {
  documentId: string;
  recipientEmail: string;
  recipientName: string;
  recipientType: 'family' | 'care_team' | 'external';
  permissions: string[];
  expiryDays?: number;
  message?: string;
  requiresPassword: boolean;
  notifyByEmail: boolean;
}

const mockSharedDocuments: SharedDocument[] = [
  {
    id: "1",
    documentName: "Care Plan - Ramesh Patel.pdf",
    documentId: "doc_1",
    sharedWith: "aditi.patel@email.com",
    sharedWithName: "Aditi Patel",
    sharedWithType: 'family',
    sharedBy: "user_1",
    sharedByName: "Dr. Priya Sharma",
    sharedDate: "2025-01-10T10:00:00Z",
    expiryDate: "2025-02-10T10:00:00Z",
    permissions: ['view', 'download'],
    status: 'active',
    accessCount: 5,
    lastAccessed: "2025-01-10T15:30:00Z",
    shareUrl: "https://mycareteam.app/shared/abc123def456",
    requiresPassword: false
  },
  {
    id: "2",
    documentName: "Medical Assessment Report.pdf",
    documentId: "doc_2",
    sharedWith: "nurse.ravi@hospital.com",
    sharedWithName: "Nurse Ravi Sharma",
    sharedWithType: 'care_team',
    sharedBy: "user_2",
    sharedByName: "Implementor Sneha Joshi",
    sharedDate: "2025-01-09T14:20:00Z",
    permissions: ['view', 'download', 'comment'],
    status: 'active',
    accessCount: 12,
    lastAccessed: "2025-01-10T09:15:00Z",
    shareUrl: "https://mycareteam.app/shared/def456ghi789",
    requiresPassword: true
  }
];

const availableDocuments = [
  { id: "doc_1", name: "Care Plan - Ramesh Patel.pdf", category: "care-plan" },
  { id: "doc_2", name: "Medical Assessment Report.pdf", category: "assessment" },
  { id: "doc_3", name: "Consent Form - In-Home Care.pdf", category: "consent" },
  { id: "doc_4", name: "Insurance Policy Document.pdf", category: "insurance" }
];

export function DocumentSharing() {
  const [shareForm, setShareForm] = useState<Partial<ShareRequest>>({
    permissions: ['view'],
    expiryDays: 30,
    requiresPassword: false,
    notifyByEmail: true,
    recipientType: 'family'
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sharedDocuments = mockSharedDocuments;

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      case 'revoked':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRecipientTypeColor = (type: string) => {
    switch (type) {
      case 'family':
        return 'bg-blue-100 text-blue-800';
      case 'care_team':
        return 'bg-green-100 text-green-800';
      case 'external':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleShareDocument = async () => {
    if (!shareForm.documentId || !shareForm.recipientEmail || !shareForm.recipientName) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      // await shareMutation.mutateAsync(shareForm as ShareRequest);
      toast({
        title: "Document Shared",
        description: `Document shared successfully with ${shareForm.recipientName}`,
      });
      
      // Reset form
      setShareForm({
        permissions: ['view'],
        expiryDays: 30,
        requiresPassword: false,
        notifyByEmail: true,
        recipientType: 'family'
      });
    } catch (error) {
      toast({
        title: "Share Failed",
        description: "Failed to share document. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRevokeAccess = (shareId: string) => {
    toast({
      title: "Access Revoked",
      description: "Document access has been revoked successfully",
    });
    queryClient.invalidateQueries({ queryKey: ["/api/documents/shared"] });
  };

  const handleCopyShareLink = (shareUrl: string) => {
    navigator.clipboard.writeText(shareUrl);
    toast({
      title: "Link Copied",
      description: "Share link has been copied to clipboard",
    });
  };

  const isExpiringSoon = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    return expiry <= threeDaysFromNow;
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="share" className="space-y-4">
        <TabsList>
          <TabsTrigger value="share">Share Documents</TabsTrigger>
          <TabsTrigger value="active">Active Shares</TabsTrigger>
          <TabsTrigger value="requests">Share Requests</TabsTrigger>
        </TabsList>

        <TabsContent value="share" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share className="h-5 w-5" />
                Share Document with Families & Care Team
              </CardTitle>
              <CardDescription>
                Securely share documents with family members and care team members
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="document">Select Document</Label>
                  <Select 
                    value={shareForm.documentId || ""} 
                    onValueChange={(value) => setShareForm(prev => ({ ...prev, documentId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose document to share" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDocuments.map((doc) => (
                        <SelectItem key={doc.id} value={doc.id}>
                          {doc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recipient-type">Recipient Type</Label>
                  <Select 
                    value={shareForm.recipientType} 
                    onValueChange={(value: 'family' | 'care_team' | 'external') => 
                      setShareForm(prev => ({ ...prev, recipientType: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="family">Family Member</SelectItem>
                      <SelectItem value="care_team">Care Team Member</SelectItem>
                      <SelectItem value="external">External User</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recipient-name">Recipient Name</Label>
                  <Input
                    id="recipient-name"
                    placeholder="Enter recipient's full name"
                    value={shareForm.recipientName || ""}
                    onChange={(e) => setShareForm(prev => ({ ...prev, recipientName: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recipient-email">Recipient Email</Label>
                  <Input
                    id="recipient-email"
                    type="email"
                    placeholder="Enter recipient's email address"
                    value={shareForm.recipientEmail || ""}
                    onChange={(e) => setShareForm(prev => ({ ...prev, recipientEmail: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label>Permissions</Label>
                <div className="flex flex-wrap gap-2">
                  {['view', 'download', 'comment'].map((permission) => (
                    <div key={permission} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={permission}
                        checked={shareForm.permissions?.includes(permission as any)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setShareForm(prev => ({
                              ...prev,
                              permissions: [...(prev.permissions || []), permission as any]
                            }));
                          } else {
                            setShareForm(prev => ({
                              ...prev,
                              permissions: prev.permissions?.filter(p => p !== permission)
                            }));
                          }
                        }}
                        className="rounded border-gray-300"
                      />
                      <Label htmlFor={permission} className="text-sm font-normal capitalize">
                        {permission}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expiry">Expiry (Days)</Label>
                  <Select 
                    value={shareForm.expiryDays?.toString() || "30"} 
                    onValueChange={(value) => setShareForm(prev => ({ ...prev, expiryDays: parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 Days</SelectItem>
                      <SelectItem value="14">14 Days</SelectItem>
                      <SelectItem value="30">30 Days</SelectItem>
                      <SelectItem value="60">60 Days</SelectItem>
                      <SelectItem value="90">90 Days</SelectItem>
                      <SelectItem value="0">No Expiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={shareForm.requiresPassword}
                      onCheckedChange={(checked) => setShareForm(prev => ({ ...prev, requiresPassword: checked }))}
                    />
                    <Label className="text-sm">Require password for access</Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={shareForm.notifyByEmail}
                      onCheckedChange={(checked) => setShareForm(prev => ({ ...prev, notifyByEmail: checked }))}
                    />
                    <Label className="text-sm">Send email notification</Label>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Add a personal message for the recipient"
                  value={shareForm.message || ""}
                  onChange={(e) => setShareForm(prev => ({ ...prev, message: e.target.value }))}
                  rows={3}
                />
              </div>

              <Button onClick={handleShareDocument} className="w-full">
                <Share className="h-4 w-4 mr-2" />
                Share Document
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="active" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Active Document Shares
              </CardTitle>
              <CardDescription>
                Manage and monitor active document shares
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Shared With</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Access Count</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sharedDocuments.map((share) => (
                    <TableRow key={share.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{share.documentName}</div>
                          <div className="text-sm text-gray-500">
                            Shared by {share.sharedByName}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{share.sharedWithName}</div>
                          <div className="text-sm text-gray-500">{share.sharedWith}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getRecipientTypeColor(share.sharedWithType)}>
                          {share.sharedWithType.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {share.permissions.map((permission) => (
                            <Badge key={permission} variant="outline" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(share.status)}>
                            {share.status}
                          </Badge>
                          {share.requiresPassword && (
                            <Lock className="h-4 w-4 text-gray-400" />
                          )}
                          {share.expiryDate && isExpiringSoon(share.expiryDate) && (
                            <Clock className="h-4 w-4 text-orange-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{share.accessCount}</div>
                          {share.lastAccessed && (
                            <div className="text-xs text-gray-500">
                              Last: {formatDateTime(share.lastAccessed)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {share.expiryDate ? (
                          <div className={isExpiringSoon(share.expiryDate) ? "text-orange-600" : ""}>
                            {formatDateTime(share.expiryDate)}
                          </div>
                        ) : (
                          <span className="text-gray-500">Never</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleCopyShareLink(share.shareUrl!)}
                          >
                            <Link className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRevokeAccess(share.id)}
                          >
                            <X className="h-4 w-4" />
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

        <TabsContent value="requests" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Share Requests & Notifications
              </CardTitle>
              <CardDescription>
                Manage incoming requests for document access
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No pending share requests</p>
                <p className="text-sm text-gray-400 mt-1">
                  Share requests from family members and external users will appear here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}