import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, Calendar, ClipboardCheck, Heart, Activity, Truck,
  Building, BarChart3, Clock, CheckCircle, AlertTriangle,
  FileText, UserCheck, MapPin, Phone, Mail, Star, TrendingUp,
  Shield, Briefcase, Award, Target, Settings, ChevronRight
} from 'lucide-react';
import { format } from 'date-fns';

// HR Department Component
function HRDepartment() {
  const [activeTab, setActiveTab] = useState('staff');

  const staffList = [
    { id: '1', name: 'Rajesh Kumar', role: 'Senior Caregiver', status: 'active', shift: 'Morning', workload: 85 },
    { id: '2', name: 'Priya Sharma', role: 'Nurse', status: 'active', shift: 'Afternoon', workload: 70 },
    { id: '3', name: 'Amit Singh', role: 'Physiotherapist', status: 'on-leave', shift: 'Morning', workload: 0 },
    { id: '4', name: 'Neha Patel', role: 'Caregiver', status: 'active', shift: 'Night', workload: 90 },
    { id: '5', name: 'Sanjay Verma', role: 'Care Coordinator', status: 'active', shift: 'Morning', workload: 75 }
  ];

  const schedules = [
    { id: '1', staff: 'Rajesh Kumar', date: '2024-01-22', shift: 'Morning (7AM-3PM)', clients: 4 },
    { id: '2', staff: 'Priya Sharma', date: '2024-01-22', shift: 'Afternoon (2PM-10PM)', clients: 3 },
    { id: '3', staff: 'Neha Patel', date: '2024-01-22', shift: 'Night (10PM-7AM)', clients: 2 },
    { id: '4', staff: 'Rajesh Kumar', date: '2024-01-23', shift: 'Morning (7AM-3PM)', clients: 5 },
    { id: '5', staff: 'Priya Sharma', date: '2024-01-23', shift: 'Afternoon (2PM-10PM)', clients: 4 }
  ];

  const leaveRequests = [
    { id: '1', staff: 'Amit Singh', type: 'Medical', dates: 'Jan 20-25', status: 'approved', reason: 'Medical procedure' },
    { id: '2', staff: 'Neha Patel', type: 'Annual', dates: 'Feb 1-5', status: 'pending', reason: 'Family function' },
    { id: '3', staff: 'Sanjay Verma', type: 'Emergency', dates: 'Jan 30', status: 'pending', reason: 'Personal emergency' }
  ];

  return (
    <div className="space-y-6">
      {/* HR Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="hr-metric-total-staff">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Staff</p>
                <p className="text-2xl font-bold">156</p>
                <p className="text-xs text-green-600">+12 this month</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="hr-metric-attendance">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Attendance Rate</p>
                <p className="text-2xl font-bold">92%</p>
                <p className="text-xs text-green-600">Above target</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="hr-metric-leaves">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">On Leave</p>
                <p className="text-2xl font-bold">8</p>
                <p className="text-xs text-orange-600">3 pending approval</p>
              </div>
              <Calendar className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="hr-metric-utilization">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Utilization</p>
                <p className="text-2xl font-bold">78%</p>
                <p className="text-xs text-blue-600">Optimal range</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* HR Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>HR Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="staff" data-testid="hr-tab-staff">Staff List</TabsTrigger>
              <TabsTrigger value="schedules" data-testid="hr-tab-schedules">Schedules</TabsTrigger>
              <TabsTrigger value="leaves" data-testid="hr-tab-leaves">Leave Management</TabsTrigger>
            </TabsList>

            <TabsContent value="staff" className="space-y-3">
              <div className="space-y-2">
                {staffList.map(staff => (
                  <div key={staff.id} className="border rounded p-3" data-testid={`staff-item-${staff.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{staff.name}</p>
                        <p className="text-sm text-gray-500">{staff.role}</p>
                        <div className="flex gap-2 mt-1">
                          <Badge variant={staff.status === 'active' ? 'default' : 'secondary'}>
                            {staff.status}
                          </Badge>
                          <span className="text-xs text-gray-500">Shift: {staff.shift}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Workload</p>
                        <p className="text-lg font-semibold">{staff.workload}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="schedules" className="space-y-3">
              <div className="space-y-2">
                {schedules.map(schedule => (
                  <div key={schedule.id} className="border rounded p-3" data-testid={`schedule-item-${schedule.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{schedule.staff}</p>
                        <p className="text-sm text-gray-500">{schedule.date}</p>
                        <p className="text-sm">{schedule.shift}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">{schedule.clients} clients</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="leaves" className="space-y-3">
              <div className="space-y-2">
                {leaveRequests.map(leave => (
                  <div key={leave.id} className="border rounded p-3" data-testid={`leave-item-${leave.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{leave.staff}</p>
                        <p className="text-sm text-gray-500">{leave.type} Leave - {leave.dates}</p>
                        <p className="text-sm">{leave.reason}</p>
                      </div>
                      <Badge variant={leave.status === 'approved' ? 'default' : 'secondary'}>
                        {leave.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

// Operations Department Component
function OperationsDepartment() {
  const [activeTab, setActiveTab] = useState('care-plans');

  const carePlans = [
    { id: '1', client: 'Mrs. Sharma', type: 'Standard Care', services: 'ADL, Medication', frequency: 'Daily', status: 'active' },
    { id: '2', client: 'Mr. Patel', type: 'Enhanced Care', services: 'ADL, Therapy, Nursing', frequency: '2x Daily', status: 'active' },
    { id: '3', client: 'Mrs. Gupta', type: 'Basic Support', services: 'Companionship, Shopping', frequency: '3x Week', status: 'pending' },
    { id: '4', client: 'Mr. Singh', type: 'Medical Care', services: 'Nursing, Wound Care', frequency: 'Daily', status: 'active' },
    { id: '5', client: 'Mrs. Kumar', type: 'Respite Care', services: 'ADL, Supervision', frequency: 'Weekend', status: 'active' }
  ];

  const clients = [
    { id: '1', name: 'Mrs. Sharma', age: 78, risk: 'low', assessment: 'Current', nextReview: '2024-02-15' },
    { id: '2', name: 'Mr. Patel', age: 82, risk: 'medium', assessment: 'Due', nextReview: '2024-01-25' },
    { id: '3', name: 'Mrs. Gupta', age: 75, risk: 'low', assessment: 'Current', nextReview: '2024-03-01' },
    { id: '4', name: 'Mr. Singh', age: 85, risk: 'high', assessment: 'Overdue', nextReview: '2024-01-20' },
    { id: '5', name: 'Mrs. Kumar', age: 72, risk: 'low', assessment: 'Current', nextReview: '2024-02-28' }
  ];

  const serviceRequests = [
    { id: '1', client: 'New Client - Mr. Rao', service: 'Initial Assessment', date: '2024-01-23', status: 'pending' },
    { id: '2', client: 'Mrs. Sharma', service: 'Additional Hours', date: '2024-01-22', status: 'approved' },
    { id: '3', client: 'Mr. Verma', service: 'Physiotherapy', date: '2024-01-24', status: 'pending' },
    { id: '4', client: 'Mrs. Joshi', service: 'Night Care', date: '2024-01-25', status: 'under-review' }
  ];

  return (
    <div className="space-y-6">
      {/* Operations Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="ops-metric-care-plans">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Care Plans</p>
                <p className="text-2xl font-bold">324</p>
                <p className="text-xs text-green-600">98% compliance</p>
              </div>
              <Heart className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="ops-metric-clients">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Clients</p>
                <p className="text-2xl font-bold">412</p>
                <p className="text-xs text-blue-600">+15 this month</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="ops-metric-assessments">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Assessments Due</p>
                <p className="text-2xl font-bold">23</p>
                <p className="text-xs text-orange-600">This week</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="ops-metric-completion">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Service Completion</p>
                <p className="text-2xl font-bold">94%</p>
                <p className="text-xs text-green-600">Above target</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Operations Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Operations Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="care-plans" data-testid="ops-tab-care-plans">Care Plans</TabsTrigger>
              <TabsTrigger value="clients" data-testid="ops-tab-clients">Clients</TabsTrigger>
              <TabsTrigger value="requests" data-testid="ops-tab-requests">Service Requests</TabsTrigger>
            </TabsList>

            <TabsContent value="care-plans" className="space-y-3">
              <div className="space-y-2">
                {carePlans.map(plan => (
                  <div key={plan.id} className="border rounded p-3" data-testid={`care-plan-item-${plan.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{plan.client}</p>
                        <p className="text-sm text-gray-500">{plan.type}</p>
                        <p className="text-sm">Services: {plan.services}</p>
                        <p className="text-xs text-gray-500">Frequency: {plan.frequency}</p>
                      </div>
                      <Badge variant={plan.status === 'active' ? 'default' : 'secondary'}>
                        {plan.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="clients" className="space-y-3">
              <div className="space-y-2">
                {clients.map(client => (
                  <div key={client.id} className="border rounded p-3" data-testid={`client-item-${client.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{client.name}</p>
                        <p className="text-sm text-gray-500">Age: {client.age}</p>
                        <p className="text-sm">Assessment: {client.assessment}</p>
                        <p className="text-xs text-gray-500">Next Review: {client.nextReview}</p>
                      </div>
                      <div>
                        <Badge variant={
                          client.risk === 'high' ? 'destructive' : 
                          client.risk === 'medium' ? 'secondary' : 
                          'outline'
                        }>
                          {client.risk} risk
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="requests" className="space-y-3">
              <div className="space-y-2">
                {serviceRequests.map(request => (
                  <div key={request.id} className="border rounded p-3" data-testid={`request-item-${request.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{request.client}</p>
                        <p className="text-sm text-gray-500">{request.service}</p>
                        <p className="text-xs text-gray-500">Date: {request.date}</p>
                      </div>
                      <Badge variant={
                        request.status === 'approved' ? 'default' : 
                        request.status === 'pending' ? 'secondary' : 
                        'outline'
                      }>
                        {request.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

// Service Delivery Department Component
function ServiceDeliveryDepartment() {
  const [activeTab, setActiveTab] = useState('tasks');

  const tasks = [
    { id: '1', client: 'Mrs. Sharma', service: 'Morning Care', time: '7:00 AM', staff: 'Rajesh Kumar', status: 'completed' },
    { id: '2', client: 'Mr. Patel', service: 'Medication Administration', time: '9:00 AM', staff: 'Priya Sharma', status: 'in-progress' },
    { id: '3', client: 'Mrs. Gupta', service: 'Physiotherapy', time: '10:00 AM', staff: 'Amit Singh', status: 'pending' },
    { id: '4', client: 'Mr. Singh', service: 'Wound Dressing', time: '11:00 AM', staff: 'Priya Sharma', status: 'pending' },
    { id: '5', client: 'Mrs. Kumar', service: 'Afternoon Care', time: '2:00 PM', staff: 'Neha Patel', status: 'scheduled' }
  ];

  const visits = [
    { id: '1', client: 'Mrs. Sharma', date: '2024-01-22', time: '7:00 AM - 8:00 AM', staff: 'Rajesh Kumar', duration: '60 min', status: 'completed' },
    { id: '2', client: 'Mr. Patel', date: '2024-01-22', time: '9:00 AM - 10:30 AM', staff: 'Priya Sharma', duration: '90 min', status: 'in-progress' },
    { id: '3', client: 'Mrs. Gupta', date: '2024-01-22', time: '10:00 AM - 11:00 AM', staff: 'Amit Singh', duration: '60 min', status: 'scheduled' },
    { id: '4', client: 'Mr. Singh', date: '2024-01-22', time: '11:00 AM - 12:00 PM', staff: 'Priya Sharma', duration: '60 min', status: 'scheduled' },
    { id: '5', client: 'Mrs. Kumar', date: '2024-01-22', time: '2:00 PM - 4:00 PM', staff: 'Neha Patel', duration: '120 min', status: 'scheduled' }
  ];

  const serviceRecords = [
    { id: '1', client: 'Mrs. Sharma', date: '2024-01-22', service: 'Personal Care', notes: 'Routine care completed', rating: 5 },
    { id: '2', client: 'Mr. Patel', date: '2024-01-21', service: 'Medical Support', notes: 'Medication administered as prescribed', rating: 5 },
    { id: '3', client: 'Mrs. Gupta', date: '2024-01-21', service: 'Companionship', notes: 'Social activities and conversation', rating: 4 },
    { id: '4', client: 'Mr. Singh', date: '2024-01-20', service: 'Nursing Care', notes: 'Wound dressing changed', rating: 5 }
  ];

  return (
    <div className="space-y-6">
      {/* Service Delivery Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="service-metric-tasks">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Today's Tasks</p>
                <p className="text-2xl font-bold">48</p>
                <p className="text-xs text-green-600">12 completed</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="service-metric-visits">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Scheduled Visits</p>
                <p className="text-2xl font-bold">36</p>
                <p className="text-xs text-blue-600">8 in progress</p>
              </div>
              <MapPin className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="service-metric-completion">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Completion Rate</p>
                <p className="text-2xl font-bold">92%</p>
                <p className="text-xs text-green-600">On track</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="service-metric-quality">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Quality Score</p>
                <p className="text-2xl font-bold">4.8</p>
                <p className="text-xs text-green-600">★★★★★</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Delivery Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Service Delivery Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="tasks" data-testid="service-tab-tasks">Daily Tasks</TabsTrigger>
              <TabsTrigger value="visits" data-testid="service-tab-visits">Visit Tracking</TabsTrigger>
              <TabsTrigger value="documentation" data-testid="service-tab-documentation">Service Records</TabsTrigger>
            </TabsList>

            <TabsContent value="tasks" className="space-y-3">
              <div className="space-y-2">
                {tasks.map(task => (
                  <div key={task.id} className="border rounded p-3" data-testid={`task-item-${task.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{task.client}</p>
                        <p className="text-sm text-gray-500">{task.service}</p>
                        <p className="text-sm">Time: {task.time}</p>
                        <p className="text-xs text-gray-500">Staff: {task.staff}</p>
                      </div>
                      <Badge variant={
                        task.status === 'completed' ? 'default' : 
                        task.status === 'in-progress' ? 'secondary' : 
                        'outline'
                      }>
                        {task.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="visits" className="space-y-3">
              <div className="space-y-2">
                {visits.map(visit => (
                  <div key={visit.id} className="border rounded p-3" data-testid={`visit-item-${visit.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{visit.client}</p>
                        <p className="text-sm text-gray-500">{visit.date}</p>
                        <p className="text-sm">{visit.time}</p>
                        <p className="text-xs text-gray-500">Staff: {visit.staff} | Duration: {visit.duration}</p>
                      </div>
                      <Badge variant={
                        visit.status === 'completed' ? 'default' : 
                        visit.status === 'in-progress' ? 'secondary' : 
                        'outline'
                      }>
                        {visit.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="documentation" className="space-y-3">
              <div className="space-y-2">
                {serviceRecords.map(record => (
                  <div key={record.id} className="border rounded p-3" data-testid={`record-item-${record.id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{record.client}</p>
                        <p className="text-sm text-gray-500">{record.date} - {record.service}</p>
                        <p className="text-sm">{record.notes}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(record.rating)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

// Main Department Management Page
export default function DepartmentManagement() {
  const [activeDepartment, setActiveDepartment] = useState('hr');

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Department Management</h1>
        <p className="text-gray-500">Comprehensive management of HR, Operations, and Service Delivery</p>
      </div>

      {/* Department Navigation */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-4">
            <Button
              variant={activeDepartment === 'hr' ? 'default' : 'outline'}
              onClick={() => setActiveDepartment('hr')}
              data-testid="nav-hr-department"
            >
              <Building className="h-4 w-4 mr-2" />
              HR Department
            </Button>
            <Button
              variant={activeDepartment === 'operations' ? 'default' : 'outline'}
              onClick={() => setActiveDepartment('operations')}
              data-testid="nav-operations-department"
            >
              <Settings className="h-4 w-4 mr-2" />
              Operations Department
            </Button>
            <Button
              variant={activeDepartment === 'service' ? 'default' : 'outline'}
              onClick={() => setActiveDepartment('service')}
              data-testid="nav-service-department"
            >
              <Truck className="h-4 w-4 mr-2" />
              Service Delivery
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Department Content */}
      <div data-testid={`department-content-${activeDepartment}`}>
        {activeDepartment === 'hr' && <HRDepartment />}
        {activeDepartment === 'operations' && <OperationsDepartment />}
        {activeDepartment === 'service' && <ServiceDeliveryDepartment />}
      </div>

      {/* Integration Status */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>System Integration Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm">Real-time data synchronization active</span>
            </div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-500" />
              <span className="text-sm">WebSocket connection established</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-purple-500" />
              <span className="text-sm">All departments operational</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}