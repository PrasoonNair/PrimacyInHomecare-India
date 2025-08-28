import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import { Briefcase, Users, Calendar, FileText, UserCheck, ClipboardCheck, PlusCircle, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
// Import HR components when created
// import { JobPostingForm } from "@/components/hr/JobPostingForm";
// import { ApplicationReview } from "@/components/hr/ApplicationReview";
// import { InterviewScheduler } from "@/components/hr/InterviewScheduler";
// import { ContractManagement } from "@/components/hr/ContractManagement";
// import { StaffProfileManager } from "@/components/hr/StaffProfileManager";
// import { OnboardingTaskManager } from "@/components/hr/OnboardingTaskManager";

interface DashboardStats {
  activeJobPostings: number;
  totalApplications: number;
  newApplications: number;
  scheduledInterviews: number;
  pendingContracts: number;
  activeStaff: number;
  onProbation: number;
}

interface HiringPipeline {
  submitted: number;
  reviewing: number;
  shortlisted: number;
  interviewScheduled: number;
  interviewed: number;
  selected: number;
  hired: number;
  rejected: number;
  total: number;
}

export default function HRHiringWorkflow() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const { toast } = useToast();

  // Fetch dashboard data
  const { data: dashboardStats, isLoading: loadingStats } = useQuery({
    queryKey: ["/api/hr-hiring/dashboard"],
    retry: false,
  });

  // Fetch hiring pipeline data
  const { data: hiringPipeline, isLoading: loadingPipeline } = useQuery({
    queryKey: ["/api/hr-hiring/hiring-pipeline"],
    retry: false,
  });

  const stats: DashboardStats = (dashboardStats as DashboardStats) || {
    activeJobPostings: 0,
    totalApplications: 0,
    newApplications: 0,
    scheduledInterviews: 0,
    pendingContracts: 0,
    activeStaff: 0,
    onProbation: 0,
  };

  const pipeline: HiringPipeline = (hiringPipeline as HiringPipeline) || {
    submitted: 0,
    reviewing: 0,
    shortlisted: 0,
    interviewScheduled: 0,
    interviewed: 0,
    selected: 0,
    hired: 0,
    rejected: 0,
    total: 0,
  };

  const renderDashboardTab = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-active-job-postings">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Job Postings</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-job-postings">{stats.activeJobPostings}</div>
            <p className="text-xs text-muted-foreground">
              Open positions
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-applications">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-applications">{stats.totalApplications}</div>
            <p className="text-xs text-muted-foreground">
              +{stats.newApplications} new this week
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-scheduled-interviews">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled Interviews</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-scheduled-interviews">{stats.scheduledInterviews}</div>
            <p className="text-xs text-muted-foreground">
              Upcoming interviews
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-active-staff">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Staff</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-staff">{stats.activeStaff}</div>
            <p className="text-xs text-muted-foreground">
              {stats.onProbation} on probation
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Hiring Pipeline */}
      <Card data-testid="card-hiring-pipeline">
        <CardHeader>
          <CardTitle>Hiring Pipeline</CardTitle>
          <CardDescription>Current status of all job applications</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <div className="text-center">
              <div className="text-lg font-semibold text-blue-600" data-testid="text-submitted">{pipeline.submitted}</div>
              <div className="text-xs text-muted-foreground">Submitted</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-yellow-600" data-testid="text-reviewing">{pipeline.reviewing}</div>
              <div className="text-xs text-muted-foreground">Reviewing</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-purple-600" data-testid="text-shortlisted">{pipeline.shortlisted}</div>
              <div className="text-xs text-muted-foreground">Shortlisted</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-orange-600" data-testid="text-interview-scheduled">{pipeline.interviewScheduled}</div>
              <div className="text-xs text-muted-foreground">Interview</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-teal-600" data-testid="text-interviewed">{pipeline.interviewed}</div>
              <div className="text-xs text-muted-foreground">Interviewed</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-green-600" data-testid="text-selected">{pipeline.selected}</div>
              <div className="text-xs text-muted-foreground">Selected</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-emerald-600" data-testid="text-hired">{pipeline.hired}</div>
              <div className="text-xs text-muted-foreground">Hired</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-600" data-testid="text-rejected">{pipeline.rejected}</div>
              <div className="text-xs text-muted-foreground">Rejected</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card data-testid="card-quick-actions">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common HR tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => setActiveTab("job-postings")}
              data-testid="button-create-job-posting"
            >
              <PlusCircle className="h-4 w-4" />
              <span className="text-xs">Create Job Posting</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => setActiveTab("applications")}
              data-testid="button-review-applications"
            >
              <Search className="h-4 w-4" />
              <span className="text-xs">Review Applications</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => setActiveTab("interviews")}
              data-testid="button-schedule-interview"
            >
              <Calendar className="h-4 w-4" />
              <span className="text-xs">Schedule Interview</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => setActiveTab("contracts")}
              data-testid="button-manage-contracts"
            >
              <FileText className="h-4 w-4" />
              <span className="text-xs">Manage Contracts</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => setActiveTab("staff-profiles")}
              data-testid="button-staff-profiles"
            >
              <Users className="h-4 w-4" />
              <span className="text-xs">Staff Profiles</span>
            </Button>
            <Button 
              variant="outline" 
              className="h-20 flex-col gap-2"
              onClick={() => setActiveTab("onboarding")}
              data-testid="button-onboarding"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span className="text-xs">Onboarding</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white" data-testid="text-page-title">
            HR Hiring Workflow
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Complete staff recruitment and onboarding management
          </p>
        </div>
        <Badge variant="secondary" className="text-sm" data-testid="badge-mobile-optimized">
          📱 Mobile Optimized
        </Badge>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-7" data-testid="tabs-main-navigation">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="job-postings" data-testid="tab-job-postings">Job Postings</TabsTrigger>
          <TabsTrigger value="applications" data-testid="tab-applications">Applications</TabsTrigger>
          <TabsTrigger value="interviews" data-testid="tab-interviews">Interviews</TabsTrigger>
          <TabsTrigger value="contracts" data-testid="tab-contracts">Contracts</TabsTrigger>
          <TabsTrigger value="staff-profiles" data-testid="tab-staff-profiles">Staff</TabsTrigger>
          <TabsTrigger value="onboarding" data-testid="tab-onboarding">Onboarding</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4" data-testid="content-dashboard">
          {renderDashboardTab()}
        </TabsContent>

        <TabsContent value="job-postings" className="space-y-4" data-testid="content-job-postings">
          <Card>
            <CardHeader>
              <CardTitle>Job Posting Management</CardTitle>
              <CardDescription>Create and manage job postings for recruitment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Complete job posting creation and management system is being implemented. 
                  This will include:
                </p>
                <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
                  <li>Create new job postings with detailed requirements</li>
                  <li>Manage active, inactive, and draft postings</li>
                  <li>Set salary ranges and application deadlines</li>
                  <li>Track application metrics per posting</li>
                  <li>Mobile-optimized interface for HR teams</li>
                </ul>
                <Button className="mt-4" disabled>
                  Create Job Posting (Coming Soon)
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="applications" className="space-y-4" data-testid="content-applications">
          <div className="text-center p-8 text-muted-foreground">
            Application Review - Component being implemented
          </div>
        </TabsContent>

        <TabsContent value="interviews" className="space-y-4" data-testid="content-interviews">
          <div className="text-center p-8 text-muted-foreground">
            Interview Scheduler - Component being implemented
          </div>
        </TabsContent>

        <TabsContent value="contracts" className="space-y-4" data-testid="content-contracts">
          <div className="text-center p-8 text-muted-foreground">
            Contract Management - Component being implemented
          </div>
        </TabsContent>

        <TabsContent value="staff-profiles" className="space-y-4" data-testid="content-staff-profiles">
          <div className="text-center p-8 text-muted-foreground">
            Staff Profile Manager - Component being implemented
          </div>
        </TabsContent>

        <TabsContent value="onboarding" className="space-y-4" data-testid="content-onboarding">
          <div className="text-center p-8 text-muted-foreground">
            Onboarding Task Manager - Component being implemented
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}