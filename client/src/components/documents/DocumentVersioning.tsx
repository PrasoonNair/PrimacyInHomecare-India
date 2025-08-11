import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GitBranch, Clock, Download, Eye, RotateCcw, FileText, User, Calendar, ArrowRight, GitCompare } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DocumentVersion {
  id: string;
  documentId: string;
  version: string;
  fileName: string;
  size: number;
  uploadDate: string;
  uploadedBy: string;
  uploadedByName: string;
  changeDescription?: string;
  isCurrentVersion: boolean;
  status: 'active' | 'archived' | 'deprecated';
  checksumHash: string;
}

interface Document {
  id: string;
  name: string;
  currentVersion: string;
  totalVersions: number;
  category: string;
  lastModified: string;
  modifiedBy: string;
}

const mockDocuments: Document[] = [
  {
    id: "1",
    name: "Care Plan - Ramesh Patel.pdf",
    currentVersion: "v2.1",
    totalVersions: 5,
    category: "care-plan",
    lastModified: "2025-01-10T14:30:00Z",
    modifiedBy: "Dr. Priya Sharma"
  },
  {
    id: "2",
    name: "Medical Assessment Report.pdf",
    currentVersion: "v1.3",
    totalVersions: 3,
    category: "assessment",
    lastModified: "2025-01-09T16:45:00Z",
    modifiedBy: "Nurse Anita Desai"
  },
  {
    id: "3",
    name: "Consent Form - In-Home Care.pdf",
    currentVersion: "v3.0",
    totalVersions: 8,
    category: "consent",
    lastModified: "2025-01-08T10:15:00Z",
    modifiedBy: "Admin Vikram Singh"
  }
];

const mockVersions: DocumentVersion[] = [
  {
    id: "v1",
    documentId: "1",
    version: "v2.1",
    fileName: "Care Plan - Ramesh Patel v2.1.pdf",
    size: 2048576,
    uploadDate: "2025-01-10T14:30:00Z",
    uploadedBy: "user_1",
    uploadedByName: "Dr. Priya Sharma",
    changeDescription: "Updated medication schedule and added new therapeutic goals",
    isCurrentVersion: true,
    status: 'active',
    checksumHash: "a1b2c3d4e5f6"
  },
  {
    id: "v2",
    documentId: "1",
    version: "v2.0",
    fileName: "Care Plan - Ramesh Patel v2.0.pdf",
    size: 1987654,
    uploadDate: "2025-01-05T11:20:00Z",
    uploadedBy: "user_2",
    uploadedByName: "Nurse Anita Desai",
    changeDescription: "Revised care objectives based on assessment results",
    isCurrentVersion: false,
    status: 'archived',
    checksumHash: "b2c3d4e5f6a7"
  },
  {
    id: "v3",
    documentId: "1",
    version: "v1.9",
    fileName: "Care Plan - Ramesh Patel v1.9.pdf",
    size: 1876543,
    uploadDate: "2025-01-01T09:15:00Z",
    uploadedBy: "user_3",
    uploadedByName: "Implementor Sneha Joshi",
    changeDescription: "Initial comprehensive care plan creation",
    isCurrentVersion: false,
    status: 'archived',
    checksumHash: "c3d4e5f6a7b8"
  }
];

