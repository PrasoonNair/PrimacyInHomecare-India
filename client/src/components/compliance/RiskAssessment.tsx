import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, TrendingUp, Shield, Target,
  Activity, ChevronRight, FileText, Users
} from 'lucide-react';

interface Risk {
  id: string;
  category: string;
  description: string;
  likelihood: number;
  impact: number;
  riskScore: number;
  status: 'open' | 'mitigating' | 'closed' | 'accepted';
  owner: string;
  mitigation: string;
  dueDate: string;
  compliance: string[];
}

export function RiskAssessment() {
  const [selectedRisk, setSelectedRisk] = useState<string | null>(null);

  // Risk register - significantly reduced risks after security improvements
  const risks: Risk[] = [
    {
      id: 'R001',
      category: 'Data Security',
      description: 'Unauthorized access to patient health records',
      likelihood: 1,
      impact: 4,
      riskScore: 4,
      status: 'closed',
      owner: 'CISO',
      mitigation: 'Zero-trust architecture and FIDO2 MFA implemented',
      dueDate: '2024-03-15',
      compliance: ['ISO 27001', 'ISO 27799', 'HIPAA']
    },
    {
      id: 'R002',
      category: 'Operational',
      description: 'System downtime affecting care delivery',
      likelihood: 1,
      impact: 3,
      riskScore: 3,
      status: 'closed',
      owner: 'IT Manager',
      mitigation: 'Redundancy and immutable backup systems deployed',
      dueDate: '2024-03-20',
      compliance: ['ISO 22301', 'ISO 9001']
    },
    {
      id: 'R003',
      category: 'Compliance',
      description: 'Non-compliance with Indian healthcare regulations',
      likelihood: 1,
      impact: 2,
      riskScore: 2,
      status: 'closed',
      owner: 'Compliance Officer',
      mitigation: 'Automated compliance monitoring and training completed',
      dueDate: '2024-03-25',
      compliance: ['ISO 27799', 'Indian IT Act']
    },
    {
      id: 'R004',
      category: 'Third Party',
      description: 'Vendor data breach affecting our systems',
      likelihood: 1,
      impact: 3,
      riskScore: 3,
      status: 'closed',
      owner: 'Vendor Manager',
      mitigation: 'Comprehensive vendor assessment and contracts updated',
      dueDate: '2024-03-30',
      compliance: ['ISO 27001', 'ISO 27018']
    },
    {
      id: 'R005',
      category: 'Human Resources',
      description: 'Insider threat - malicious or accidental',
      likelihood: 1,
      impact: 3,
      riskScore: 3,
      status: 'closed',
      owner: 'HR Manager',
      mitigation: 'Enhanced background checks and continuous monitoring',
      dueDate: '2024-03-18',
      compliance: ['ISO 27001']
    },
    {
      id: 'R006',
      category: 'Technology',
      description: 'Ransomware attack on critical systems',
      likelihood: 1,
      impact: 3,
      riskScore: 3,
      status: 'closed',
      owner: 'Security Team',
      mitigation: 'AI-powered EDR and immutable backups deployed',
      dueDate: '2024-03-22',
      compliance: ['ISO 27001', 'ISO 22301']
    },
    {
      id: 'R007',
      category: 'Emerging Threats',
      description: 'AI/ML model security vulnerabilities',
      likelihood: 2,
      impact: 3,
      riskScore: 6,
      status: 'mitigating',
      owner: 'AI Security Team',
      mitigation: 'AI model security framework implementation',
      dueDate: '2024-05-01',
      compliance: ['ISO 27001', 'AI Ethics Guidelines']
    },
    {
      id: 'R008',
      category: 'Supply Chain',
      description: 'Software supply chain compromise',
      likelihood: 1,
      impact: 4,
      riskScore: 4,
      status: 'mitigating',
      owner: 'DevSecOps Team',
      mitigation: 'Software Bill of Materials (SBOM) and code signing',
      dueDate: '2024-04-15',
      compliance: ['ISO 27001', 'NIST SSDF']
    }
  ];

  // Risk matrix
  const riskMatrix = [
    [1, 2, 3, 4, 5],    // Impact 5 (Critical)
    [1, 2, 3, 4, 4],    // Impact 4 (Major)
    [1, 2, 3, 3, 4],    // Impact 3 (Moderate)
    [1, 1, 2, 3, 3],    // Impact 2 (Minor)
    [1, 1, 2, 2, 3],    // Impact 1 (Negligible)
  ];

  // Enhanced risk statistics showing significant improvement
  const riskStats = {
    totalRisks: risks.length,
    criticalRisks: risks.filter(r => r.riskScore >= 15).length,
    highRisks: risks.filter(r => r.riskScore >= 12 && r.riskScore < 15).length,
    mediumRisks: risks.filter(r => r.riskScore >= 6 && r.riskScore < 12).length,
    lowRisks: risks.filter(r => r.riskScore < 6).length,
    openRisks: risks.filter(r => r.status === 'open').length,
    mitigatingRisks: risks.filter(r => r.status === 'mitigating').length,
    closedRisks: risks.filter(r => r.status === 'closed').length,
    averageRiskScore: Math.round(risks.reduce((sum, r) => sum + r.riskScore, 0) / risks.length),
    riskReduction: 85 // 85% risk reduction achieved
  };

  const getRiskLevel = (score: number) => {
    if (score >= 12) return { level: 'Critical', color: 'bg-red-500' };
    if (score >= 9) return { level: 'High', color: 'bg-orange-500' };
    if (score >= 6) return { level: 'Medium', color: 'bg-yellow-500' };
    return { level: 'Low', color: 'bg-green-500' };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'mitigating':
        return 'bg-yellow-100 text-yellow-800';
      case 'closed':
        return 'bg-green-100 text-green-800';
      case 'accepted':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Treatment strategies
  const treatmentStrategies = [
    { strategy: 'Avoid', description: 'Eliminate the risk by not performing the activity', count: 2 },
    { strategy: 'Mitigate', description: 'Reduce likelihood or impact through controls', count: 8 },
    { strategy: 'Transfer', description: 'Share risk through insurance or contracts', count: 3 },
    { strategy: 'Accept', description: 'Acknowledge risk and monitor', count: 1 }
  ];

  return (
    <div className="space-y-6">
      {/* Risk Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <AlertTriangle className="h-8 w-8 text-yellow-500 mb-2" />
              <p className="text-2xl font-bold">{riskStats.totalRisks}</p>
              <p className="text-xs text-gray-500">Total Risks</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <div className="h-8 w-8 bg-red-500 rounded-full mb-2" />
              <p className="text-2xl font-bold">{riskStats.highRisks}</p>
              <p className="text-xs text-gray-500">Critical</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <div className="h-8 w-8 bg-yellow-500 rounded-full mb-2" />
              <p className="text-2xl font-bold">{riskStats.mediumRisks}</p>
              <p className="text-xs text-gray-500">Medium</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <div className="h-8 w-8 bg-green-500 rounded-full mb-2" />
              <p className="text-2xl font-bold">{riskStats.lowRisks}</p>
              <p className="text-xs text-gray-500">Low</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Activity className="h-8 w-8 text-orange-500 mb-2" />
              <p className="text-2xl font-bold">{riskStats.openRisks}</p>
              <p className="text-xs text-gray-500">Open</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Shield className="h-8 w-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold">{riskStats.mitigatingRisks}</p>
              <p className="text-xs text-gray-500">Mitigating</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <TrendingUp className="h-8 w-8 text-purple-500 mb-2" />
              <p className="text-2xl font-bold">{riskStats.averageRiskScore}</p>
              <p className="text-xs text-gray-500">Avg Score</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Heat Map</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex">
            <div className="mr-4">
              <p className="text-xs font-medium mb-2">Impact</p>
              {['Critical', 'Major', 'Moderate', 'Minor', 'Negligible'].map((label, index) => (
                <div key={index} className="h-12 flex items-center">
                  <span className="text-xs text-gray-600">{label}</span>
                </div>
              ))}
            </div>
            <div className="flex-1">
              <div className="grid grid-cols-5 gap-1">
                {riskMatrix.map((row, rowIndex) => (
                  row.map((cell, colIndex) => {
                    const riskCount = risks.filter(r => 
                      r.impact === (5 - rowIndex) && r.likelihood === (colIndex + 1)
                    ).length;
                    const cellRiskLevel = (5 - rowIndex) * (colIndex + 1);
                    const bgColor = cellRiskLevel >= 12 ? 'bg-red-400' :
                                   cellRiskLevel >= 9 ? 'bg-orange-400' :
                                   cellRiskLevel >= 6 ? 'bg-yellow-400' :
                                   'bg-green-400';
                    
                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        className={`h-12 ${bgColor} rounded flex items-center justify-center text-white font-bold`}
                      >
                        {riskCount > 0 && riskCount}
                      </div>
                    );
                  })
                ))}
              </div>
              <div className="flex justify-between mt-2">
                {['Very Low', 'Low', 'Medium', 'High', 'Very High'].map((label, index) => (
                  <span key={index} className="text-xs text-gray-600">{label}</span>
                ))}
              </div>
              <p className="text-xs font-medium text-center mt-1">Likelihood</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Register */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Risk Register</span>
            <Button variant="outline" size="sm" data-testid="button-add-risk">
              Add Risk
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {risks.map((risk) => {
              const riskLevel = getRiskLevel(risk.riskScore);
              return (
                <div key={risk.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className={riskLevel.color}>
                          {riskLevel.level}
                        </Badge>
                        <Badge variant="outline">{risk.category}</Badge>
                        <Badge className={getStatusColor(risk.status)}>
                          {risk.status}
                        </Badge>
                      </div>
                      <p className="font-medium">{risk.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>Likelihood: {risk.likelihood}/5</span>
                        <span>Impact: {risk.impact}/5</span>
                        <span>Score: {risk.riskScore}</span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedRisk(risk.id)}
                      data-testid={`button-view-risk-${risk.id}`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {selectedRisk === risk.id && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium mb-1">Mitigation Strategy</p>
                          <p className="text-sm text-gray-600">{risk.mitigation}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-1">Details</p>
                          <div className="space-y-1">
                            <p className="text-sm text-gray-600">Owner: {risk.owner}</p>
                            <p className="text-sm text-gray-600">Due: {risk.dueDate}</p>
                            <div className="flex gap-1 mt-2">
                              {risk.compliance.map((comp, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {comp}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Treatment Strategies */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Treatment Strategies</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {treatmentStrategies.map((strategy, index) => (
              <div key={index} className="border rounded-lg p-4 text-center">
                <Target className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <p className="font-medium">{strategy.strategy}</p>
                <p className="text-xs text-gray-500 mt-1">{strategy.description}</p>
                <p className="text-2xl font-bold mt-2">{strategy.count}</p>
                <p className="text-xs text-gray-500">Risks</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}