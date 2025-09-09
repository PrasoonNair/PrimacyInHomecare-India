import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, FileText, Calendar, CheckCircle, Clock, AlertTriangle, UserPlus, Briefcase } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";

interface RecruitmentMetrics {
  activeRequisitions: number;
  publishedJobs: number;
  totalApplications: number;
  shortlistedCandidates: number;
  scheduledInterviews: number;
  pendingOffers: number;
  newHires: number;
}

interface RecruitmentActivity {
  type: string;
  message: string;
  timestamp: string;
}

interface RecruitmentDashboardData {
  metrics: RecruitmentMetrics;
  recentActivity: RecruitmentActivity[];
  upcomingInterviews: Array<{
    id: string;
    candidateName: string;
    jobTitle: string;
    scheduledAt: string;
    type: string;
  }>;
  expiringOffers: Array<{
    id: string;
    candidateName: string;
    jobTitle: string;
    expiryDate: string;
  }>;
}

function RecruitmentMetrics({ metrics }: { metrics: RecruitmentMetrics }) {
  const metricCards = [
    {
      title: "Active Requisitions",
      value: metrics.activeRequisitions,
      icon: FileText,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-900/20"
    },
    {
      title: "Published Jobs",
      value: metrics.publishedJobs,
      icon: Briefcase,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-50 dark:bg-green-900/20"
    },
    {
      title: "Total Applications",
      value: metrics.totalApplications,
      icon: Users,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-900/20"
    },
    {
      title: "Shortlisted",
      value: metrics.shortlistedCandidates,
      icon: UserPlus,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-50 dark:bg-orange-900/20"
    },
    {
      title: "Scheduled Interviews",
      value: metrics.scheduledInterviews,
      icon: Calendar,
      color: "text-cyan-600 dark:text-cyan-400",
      bgColor: "bg-cyan-50 dark:bg-cyan-900/20"
    },
    {
      title: "Pending Offers",
      value: metrics.pendingOffers,
      icon: Clock,
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50 dark:bg-amber-900/20"
    },
    {
      title: "New Hires",
      value: metrics.newHires,
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-50 dark:bg-emerald-900/20"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {metricCards.map((metric, index) => {
        const Icon = metric.icon;
        return (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="flex items-center p-6">
              <div className={`rounded-lg p-3 ${metric.bgColor} mr-4`}>
                <Icon className={`h-6 w-6 ${metric.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{metric.value}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{metric.title}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>
          Common recruiting tasks and workflows
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link to="/recruitment/requisitions">
            <Button className="w-full justify-start h-12" variant="outline" data-testid="button-new-requisition">
              <FileText className="mr-2 h-4 w-4" />
              Create Job Requisition
            </Button>
          </Link>
          <Link to="/recruitment/applications">
            <Button className="w-full justify-start h-12" variant="outline" data-testid="button-review-applications">
              <Users className="mr-2 h-4 w-4" />
              Review Applications
            </Button>
          </Link>
          <Link to="/recruitment/interviews">
            <Button className="w-full justify-start h-12" variant="outline" data-testid="button-schedule-interview">
              <Calendar className="mr-2 h-4 w-4" />
              Schedule Interview
            </Button>
          </Link>
          <Link to="/recruitment/offers">
            <Button className="w-full justify-start h-12" variant="outline" data-testid="button-manage-offers">
              <CheckCircle className="mr-2 h-4 w-4" />
              Manage Offers
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivity({ activities }: { activities: RecruitmentActivity[] }) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'application':
        return <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'interview':
        return <Calendar className="h-4 w-4 text-green-600 dark:text-green-400" />;
      case 'offer':
        return <CheckCircle className="h-4 w-4 text-purple-600 dark:text-purple-400" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600 dark:text-gray-400" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>
          Latest updates in your recruitment pipeline
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 rounded-lg border border-gray-100 dark:border-gray-800">
              <div className="flex-shrink-0">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-gray-100">{activity.message}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formatTimestamp(activity.timestamp)}
                </p>
              </div>
            </div>
          ))}
          {activities.length === 0 && (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No recent activity
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function UpcomingInterviews({ interviews }: { interviews: any[] }) {
  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleDateString('en-AU', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Interviews</CardTitle>
        <CardDescription>
          Scheduled interviews requiring your attention
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {interviews.map((interview) => (
            <div key={interview.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{interview.candidateName}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{interview.jobTitle}</p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {formatDateTime(interview.scheduledAt)}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant={interview.type === 'video' ? 'default' : 'secondary'}>
                  {interview.type}
                </Badge>
                <Link to={`/recruitment/interviews/${interview.id}`}>
                  <Button size="sm" variant="outline" data-testid={`button-view-interview-${interview.id}`}>
                    View
                  </Button>
                </Link>
              </div>
            </div>
          ))}
          {interviews.length === 0 && (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No upcoming interviews
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ExpiringOffers({ offers }: { offers: any[] }) {
  const formatExpiryDate = (dateTime: string) => {
    return new Date(dateTime).toLocaleDateString('en-AU', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExpiringSoon = (dateTime: string) => {
    const expiryDate = new Date(dateTime);
    const now = new Date();
    const hoursUntilExpiry = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60);
    return hoursUntilExpiry <= 48; // 48 hours
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <AlertTriangle className="mr-2 h-5 w-5 text-orange-500" />
          Expiring Offers
        </CardTitle>
        <CardDescription>
          Offers requiring immediate attention
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {offers.map((offer) => (
            <div key={offer.id} className="flex items-center justify-between p-3 rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20">
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{offer.candidateName}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{offer.jobTitle}</p>
                <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                  Expires: {formatExpiryDate(offer.expiryDate)}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                {isExpiringSoon(offer.expiryDate) && (
                  <Badge variant="destructive">Urgent</Badge>
                )}
                <Link to={`/recruitment/offers/${offer.id}`}>
                  <Button size="sm" variant="outline" data-testid={`button-view-offer-${offer.id}`}>
                    View
                  </Button>
                </Link>
              </div>
            </div>
          ))}
          {offers.length === 0 && (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No expiring offers
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function RecruitmentDashboard() {
  const { data: dashboardData, isLoading } = useQuery<RecruitmentDashboardData>({
    queryKey: ['/api/recruitment/dashboard'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
            Unable to load recruitment dashboard
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            There was an error loading the dashboard data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-700 pb-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Recruitment Dashboard
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Manage your end-to-end hiring process from requisition to onboarding
        </p>
      </div>

      {/* Metrics */}
      <RecruitmentMetrics metrics={dashboardData.metrics} />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Quick Actions */}
        <div className="lg:col-span-1">
          <QuickActions />
        </div>

        {/* Right Column - Activity & Alerts */}
        <div className="lg:col-span-2 space-y-6">
          <RecentActivity activities={dashboardData.recentActivity} />
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <UpcomingInterviews interviews={dashboardData.upcomingInterviews} />
            <ExpiringOffers offers={dashboardData.expiringOffers} />
          </div>
        </div>
      </div>

      {/* Workflow Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Recruitment Workflow</CardTitle>
          <CardDescription>
            Navigate through different stages of your hiring process
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="requisitions" className="w-full">
            <TabsList className="grid w-full grid-cols-7">
              <TabsTrigger value="requisitions" data-testid="tab-requisitions">Requisitions</TabsTrigger>
              <TabsTrigger value="posts" data-testid="tab-posts">Job Posts</TabsTrigger>
              <TabsTrigger value="applications" data-testid="tab-applications">Applications</TabsTrigger>
              <TabsTrigger value="interviews" data-testid="tab-interviews">Interviews</TabsTrigger>
              <TabsTrigger value="references" data-testid="tab-references">References</TabsTrigger>
              <TabsTrigger value="offers" data-testid="tab-offers">Offers</TabsTrigger>
              <TabsTrigger value="onboarding" data-testid="tab-onboarding">Onboarding</TabsTrigger>
            </TabsList>
            
            <TabsContent value="requisitions" className="mt-6">
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Job Requisitions</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Manage hiring requests and approvals
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/requisitions">
                    <Button data-testid="button-manage-requisitions">Manage Requisitions</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="posts" className="mt-6">
              <div className="text-center py-8">
                <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Job Posts</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Create and publish job advertisements
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/job-posts">
                    <Button data-testid="button-manage-posts">Manage Job Posts</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="applications" className="mt-6">
              <div className="text-center py-8">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Applications</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Review and shortlist candidate applications
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/applications">
                    <Button data-testid="button-manage-applications">Manage Applications</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="interviews" className="mt-6">
              <div className="text-center py-8">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Interviews</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Schedule and manage candidate interviews
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/interviews">
                    <Button data-testid="button-manage-interviews">Manage Interviews</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="references" className="mt-6">
              <div className="text-center py-8">
                <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">References</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Conduct reference checks and verifications
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/references">
                    <Button data-testid="button-manage-references">Manage References</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="offers" className="mt-6">
              <div className="text-center py-8">
                <UserPlus className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Offers</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Generate and manage job offers and contracts
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/offers">
                    <Button data-testid="button-manage-offers">Manage Offers</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="onboarding" className="mt-6">
              <div className="text-center py-8">
                <Clock className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">Onboarding</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Track new hire onboarding and compliance
                </p>
                <div className="mt-6">
                  <Link to="/recruitment/onboarding">
                    <Button data-testid="button-manage-onboarding">Manage Onboarding</Button>
                  </Link>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}