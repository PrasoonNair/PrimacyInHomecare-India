import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DocumentUpload } from "@/components/documents/DocumentUpload";
import { DocumentCategorization } from "@/components/documents/DocumentCategorization";
import { DocumentVersioning } from "@/components/documents/DocumentVersioning";
import { DocumentSharing } from "@/components/documents/DocumentSharing";
import { ConsentFormsManagement } from "@/components/documents/ConsentFormsManagement";
import { MedicalRecordsStorage } from "@/components/documents/MedicalRecordsStorage";
import { FileText, Upload, Folder, Share, FileCheck, Clipboard } from "lucide-react";

export default function DocumentManagementPage() {
  const [activeTab, setActiveTab] = useState("upload");

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <FileText className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold">Document Management</h1>
          <p className="text-gray-600">Comprehensive document management with secure storage and sharing</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Upload & Storage
          </TabsTrigger>
          <TabsTrigger value="categorization" className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            Categorization
          </TabsTrigger>
          <TabsTrigger value="versioning" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Versioning
          </TabsTrigger>
          <TabsTrigger value="sharing" className="flex items-center gap-2">
            <Share className="h-4 w-4" />
            Document Sharing
          </TabsTrigger>
          <TabsTrigger value="consent" className="flex items-center gap-2">
            <FileCheck className="h-4 w-4" />
            Consent Forms
          </TabsTrigger>
          <TabsTrigger value="medical" className="flex items-center gap-2">
            <Clipboard className="h-4 w-4" />
            Medical Records
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-blue-600" />
                Document Upload & Storage
              </CardTitle>
              <CardDescription>
                Secure document upload with cloud storage integration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DocumentUpload />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categorization" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Folder className="h-5 w-5 text-green-600" />
                Document Categorization
              </CardTitle>
              <CardDescription>
                Organize documents by type, category, and metadata
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DocumentCategorization />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="versioning" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-purple-600" />
                Document Versioning
              </CardTitle>
              <CardDescription>
                Track document versions and changes over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DocumentVersioning />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sharing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share className="h-5 w-5 text-orange-600" />
                Document Sharing with Families
              </CardTitle>
              <CardDescription>
                Share documents securely with family members and care team
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DocumentSharing />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consent" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-red-600" />
                Consent Forms Management
              </CardTitle>
              <CardDescription>
                Manage consent forms, signatures, and approvals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ConsentFormsManagement />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medical" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clipboard className="h-5 w-5 text-indigo-600" />
                Medical Records Storage
              </CardTitle>
              <CardDescription>
                Secure storage and management of medical records
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MedicalRecordsStorage />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}