import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import {
  Play,
  Pause,
  Square,
  SkipForward,
  SkipBack,
  Users,
  FileText,
  Calendar,
  TrendingUp,
  Heart,
  Globe,
  Settings,
  Shield,
  Activity,
  Clock,
  Star,
  User,
  Building,
  MessageCircle,
  Phone,
  CheckCircle,
  AlertTriangle,
  Target,
  BarChart3,
  Database,
  Workflow
} from 'lucide-react';

interface DemoStep {
  id: string;
  title: string;
  description: string;
  role: string;
  category: string;
  duration: number;
  icon: React.ReactNode;
  features: string[];
  mockData?: any;
}

const demoSteps: DemoStep[] = [
  {
    id: 'auth-system',
    title: 'Multi-Role Authentication System',
    description: 'Secure role-based access with 23+ pre-configured user accounts across all roles',
    role: 'all',
    category: 'authentication',
    duration: 3000,
    icon: <Shield className="w-5 h-5" />,
    features: [
      'General Manager (Super Admin)',
      'Administrator (District-level)',
      'Implementor (Assessment specialist)',
      'Care Team Member (Field workers)',
      'HR Manager (Workforce management)',
      'Finance Team (Billing & payments)',
      'Client (Care recipients)',
      'Family Member (Care coordinators)'
    ],
    mockData: {
      totalUsers: 23,
      activeRoles: 8,
      securityLevel: 'Enterprise-grade'
    }
  },
  {
    id: 'gm-workflow',
    title: 'General Manager Workflow Dashboard',
    description: 'AI-powered automated referral matching and comprehensive operational oversight',
    role: 'general_manager',
    category: 'workflow',
    duration: 5000,
    icon: <Workflow className="w-5 h-5" />,
    features: [
      'AI-powered referral matching (30% skill + 20% distance + 20% availability + 20% performance + 10% language)',
      'Real-time productivity monitoring',
      'SLA tracking with automated escalations',
      'Cross-district performance analytics',
      'Staff allocation optimization',
      'Automated workflow triggers'
    ],
    mockData: {
      automatedReferrals: 847,
      slaCompliance: 94.2,
      avgMatchingTime: '2.3 minutes',
      productivityIncrease: '28%'
    }
  },
  {
    id: 'admin-district',
    title: 'Administrator District Management',
    description: 'Complete district-level operational control with real-time metrics',
    role: 'administrator',
    category: 'management',
    duration: 4000,
    icon: <Building className="w-5 h-5" />,
    features: [
      'District performance dashboards',
      'Staff productivity tracking (KPI targets: 4-6 assessments/day)',
      'Resource allocation management',
      'Quality assurance metrics',
      'Real-time alert management',
      'Team coordination tools'
    ],
    mockData: {
      districts: 5,
      activeStaff: 156,
      completionRate: 96.8,
      averageRating: 4.7
    }
  },
  {
    id: 'implementor-assessment',
    title: 'Implementor Assessment Workflow',
    description: 'Streamlined clinical assessment process with intelligent form systems',
    role: 'implementor',
    category: 'clinical',
    duration: 4500,
    icon: <FileText className="w-5 h-5" />,
    features: [
      'Digital clinical assessment forms',
      'Smart recommendation engine',
      'Real-time data validation',
      'Mobile-optimized interface',
      'Automated care plan generation',
      'Progress tracking dashboard'
    ],
    mockData: {
      assessmentsCompleted: 1247,
      avgCompletionTime: '45 minutes',
      accuracyRate: 98.5,
      recommendations: 'AI-generated'
    }
  },
  {
    id: 'care-team-mobile',
    title: 'Care Team Mobile Interface',
    description: 'Field-optimized mobile dashboard with GPS integration and real-time updates',
    role: 'care_team_member',
    category: 'mobile',
    duration: 3500,
    icon: <Activity className="w-5 h-5" />,
    features: [
      'GPS-enabled location tracking',
      'Real-time schedule updates',
      'Client communication tools',
      'Visit documentation',
      'Emergency contact system',
      'Offline capability'
    ],
    mockData: {
      dailyVisits: 12,
      completionRate: 98.2,
      avgTravelTime: '18 minutes',
      clientSatisfaction: 4.9
    }
  },
  {
    id: 'client-emotion',
    title: 'Client Emotion Tracking System',
    description: 'Advanced mental wellness monitoring with daily mood logging and trend analytics',
    role: 'client',
    category: 'wellness',
    duration: 4000,
    icon: <Heart className="w-5 h-5" />,
    features: [
      'Daily emotion check-ins',
      'Intensity level tracking (1-10 scale)',
      'Trigger identification',
      'Sentiment analysis',
      'Trend visualization',
      'Care team notifications for concerning patterns'
    ],
    mockData: {
      dailyEntries: 847,
      positiveVibes: 76.3,
      improvingTrend: 'Last 7 days',
      averageIntensity: 6.2
    }
  },
  {
    id: 'multilingual',
    title: 'Multi-Language Support',
    description: 'Complete internationalization with English, Hindi, and Malayalam support',
    role: 'client',
    category: 'accessibility',
    duration: 3000,
    icon: <Globe className="w-5 h-5" />,
    features: [
      'English (Default)',
      'Hindi (हिंदी) - Complete translation',
      'Malayalam (മലയാളം) - Full support',
      'Dynamic language switching',
      'Context-aware translations',
      'Cultural localization'
    ],
    mockData: {
      languages: 3,
      coverage: '100%',
      activeUsers: {
        english: 45,
        hindi: 32,
        malayalam: 23
      }
    }
  },
  {
    id: 'hr-analytics',
    title: 'HR Analytics & Workforce Management',
    description: 'Comprehensive staff performance tracking and hiring recommendations',
    role: 'hr',
    category: 'analytics',
    duration: 4000,
    icon: <BarChart3 className="w-5 h-5" />,
    features: [
      'Real-time staff utilization metrics',
      'Performance trend analysis',
      'Automated hiring recommendations',
      'Skill gap analysis',
      'Capacity planning',
      'Certification tracking'
    ],
    mockData: {
      staffUtilization: 87.3,
      hiringRecommendations: 12,
      performanceScore: 4.6,
      certificationCompliance: 94.2
    }
  },
  {
    id: 'family-coordination',
    title: 'Family Member Coordination',
    description: 'Family-centric dashboard for care coordination and communication',
    role: 'family_member',
    category: 'coordination',
    duration: 3500,
    icon: <Users className="w-5 h-5" />,
    features: [
      'Client progress monitoring',
      'Care team communication',
      'Appointment scheduling',
      'Health report access',
      'Emergency notifications',
      'Visit history tracking'
    ],
    mockData: {
      familyMembers: 89,
      notifications: 234,
      communicationRate: 96.8,
      satisfactionScore: 4.8
    }
  },
  {
    id: 'database-architecture',
    title: 'Database & Architecture',
    description: 'PostgreSQL with Drizzle ORM, comprehensive schema design for healthcare data',
    role: 'technical',
    category: 'infrastructure',
    duration: 3000,
    icon: <Database className="w-5 h-5" />,
    features: [
      'PostgreSQL (Neon serverless)',
      'Drizzle ORM type-safety',
      'Multi-tenant architecture',
      'Real-time synchronization',
      'Automated backups',
      'HIPAA-compliant data handling'
    ],
    mockData: {
      tables: 28,
      relationships: 156,
      queryPerformance: '< 100ms',
      uptime: '99.9%'
    }
  }
];

