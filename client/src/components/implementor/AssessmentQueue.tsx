import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Clock, 
  MapPin, 
  User, 
  Calendar,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Filter,
  Search,
  ClipboardList
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useLocation } from "wouter";

interface Assessment {
  id: string;
  clientName: string;
  referralDate: string;
  scheduledDate: string;
  address: string;
  district: string;
  priority: 'urgent' | 'high' | 'medium' | 'normal';
  status: 'pending' | 'in-progress' | 'completed' | 'cancelled';
  slaDeadline: string;
  hoursRemaining: number;
  referralSource: string;
  contactNumber: string;
  notes?: string;
}

export function AssessmentQueue() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("pending");

  // Sample data - in production, this would come from API
  const assessments: Assessment[] = [
    {
      id: "ASS001",
      clientName: "Mrs. Kamala Devi",
      referralDate: "2025-08-05",
      scheduledDate: "2025-08-07",
      address: "Flat 302, Rose Apartments, Andheri West",
      district: "Mumbai",
      priority: "urgent",
      status: "pending",
      slaDeadline: "2025-08-07 18:00",
      hoursRemaining: 8,
      referralSource: "Apollo Hospital",
      contactNumber: "+91 98765 43210",
      notes: "Post-hip surgery, needs immediate assessment"
    },
    {
      id: "ASS002",
      clientName: "Mr. Ravi Shankar",
      referralDate: "2025-08-06",
      scheduledDate: "2025-08-08",
      address: "House 45, Sector 5, Vashi",
      district: "Navi Mumbai",
      priority: "high",
      status: "pending",
      slaDeadline: "2025-08-08 12:00",
      hoursRemaining: 26,
      referralSource: "Family Referral",
      contactNumber: "+91 98765 43211"
    },
    {
      id: "ASS003",
      clientName: "Mrs. Lakshmi Nair",
      referralDate: "2025-08-04",
      scheduledDate: "2025-08-07",
      address: "Villa 12, Palm Grove, Juhu",
      district: "Mumbai",
      priority: "medium",
      status: "in-progress",
      slaDeadline: "2025-08-07 14:00",
      hoursRemaining: 4,
      referralSource: "Breach Candy Hospital",
      contactNumber: "+91 98765 43212"
    },
    {
      id: "ASS004",
      clientName: "Mr. Ahmed Khan",
      referralDate: "2025-08-03",
      scheduledDate: "2025-08-06",
      address: "Apt 1501, Marina Heights, Worli",
      district: "Mumbai",
      priority: "normal",
      status: "completed",
      slaDeadline: "2025-08-06 16:00",
      hoursRemaining: 0,
      referralSource: "Insurance Company",
      contactNumber: "+91 98765 43213"
    }
  ];

  const filteredAssessments = assessments.filter(assessment => {
    const matchesSearch = assessment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assessment.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = filterPriority === "all" || assessment.priority === filterPriority;
    const matchesStatus = filterStatus === "all" || assessment.status === filterStatus;
    
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in-progress': return 'secondary';
      case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  const getSLAStatus = (hoursRemaining: number) => {
    if (hoursRemaining <= 0) return { color: 'text-green-600', label: 'Completed' };
    if (hoursRemaining <= 4) return { color: 'text-red-600', label: `${hoursRemaining}h remaining` };
    if (hoursRemaining <= 12) return { color: 'text-orange-600', label: `${hoursRemaining}h remaining` };
    return { color: 'text-gray-600', label: `${hoursRemaining}h remaining` };
  };

  const stats = {
    total: assessments.length,
    pending: assessments.filter(a => a.status === 'pending').length,
    urgent: assessments.filter(a => a.priority === 'urgent' && a.status === 'pending').length,
    todayDue: assessments.filter(a => a.scheduledDate === new Date().toISOString().split('T')[0]).length
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Queue</CardTitle>
            <ClipboardList className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-gray-600">Assessments assigned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
            <p className="text-xs text-gray-600">Awaiting completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.urgent}</div>
            <p className="text-xs text-gray-600">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Due Today</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayDue}</div>
            <p className="text-xs text-gray-600">Scheduled for today</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Assessment Queue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by client name or address..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-assessments"
                />
              </div>
            </div>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-[180px]" data-testid="select-priority-filter">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Assessment List */}
          <div className="space-y-4">
            {filteredAssessments.map((assessment) => {
              const slaStatus = getSLAStatus(assessment.hoursRemaining);
              
              return (
                <Card key={assessment.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold">{assessment.clientName}</h3>
                          <Badge variant={getPriorityColor(assessment.priority)}>
                            {assessment.priority}
                          </Badge>
                          <Badge variant={getStatusColor(assessment.status)}>
                            {assessment.status}
                          </Badge>
                          {assessment.hoursRemaining > 0 && assessment.hoursRemaining <= 12 && (
                            <span className={`text-sm font-medium ${slaStatus.color}`}>
                              <Clock className="h-3 w-3 inline mr-1" />
                              {slaStatus.label}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm text-gray-600">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            {assessment.address}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-2" />
                            Scheduled: {new Date(assessment.scheduledDate).toLocaleDateString()}
                          </div>
                          <div className="flex items-center">
                            <User className="h-4 w-4 mr-2" />
                            Source: {assessment.referralSource}
                          </div>
                        </div>

                        {assessment.notes && (
                          <p className="mt-3 text-sm text-gray-700 bg-gray-50 p-2 rounded">
                            Note: {assessment.notes}
                          </p>
                        )}

                        {assessment.status === 'pending' && assessment.hoursRemaining > 0 && (
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>SLA Progress</span>
                              <span className={slaStatus.color}>{slaStatus.label}</span>
                            </div>
                            <Progress 
                              value={Math.max(0, ((24 - assessment.hoursRemaining) / 24) * 100)} 
                              className="h-2"
                            />
                          </div>
                        )}
                      </div>

                      <div className="ml-4 flex flex-col gap-2">
                        {assessment.status === 'pending' && (
                          <Button 
                            onClick={() => setLocation(`/assessments/new?referralId=${assessment.id}`)}
                            data-testid={`button-start-assessment-${assessment.id}`}
                          >
                            Start Assessment
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        )}
                        {assessment.status === 'in-progress' && (
                          <Button 
                            variant="secondary"
                            onClick={() => setLocation(`/assessments/new?referralId=${assessment.id}`)}
                            data-testid={`button-continue-assessment-${assessment.id}`}
                          >
                            Continue
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Button>
                        )}
                        {assessment.status === 'completed' && (
                          <Button 
                            variant="outline"
                            disabled
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Completed
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => window.location.href = `tel:${assessment.contactNumber}`}
                        >
                          Call Client
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredAssessments.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">No assessments found matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default AssessmentQueue;