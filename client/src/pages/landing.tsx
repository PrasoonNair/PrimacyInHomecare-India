import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Shield, Users, UserCheck, ArrowRight } from "lucide-react";
import RoleLoginSelector from "@/components/auth/role-login-selector";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";

export default function Landing() {
  const [showRoleSelector, setShowRoleSelector] = useState(false);

  if (showRoleSelector) {
    return <RoleLoginSelector />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      {/* Header */}
      <header className="bg-white shadow-material-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img 
                src={primacyLogo} 
                alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
                className="h-16 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Primacy In-Home Care
                </h1>
                <p className="text-xs text-gray-600">Healthcare Management System</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/careers'}
                className="border-orange-500 text-orange-600 hover:bg-orange-50"
                data-testid="button-join-team"
              >
                <Users className="w-4 h-4 mr-2" />
                Join Our Team
              </Button>
              <Button 
                onClick={() => setShowRoleSelector(true)}
                className="bg-primary-500 hover:bg-primary-600 text-white"
                data-testid="button-choose-role"
              >
                <UserCheck className="w-4 h-4 mr-2" />
                Choose Role
              </Button>
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/api/login'}
                className="border-primary-500 text-primary-600 hover:bg-primary-50"
                data-testid="button-quick-login"
              >
                Quick Login
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-6 leading-tight">
            Comprehensive Healthcare Management
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
            Streamline in-home care delivery across India with our integrated platform 
            for referrals, care coordination, and compliance management.
          </p>
          
          {/* Key Benefits */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <Badge variant="outline" className="px-4 py-2 text-sm bg-blue-50 border-blue-200 text-blue-700">
              <Shield className="w-4 h-4 mr-2" />
              HIPAA Compliant
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-sm bg-green-50 border-green-200 text-green-700">
              <Users className="w-4 h-4 mr-2" />
              Multi-Role Access
            </Badge>
            <Badge variant="outline" className="px-4 py-2 text-sm bg-purple-50 border-purple-200 text-purple-700">
              <Heart className="w-4 h-4 mr-2" />
              24/7 Support
            </Badge>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <Button 
              size="lg" 
              className="bg-primary-500 text-white hover:bg-primary-600 px-8 py-3 text-lg"
              onClick={() => window.location.href = '/login'}
              data-testid="button-main-login"
            >
              <UserCheck className="mr-2 w-5 h-5" />
              Multi-Authentication Login
            </Button>
            <Button 
              size="lg" 
              className="bg-orange-500 text-white hover:bg-orange-600 px-8 py-3 text-lg"
              onClick={() => window.location.href = '/careers'}
              data-testid="button-main-careers"
            >
              <Users className="mr-2 w-5 h-5" />
              Join Our Care Team
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-primary-500 text-primary-600 hover:bg-primary-50 px-8 py-3 text-lg"
              onClick={() => window.location.href = '/credentials-filled'}
              data-testid="button-credentials-filled"
            >
              Pre-Filled Credentials
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-green-500 text-green-600 hover:bg-green-50 px-8 py-3 text-lg"
              onClick={() => window.location.href = '/demo-tour'}
              data-testid="button-demo-tour"
            >
              <ArrowRight className="mr-2 w-5 h-5" />
              Automated Demo Tour
            </Button>
          </div>
          
          <p className="text-sm text-gray-500">
            Different access levels for Super Admin, Administrator, Implementor, Client, and Family Members
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <Card className="shadow-material-2 hover:shadow-material-3 transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Role-Based Access
              </h3>
              <p className="text-gray-600">
                Tailored workflows for administrators, implementors, care teams, 
                clients, and family members with appropriate permissions.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-material-2 hover:shadow-material-3 transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-secondary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Compliance & Security
              </h3>
              <p className="text-gray-600">
                GST-compliant billing, certification tracking, and comprehensive 
                audit trails ensure regulatory compliance.
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-material-2 hover:shadow-material-3 transition-shadow">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-accent-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-accent-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Quality Care
              </h3>
              <p className="text-gray-600">
                Real-time monitoring, GPS tracking, and automated alerts 
                ensure high-quality care delivery and client satisfaction.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Key Features */}
        <div className="bg-white rounded-lg shadow-material-2 p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Platform Features
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span className="text-gray-700">Referral management with Kanban workflow</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span className="text-gray-700">GPS-based attendance tracking</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span className="text-gray-700">Real-time alerts and escalations</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span className="text-gray-700">Multi-language support</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                <span className="text-gray-700">Mobile-optimized interface</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-secondary-500 rounded-full"></div>
                <span className="text-gray-700">Automated invoice generation</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-secondary-500 rounded-full"></div>
                <span className="text-gray-700">Digital consent management</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-secondary-500 rounded-full"></div>
                <span className="text-gray-700">KPI tracking and reporting</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-secondary-500 rounded-full"></div>
                <span className="text-gray-700">HR workflow automation</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-secondary-500 rounded-full"></div>
                <span className="text-gray-700">Secure family member access</span>
              </div>
            </div>
          </div>
        </div>

        {/* Career Opportunities Section */}
        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg shadow-material-2 p-8 mt-12">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Join India's Leading In-Home Care Network
            </h3>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Be part of a mission-driven team providing compassionate care to elderly citizens across India. 
              Competitive salaries, comprehensive benefits, and meaningful work await.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-orange-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Care Workers</h4>
              <p className="text-sm text-gray-600">₹25,000 - ₹45,000</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <UserCheck className="w-6 h-6 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Care Coordinators</h4>
              <p className="text-sm text-gray-600">₹40,000 - ₹65,000</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Nurse Practitioners</h4>
              <p className="text-sm text-gray-600">₹50,000 - ₹80,000</p>
            </div>
            
            <div className="text-center p-4">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Heart className="w-6 h-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-1">Administrative</h4>
              <p className="text-sm text-gray-600">₹30,000 - ₹60,000</p>
            </div>
          </div>
          
          <div className="text-center">
            <Button 
              size="lg" 
              className="bg-orange-500 text-white hover:bg-orange-600 px-8 py-3 text-lg"
              onClick={() => window.location.href = '/careers'}
              data-testid="button-view-positions"
            >
              View Open Positions & Apply
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12">
          <p className="text-lg text-gray-600 mb-6">
            Ready to transform your healthcare management?
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-xs text-gray-500">
              © 2025 Primacy In-Home Care. In Partnership with Primacy Group Australia. All rights reserved.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Powered by MyCareTeam.online - Comprehensive Healthcare Management System
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