export function DocumentVersioning() {
  const [selectedDocument, setSelectedDocument] = useState<string>("");
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const documents = mockDocuments;
  const versions = selectedDocument ? mockVersions.filter(v => v.documentId === selectedDocument) : [];

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleRevertToVersion = (versionId: string) => {
    toast({
      title: "Version Restored",
      description: "Document has been reverted to the selected version successfully",
    });
    queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
  };

  const handleDownloadVersion = (versionId: string) => {
    toast({
      title: "Download Started",
      description: "Document version download has been initiated",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      case 'deprecated':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCompareVersions = () => {
    if (selectedVersions.length !== 2) {
      toast({
        title: "Select Two Versions",
        description: "Please select exactly two versions to compare",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Version Comparison",
      description: "Opening version comparison view...",
    });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Version Overview</TabsTrigger>
          <TabsTrigger value="history">Version History</TabsTrigger>
          <TabsTrigger value="compare">Compare Versions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="h-5 w-5" />
                Document Versions Overview
              </CardTitle>
              <CardDescription>
                Track and manage different versions of your documents
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Current Version</TableHead>
                    <TableHead>Total Versions</TableHead>
                    <TableHead>Last Modified</TableHead>
                    <TableHead>Modified By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((document) => (
                    <TableRow key={document.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-blue-500" />
                          <div>
                            <div className="font-medium">{document.name}</div>
                            <div className="text-sm text-gray-500">{document.category}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">{document.currentVersion}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          {document.totalVersions} versions
                        </div>
                      </TableCell>
                      <TableCell>{formatDateTime(document.lastModified)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-400" />
                          {document.modifiedBy}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedDocument(document.id)}
                        >
                          View History
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Document</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedDocument} onValueChange={setSelectedDocument}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a document to view its version history" />
                </SelectTrigger>
                <SelectContent>
                  {documents.map((document) => (
                    <SelectItem key={document.id} value={document.id}>
                      {document.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {selectedDocument && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Version History
                </CardTitle>
                <CardDescription>
                  {documents.find(d => d.id === selectedDocument)?.name}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {versions.map((version, index) => (
                    <div key={version.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full ${version.isCurrentVersion ? 'bg-green-500' : 'bg-gray-300'}`} />
                          {index < versions.length - 1 && (
                            <div className="w-px h-8 bg-gray-200 mt-1" />
                          )}
                        </div>
                        <FileText className="h-8 w-8 text-blue-500" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{version.version}</span>
                            {version.isCurrentVersion && (
                              <Badge variant="default">Current</Badge>
                            )}
                            <Badge className={getStatusColor(version.status)}>
                              {version.status}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            {version.changeDescription || "No description provided"}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-500 mt-2">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDateTime(version.uploadDate)}
                            </div>
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              {version.uploadedByName}
                            </div>
                            <div>{formatFileSize(version.size)}</div>
                            <div className="font-mono">#{version.checksumHash.slice(0, 8)}</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleDownloadVersion(version.id)}>
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {!version.isCurrentVersion && (
                          <Button variant="ghost" size="sm" onClick={() => handleRevertToVersion(version.id)}>
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="compare" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitCompare className="h-5 w-5" />
                Compare Document Versions
              </CardTitle>
              <CardDescription>
                Select two versions to compare their differences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Version</Label>
                    <Select 
                      value={selectedVersions[0] || ""} 
                      onValueChange={(value) => {
                        setSelectedVersions(prev => [value, prev[1] || ""]);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select first version" />
                      </SelectTrigger>
                      <SelectContent>
                        {versions.map((version) => (
                          <SelectItem key={version.id} value={version.id}>
                            {version.version} - {formatDateTime(version.uploadDate)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Second Version</Label>
                    <Select 
                      value={selectedVersions[1] || ""} 
                      onValueChange={(value) => {
                        setSelectedVersions(prev => [prev[0] || "", value]);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select second version" />
                      </SelectTrigger>
                      <SelectContent>
                        {versions.map((version) => (
                          <SelectItem key={version.id} value={version.id}>
                            {version.version} - {formatDateTime(version.uploadDate)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button 
                  onClick={handleCompareVersions}
                  disabled={selectedVersions.length !== 2}
                  className="w-full"
                >
                  <GitCompare className="h-4 w-4 mr-2" />
                  Compare Selected Versions
                </Button>

                {selectedVersions.length === 2 && (
                  <div className="mt-6 p-4 border rounded-lg bg-gray-50">
                    <h4 className="font-medium mb-3">Version Comparison Preview</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedVersions.map((versionId, index) => {
                        const version = versions.find(v => v.id === versionId);
                        if (!version) return null;
                        
                        return (
                          <div key={versionId} className="p-3 bg-white border rounded">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline">{version.version}</Badge>
                              {index === 0 ? "FROM" : "TO"}
                            </div>
                            <div className="text-sm space-y-1">
                              <div><strong>Date:</strong> {formatDateTime(version.uploadDate)}</div>
                              <div><strong>Author:</strong> {version.uploadedByName}</div>
                              <div><strong>Size:</strong> {formatFileSize(version.size)}</div>
                              <div><strong>Changes:</strong> {version.changeDescription || "No description"}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex items-center justify-center">
                      <ArrowRight className="h-6 w-6 text-blue-500" />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}