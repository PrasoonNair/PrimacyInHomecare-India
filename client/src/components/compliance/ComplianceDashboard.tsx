import { ISOComplianceDashboard } from './ISOComplianceDashboard';
import { AuditTrail } from './AuditTrail';
import { DataSecurityControls } from './DataSecurityControls';
import { RiskAssessment } from './RiskAssessment';
import { ComplianceCertificates } from './ComplianceCertificates';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, FileText, Lock, AlertTriangle, Award } from 'lucide-react';

export function ComplianceDashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance & Security Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            ISO Standards Compliance, Security Controls, and Risk Management
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge className="bg-green-500">ISO 27001 ✓</Badge>
          <Badge className="bg-blue-500">ISO 27799 ✓</Badge>
          <Badge className="bg-purple-500">ISO 9001 ✓</Badge>
          <Badge className="bg-orange-500">ISO 13485 ✓</Badge>
          <Badge className="bg-indigo-500">ISO 22301 ✓</Badge>
          <Badge className="bg-cyan-500">SOC 2 Type II</Badge>
          <Badge className="bg-pink-500">HIPAA ✓</Badge>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="iso" className="space-y-4">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="iso" data-testid="tab-iso">
            <Shield className="h-4 w-4 mr-2" />
            ISO Standards
          </TabsTrigger>
          <TabsTrigger value="certificates" data-testid="tab-certificates">
            <Award className="h-4 w-4 mr-2" />
            Certificates
          </TabsTrigger>
          <TabsTrigger value="security" data-testid="tab-security">
            <Lock className="h-4 w-4 mr-2" />
            Security Controls
          </TabsTrigger>
          <TabsTrigger value="risk" data-testid="tab-risk">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Risk Assessment
          </TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">
            <FileText className="h-4 w-4 mr-2" />
            Audit Trail
          </TabsTrigger>
        </TabsList>

        <TabsContent value="iso">
          <ISOComplianceDashboard />
        </TabsContent>

        <TabsContent value="certificates">
          <ComplianceCertificates />
        </TabsContent>

        <TabsContent value="security">
          <DataSecurityControls />
        </TabsContent>

        <TabsContent value="risk">
          <RiskAssessment />
        </TabsContent>

        <TabsContent value="audit">
          <AuditTrail />
        </TabsContent>
      </Tabs>
    </div>
  );
}