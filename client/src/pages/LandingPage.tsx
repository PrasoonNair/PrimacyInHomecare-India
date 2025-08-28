import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import WebsiteFooter from "@/components/website/WebsiteFooter";
import { 
  Heart, 
  Users, 
  Shield, 
  Zap, 
  Star, 
  Calendar, 
  FileText, 
  DollarSign,
  Activity,
  Target,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Play,
  Globe,
  Smartphone,
  BarChart3,
  Bell,
  Settings,
  Award,
  Brain,
  Clock,
  MapPin,
  User
} from "lucide-react";
import primacyLogo from "@/assets/primacy-logo-new.jpg";

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'care' | 'management' | 'analytics' | 'mobile';
  benefits: string[];
  route: string;
}

interface Statistic {
  value: string;
  label: string;
  improvement: string;
  icon: React.ReactNode;
}

const features: Feature[] = [
  {
    id: 'care-management',
    title: 'Complete Care Management',
    description: 'End-to-end care planning, assessment, and monitoring for comprehensive patient care',
    icon: <Heart className="w-6 h-6" />,
    category: 'care',
    benefits: [
      'Geriatric assessment with ADL/IADL matrix',
      'Personalized care plan creation',
      'Real-time progress tracking',
      'Family member portal access'
    ],
    route: '/care-plans'
  },
  {
    id: 'staff-optimization',
    title: 'Intelligent Staff Management',
    description: 'AI-powered staff allocation and performance optimization across all districts',
    icon: <Users className="w-6 h-6" />,
    category: 'management',
    benefits: [
      '95% skills matching accuracy',
      'Optimal geographic allocation',
      'Performance analytics dashboard',
      'Automated scheduling system'
    ],
    route: '/staff-management'
  },
  {
    id: 'workflow-automation',
    title: 'Smart Workflow Automation',
    description: 'Automated referral processing and intelligent task management',
    icon: <Zap className="w-6 h-6" />,
    category: 'analytics',
    benefits: [
      'Referral-to-service in <96 hours',
      'AI-powered task prioritization',
      'Automated quality monitoring',
      'SLA tracking and escalation'
    ],
    route: '/workflow-referrals'
  },
  {
    id: 'billing-system',
    title: 'Comprehensive Billing & Finance',
    description: 'Complete billing management with XERO integration and tiered pricing',
    icon: <DollarSign className="w-6 h-6" />,
    category: 'management',
    benefits: [
      'Tiered pricing optimization',
      'Automated invoice generation',
      'XERO software integration',
      'Financial reconciliation'
    ],
    route: '/billing-invoicing'
  },
  {
    id: 'mobile-interface',
    title: 'Mobile-First Design',
    description: 'Optimized mobile experience for care team members in the field',
    icon: <Smartphone className="w-6 h-6" />,
    category: 'mobile',
    benefits: [
      'GPS-enabled visit tracking',
      'Offline documentation capability',
      'Voice-to-text note taking',
      'Emergency alert system'
    ],
    route: '/mobile-features'
  },
  {
    id: 'quality-assurance',
    title: 'Quality Assurance System',
    description: 'Real-time quality monitoring and compliance management',
    icon: <Shield className="w-6 h-6" />,
    category: 'analytics',
    benefits: [
      'Service quality dashboard',
      'Client feedback NPS scoring',
      'Compliance monitoring',
      'Automated quality alerts'
    ],
    route: '/quality-assurance'
  },
  {
    id: 'analytics-insights',
    title: 'AI-Powered Analytics',
    description: 'Intelligent insights and predictive analytics for better decision making',
    icon: <Brain className="w-6 h-6" />,
    category: 'analytics',
    benefits: [
      'Resource forecasting',
      'Performance predictions',
      'Cost optimization insights',
      'Trend analysis and reporting'
    ],
    route: '/reports'
  },
  {
    id: 'emergency-management',
    title: '24/7 Emergency Response',
    description: 'Comprehensive emergency management and after-hours support system',
    icon: <Bell className="w-6 h-6" />,
    category: 'care',
    benefits: [
      'Critical alerts dashboard',
      'Emergency response tracking',
      '24/7 on-call management',
      'Escalation protocols'
    ],
    route: '/emergency-management'
  }
];