export default function AutomatedDemoTour() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [category, setCategory] = useState('all');
  
  // Use hooks with fallbacks
  const { user } = useAuth() || { user: null };
  const { t } = useI18n() || { t: (key: string) => key };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentStep < demoSteps.length) {
      interval = setInterval(() => {
        setProgress(prev => {
          const step = demoSteps[currentStep];
          const increment = 100 / (step.duration / 100);
          
          if (prev >= 100) {
            setCurrentStep(current => current + 1);
            return 0;
          }
          
          return prev + increment;
        });
      }, 100);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentStep]);

  useEffect(() => {
    if (currentStep >= demoSteps.length) {
      setIsPlaying(false);
      setProgress(0);
    }
  }, [currentStep]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentStep(0);
    setProgress(0);
  };

  const handleNext = () => {
    if (currentStep < demoSteps.length - 1) {
      setCurrentStep(currentStep + 1);
      setProgress(0);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setProgress(0);
    }
  };

  const filteredSteps = category === 'all' 
    ? demoSteps 
    : demoSteps.filter(step => step.category === category);

  const currentStepData = demoSteps[currentStep];
  const categories = Array.from(new Set(demoSteps.map(step => step.category)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                PRIMACY IN-HOME CARE - Automated Demo Tour
              </h1>
              <p className="text-gray-600">
                Comprehensive healthcare management system demonstration
              </p>
            </div>
            <Badge variant="secondary" className="text-sm">
              {user?.role || 'Demo Mode'}
            </Badge>
          </div>

          {/* Demo Controls */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Button onClick={handlePlayPause} variant="outline" size="sm" data-testid="button-play-pause">
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </Button>
                  <Button onClick={handleStop} variant="outline" size="sm" data-testid="button-stop">
                    <Square className="w-4 h-4" />
                    Stop
                  </Button>
                  <Button onClick={handlePrevious} variant="outline" size="sm" disabled={currentStep === 0} data-testid="button-previous">
                    <SkipBack className="w-4 h-4" />
                    Previous
                  </Button>
                  <Button onClick={handleNext} variant="outline" size="sm" disabled={currentStep >= demoSteps.length - 1} data-testid="button-next">
                    <SkipForward className="w-4 h-4" />
                    Next
                  </Button>
                </div>
                
                <div className="text-sm text-gray-600">
                  Step {currentStep + 1} of {demoSteps.length}
                </div>
              </div>
              
              <Progress value={progress} className="mb-2" />
              
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Progress: {Math.round(progress)}%</span>
                <span>{currentStepData ? `${Math.round((currentStepData.duration - (progress * currentStepData.duration / 100)) / 1000)}s remaining` : '0s'}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Category Filter */}
        <div className="mb-6">
          <Tabs value={category} onValueChange={setCategory}>
            <TabsList className="grid grid-cols-8 w-full">
              <TabsTrigger value="all">All Features</TabsTrigger>
              <TabsTrigger value="authentication">Auth</TabsTrigger>
              <TabsTrigger value="workflow">Workflow</TabsTrigger>
              <TabsTrigger value="clinical">Clinical</TabsTrigger>
              <TabsTrigger value="mobile">Mobile</TabsTrigger>
              <TabsTrigger value="wellness">Wellness</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="infrastructure">Tech</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Current Step Display */}
        {currentStepData && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">
                  {currentStepData.icon}
                </div>
                <div>
                  <CardTitle className="text-xl">{currentStepData.title}</CardTitle>
                  <CardDescription>{currentStepData.description}</CardDescription>
                </div>
                <Badge variant={currentStepData.role === 'all' ? 'secondary' : 'default'} className="ml-auto">
                  {currentStepData.role.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Features */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                    Key Features
                  </h4>
                  <ul className="space-y-2">
                    {currentStepData.features.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                {/* Mock Data/Metrics */}
                {currentStepData.mockData && (
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center">
                      <TrendingUp className="w-4 h-4 mr-2 text-green-600" />
                      Live Metrics
                    </h4>
                    <div className="space-y-2">
                      {Object.entries(currentStepData.mockData).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center text-sm">
                          <span className="capitalize text-gray-600">
                            {key.replace(/([A-Z])/g, ' $1').trim()}:
                          </span>
                          <span className="font-medium">
                            {typeof value === 'object' 
                              ? JSON.stringify(value)
                              : (value?.toString() || 'N/A')
                            }
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Steps Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSteps.map((step, index) => (
            <Card 
              key={step.id} 
              className={`cursor-pointer transition-all hover:shadow-md ${
                currentStep === demoSteps.indexOf(step) 
                  ? 'ring-2 ring-blue-500 bg-blue-50' 
                  : ''
              }`}
              onClick={() => {
                setCurrentStep(demoSteps.indexOf(step));
                setProgress(0);
              }}
              data-testid={`card-demo-step-${step.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">
                    {step.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{step.title}</CardTitle>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {step.role.replace('_', ' ')}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {step.category}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-3">{step.description}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{step.features.length} features</span>
                  <span>{Math.round(step.duration / 1000)}s duration</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Summary Stats */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Demo Tour Summary</CardTitle>
            <CardDescription>Complete overview of PRIMACY IN-HOME CARE system capabilities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{demoSteps.length}</div>
                <div className="text-sm text-gray-600">Total Features</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">8</div>
                <div className="text-sm text-gray-600">User Roles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">3</div>
                <div className="text-sm text-gray-600">Languages</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {Math.round(demoSteps.reduce((sum, step) => sum + step.duration, 0) / 1000 / 60)}
                </div>
                <div className="text-sm text-gray-600">Minutes Total</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}