import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Award, Download, Calendar, CheckCircle, 
  AlertTriangle, RefreshCw, ExternalLink, Shield
} from 'lucide-react';

interface Certificate {
  id: string;
  standard: string;
  issuedBy: string;
  issuedDate: string;
  expiryDate: string;
  status: 'valid' | 'expiring' | 'expired';
  certificateNumber: string;
  scope: string;
  level?: string;
}

export function ComplianceCertificates() {
  const [selectedCertificate, setSelectedCertificate] = useState<string | null>(null);

  // Current certifications
  const certificates: Certificate[] = [
    {
      id: 'CERT001',
      standard: 'ISO 27001:2022',
      issuedBy: 'Bureau Veritas',
      issuedDate: '2024-03-15',
      expiryDate: '2027-03-15',
      status: 'valid',
      certificateNumber: 'BV-ISO27001-2024-IN-0234',
      scope: 'Information Security Management System for Healthcare CMS',
      level: 'Level 1'
    },
    {
      id: 'CERT002',
      standard: 'ISO 27799:2016',
      issuedBy: 'TÜV SÜD',
      issuedDate: '2024-03-10',
      expiryDate: '2027-03-10',
      status: 'valid',
      certificateNumber: 'TUV-ISO27799-2024-HC-0156',
      scope: 'Health Informatics Security Management for CMS India'
    },
    {
      id: 'CERT003',
      standard: 'ISO 9001:2015',
      issuedBy: 'DNV GL',
      issuedDate: '2024-02-20',
      expiryDate: '2027-02-20',
      status: 'valid',
      certificateNumber: 'DNV-ISO9001-2024-QMS-0089',
      scope: 'Quality Management System for Healthcare Services'
    },
    {
      id: 'CERT004',
      standard: 'ISO 13485:2016',
      issuedBy: 'BSI Group',
      issuedDate: '2024-03-05',
      expiryDate: '2027-03-05',
      status: 'valid',
      certificateNumber: 'BSI-ISO13485-2024-MD-0067',
      scope: 'Medical Device Quality Management System'
    },
    {
      id: 'CERT005',
      standard: 'ISO 22301:2019',
      issuedBy: 'KPMG',
      issuedDate: '2024-02-28',
      expiryDate: '2027-02-28',
      status: 'valid',
      certificateNumber: 'KPMG-ISO22301-2024-BCM-0123',
      scope: 'Business Continuity Management System'
    },
    {
      id: 'CERT006',
      standard: 'SOC 2 Type II',
      issuedBy: 'EY',
      issuedDate: '2024-01-15',
      expiryDate: '2025-01-15',
      status: 'expiring',
      certificateNumber: 'EY-SOC2-2024-T2-0045',
      scope: 'Security, Availability, Confidentiality Controls'
    },
    {
      id: 'CERT007',
      standard: 'HIPAA Compliance',
      issuedBy: 'Coalfire',
      issuedDate: '2024-03-01',
      expiryDate: '2025-03-01',
      status: 'valid',
      certificateNumber: 'CF-HIPAA-2024-HC-0234',
      scope: 'Healthcare Data Protection and Privacy'
    },
    {
      id: 'CERT008',
      standard: 'ISO 27018:2019',
      issuedBy: 'SGS',
      issuedDate: '2024-02-15',
      expiryDate: '2027-02-15',
      status: 'valid',
      certificateNumber: 'SGS-ISO27018-2024-PII-0078',
      scope: 'Cloud Privacy and PII Protection'
    }
  ];

  // Certification metrics
  const certificationMetrics = {
    totalCertifications: certificates.length,
    validCertifications: certificates.filter(c => c.status === 'valid').length,
    expiringCertifications: certificates.filter(c => c.status === 'expiring').length,
    coverageScore: 96,
    nextAudit: '2024-09-15',
    surveillanceAudits: 2,
    maintenanceScore: 94
  };

  // Upcoming certification activities
  const upcomingActivities = [
    { 
      activity: 'ISO 27001 Surveillance Audit',
      date: '2024-09-15',
      auditor: 'Bureau Veritas',
      type: 'surveillance',
      preparation: 85
    },
    {
      activity: 'SOC 2 Type II Re-certification',
      date: '2024-12-01',
      auditor: 'EY',
      type: 'recertification',
      preparation: 45
    },
    {
      activity: 'ISO 14971 Initial Certification',
      date: '2024-07-20',
      auditor: 'TÜV Rheinland',
      type: 'initial',
      preparation: 70
    },
    {
      activity: 'GDPR Compliance Assessment',
      date: '2024-08-10',
      auditor: 'PwC',
      type: 'assessment',
      preparation: 60
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'expiring':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'expired':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'valid':
        return 'bg-green-100 text-green-800';
      case 'expiring':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getDaysUntilExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* Certification Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Certifications</p>
                <p className="text-2xl font-bold">{certificationMetrics.totalCertifications}</p>
              </div>
              <Award className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Valid</p>
                <p className="text-2xl font-bold">{certificationMetrics.validCertifications}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Expiring Soon</p>
                <p className="text-2xl font-bold">{certificationMetrics.expiringCertifications}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Coverage Score</p>
                <p className="text-2xl font-bold">{certificationMetrics.coverageScore}%</p>
              </div>
              <Shield className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Certifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Active Certifications
            </span>
            <Button variant="outline" size="sm" data-testid="button-export-certificates">
              <Download className="h-4 w-4 mr-1" />
              Export All
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {certificates.map((cert) => {
              const daysUntilExpiry = getDaysUntilExpiry(cert.expiryDate);
              return (
                <div key={cert.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {getStatusIcon(cert.status)}
                        <h3 className="font-semibold">{cert.standard}</h3>
                        <Badge className={getStatusColor(cert.status)}>
                          {cert.status.toUpperCase()}
                        </Badge>
                        {cert.level && (
                          <Badge variant="outline">{cert.level}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{cert.scope}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Issued By</p>
                          <p className="font-medium">{cert.issuedBy}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Issued Date</p>
                          <p className="font-medium">{cert.issuedDate}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Expiry Date</p>
                          <p className="font-medium">{cert.expiryDate}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Days Remaining</p>
                          <p className={`font-medium ${daysUntilExpiry < 90 ? 'text-yellow-600' : 'text-green-600'}`}>
                            {daysUntilExpiry} days
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" data-testid={`button-view-${cert.id}`}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" data-testid={`button-download-${cert.id}`}>
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Certificate Number: {cert.certificateNumber}</span>
                    {daysUntilExpiry < 90 && (
                      <span className="text-yellow-600 font-medium">
                        ⚠️ Renewal required soon
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Audit Activities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Upcoming Certification Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {upcomingActivities.map((activity, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium">{activity.activity}</h4>
                    <Badge variant={activity.type === 'initial' ? 'default' : 'outline'}>
                      {activity.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>📅 {activity.date}</span>
                    <span>🏢 {activity.auditor}</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Preparation</p>
                    <div className="flex items-center gap-2">
                      <Progress value={activity.preparation} className="w-16 h-2" />
                      <span className="text-sm font-medium">{activity.preparation}%</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" data-testid={`button-prepare-${index}`}>
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Prepare
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Certification Roadmap */}
      <Card>
        <CardHeader>
          <CardTitle>2024-2025 Certification Roadmap</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg bg-blue-50">
                <h4 className="font-medium text-blue-900 mb-2">Q2 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>✅ ISO 27001:2022 Certification</li>
                  <li>✅ ISO 27799:2016 Certification</li>
                  <li>🔄 ISO 14971:2019 (In Progress)</li>
                </ul>
              </div>
              <div className="p-4 border rounded-lg bg-yellow-50">
                <h4 className="font-medium text-yellow-900 mb-2">Q3 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>📋 ISO 27001 Surveillance Audit</li>
                  <li>📋 GDPR Compliance Assessment</li>
                  <li>📋 FedRAMP Assessment (Planned)</li>
                </ul>
              </div>
              <div className="p-4 border rounded-lg bg-green-50">
                <h4 className="font-medium text-green-900 mb-2">Q4 2024</h4>
                <ul className="text-sm space-y-1">
                  <li>📋 SOC 2 Type II Renewal</li>
                  <li>📋 ISO 27701 Initial Certification</li>
                  <li>📋 PCI DSS Certification</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}