const statistics: Statistic[] = [
  {
    value: '98.5%',
    label: 'System Efficiency',
    improvement: '+25% improvement',
    icon: <Activity className="w-5 h-5" />
  },
  {
    value: '94%',
    label: 'User Adoption Rate',
    improvement: '+70% faster training',
    icon: <Users className="w-5 h-5" />
  },
  {
    value: '9.2/10',
    label: 'Client Satisfaction',
    improvement: '+18% increase',
    icon: <Star className="w-5 h-5" />
  },
  {
    value: '<96 hrs',
    label: 'Referral Processing',
    improvement: '40% faster response',
    icon: <Clock className="w-5 h-5" />
  }
];

const userRoles = [
  {
    title: 'General Manager',
    description: 'District oversight and strategic management',
    features: ['Multi-district dashboard', 'Revenue analytics', 'Staff performance', 'Quality metrics'],
    icon: <Target className="w-5 h-5" />,
    route: '/general-manager-dashboard'
  },
  {
    title: 'Administrator',
    description: 'Operational management and team coordination',
    features: ['Team management', 'Workflow optimization', 'Quality assurance', 'Compliance tracking'],
    icon: <Settings className="w-5 h-5" />,
    route: '/administrator-dashboard'
  },
  {
    title: 'Care Implementor',
    description: 'Assessment creation and care planning',
    features: ['Geriatric assessments', 'Care plan creation', 'Progress tracking', 'Client documentation'],
    icon: <FileText className="w-5 h-5" />,
    route: '/implementor-dashboard'
  },
  {
    title: 'Care Team Member',
    description: 'Direct client care and visit management',
    features: ['Mobile scheduling', 'Visit documentation', 'Client communication', 'Emergency response'],
    icon: <Heart className="w-5 h-5" />,
    route: '/care-team-member-dashboard'
  },
  {
    title: 'HR Manager',
    description: 'Staff lifecycle and performance management',
    features: ['Hiring workflow', 'Performance tracking', 'Salary management', 'Training programs'],
    icon: <Users className="w-5 h-5" />,
    route: '/hr-dashboard'
  }
];

