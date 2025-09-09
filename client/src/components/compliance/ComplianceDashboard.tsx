import { ISOComplianceDashboard } from './ISOComplianceDashboard';
import { AuditTrail } from './AuditTrail';
import { DataSecurityControls } from './DataSecurityControls';
import { RiskAssessment } from './RiskAssessment';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, FileText, Lock, AlertTriangle } from 'lucide-react';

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
        <div className="flex gap-2">
          <Badge className="bg-green-500">ISO 27001</Badge>
          <Badge className="bg-blue-500">ISO 27799</Badge>
          <Badge className="bg-purple-500">ISO 9001</Badge>
          <Badge className="bg-orange-500">HIPAA</Badge>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="iso" className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="iso" data-testid="tab-iso">
            <Shield className="h-4 w-4 mr-2" />
            ISO Standards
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