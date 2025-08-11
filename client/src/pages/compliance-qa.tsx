import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RegulatoryCompliance from "@/components/compliance/RegulatoryCompliance";
import QualityAssuranceChecklists from "@/components/compliance/QualityAssuranceChecklists";
import IncidentReporting from "@/components/compliance/IncidentReporting";
import AuditTrail from "@/components/compliance/AuditTrail";
import HIPAACompliance from "@/components/compliance/HIPAACompliance";
import DataPrivacyControls from "@/components/compliance/DataPrivacyControls";
import { Shield, CheckCircle, AlertTriangle, FileText, Lock, Eye } from "lucide-react";

export default function ComplianceQAPage() {
  const [activeTab, setActiveTab] = useState("regulatory");

  const complianceStats = {
    regulatoryCompliance: 95,
    qaChecklists: 42,
    incidentsReported: 3,
    auditTrailEntries: 1247,
    hipaaCompliance: 98,
    dataPrivacyScore: 96
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Compliance & Quality Assurance
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Comprehensive regulatory compliance tracking, quality assurance management, incident reporting,
            audit trails, HIPAA compliance, and data privacy controls for healthcare operations
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="text-center">
            <CardContent className="p-4">
              <Shield className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{complianceStats.regulatoryCompliance}%</div>
              <div className="text-sm text-gray-600">Regulatory Compliance</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{complianceStats.qaChecklists}</div>
              <div className="text-sm text-gray-600">QA Checklists</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{complianceStats.incidentsReported}</div>
              <div className="text-sm text-gray-600">Incidents Reported</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <FileText className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold text-purple-600">{complianceStats.auditTrailEntries}</div>
              <div className="text-sm text-gray-600">Audit Trail Entries</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Lock className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <div className="text-2xl font-bold text-red-600">{complianceStats.hipaaCompliance}%</div>
              <div className="text-sm text-gray-600">HIPAA Compliance</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Eye className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
              <div className="text-2xl font-bold text-indigo-600">{complianceStats.dataPrivacyScore}%</div>
              <div className="text-sm text-gray-600">Data Privacy Score</div>
            </CardContent>
          </Card>
        </div>

        {/* Compliance Management Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-green-500" />
              Compliance & Quality Assurance Management
            </CardTitle>
            <CardDescription>
              Comprehensive system for managing regulatory compliance, quality assurance, and data privacy
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="regulatory" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Regulatory
                </TabsTrigger>
                <TabsTrigger value="qa-checklists" className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  QA Checklists
                </TabsTrigger>
                <TabsTrigger value="incidents" className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Incidents
                </TabsTrigger>
                <TabsTrigger value="audit-trail" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Audit Trail
                </TabsTrigger>
                <TabsTrigger value="hipaa" className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  HIPAA
                </TabsTrigger>
                <TabsTrigger value="data-privacy" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Data Privacy
                </TabsTrigger>
              </TabsList>

              <TabsContent value="regulatory" className="space-y-6">
                <RegulatoryCompliance />
              </TabsContent>

              <TabsContent value="qa-checklists" className="space-y-6">
                <QualityAssuranceChecklists />
              </TabsContent>

              <TabsContent value="incidents" className="space-y-6">
                <IncidentReporting />
              </TabsContent>

              <TabsContent value="audit-trail" className="space-y-6">
                <AuditTrail />
              </TabsContent>

              <TabsContent value="hipaa" className="space-y-6">
                <HIPAACompliance />
              </TabsContent>

              <TabsContent value="data-privacy" className="space-y-6">
                <DataPrivacyControls />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}