export default function LandingPage() {
  const [, navigate] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredFeatures = selectedCategory === 'all' 
    ? features 
    : features.filter(feature => feature.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'care': return 'bg-red-100 text-red-700 border-red-200';
      case 'management': return 'bg-primacy-blue bg-opacity-10 text-primacy-blue border-primacy-blue';
      case 'analytics': return 'bg-primacy-purple bg-opacity-10 text-primacy-purple border-primacy-purple';
      case 'mobile': return 'bg-primacy-green bg-opacity-10 text-primacy-green border-primacy-green';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img 
                src={primacyLogo} 
                alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
                className="h-24 w-auto animate-float"
              />
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                onClick={() => navigate('/login')}
                data-testid="test-login"
                className="border-primacy-green text-primacy-green hover:bg-green-50"
              >
                <User className="w-4 h-4 mr-2" />
                Test Login
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate('/productivity-dashboard')}
                data-testid="view-features"
              >
                <Settings className="w-4 h-4 mr-2" />
                Features
              </Button>
              <Button 
                onClick={() => navigate('/role-selection')}
                data-testid="get-started"
                className="bg-primacy-blue hover:bg-primacy-blue/90"
              >
                <Play className="w-4 h-4 mr-2" />
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Animation */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <Badge className="mb-6 bg-primacy-blue bg-opacity-10 text-primacy-blue border-primacy-blue px-4 py-2 text-sm animate-pulse-gentle">
            <Globe className="w-4 h-4 mr-2" />
            Optimized for Kerala's Healthcare Needs
          </Badge>
          
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 animate-fade-in">
            Next-Generation
            <span className="text-primacy-blue"> Healthcare Management</span>
          </h1>
          
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto animate-fade-in-up">
            Streamline your in-home care operations with our intuitive platform. Manage care teams, 
            track visits, and ensure quality care delivery - all in one place.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up">
            <Button 
              size="lg" 
              className="px-8 py-6 text-lg bg-primacy-blue hover:bg-primacy-blue/90 transform hover:scale-105 transition-all duration-200 shadow-lg"
              onClick={() => navigate('/role-selection')}
              data-testid="get-started-main"
            >
              <Activity className="w-6 h-6 mr-2" />
              Get Started Now
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="px-8 py-6 text-lg border-2 hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
              onClick={() => navigate('/system-dashboard')}
              data-testid="view-demo"
            >
              <Play className="w-6 h-6 mr-2" />
              Watch Demo
            </Button>
          </div>
          
          {/* Quick Access Pills */}
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Badge variant="secondary" className="px-4 py-2 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => navigate('/login')}>
              🔐 Test Login
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => navigate('/careers')}>
              💼 Careers
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => navigate('/productivity-dashboard')}>
              📊 Features Overview
            </Badge>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Proven Results
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Our platform delivers measurable improvements in efficiency, user satisfaction, and care quality
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {statistics.map((stat, index) => (
              <Card key={index} className="text-center hover-lift transition-all duration-300 glass-effect">
                <CardContent className="p-8">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <div className="text-primacy-blue">
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                    {stat.label}
                  </div>
                  <div className="text-xs text-green-600 dark:text-green-400">
                    {stat.improvement}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Comprehensive Healthcare Management
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Tailored for Kerala's healthcare landscape - serving all 14 districts with multilingual support
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            <Button
              variant={selectedCategory === 'all' ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory('all')}
              data-testid="filter-all"
            >
              All Features
            </Button>
            <Button
              variant={selectedCategory === 'care' ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory('care')}
              data-testid="filter-care"
            >
              <Heart className="w-4 h-4 mr-2" />
              Care Management
            </Button>
            <Button
              variant={selectedCategory === 'management' ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory('management')}
              data-testid="filter-management"
            >
              <Users className="w-4 h-4 mr-2" />
              Staff Management
            </Button>
            <Button
              variant={selectedCategory === 'analytics' ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory('analytics')}
              data-testid="filter-analytics"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
            <Button
              variant={selectedCategory === 'mobile' ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory('mobile')}
              data-testid="filter-mobile"
            >
              <Smartphone className="w-4 h-4 mr-2" />
              Mobile
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredFeatures.map((feature) => (
              <Card key={feature.id} className="hover-lift transition-all duration-300 cursor-pointer group overflow-hidden relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100/50 to-purple-100/50 rounded-full -translate-y-16 translate-x-16"></div>
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/20 rounded-lg flex items-center justify-center">
                      <div className="text-primacy-blue">
                        {feature.icon}
                      </div>
                    </div>
                    <Badge className={getCategoryColor(feature.category)}>
                      {feature.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg group-hover:text-primacy-blue transition-colors">
                    {feature.title}
                  </CardTitle>
                  <CardDescription>
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {feature.benefits.map((benefit, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        {benefit}
                      </div>
                    ))}
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full group-hover:bg-primacy-blue group-hover:text-white transition-colors"
                    onClick={() => navigate(feature.route)}
                    data-testid={`explore-${feature.id}`}
                  >
                    Explore Feature
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* User Roles Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Role-Based Access
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Tailored interfaces and workflows for each user type to maximize productivity and efficiency
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userRoles.map((role, index) => (
              <Card key={index} className="hover-lift transition-all duration-300 cursor-pointer glass-effect">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-950/20 rounded-lg flex items-center justify-center">
                      <div className="text-primacy-blue">
                        {role.icon}
                      </div>
                    </div>
                    <CardTitle className="text-lg">{role.title}</CardTitle>
                  </div>
                  <CardDescription>{role.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {role.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0" />
                        {feature}
                      </div>
                    ))}
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => navigate(role.route)}
                    data-testid={`role-${role.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    View Dashboard
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primacy-blue">
        <div className="max-w-4xl mx-auto text-center text-white">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Transform Your Healthcare Operations?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join healthcare organizations across India using our platform to deliver better care with greater efficiency
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              className="px-8 py-3"
              onClick={() => navigate('/role-selection')}
              data-testid="start-free-trial"
            >
              <Play className="w-5 h-5 mr-2" />
              Start Free Trial
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="px-8 py-3 border-white text-white hover:bg-white hover:text-primacy-blue"
              onClick={() => navigate('/productivity-dashboard')}
              data-testid="learn-more"
            >
              <Activity className="w-5 h-5 mr-2" />
              Learn More
            </Button>
          </div>
        </div>
      </section>

      <WebsiteFooter />
    </div>
  );
}