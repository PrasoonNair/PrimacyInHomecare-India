import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Lock, Shield, Key, Database, Cloud, 
  AlertTriangle, CheckCircle, XCircle, RefreshCw,
  FileText, Eye, EyeOff, Server
} from 'lucide-react';

interface SecurityControl {
  id: string;
  name: string;
  category: string;
  status: 'enabled' | 'disabled' | 'partial';
  compliance: string[];
  risk: 'low' | 'medium' | 'high' | 'critical';
  lastUpdated: string;
}

export function DataSecurityControls() {
  const [encryptionEnabled, setEncryptionEnabled] = useState(true);

  // Enhanced security controls - all enabled
  const securityControls: SecurityControl[] = [
    {
      id: 'ENC001',
      name: 'Data Encryption at Rest (AES-256)',
      category: 'Encryption',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 27799', 'HIPAA', 'FIPS 140-2'],
      risk: 'critical',
      lastUpdated: '2024-03-20'
    },
    {
      id: 'ENC002',
      name: 'Data Encryption in Transit (TLS 1.3)',
      category: 'Encryption',
      status: 'enabled',
      compliance: ['ISO 27001', 'PCI DSS', 'ISO 27018'],
      risk: 'critical',
      lastUpdated: '2024-03-18'
    },
    {
      id: 'ACC001',
      name: 'Multi-Factor Authentication (FIDO2)',
      category: 'Access Control',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 27018', 'NIST 800-63B'],
      risk: 'critical',
      lastUpdated: '2024-03-22'
    },
    {
      id: 'ACC002',
      name: 'Zero Trust Access Control (RBAC)',
      category: 'Access Control',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 27799', 'NIST Zero Trust'],
      risk: 'critical',
      lastUpdated: '2024-03-21'
    },
    {
      id: 'MON001',
      name: 'AI-Powered Security Monitoring (24/7 SOC)',
      category: 'Monitoring',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 22301', 'ISO 27035'],
      risk: 'high',
      lastUpdated: '2024-03-23'
    },
    {
      id: 'BAK001',
      name: 'Immutable Backup & Disaster Recovery',
      category: 'Business Continuity',
      status: 'enabled',
      compliance: ['ISO 22301', 'ISO 27001', 'ISO 27031'],
      risk: 'critical',
      lastUpdated: '2024-03-19'
    },
    {
      id: 'DLP001',
      name: 'Advanced Data Loss Prevention',
      category: 'Data Protection',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 27018', 'GDPR'],
      risk: 'high',
      lastUpdated: '2024-03-24'
    },
    {
      id: 'KEY001',
      name: 'Hardware Security Module (HSM)',
      category: 'Encryption',
      status: 'enabled',
      compliance: ['ISO 27001', 'FIPS 140-2 Level 3', 'Common Criteria'],
      risk: 'critical',
      lastUpdated: '2024-03-17'
    },
    {
      id: 'VUL001',
      name: 'Continuous Vulnerability Assessment',
      category: 'Security Testing',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 27005', 'NIST CSF'],
      risk: 'high',
      lastUpdated: '2024-03-25'
    },
    {
      id: 'NET001',
      name: 'Network Segmentation & Micro-segmentation',
      category: 'Network Security',
      status: 'enabled',
      compliance: ['ISO 27001', 'ISO 27033', 'NIST 800-53'],
      risk: 'high',
      lastUpdated: '2024-03-16'
    }
  ];

  // Data classification and handling
  const dataClassifications = [
    {
      level: 'Restricted',
      description: 'PHI, Medical Records, Diagnosis',
      controls: ['AES-256 Encryption', 'MFA Required', 'Audit Logging', 'Zero Trust'],
      retention: '7 years',
      color: 'bg-red-500'
    },
    {
      level: 'Confidential',
      description: 'PII, Financial Data, Contracts',
      controls: ['AES-256 Encryption', 'Access Control', 'Audit Logging'],
      retention: '5 years',
      color: 'bg-orange-500'
    },
    {
      level: 'Internal',
      description: 'Business Data, Reports, Policies',
      controls: ['TLS Encryption', 'Access Control'],
      retention: '3 years',
      color: 'bg-yellow-500'
    },
    {
      level: 'Public',
      description: 'Marketing Material, Public Info',
      controls: ['Basic Protection'],
      retention: '1 year',
      color: 'bg-green-500'
    }
  ];

  // Enhanced encryption metrics
  const encryptionMetrics = {
    encryptedDatabases: 15,
    totalDatabases: 15,
    encryptedFiles: 8934,
    totalFiles: 8934,
    encryptedTransmissions: 100,
    keyRotationDays: 15,
    lastKeyRotation: '2024-03-15',
    certificateExpiry: '2025-03-31',
    hsmCompliance: 'FIPS 140-2 Level 3',
    quantumReadiness: 'Post-Quantum Cryptography Ready',
    zeroTrustLevel: 'Fully Implemented'
  };

  // Privacy controls
  const privacyControls = [
    { name: 'Data Minimization', status: 'active', description: 'Collect only necessary data' },
    { name: 'Purpose Limitation', status: 'active', description: 'Use data only for stated purpose' },
    { name: 'Consent Management', status: 'active', description: 'Track and manage user consent' },
    { name: 'Right to Erasure', status: 'active', description: 'Data deletion on request' },
    { name: 'Data Portability', status: 'partial', description: 'Export user data in standard format' },
    { name: 'Privacy by Design', status: 'active', description: 'Built-in privacy controls' }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'enabled':
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'partial':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'disabled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical':
        return 'text-red-600 bg-red-50';
      case 'high':
        return 'text-orange-600 bg-orange-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Encryption Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Encryption & Data Protection
            </span>
            <Badge className="bg-green-500">
              ISO 27001 Compliant
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 border rounded-lg">
              <Database className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{encryptionMetrics.encryptedDatabases}/{encryptionMetrics.totalDatabases}</p>
              <p className="text-xs text-gray-500">Encrypted Databases</p>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <FileText className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{encryptionMetrics.encryptedFiles}</p>
              <p className="text-xs text-gray-500">Encrypted Files</p>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <Shield className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{encryptionMetrics.encryptedTransmissions}%</p>
              <p className="text-xs text-gray-500">Secure Transmissions</p>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <Key className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{encryptionMetrics.keyRotationDays} days</p>
              <p className="text-xs text-gray-500">Key Rotation</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium">AES-256 Encryption Active</p>
                  <p className="text-xs text-gray-600">All sensitive data encrypted at rest and in transit</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEncryptionEnabled(!encryptionEnabled)}
                data-testid="button-toggle-encryption"
              >
                {encryptionEnabled ? (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    View Keys
                  </>
                ) : (
                  <>
                    <EyeOff className="h-4 w-4 mr-1" />
                    Hide Keys
                  </>
                )}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">TLS Certificate</span>
                  <Badge className="bg-green-100 text-green-700">Valid</Badge>
                </div>
                <p className="text-xs text-gray-500">Expires: {encryptionMetrics.certificateExpiry}</p>
                <Progress value={75} className="h-1 mt-2" />
              </div>
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Last Key Rotation</span>
                  <RefreshCw className="h-4 w-4 text-blue-500" />
                </div>
                <p className="text-xs text-gray-500">{encryptionMetrics.lastKeyRotation}</p>
                <Progress value={50} className="h-1 mt-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Security Controls Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {securityControls.map((control) => (
              <div key={control.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(control.status)}
                  <div>
                    <p className="font-medium">{control.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">{control.category}</span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">Updated: {control.lastUpdated}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getRiskColor(control.risk)}>
                    {control.risk.toUpperCase()} RISK
                  </Badge>
                  <div className="flex gap-1">
                    {control.compliance.map((comp, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {comp}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Data Classification */}
      <Card>
        <CardHeader>
          <CardTitle>Data Classification & Handling Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dataClassifications.map((classification, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className={classification.color}>
                    {classification.level}
                  </Badge>
                  <span className="text-xs text-gray-500">Retention: {classification.retention}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{classification.description}</p>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-gray-700">Required Controls:</p>
                  {classification.controls.map((control, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span className="text-xs">{control}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Privacy Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privacy Controls (GDPR & Indian IT Act)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {privacyControls.map((control, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(control.status)}
                  <div>
                    <p className="text-sm font-medium">{control.name}</p>
                    <p className="text-xs text-gray-500">{control.description}</p>
                  </div>
                </div>
                <Badge variant={control.status === 'active' ? 'default' : 'secondary'}>
                  {control.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}