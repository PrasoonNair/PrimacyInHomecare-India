import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Users, MapPin, Plus, Edit, Database, Server } from 'lucide-react';

export default function JavaAppTester() {
  const javaAppUrl = 'http://localhost:8080';
  
  const testCredentials = [
    {
      role: 'General Manager',
      username: 'gm_admin',
      password: 'PIC_GM_2025!',
      name: 'Priya Sharma',
      district: 'All Districts',
      color: 'bg-purple-100 text-purple-800'
    },
    {
      role: 'Administrator',
      username: 'admin_mumbai',
      password: 'PIC_Admin_Mumbai_2025!',
      name: 'Anita Desai',
      district: 'Mumbai',
      color: 'bg-blue-100 text-blue-800'
    },
    {
      role: 'Administrator',
      username: 'admin_delhi',
      password: 'PIC_Admin_Delhi_2025!',
      name: 'Vikram Singh',
      district: 'Delhi',
      color: 'bg-green-100 text-green-800'
    },
    {
      role: 'Administrator',
      username: 'admin_bangalore',
      password: 'PIC_Admin_Bangalore_2025!',
      name: 'Kavya Nair',
      district: 'Bangalore',
      color: 'bg-orange-100 text-orange-800'
    }
  ];

  const districtFeatures = [
    {
      feature: 'Add User with District',
      description: 'Create new users and assign them to specific districts',
      icon: <Plus className="w-4 h-4" />,
      steps: [
        'Click "Add User" button in dashboard',
        'Fill user details (name, email, role)',
        'Select district from dropdown (Mumbai, Delhi, Bangalore, Pune, Chennai)',
        'Submit form to create user'
      ]
    },
    {
      feature: 'Edit User District',
      description: 'Modify existing user district assignments',
      icon: <Edit className="w-4 h-4" />,
      steps: [
        'Find user in users list',
        'Click "Edit" button',
        'Change district in dropdown',
        'Save changes'
      ]
    },
    {
      feature: 'District-based Filtering',
      description: 'View users filtered by their assigned districts',
      icon: <MapPin className="w-4 h-4" />,
      steps: [
        'Navigate to Users management',
        'Use district filter options',
        'View users by specific district',
        'Verify district assignments'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900">Java Spring Boot App Tester</h1>
          <p className="text-xl text-gray-600">
            Test the district functionality and CRUD operations in the healthcare management system
          </p>
          
          {/* App Status */}
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-gray-600">Database: H2 In-Memory</span>
            </div>
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-green-600" />
              <span className="text-sm text-gray-600">Port: 8080</span>
            </div>
          </div>
        </div>

        {/* Quick Access */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="w-5 h-5" />
              Quick Access
            </CardTitle>
            <CardDescription>
              Direct links to test the Java Spring Boot application
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                onClick={() => window.open(`${javaAppUrl}/login`, '_blank')}
                className="h-12"
                variant="default"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Login Page
              </Button>
              <Button 
                onClick={() => window.open(`${javaAppUrl}/dashboard/gm`, '_blank')}
                className="h-12"
                variant="outline"
              >
                <Users className="w-4 h-4 mr-2" />
                GM Dashboard
              </Button>
              <Button 
                onClick={() => window.open(`${javaAppUrl}/h2-console`, '_blank')}
                className="h-12"
                variant="secondary"
              >
                <Database className="w-4 h-4 mr-2" />
                H2 Console
              </Button>
            </div>
            
            {/* App Status Message */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> If the Java app is not running, start it with: 
                <code className="bg-yellow-100 px-2 py-1 rounded ml-2">
                  cd reynold-demo-1 && mvn spring-boot:run
                </code>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Test Credentials */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Test Credentials
            </CardTitle>
            <CardDescription>
              Use these credentials to test district functionality
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {testCredentials.map((cred, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className={cred.color}>{cred.role}</Badge>
                    <Badge variant="outline" className="text-xs">
                      <MapPin className="w-3 h-3 mr-1" />
                      {cred.district}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">{cred.name}</p>
                    <p className="text-sm text-gray-600">
                      <strong>Username:</strong> {cred.username}
                    </p>
                    <p className="text-sm text-gray-600">
                      <strong>Password:</strong> {cred.password}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* District Features Testing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              District Features Testing Guide
            </CardTitle>
            <CardDescription>
              Step-by-step guide to test district functionality
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {districtFeatures.map((feature, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    {feature.icon}
                    <h3 className="font-semibold">{feature.feature}</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{feature.description}</p>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Testing Steps:</p>
                    <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1">
                      {feature.steps.map((step, stepIndex) => (
                        <li key={stepIndex}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Available Districts */}
        <Card>
          <CardHeader>
            <CardTitle>Available Districts</CardTitle>
            <CardDescription>
              Districts configured in the system for testing
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Chennai'].map((district) => (
                <Badge key={district} variant="outline" className="justify-center p-2">
                  <MapPin className="w-3 h-3 mr-1" />
                  {district}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* API Endpoints */}
        <Card>
          <CardHeader>
            <CardTitle>API Endpoints for Testing</CardTitle>
            <CardDescription>
              Direct API endpoints to test CRUD operations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium">User Management:</p>
                  <ul className="space-y-1 text-gray-600 mt-2">
                    <li><code>GET /api/users</code> - List all users</li>
                    <li><code>POST /api/users</code> - Create user</li>
                    <li><code>PUT /api/users/{'{id}'}</code> - Update user</li>
                    <li><code>DELETE /api/users/{'{id}'}</code> - Delete user</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium">Client Management:</p>
                  <ul className="space-y-1 text-gray-600 mt-2">
                    <li><code>GET /api/clients</code> - List all clients</li>
                    <li><code>POST /api/clients</code> - Create client</li>
                    <li><code>PUT /api/clients/{'{id}'}</code> - Update client</li>
                    <li><code>DELETE /api/clients/{'{id}'}</code> - Delete client</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}