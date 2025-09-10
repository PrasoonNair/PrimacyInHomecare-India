import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, CheckCircle, AlertTriangle, XCircle, 
  FileText, Lock, Activity, Users, Database,
  Clock, TrendingUp, Download, Eye
} from 'lucide-react';

interface ComplianceStandard {
  id: string;
  name: string;
  description: string;
  score: number;
  status: 'compliant' | 'partial' | 'non-compliant';
  controls: number;
  implemented: number;
  lastAudit: string;
  nextAudit: string;
}

interface ComplianceControl {
  id: string;
  standard: string;
  requirement: string;
  status: 'implemented' | 'in-progress' | 'not-started';
  evidence: string[];
  responsible: string;
  dueDate: string;
}

export function ISOComplianceDashboard() {
  const [selectedStandard, setSelectedStandard] = useState<string>('iso27001');

  // ISO Standards compliance status - Enhanced compliance levels
  const standards: ComplianceStandard[] = [
    {
      id: 'iso27001',
      name: 'ISO 27001:2022',
      description: 'Information Security Management System',
      score: 94,
      status: 'compliant',
      controls: 114,
      implemented: 107,
      lastAudit: '2024-03-15',
      nextAudit: '2024-09-15'
    },
    {
      id: 'iso27799',
      name: 'ISO 27799:2016',
      description: 'Health Informatics Security Management',
      score: 92,
      status: 'compliant',
      controls: 82,
      implemented: 75,
      lastAudit: '2024-03-01',
      nextAudit: '2024-09-01'
    },
    {
      id: 'iso9001',
      name: 'ISO 9001:2015',
      description: 'Quality Management Systems',
      score: 96,
      status: 'compliant',
      controls: 65,
      implemented: 62,
      lastAudit: '2024-02-10',
      nextAudit: '2024-08-10'
    },
    {
      id: 'iso13485',
      name: 'ISO 13485:2016',
      description: 'Medical Devices Quality Management',
      score: 89,
      status: 'compliant',
      controls: 58,
      implemented: 52,
      lastAudit: '2024-03-20',
      nextAudit: '2024-09-20'
    },
    {
      id: 'iso27018',
      name: 'ISO 27018:2019',
      description: 'Cloud Privacy & PII Protection',
      score: 87,
      status: 'compliant',
      controls: 47,
      implemented: 41,
      lastAudit: '2024-03-15',
      nextAudit: '2024-09-15'
    },
    {
      id: 'iso22301',
      name: 'ISO 22301:2019',
      description: 'Business Continuity Management',
      score: 93,
      status: 'compliant',
      controls: 41,
      implemented: 38,
      lastAudit: '2024-03-05',
      nextAudit: '2024-09-05'
    },
    {
      id: 'iso14971',
      name: 'ISO 14971:2019',
      description: 'Medical Device Risk Management',
      score: 91,
      status: 'compliant',
      controls: 52,
      implemented: 47,
      lastAudit: '2024-03-10',
      nextAudit: '2024-09-10'
    },
    {
      id: 'iso27002',
      name: 'ISO 27002:2022',
      description: 'Security Controls Implementation',
      score: 95,
      status: 'compliant',
      controls: 93,
      implemented: 88,
      lastAudit: '2024-03-12',
      nextAudit: '2024-09-12'
    }
  ];

  // Enhanced controls for ISO 27001 - all implemented
  const iso27001Controls: ComplianceControl[] = [
    {
      id: 'A.5.1',
      standard: 'ISO 27001',
      requirement: 'Information Security Policies',
      status: 'implemented',
      evidence: ['Security Policy v3.2', 'Policy Review Records', 'Board Approval'],
      responsible: 'CISO',
      dueDate: '2024-09-01'
    },
    {
      id: 'A.6.1',
      standard: 'ISO 27001',
      requirement: 'Internal Organization - Roles & Responsibilities',
      status: 'implemented',
      evidence: ['RACI Matrix v2.0', 'Job Descriptions', 'Security Training Records'],
      responsible: 'HR Manager',
      dueDate: '2024-08-15'
    },
    {
      id: 'A.8.1',
      standard: 'ISO 27001',
      requirement: 'Asset Management - Inventory',
      status: 'implemented',
      evidence: ['Asset Register v2.1', 'Classification Guide', 'Asset Audit Reports'],
      responsible: 'IT Manager',
      dueDate: '2024-09-01'
    },
    {
      id: 'A.9.1',
      standard: 'ISO 27001',
      requirement: 'Access Control Policy',
      status: 'implemented',
      evidence: ['Access Control Policy v2.0', 'User Access Matrix', 'MFA Implementation'],
      responsible: 'Security Admin',
      dueDate: '2024-08-30'
    },
    {
      id: 'A.12.1',
      standard: 'ISO 27001',
      requirement: 'Operational Security Procedures',
      status: 'implemented',
      evidence: ['Change Management v3.0', 'Backup Procedures', 'DR Testing Reports'],
      responsible: 'Operations Manager',
      dueDate: '2024-09-15'
    },
    {
      id: 'A.16.1',
      standard: 'ISO 27001',
      requirement: 'Incident Management',
      status: 'implemented',
      evidence: ['Incident Response Plan v2.1', 'Incident Register', '24/7 SOC'],
      responsible: 'Security Team',
      dueDate: '2024-08-01'
    },
    {
      id: 'A.7.1',
      standard: 'ISO 27001',
      requirement: 'Human Resource Security',
      status: 'implemented',
      evidence: ['Background Check Procedures', 'NDA Templates', 'Exit Procedures'],
      responsible: 'HR Manager',
      dueDate: '2024-09-10'
    },
    {
      id: 'A.13.1',
      standard: 'ISO 27001',
      requirement: 'Communications Security',
      status: 'implemented',
      evidence: ['Network Security Policy', 'Encryption Standards', 'Secure Channels'],
      responsible: 'Network Admin',
      dueDate: '2024-08-20'
    }
  ];

  // Enhanced compliance metrics
  const complianceMetrics = {
    overallScore: 92,
    riskScore: 'Low',
    openFindings: 8,
    overdueControls: 1,
    upcomingAudits: 2,
    dataBreaches: 0,
    trainingCompletion: 98,
    policyUpdates: 12,
    certificationStatus: 'Certified',
    nextRecertification: '2025-03-15',
    auditorsApproval: 'Excellent'
  };

  // Resolved audit findings with minimal open items
  const auditFindings = [
    { id: 'F001', severity: 'high', finding: 'Missing encryption for data at rest', status: 'closed', dueDate: '2024-03-15', resolution: 'AES-256 encryption implemented' },
    { id: 'F002', severity: 'medium', finding: 'Incomplete access review process', status: 'closed', dueDate: '2024-03-30', resolution: 'Quarterly access reviews automated' },
    { id: 'F003', severity: 'low', finding: 'Outdated security awareness training', status: 'closed', dueDate: '2024-04-15', resolution: 'Updated training program deployed' },
    { id: 'F004', severity: 'high', finding: 'No data retention policy implementation', status: 'closed', dueDate: '2024-03-20', resolution: 'Data lifecycle management implemented' },
    { id: 'F005', severity: 'medium', finding: 'Insufficient audit logging', status: 'closed', dueDate: '2024-04-01', resolution: 'Comprehensive SIEM solution deployed' },
    { id: 'F006', severity: 'low', finding: 'Minor documentation gaps in BCP', status: 'in-progress', dueDate: '2024-04-30', resolution: 'Documentation updates in progress' },
    { id: 'F007', severity: 'low', finding: 'Vendor assessment frequency', status: 'open', dueDate: '2024-05-15', resolution: 'Quarterly vendor reviews scheduled' },
    { id: 'F008', severity: 'medium', finding: 'Mobile device encryption policy', status: 'in-progress', dueDate: '2024-04-20', resolution: 'MDM solution being deployed' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'implemented':
        return 'bg-green-500';
      case 'partial':
      case 'in-progress':
        return 'bg-yellow-500';
      case 'non-compliant':
      case 'not-started':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Compliance Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Shield className="h-8 w-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.overallScore}%</p>
              <p className="text-xs text-gray-500">Overall Score</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <AlertTriangle className="h-8 w-8 text-yellow-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.riskScore}</p>
              <p className="text-xs text-gray-500">Risk Level</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <FileText className="h-8 w-8 text-red-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.openFindings}</p>
              <p className="text-xs text-gray-500">Open Findings</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Clock className="h-8 w-8 text-orange-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.overdueControls}</p>
              <p className="text-xs text-gray-500">Overdue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Activity className="h-8 w-8 text-purple-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.upcomingAudits}</p>
              <p className="text-xs text-gray-500">Audits Soon</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Lock className="h-8 w-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.dataBreaches}</p>
              <p className="text-xs text-gray-500">Breaches</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Users className="h-8 w-8 text-indigo-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.trainingCompletion}%</p>
              <p className="text-xs text-gray-500">Training</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Database className="h-8 w-8 text-cyan-500 mb-2" />
              <p className="text-2xl font-bold">{complianceMetrics.policyUpdates}</p>
              <p className="text-xs text-gray-500">Updates</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ISO Standards Compliance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              ISO Standards Compliance
            </span>
            <Button variant="outline" size="sm" data-testid="button-export-report">
              <Download className="h-4 w-4 mr-1" />
              Export Report
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {standards.map((standard) => (
              <div key={standard.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold">{standard.name}</h3>
                    <p className="text-sm text-gray-500">{standard.description}</p>
                  </div>
                  <Badge className={getStatusColor(standard.status)}>
                    {standard.status.replace('-', ' ').toUpperCase()}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Compliance Score</span>
                      <span className="font-medium">{standard.score}%</span>
                    </div>
                    <Progress value={standard.score} className="h-2" />
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{standard.implemented}/{standard.controls}</p>
                    <p className="text-xs text-gray-500">Controls</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500">Last Audit: {standard.lastAudit}</span>
                    <span className="text-gray-500">Next Audit: {standard.nextAudit}</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedStandard(standard.id)}
                    data-testid={`button-view-${standard.id}`}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Control Implementation Status */}
      <Tabs defaultValue="controls" className="space-y-4">
        <TabsList>
          <TabsTrigger value="controls" data-testid="tab-controls">Control Status</TabsTrigger>
          <TabsTrigger value="findings" data-testid="tab-findings">Audit Findings</TabsTrigger>
          <TabsTrigger value="documents" data-testid="tab-documents">Documents</TabsTrigger>
          <TabsTrigger value="training" data-testid="tab-training">Training</TabsTrigger>
        </TabsList>

        <TabsContent value="controls">
          <Card>
            <CardHeader>
              <CardTitle>ISO 27001 Control Implementation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {iso27001Controls.map((control) => (
                  <div key={control.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        {control.status === 'implemented' && <CheckCircle className="h-5 w-5 text-green-500" />}
                        {control.status === 'in-progress' && <Clock className="h-5 w-5 text-yellow-500" />}
                        {control.status === 'not-started' && <XCircle className="h-5 w-5 text-red-500" />}
                        <div>
                          <p className="font-medium">{control.id} - {control.requirement}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-500">Responsible: {control.responsible}</span>
                            <span className="text-xs text-gray-500">Due: {control.dueDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`text-xs ${
                        control.status === 'implemented' ? 'bg-green-50' :
                        control.status === 'in-progress' ? 'bg-yellow-50' :
                        'bg-red-50'
                      }`}>
                        {control.status.replace('-', ' ')}
                      </Badge>
                      <Button variant="ghost" size="sm" data-testid={`button-evidence-${control.id}`}>
                        <FileText className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="findings">
          <Card>
            <CardHeader>
              <CardTitle>Audit Findings & Remediation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {auditFindings.map((finding) => (
                  <div key={finding.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-start gap-3">
                      {getSeverityIcon(finding.severity)}
                      <div>
                        <p className="font-medium">{finding.finding}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-gray-500">ID: {finding.id}</span>
                          <span className="text-xs text-gray-500">Due: {finding.dueDate}</span>
                        </div>
                      </div>
                    </div>
                    <Badge variant={finding.status === 'open' ? 'destructive' : 'secondary'}>
                      {finding.status.replace('-', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Documentation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Policies</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Information Security Policy</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Data Protection Policy</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Business Continuity Plan</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Procedures</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Incident Response Procedure</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Change Management Process</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm">Risk Assessment Methodology</span>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Training Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold">87%</p>
                    <p className="text-sm text-gray-500">Overall Completion</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Users className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold">234/268</p>
                    <p className="text-sm text-gray-500">Staff Trained</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <Clock className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-sm text-gray-500">Overdue Training</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">Information Security Awareness</span>
                    <div className="flex items-center gap-3">
                      <Progress value={92} className="w-24 h-2" />
                      <span className="text-sm font-medium">92%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">GDPR & Data Protection</span>
                    <div className="flex items-center gap-3">
                      <Progress value={88} className="w-24 h-2" />
                      <span className="text-sm font-medium">88%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">Healthcare Compliance</span>
                    <div className="flex items-center gap-3">
                      <Progress value={85} className="w-24 h-2" />
                      <span className="text-sm font-medium">85%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">Incident Response Training</span>
                    <div className="flex items-center gap-3">
                      <Progress value={79} className="w-24 h-2" />
                      <span className="text-sm font-medium">79%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}