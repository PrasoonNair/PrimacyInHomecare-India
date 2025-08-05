import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Users, Plus, Search, Filter, UserPlus, Settings } from "lucide-react";

export default function StaffManagement() {
  const [, setLocation] = useLocation();

  const staffMembers = [
    { id: 1, name: "Dr. Anita Sharma", role: "Administrator", district: "Mumbai Central", status: "Active", team: "Admin Team" },
    { id: 2, name: "Nurse Priya Patel", role: "Care Team Member", district: "Mumbai West", status: "Active", team: "Care Team A" },
    { id: 3, name: "Ravi Kumar", role: "Implementor", district: "Delhi North", status: "Active", team: "Implementation" },
    { id: 4, name: "Meera Joshi", role: "HR Manager", district: "Bangalore", status: "On Leave", team: "HR Department" },
    { id: 5, name: "Suresh Singh", role: "Care Team Member", district: "Chennai", status: "Active", team: "Care Team B" }
  ];

  const districts = [
    { name: "Mumbai Central", staff: 12, active: 10 },
    { name: "Mumbai West", staff: 8, active: 8 },
    { name: "Delhi North", staff: 15, active: 13 },
    { name: "Bangalore", staff: 10, active: 9 },
    { name: "Chennai", staff: 6, active: 6 }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/?role=general_manager&quick=true")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Staff Management</h1>
              <p className="text-gray-600">Manage team members across all districts</p>
            </div>
          </div>
          <Button data-testid="button-add-staff">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Staff Member
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Staff</p>
                  <p className="text-2xl font-bold text-gray-900">51</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <UserPlus className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active</p>
                  <p className="text-2xl font-bold text-gray-900">46</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Settings className="h-8 w-8 text-orange-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">On Leave</p>
                  <p className="text-2xl font-bold text-gray-900">3</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Plus className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">New This Month</p>
                  <p className="text-2xl font-bold text-gray-900">7</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Staff List */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Staff Directory</CardTitle>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Search className="h-4 w-4 absolute left-3 top-3 text-gray-400" />
                      <Input placeholder="Search staff..." className="pl-10" data-testid="input-search-staff" />
                    </div>
                    <Button variant="outline" size="sm" data-testid="button-filter">
                      <Filter className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {staffMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-blue-600 font-semibold">
                            {member.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold">{member.name}</h3>
                          <p className="text-sm text-gray-600">{member.role} • {member.district}</p>
                          <p className="text-xs text-gray-500">{member.team}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={member.status === 'Active' ? 'default' : 'secondary'}>
                          {member.status}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-edit-${member.id}`}>
                          Edit
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* District Overview */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>District Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {districts.map((district, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold">{district.name}</h3>
                        <Badge variant="outline">{district.active}/{district.staff}</Badge>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(district.active / district.staff) * 100}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {district.active} active staff members
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start" data-testid="button-bulk-hire">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Bulk Hiring Process
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="button-performance-review">
                  <Settings className="h-4 w-4 mr-2" />
                  Performance Reviews
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="button-training-schedule">
                  <Users className="h-4 w-4 mr-2" />
                  Training Schedule
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}