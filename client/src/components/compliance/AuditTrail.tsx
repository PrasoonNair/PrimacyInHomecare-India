import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, Search, Filter, Download, Eye, 
  User, Clock, Activity, Shield, Database
} from 'lucide-react';

interface AuditEvent {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  location: string;
  status: 'success' | 'failure' | 'warning';
  details: string;
  dataClassification: 'public' | 'internal' | 'confidential' | 'restricted';
}

export function AuditTrail() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState('7days');

  // Sample audit events
  const auditEvents: AuditEvent[] = [
    {
      id: 'AUD001',
      timestamp: '2024-03-15 10:23:45',
      user: 'Dr. Sharma',
      role: 'Doctor',
      action: 'VIEW',
      resource: 'Patient Record',
      resourceId: 'PAT-12345',
      ipAddress: '192.168.1.105',
      location: 'Mumbai Branch',
      status: 'success',
      details: 'Accessed patient medical history',
      dataClassification: 'restricted'
    },
    {
      id: 'AUD002',
      timestamp: '2024-03-15 10:15:30',
      user: 'Admin User',
      role: 'System Admin',
      action: 'MODIFY',
      resource: 'User Account',
      resourceId: 'USR-67890',
      ipAddress: '192.168.1.50',
      location: 'Head Office',
      status: 'success',
      details: 'Updated user permissions',
      dataClassification: 'confidential'
    },
    {
      id: 'AUD003',
      timestamp: '2024-03-15 09:45:12',
      user: 'Nurse Patel',
      role: 'Caregiver',
      action: 'CREATE',
      resource: 'Care Note',
      resourceId: 'CN-34567',
      ipAddress: '192.168.2.15',
      location: 'Andheri Branch',
      status: 'success',
      details: 'Added daily care notes',
      dataClassification: 'confidential'
    },
    {
      id: 'AUD004',
      timestamp: '2024-03-15 09:30:00',
      user: 'Finance Manager',
      role: 'Finance',
      action: 'EXPORT',
      resource: 'Financial Report',
      resourceId: 'REP-11111',
      ipAddress: '192.168.1.75',
      location: 'Head Office',
      status: 'success',
      details: 'Exported monthly billing report',
      dataClassification: 'internal'
    },
    {
      id: 'AUD005',
      timestamp: '2024-03-15 09:15:45',
      user: 'Unknown User',
      role: 'Guest',
      action: 'LOGIN_ATTEMPT',
      resource: 'System',
      resourceId: 'SYS-001',
      ipAddress: '203.192.1.1',
      location: 'External',
      status: 'failure',
      details: 'Failed login attempt - invalid credentials',
      dataClassification: 'public'
    },
    {
      id: 'AUD006',
      timestamp: '2024-03-15 08:45:30',
      user: 'Dr. Kumar',
      role: 'Doctor',
      action: 'DELETE',
      resource: 'Appointment',
      resourceId: 'APT-99999',
      ipAddress: '192.168.1.110',
      location: 'Versova Branch',
      status: 'warning',
      details: 'Cancelled appointment - patient request',
      dataClassification: 'internal'
    }
  ];

  // Audit statistics
  const auditStats = {
    totalEvents: 15234,
    todayEvents: 342,
    successRate: 94.5,
    failedAttempts: 23,
    dataAccess: {
      restricted: 145,
      confidential: 567,
      internal: 892,
      public: 234
    },
    topActions: [
      { action: 'VIEW', count: 4521 },
      { action: 'MODIFY', count: 2134 },
      { action: 'CREATE', count: 1876 },
      { action: 'DELETE', count: 234 },
      { action: 'EXPORT', count: 156 }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'failure':
        return 'bg-red-100 text-red-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getClassificationColor = (classification: string) => {
    switch (classification) {
      case 'restricted':
        return 'bg-red-500';
      case 'confidential':
        return 'bg-orange-500';
      case 'internal':
        return 'bg-yellow-500';
      case 'public':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Audit Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Events</p>
                <p className="text-2xl font-bold">{auditStats.totalEvents.toLocaleString()}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Today's Events</p>
                <p className="text-2xl font-bold">{auditStats.todayEvents}</p>
              </div>
              <Clock className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Success Rate</p>
                <p className="text-2xl font-bold">{auditStats.successRate}%</p>
              </div>
              <Shield className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Failed Attempts</p>
                <p className="text-2xl font-bold">{auditStats.failedAttempts}</p>
              </div>
              <Database className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Classification Access */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data Access by Classification (Last 24 Hours)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 border rounded-lg">
              <Badge className="bg-red-500 mb-2">Restricted</Badge>
              <p className="text-2xl font-bold">{auditStats.dataAccess.restricted}</p>
              <p className="text-xs text-gray-500">PHI/Medical Records</p>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <Badge className="bg-orange-500 mb-2">Confidential</Badge>
              <p className="text-2xl font-bold">{auditStats.dataAccess.confidential}</p>
              <p className="text-xs text-gray-500">Personal Data</p>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <Badge className="bg-yellow-500 mb-2">Internal</Badge>
              <p className="text-2xl font-bold">{auditStats.dataAccess.internal}</p>
              <p className="text-xs text-gray-500">Business Data</p>
            </div>
            <div className="text-center p-3 border rounded-lg">
              <Badge className="bg-green-500 mb-2">Public</Badge>
              <p className="text-2xl font-bold">{auditStats.dataAccess.public}</p>
              <p className="text-xs text-gray-500">General Info</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Trail Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Audit Trail
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid="button-export-audit">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
              <Button variant="outline" size="sm" data-testid="button-archive">
                Archive Old Logs
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger data-testid="select-filter-type">
                <SelectValue placeholder="Filter by action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="view">View</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="modify">Modify</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="export">Export</SelectItem>
                <SelectItem value="login">Login</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger data-testid="select-date-range">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="yesterday">Yesterday</SelectItem>
                <SelectItem value="7days">Last 7 Days</SelectItem>
                <SelectItem value="30days">Last 30 Days</SelectItem>
                <SelectItem value="90days">Last 90 Days</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" data-testid="button-apply-filters">
              <Filter className="h-4 w-4 mr-1" />
              Apply Filters
            </Button>
          </div>

          {/* Audit Events Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="pb-3 font-medium text-sm">Timestamp</th>
                  <th className="pb-3 font-medium text-sm">User</th>
                  <th className="pb-3 font-medium text-sm">Action</th>
                  <th className="pb-3 font-medium text-sm">Resource</th>
                  <th className="pb-3 font-medium text-sm">Classification</th>
                  <th className="pb-3 font-medium text-sm">Status</th>
                  <th className="pb-3 font-medium text-sm">Location</th>
                  <th className="pb-3 font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {auditEvents.map((event) => (
                  <tr key={event.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 text-sm">
                      <div>
                        <p className="font-mono text-xs">{event.timestamp}</p>
                        <p className="text-xs text-gray-500">{event.id}</p>
                      </div>
                    </td>
                    <td className="py-3 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <div>
                          <p>{event.user}</p>
                          <p className="text-xs text-gray-500">{event.role}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-sm">
                      <Badge variant="outline">{event.action}</Badge>
                    </td>
                    <td className="py-3 text-sm">
                      <div>
                        <p>{event.resource}</p>
                        <p className="text-xs text-gray-500">{event.resourceId}</p>
                      </div>
                    </td>
                    <td className="py-3 text-sm">
                      <Badge className={getClassificationColor(event.dataClassification)}>
                        {event.dataClassification}
                      </Badge>
                    </td>
                    <td className="py-3 text-sm">
                      <Badge className={getStatusColor(event.status)}>
                        {event.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-sm">
                      <div>
                        <p className="text-xs">{event.location}</p>
                        <p className="text-xs text-gray-500">{event.ipAddress}</p>
                      </div>
                    </td>
                    <td className="py-3 text-sm">
                      <Button variant="ghost" size="sm" data-testid={`button-view-${event.id}`}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Retention Notice */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-900">Audit Log Retention Policy</p>
                <p className="text-xs text-blue-700 mt-1">
                  As per ISO 27001 and healthcare compliance requirements, all audit logs are retained for 7 years.
                  Logs older than 90 days are automatically archived to secure storage.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}