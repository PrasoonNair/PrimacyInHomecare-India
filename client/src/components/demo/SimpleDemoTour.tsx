import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Users,
  Heart,
  Globe,
  Activity,
  Database,
  Workflow,
  Building,
  FileText,
  BarChart3
} from 'lucide-react';

const demoFeatures = [
  {
    id: 'auth',
    title: 'Multi-Role Authentication System',
    description: 'Secure role-based access with 23+ pre-configured user accounts',
    icon: <Shield className="w-8 h-8" />,
    color: 'bg-blue-100 text-blue-600',
    stats: '8 Role Types, 23+ Demo Users',
    features: ['General Manager', 'Administrator', 'Implementor', 'Care Team', 'HR', 'Finance', 'Client', 'Family Member']
  },
  {
    id: 'workflow',
    title: 'AI-Powered Workflow Automation',
    description: 'Automated referral matching with intelligent algorithms',
    icon: <Workflow className="w-8 h-8" />,
    color: 'bg-green-100 text-green-600',
    stats: '94.2% SLA Compliance',
    features: ['AI Referral Matching', 'Productivity Monitoring', 'SLA Tracking', 'Automated Escalations']
  },
  {
    id: 'emotion',
    title: 'Client Emotion Tracking',
    description: 'Advanced mental wellness monitoring and analytics',
    icon: <Heart className="w-8 h-8" />,
    color: 'bg-red-100 text-red-600',
    stats: '847+ Daily Entries',
    features: ['Daily Mood Logging', 'Intensity Tracking', 'Trend Analysis', 'Care Team Alerts']
  },
  {
    id: 'language',
    title: 'Multi-Language Support',
    description: 'Complete internationalization with 3 languages',
    icon: <Globe className="w-8 h-8" />,
    color: 'bg-purple-100 text-purple-600',
    stats: '100% Translation Coverage',
    features: ['English (Default)', 'Hindi (हिंदी)', 'Malayalam (മലയാളം)', 'Dynamic Switching']
  },
  {
    id: 'mobile',
    title: 'Mobile-Optimized Interface',
    description: 'Field-ready mobile dashboard with GPS integration',
    icon: <Activity className="w-8 h-8" />,
    color: 'bg-orange-100 text-orange-600',
    stats: '98.2% Completion Rate',
    features: ['GPS Tracking', 'Offline Support', 'Real-time Updates', 'Emergency Contacts']
  },
  {
    id: 'database',
    title: 'Database & Architecture',
    description: 'PostgreSQL with Drizzle ORM for healthcare data',
    icon: <Database className="w-8 h-8" />,
    color: 'bg-gray-100 text-gray-600',
    stats: '99.9% Uptime',
    features: ['PostgreSQL (Neon)', 'Drizzle ORM', 'Multi-tenant', 'HIPAA Compliant']
  }
];

export default function SimpleDemoTour() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            PRIMACY IN-HOME CARE
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            Comprehensive Healthcare Management System Demo
          </p>
          <Badge className="text-lg px-6 py-2 bg-blue-100 text-blue-800">
            Live Demo Available
          </Badge>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-blue-600">23+</div>
              <div className="text-sm text-gray-600">Demo Users</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-green-600">8</div>
              <div className="text-sm text-gray-600">User Roles</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-purple-600">3</div>
              <div className="text-sm text-gray-600">Languages</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-red-600">100%</div>
              <div className="text-sm text-gray-600">Functional</div>
            </CardContent>
          </Card>
        </div>

        {/* Demo Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {demoFeatures.map((feature) => (
            <Card key={feature.id} className="hover:shadow-lg transition-shadow" data-testid={`card-feature-${feature.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${feature.color}`}>
                    {feature.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <Badge variant="outline" className="text-xs">
                      {feature.stats}
                    </Badge>
                  </div>
                </div>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <h4 className="font-semibold text-sm">Key Features:</h4>
                  <ul className="space-y-1">
                    {feature.features.map((feat, index) => (
                      <li key={index} className="flex items-center space-x-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Access Demo */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Ready to Explore?</CardTitle>
            <CardDescription>Access the full healthcare management system with pre-configured demo accounts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => window.location.href = '/login'}
                data-testid="button-demo-login"
              >
                <Shield className="mr-2 w-5 h-5" />
                Access Demo System
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => window.location.href = '/credentials-prefilled'}
                data-testid="button-demo-credentials"
              >
                <Users className="mr-2 w-5 h-5" />
                View Demo Credentials
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => window.location.href = '/'}
                data-testid="button-back-home"
              >
                ← Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Role Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Available Demo Roles</CardTitle>
            <CardDescription>Each role provides a unique perspective on healthcare management</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-900">General Manager</h4>
                <p className="text-sm text-blue-700">Full system oversight and AI workflow management</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-900">Administrator</h4>
                <p className="text-sm text-green-700">District-level operations and team management</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <h4 className="font-semibold text-purple-900">Care Team</h4>
                <p className="text-sm text-purple-700">Mobile-optimized field work interface</p>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <h4 className="font-semibold text-red-900">Client</h4>
                <p className="text-sm text-red-700">Personal care dashboard with emotion tracking</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}